// Tartaruga Vulcão: a chefona provisória do Templo 2 (o time pode trocar, como trocou o Guardião pela Cobra).
// Ataques (todos avisados antes):
// - onda: levanta as patas da frente e bate no chão; sai uma onda de fogo em anel. Pule a onda!
// - erupção: o vulcão do casco cospe bombas de lava nos círculos vermelhos (acertam até quem voa baixo).
//   Depois ela fica cansada um pouco: hora de atacar.
// - giro: esconde a cabeça e as patas e sai girando reto (faixa vermelha). Se bater numa coluna,
//   fica de barriga para cima, equilibrada no vulcão, e leva o dobro de dano.
// Na metade da vida ela ruge e chama Salamandras de Lava.
// Quando é vencida, a lava dela esfria e ela volta a ser uma tartaruga calma (não some).

import * as THREE from '../vendor/three.module.min.js';
import { tartarugaModelo } from './modelos.js';
import { girarPara, rnd, suave, lerp, clamp } from './util.js';
import { som } from './som.js';
import { cores } from './efeitos.js';

const VIDA = 1100;
const RAIO = 3.1;

function matAviso(opac) {
  return new THREE.MeshBasicMaterial({
    color: '#ff2a1a', transparent: true, opacity: opac, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
}

export class TartarugaVulcao {
  // area = onde dá para andar dentro do templo (para mirar as bombas); colunas = [{x, z, r}]
  constructor(cena, jogo, x, z, colunas, area) {
    this.cena = cena;
    this.jogo = jogo;
    const m = tartarugaModelo();
    Object.assign(this, { grupo: m.grupo, corpo: m.corpo, cabeca: m.cabeca, mandibula: m.mandibula, pernas: m.pernas, vulcao: m.vulcao, mats: m.mats });
    this.coresOrig = {};
    for (const k in this.mats) this.coresOrig[k] = this.mats[k].color.clone();
    cena.add(this.grupo);
    this.pos = this.grupo.position;
    this.casa = new THREE.Vector3(x, 0, z);
    this.ant = new THREE.Vector3();
    this.dirG = new THREE.Vector3();
    this.colunas = colunas;
    this.area = area;
    this.raio = RAIO;
    this.ehChefe = true;
    this.vidaMax = VIDA;
    this.nome = 'Tartaruga Vulcão';

    // avisos no chão: círculo (onda), faixa (giro) e a onda de fogo
    const anel = new THREE.Group();
    const g1 = new THREE.RingGeometry(0.9, 1, 48); g1.rotateX(-Math.PI / 2);
    const g2 = new THREE.CircleGeometry(1, 48); g2.rotateX(-Math.PI / 2);
    anel.add(new THREE.Mesh(g1, matAviso(0.8)), new THREE.Mesh(g2, matAviso(0.2)));
    anel.visible = false;
    cena.add(anel);
    this.anel = anel;
    const gl = new THREE.PlaneGeometry(RAIO * 2, 28); gl.rotateX(-Math.PI / 2); gl.translate(0, 0, 14);
    this.linha = new THREE.Mesh(gl, matAviso(0.3));
    this.linha.visible = false;
    cena.add(this.linha);
    const go = new THREE.TorusGeometry(1, 0.06, 4, 64); go.rotateX(Math.PI / 2);
    this.matOnda = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    this.geoOnda = go;
    this.ondas = [];
    this.bombas = [];
    this.pocas = [];
    this.geoBomba = new THREE.DodecahedronGeometry(0.6, 0);
    this.matBomba = new THREE.MeshBasicMaterial({ color: '#ff8a1f' });
    this.geoMarca = new THREE.RingGeometry(1.3, 1.75, 32); this.geoMarca.rotateX(-Math.PI / 2);
    this.geoPoca = new THREE.CircleGeometry(1.5, 16); this.geoPoca.rotateX(-Math.PI / 2);
    this.avisos = {};
    this.reiniciar();
  }

  reiniciar() {
    this.limparAtaques();
    if (!this.grupo.parent) this.cena.add(this.grupo);
    this.pos.copy(this.casa);
    this.ant.copy(this.pos);
    this.ang = 0;
    this.vida = VIDA;
    this.estado = 'dormindo';
    this.t = 0;
    this.fase = 1;
    this.invocou = false;
    this.flash = 0;
    this.danoMult = 1;
    this.escolhaT = 1;
    this.giroAng = 0;
    this.passo = 0;
    this.anel.visible = false;
    this.linha.visible = false;
    for (const k in this.mats) this.mats[k].color.copy(this.coresOrig[k]);
    this.mats.brilho.emissive.set('#ff5a00');
    this.mats.cratera.emissive.set('#ff4a00');
    // pose: recolher (0 = para fora, 1 = escondida no casco), empinar, virar (de barriga para cima), boca, cratera
    this.pose = { recolher: 1, empinar: 0, virar: 0, boca: 0, cratera: 0.5, olho: 0.3 };
    this.atual = { ...this.pose };
    this.aplicar(0);
  }

  limparAtaques() {
    for (const o of this.ondas) this.cena.remove(o.me);
    for (const b of this.bombas) this.cena.remove(b.me, b.marca);
    for (const p of this.pocas) this.cena.remove(p.me);
    this.ondas = [];
    this.bombas = [];
    this.pocas = [];
  }

  destruir() {
    this.limparAtaques();
    this.cena.remove(this.grupo, this.anel, this.linha);
  }

  atingivel() { return !['dormindo', 'acordando', 'morrendo', 'purificada'].includes(this.estado); }
  ativo() { return this.estado !== 'dormindo' && this.estado !== 'purificada'; }

  acordar() {
    if (this.estado !== 'dormindo') return;
    this.mudar('acordando');
    som('rugido');
    this.jogo.cam.tremer(0.6);
  }

  mudar(e) { this.estado = e; this.t = 0; }

  avisarUmaVez(chave, texto, dur = 2.2) {
    if (this.avisos[chave]) return;
    this.avisos[chave] = true;
    this.jogo.aviso(texto, dur);
  }

  escolherAtaque(dist) {
    const r = Math.random();
    const h = this.jogo.heroi;
    if (h.voando && r < 0.7) this.mudar('erupcaoPrep');
    else if (dist < 9) this.mudar(r < 0.55 ? 'ondaPrep' : 'giroPrep');
    else this.mudar(r < 0.5 ? 'giroPrep' : 'erupcaoPrep');
    if (this.estado === 'ondaPrep') this.anel.visible = true;
    if (this.estado === 'erupcaoPrep') som('vulcao');
  }

  // Coloca o modelo na pose atual.
  aplicar(dt) {
    const a = this.atual;
    this.grupo.position.copy(this.pos);
    this.grupo.rotation.y = this.ang;
    const c = this.corpo;
    c.rotation.set(-a.empinar, this.giroAng, a.virar * Math.PI);
    c.position.y = 1.7 + a.empinar * 0.9 + a.virar * 1.1 - a.recolher * 0.35;
    const cab = this.cabeca;
    cab.position.z = lerp(3.1, 1.4, a.recolher);
    cab.scale.setScalar(1 - a.recolher * 0.35);
    this.mandibula.rotation.x = a.boca * 0.6;
    this.pernas.forEach((p, i) => {
      const s = 1 - a.recolher * 0.7;
      p.scale.set(1, s, 1);
      p.position.y = -0.7 + (1 - s) * 0.3;
      if (a.virar > 0.5) p.rotation.x = Math.sin(this.t * 14 + i) * 0.5;
      else p.rotation.x = Math.sin(this.passo + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.35;
    });
    const f = this.flash * 5;
    this.mats.casco.emissive.setRGB(f, f, f);
    this.mats.pele.emissive.setRGB(f, f, f);
    this.mats.casco2.emissive.setRGB(f, f, f);
    this.mats.cratera.emissiveIntensity = a.cratera;
    this.mats.olho.emissiveIntensity = a.olho;
  }

  atualizar(dt, heroi) {
    const j = this.jogo;
    this.t += dt;
    this.flash = Math.max(0, this.flash - dt);
    this.atualizarAtaques(dt, heroi);

    const dx = heroi.pos.x - this.pos.x, dz = heroi.pos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const angHeroi = Math.atan2(dx, dz);
    const rapido = this.fase === 2 ? 1.25 : 1;
    const prep = this.fase === 2 ? 0.8 : 1;
    const a = this.pose;
    this.ant.copy(this.pos);
    let usarResolver = true;
    let velPose = 8;
    Object.assign(a, { recolher: 0, empinar: 0, virar: 0, boca: 0.1, cratera: 1.4 + Math.sin(this.t * 3) * 0.3, olho: 2.2 });

    switch (this.estado) {
      case 'dormindo': {
        Object.assign(a, { recolher: 1, cratera: 0.5 + Math.sin(this.t * 1.2) * 0.2, olho: 0.3 });
        usarResolver = false;
        if (Math.random() < 0.04) this.fumacaCratera(1);
        break;
      }
      case 'acordando': {
        const k = Math.min(1, this.t / 2.0);
        Object.assign(a, { recolher: 1 - k, boca: k > 0.7 ? 1 : 0, cratera: 0.5 + k * 2, olho: 0.3 + k * 2 });
        velPose = 4;
        if (Math.random() < 0.5) this.fumacaCratera(1);
        if (this.t > 2.0) { this.mudar('andar'); this.escolhaT = 1; }
        break;
      }
      case 'andar': {
        this.ang = girarPara(this.ang, angHeroi, 1.6 * rapido * dt);
        if (dist > 6) {
          const v = 2.3 * rapido;
          this.pos.x += Math.sin(this.ang) * v * dt;
          this.pos.z += Math.cos(this.ang) * v * dt;
          this.passo += dt * 6 * rapido;
          if (Math.random() < 0.08) j.efeitos.poeira(this.pos, 3, 2);
        }
        this.escolhaT -= dt;
        if (this.escolhaT <= 0 && heroi.vida > 0) this.escolherAtaque(dist);
        break;
      }
      case 'ondaPrep': {
        // levanta a frente... e bate no chão
        const dur = 1.4 * prep;
        const k = Math.min(1, this.t / dur);
        this.ang = girarPara(this.ang, angHeroi, 1.2 * dt);
        if (k < 0.85) { a.empinar = 0.42 * (k / 0.85); velPose = 6; } else { a.empinar = -0.05; velPose = 30; }
        a.boca = 0.6;
        this.anel.position.set(this.pos.x, 0.12, this.pos.z);
        this.anel.scale.setScalar(RAIO + 1.8);
        this.anel.children[1].material.opacity = 0.15 + Math.sin(this.t * 20) * 0.08;
        if (this.t > dur) {
          this.anel.visible = false;
          this.mudar('onda');
          som('pisao');
          j.cam.tremer(1.0);
          j.efeitos.poeira(this.pos, RAIO + 2, 36);
          if (dist < RAIO + 1.8 + heroi.raio && heroi.pos.y < 0.9) heroi.tomarDano(2, this.pos);
          this.soltarOnda();
          if (this.fase === 2) this.ondaExtra = 0.55;
          this.avisarUmaVez('onda', 'Pule a onda de fogo!', 1.8);
        }
        break;
      }
      case 'onda': {
        if (this.ondaExtra > 0) {
          this.ondaExtra -= dt;
          if (this.ondaExtra <= 0) { this.soltarOnda(); som('pisao'); j.cam.tremer(0.5); }
        }
        if (this.t > 1.2) { this.mudar('andar'); this.escolhaT = 1.0 * prep; }
        break;
      }
      case 'erupcaoPrep': {
        const dur = 1.1 * prep;
        const k = Math.min(1, this.t / dur);
        a.cratera = 2 + k * 5;
        a.boca = 0.3;
        this.giroAng = Math.sin(this.t * 30) * 0.03 * k;
        if (Math.random() < 0.6) this.fumacaCratera(1);
        if (this.t > dur) {
          this.giroAng = 0;
          const n = this.fase === 2 ? 7 : 4;
          for (let i = 0; i < n; i++) {
            const x = i === 0 ? heroi.pos.x : heroi.pos.x + rnd(-7, 7);
            const z = i === 0 ? heroi.pos.z : heroi.pos.z + rnd(-7, 7);
            const ar = this.area;
            this.lancarBomba(new THREE.Vector3(clamp(x, ar.x0, ar.x1), 0, clamp(z, ar.z0, ar.z1)), 1.4 + i * 0.12);
          }
          som('investida');
          j.cam.tremer(0.5);
          j.efeitos.faiscas(this.pontoCratera(), 30, cores.fogoA, cores.fogoB, 8, 0.4);
          this.mudar('erupcao');
        }
        break;
      }
      case 'erupcao': {
        a.cratera = 5;
        if (this.t > 0.6) this.mudar('cansada');
        break;
      }
      case 'cansada': {
        // o vulcão esfriou: ela fica cansada um pouco (leva mais dano)
        Object.assign(a, { cratera: 0.3, boca: 0.5, olho: 0.8, empinar: -0.06 });
        this.danoMult = 1.5;
        if (Math.random() < 0.15) this.fumacaCratera(1);
        if (this.t < 0.1) this.avisarUmaVez('cansada', 'O vulcão dela esfriou: ataque agora!', 2);
        if (this.t > 2.3) { this.danoMult = 1; this.mudar('andar'); this.escolhaT = 0.8 * prep; }
        break;
      }
      case 'giroPrep': {
        const dur = 1.25 * prep;
        if (this.t < dur * 0.7) this.ang = girarPara(this.ang, angHeroi, 3 * dt);
        this.dirG.set(Math.sin(this.ang), 0, Math.cos(this.ang));
        a.recolher = 1;
        velPose = 6;
        this.linha.visible = true;
        this.linha.position.set(this.pos.x, 0.12, this.pos.z);
        this.linha.rotation.y = this.ang;
        this.linha.material.opacity = 0.22 + Math.sin(this.t * 30) * 0.1;
        this.giroAng += dt * 10 * Math.min(1, this.t / dur);
        if (this.t > dur) {
          this.linha.visible = false;
          this.mudar('giro');
          this.acertouG = false;
          this.percorrido = 0;
          som('investida');
        }
        break;
      }
      case 'giro': {
        usarResolver = false;
        a.recolher = 1;
        const passo = 15 * rapido * dt;
        const ix = this.pos.x + this.dirG.x * passo, iz = this.pos.z + this.dirG.z * passo;
        this.pos.x = ix; this.pos.z = iz;
        this.giroAng += dt * 16;
        // bateu numa coluna? vira de barriga para cima
        let coluna = null;
        for (const c of this.colunas) {
          if (Math.hypot(this.pos.x - c.x, this.pos.z - c.z) < RAIO + c.r + 0.1) { coluna = c; break; }
        }
        j.mundo.resolver(this.pos, RAIO, this.ant);
        const desvio = Math.hypot(this.pos.x - ix, this.pos.z - iz);
        this.percorrido += passo;
        if (Math.random() < 0.5) j.efeitos.poeira(this.pos, 2, 2);
        if (Math.random() < 0.5) j.efeitos.part(j.efeitos.luz, this.pos.x + rnd(-2, 2), 0.5, this.pos.z + rnd(-2, 2), 0, 2, 0, 0.3, 0.4, 0.05, cores.fogoA, cores.fogoB);
        if (!this.acertouG && dist < RAIO + heroi.raio + 0.2 && heroi.pos.y < 2.8) {
          if (heroi.tomarDano(2, this.pos)) heroi.empurrao.addScaledVector(this.dirG, 12);
          this.acertouG = true;
        }
        if (coluna) {
          this.mudar('virada');
          this.danoMult = 2;
          som('pedra');
          som('pisao');
          j.cam.tremer(0.9);
          j.efeitos.poeira(this.pos, 3, 26);
          this.avisarUmaVez('virada', 'Ela bateu na coluna e virou! Ataque agora!', 2);
        } else if (desvio > passo * 0.5 && this.t > 0.1) {
          this.mudar('tonta');
          som('pedra');
          j.cam.tremer(0.6);
          j.efeitos.poeira(this.pos, 3, 18);
        } else if (this.percorrido > 26 || this.t > 2) {
          this.mudar('andar');
          this.escolhaT = 1.0 * prep;
        }
        break;
      }
      case 'virada': {
        // de barriga para cima, equilibrada no vulcão, balançando as patas
        Object.assign(a, { recolher: 0, virar: 1, boca: 0.7, cratera: 0.3, olho: 0.8 });
        velPose = 7;
        this.giroAng *= Math.exp(-5 * dt);
        if (Math.random() < dt * 8) {
          const ang = this.t * 5;
          j.efeitos.part(j.efeitos.luz, this.pos.x + Math.cos(ang) * 1.5, 4.8, this.pos.z + Math.sin(ang) * 1.5, 0, 0.3, 0, 0.5, 0.4, 0.1, cores.ouro, cores.laranja);
        }
        if (this.t > 3.6) this.mudar('desvirar');
        break;
      }
      case 'desvirar': {
        a.virar = 0;
        velPose = 5;
        this.giroAng *= Math.exp(-5 * dt);
        if (this.t > 0.9) {
          this.danoMult = 1;
          this.giroAng = 0;
          j.efeitos.poeira(this.pos, 3, 20);
          som('pisao');
          this.mudar('andar');
          this.escolhaT = 0.7;
        }
        break;
      }
      case 'tonta': {
        Object.assign(a, { recolher: Math.max(0, 1 - this.t * 1.5), boca: 0.5, olho: 1 });
        this.danoMult = 1.3;
        this.giroAng *= Math.exp(-6 * dt);
        if (Math.random() < dt * 6) {
          const ang = this.t * 6;
          j.efeitos.part(j.efeitos.luz, this.pos.x + Math.cos(ang) * 1.2, 4.6, this.pos.z + Math.sin(ang) * 1.2, 0, 0.3, 0, 0.5, 0.35, 0.1, cores.ouro, cores.laranja);
        }
        if (this.t > 1.3) { this.danoMult = 1; this.giroAng = 0; this.mudar('andar'); this.escolhaT = 0.8; }
        break;
      }
      case 'rugido': {
        Object.assign(a, { boca: 1, cratera: 6, empinar: 0.15, olho: 3.5 });
        if (Math.random() < 0.7) this.fumacaCratera(2);
        if (Math.random() < 0.5) j.efeitos.faiscas(this.pontoCratera(), 3, cores.fogoA, cores.fogoB, 7);
        if (!this.invocou && this.t > 0.7) {
          this.invocou = true;
          j.invocarSombras();
        }
        if (this.t > 1.8) { this.mudar('andar'); this.escolhaT = 0.8; }
        break;
      }
      case 'morrendo': {
        usarResolver = false;
        Object.assign(a, { recolher: 0.3, boca: 1, cratera: 2 + Math.sin(this.t * 25) * 2, olho: 2, empinar: Math.sin(this.t * 9) * 0.08 });
        this.giroAng = Math.sin(this.t * 13) * 0.08;
        if (Math.random() < 0.6) j.efeitos.brilho({ x: this.pos.x + rnd(-2, 2), y: rnd(1, 4), z: this.pos.z + rnd(-2, 2) }, 2, cores.roxo, cores.roxoEsc, 4, 0.4);
        if (this.t > 2.6) this.esfriar();
        break;
      }
      case 'purificada': {
        // calma: volta devagar para o lugar dela, vira para a porta e dorme com o casco esfriado
        const dx = this.casa.x - this.pos.x, dz = this.casa.z - this.pos.z;
        const longe = Math.hypot(dx, dz);
        const andando = this.t > 1.2 && longe > 0.4;
        if (andando) {
          this.ang = girarPara(this.ang, Math.atan2(dx, dz), 1.4 * dt);
          const v = Math.min(2, longe);
          this.pos.x += Math.sin(this.ang) * v * dt;
          this.pos.z += Math.cos(this.ang) * v * dt;
          this.passo += dt * 5;
        } else if (this.t > 1.2) this.ang = girarPara(this.ang, 0, 1.2 * dt);
        Object.assign(a, { recolher: andando ? 0.1 : 0.55, boca: 0, cratera: 0.15, olho: andando ? 0.5 : 0.15 });
        velPose = 1.5;
        this.giroAng = 0;
        usarResolver = false;
        const k = Math.min(1, dt * 0.8);
        this.mats.casco.color.lerp(COR_CALMA.casco, k);
        this.mats.casco2.color.lerp(COR_CALMA.casco2, k);
        this.mats.pele.color.lerp(COR_CALMA.pele, k);
        this.mats.brilho.emissive.lerp(COR_CALMA.brilho, k);
        break;
      }
      default: break;
    }

    if (usarResolver) j.mundo.resolver(this.pos, RAIO, this.ant);
    const k = suave(velPose, dt);
    for (const c in a) this.atual[c] = lerp(this.atual[c], a[c], k);
    this.aplicar(dt);
    if (this.estado !== 'morrendo') this.empurrarHeroi(heroi);
  }

  pontoCratera() {
    const v = new THREE.Vector3();
    this.vulcao.getWorldPosition(v);
    v.y += 1.6;
    return v;
  }

  fumacaCratera(n) {
    const c = this.pontoCratera();
    this.jogo.efeitos.fumaca(c, n, cores.fumaca, cores.fumacaClara, 0.9);
  }

  soltarOnda() {
    const me = new THREE.Mesh(this.geoOnda, this.matOnda);
    me.position.set(this.pos.x, 0.25, this.pos.z);
    me.scale.setScalar(RAIO);
    this.cena.add(me);
    this.ondas.push({ me, r: RAIO, acertou: false, x: this.pos.x, z: this.pos.z });
  }

  lancarBomba(alvo, dur) {
    const me = new THREE.Mesh(this.geoBomba, this.matBomba);
    const ini = this.pontoCratera();
    me.position.copy(ini);
    const marca = new THREE.Mesh(this.geoMarca, matAviso(0.75));
    marca.position.set(alvo.x, 0.12, alvo.z);
    this.cena.add(me, marca);
    this.bombas.push({ me, marca, ini, fim: alvo, t: 0, dur });
  }

  // Ondas de fogo, bombas de lava e poças (continuam mesmo se ela mudar de ataque).
  atualizarAtaques(dt, heroi) {
    const j = this.jogo;
    const e = j.efeitos;
    this.ondas = this.ondas.filter((o) => {
      o.r += 10 * dt;
      o.me.scale.setScalar(o.r);
      o.me.material.opacity = Math.max(0, 1 - o.r / 19);
      for (let i = 0; i < 6; i++) {
        const ang = Math.random() * Math.PI * 2;
        e.part(e.luz, o.x + Math.cos(ang) * o.r, 0.3, o.z + Math.sin(ang) * o.r, 0, rnd(1.5, 3), 0, 0.35, 0.5, 0.05, cores.fogoA, cores.fogoB);
      }
      const d = Math.hypot(heroi.pos.x - o.x, heroi.pos.z - o.z);
      if (!o.acertou && Math.abs(d - o.r) < 0.8 && heroi.pos.y < 0.9) {
        o.acertou = true;
        heroi.tomarDano(1, { x: o.x, z: o.z });
      }
      if (o.r > 19) { this.cena.remove(o.me); return false; }
      return true;
    });
    this.bombas = this.bombas.filter((b) => {
      b.t += dt;
      const k = Math.min(1, b.t / b.dur);
      b.me.position.set(lerp(b.ini.x, b.fim.x, k), lerp(b.ini.y, 0.6, k) + Math.sin(Math.PI * k) * 8, lerp(b.ini.z, b.fim.z, k));
      b.me.rotation.x += dt * 5;
      b.me.rotation.y += dt * 3;
      b.marca.scale.setScalar(0.6 + k * 0.4);
      if (Math.random() < 0.8) e.part(e.luz, b.me.position.x, b.me.position.y, b.me.position.z, rnd(-0.5, 0.5), rnd(0, 1), rnd(-0.5, 0.5), 0.4, 0.6, 0.05, cores.fogoA, cores.fogoB);
      if (k >= 1) {
        this.cena.remove(b.me, b.marca);
        e.faiscas({ x: b.fim.x, y: 0.5, z: b.fim.z }, 22, cores.fogoA, cores.fogoB, 7, 0.35);
        e.fumaca({ x: b.fim.x, y: 0.3, z: b.fim.z }, 5);
        som('lava');
        j.cam.tremer(0.3);
        if (Math.hypot(heroi.pos.x - b.fim.x, heroi.pos.z - b.fim.z) < 1.6 + heroi.raio && heroi.pos.y < 4.6) heroi.tomarDano(1, b.fim);
        // na segunda metade da luta, a bomba deixa uma poça de lava por um tempinho
        if (this.fase === 2) {
          const me = new THREE.Mesh(this.geoPoca, new THREE.MeshBasicMaterial({ color: '#ff6a1a', transparent: true, opacity: 0.9 }));
          me.position.set(b.fim.x, 0.13, b.fim.z);
          this.cena.add(me);
          this.pocas.push({ me, x: b.fim.x, z: b.fim.z, t: 0 });
        }
        return false;
      }
      return true;
    });
    this.pocas = this.pocas.filter((p) => {
      p.t += dt;
      p.me.material.opacity = 0.9 * Math.min(1, (4.5 - p.t) / 1);
      if (Math.random() < 0.15) e.part(e.luz, p.x + rnd(-1, 1), 0.2, p.z + rnd(-1, 1), 0, 1.5, 0, 0.4, 0.3, 0.05, cores.fogoA, cores.fogoB);
      if (p.t < 4 && Math.hypot(heroi.pos.x - p.x, heroi.pos.z - p.z) < 1.5 + heroi.raio * 0.5 && heroi.pos.y < 0.3) heroi.tomarDano(1, p);
      if (p.t > 4.5) { this.cena.remove(p.me); p.me.material.dispose(); return false; }
      return true;
    });
  }

  // O herói não atravessa o casco (voando alto passa por cima).
  empurrarHeroi(heroi) {
    const alto = this.atual.virar > 0.5 ? 5 : 3.4;
    if (heroi.pos.y > alto) return;
    const hx = heroi.pos.x - this.pos.x, hz = heroi.pos.z - this.pos.z;
    const hd = Math.hypot(hx, hz);
    const min = RAIO * 0.92 + heroi.raio;
    if (hd < min && hd > 0.001) {
      heroi.pos.x = this.pos.x + (hx / hd) * min;
      heroi.pos.z = this.pos.z + (hz / hd) * min;
      this.jogo.mundo.resolver(heroi.pos, heroi.raio, heroi.ant, true);
    }
  }

  receberDano(n, origem) {
    if (!this.atingivel()) return;
    this.vida -= n * this.danoMult;
    this.flash = Math.max(this.flash, n >= 15 ? 0.1 : 0.04);
    if (this.vida <= VIDA / 2 && !this.invocou && this.estado !== 'rugido' && this.vida > 0) {
      this.fase = 2;
      this.anel.visible = false;
      this.linha.visible = false;
      this.danoMult = 1;
      this.mudar('rugido');
      som('rugido');
      this.jogo.cam.tremer(0.9);
    }
    if (this.vida <= 0) {
      this.vida = 0;
      this.anel.visible = false;
      this.linha.visible = false;
      this.danoMult = 1;
      this.casaMorte = this.pos.clone();
      this.mudar('morrendo');
      som('rugido');
      this.jogo.aoChefeCair();
    }
  }

  // Vencida: a corrupção sai do casco e a lava dela esfria. Ela volta, calma, para o lugar dela no templo.
  esfriar() {
    const j = this.jogo;
    this.mudar('purificada');
    this.limparAtaques();
    j.efeitos.brilho({ x: this.pos.x, y: 3, z: this.pos.z }, 90, cores.roxo, cores.roxoEsc, 9, 0.5);
    j.efeitos.fumaca({ x: this.pos.x, y: 2, z: this.pos.z }, 30, cores.poeira, cores.poeiraEsc, 1.4);
    j.cam.tremer(1.0);
    som('pisao');
    j.aoChefeDesmoronar(this.pos.clone());
  }
}

const COR_CALMA = {
  casco: new THREE.Color('#4f6b5a'),
  casco2: new THREE.Color('#6d8a6a'),
  pele: new THREE.Color('#8a9a62'),
  brilho: new THREE.Color('#1fa38a'),
};
