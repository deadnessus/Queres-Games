// Golem de Magma: o chefão do Templo 2 (decidido pelo time; ele substituiu a Tartaruga Vulcão).
// Regra do time: cada chefão tem mais vida que o anterior (Cobra 900, Golem 1300) e golpes diferentes.
// Ataques (todos avisados antes):
// - soco no chão: levanta os dois punhos e bate no chão; sai uma onda de fogo em anel. Pule a onda!
// - chuva de magma: junta uma bola de magma acima da cabeça e arremessa pedras de lava nos círculos
//   vermelhos (acertam até quem voa baixo). Depois de gastar o magma, as placas do peito abrem e o
//   núcleo fica à mostra: ele leva o dobro de dano. Hora de atacar!
// - bola quicando: vira uma bola de pedra e rola (faixa vermelha). Ela quica nas paredes e nas colunas
//   até 3 vezes; depois ele desenrola tonto.
// O fogo machuca pouco (ele é feito de magma). A água (do Coral ou da Espada de Água) esfria o magma e machuca mais.
// Na metade da vida ele ruge e chama Salamandras de Lava.
// Quando é vencido, a lava dele esfria e ele volta a ser um golem de pedra calmo (não some).

import * as THREE from '../vendor/three.module.min.js';
import { golemModelo } from './modelos.js';
import { girarPara, rnd, suave, lerp, clamp } from './util.js';
import { som } from './som.js';
import { cores } from './efeitos.js';

const VIDA = 1300;
const RAIO = 3.1;
const DANO_FOGO = 0.6;
const DANO_AGUA = 1.6;

function matAviso(opac) {
  return new THREE.MeshBasicMaterial({
    color: '#ff2a1a', transparent: true, opacity: opac, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
}

export class GolemMagma {
  // area = onde dá para andar dentro do templo (para mirar as pedras); colunas = [{x, z, r}]
  constructor(cena, jogo, x, z, colunas, area) {
    this.cena = cena;
    this.jogo = jogo;
    const m = golemModelo();
    Object.assign(this, {
      grupo: m.grupo, corpo: m.corpo, cabeca: m.cabeca, pernas: m.pernas, bracos: m.bracos,
      placas: m.placas, nucleo: m.nucleo, magma: m.magma, bola: m.bola, mats: m.mats,
    });
    this.coresOrig = {};
    for (const k in this.mats) this.coresOrig[k] = this.mats[k].color.clone();
    this.emisOrig = {};
    for (const k in this.mats) if (this.mats[k].emissive) this.emisOrig[k] = this.mats[k].emissive.clone();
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
    this.nome = 'Golem de Magma';

    // avisos no chão: círculo (soco), faixa (rolar) e a onda de fogo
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
    this.rolarAng = 0;
    this.passo = 0;
    this.anel.visible = false;
    this.linha.visible = false;
    for (const k in this.mats) this.mats[k].color.copy(this.coresOrig[k]);
    for (const k in this.emisOrig) this.mats[k].emissive.copy(this.emisOrig[k]);
    // pose: recolher (1 = bola), erguer (ângulo dos braços para a frente/cima), ajoelhar, abrir (placas do peito),
    // inclinar (tronco para a frente), nucleo e olho (brilho), magma (bola de magma acima da cabeça)
    this.pose = { recolher: 0, erguer: 0, ajoelhar: 1, abrir: 0, inclinar: 0.35, nucleo: 0.4, olho: 0.2, magma: 0 };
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
    if (h.voando && r < 0.7) this.mudar('magmaPrep');
    else if (dist < 9) this.mudar(r < 0.55 ? 'socoPrep' : 'rolarPrep');
    else this.mudar(r < 0.5 ? 'rolarPrep' : 'magmaPrep');
    if (this.estado === 'socoPrep') this.anel.visible = true;
    if (this.estado === 'magmaPrep') som('vulcao');
  }

  // Coloca o modelo na pose atual.
  aplicar(dt) {
    const a = this.atual;
    this.grupo.position.copy(this.pos);
    this.grupo.rotation.y = this.ang;
    // vira bola: o corpo encolhe e a bola de pedra cresce no lugar
    const sCorpo = Math.max(0.001, 1 - a.recolher);
    const sBola = Math.max(0.001, a.recolher);
    this.bola.scale.setScalar(sBola);
    this.bola.visible = a.recolher > 0.02;
    this.bola.rotation.x = this.rolarAng;
    const alturaQuadril = 2.0 - a.ajoelhar * 0.9;
    const c = this.corpo;
    c.position.y = alturaQuadril;
    c.rotation.x = a.inclinar;
    c.scale.setScalar(sCorpo);
    c.visible = a.recolher < 0.98;
    this.pernas.forEach((p, i) => {
      p.position.y = alturaQuadril;
      p.scale.set(sCorpo, sCorpo * (1 - a.ajoelhar * 0.45), sCorpo);
      p.visible = a.recolher < 0.98;
      p.rotation.x = Math.sin(this.passo + (i === 0 ? 0 : Math.PI)) * 0.35 * (1 - a.ajoelhar);
    });
    this.bracos.forEach((b, i) => {
      const balanco = Math.sin(this.passo + (i === 0 ? Math.PI : 0)) * 0.3 * Math.max(0, 1 - a.erguer);
      b.rotation.x = -a.erguer + balanco;
      b.rotation.z = b.userData.lado * (0.12 + Math.min(1, a.erguer / 2.8) * 0.18);
    });
    for (const p of this.placas) p.rotation.y = p.userData.lado * a.abrir * 1.4;
    this.nucleo.scale.setScalar(1 + a.abrir * 0.45);
    this.nucleo.rotation.y += dt * 1.5;
    this.magma.scale.setScalar(Math.max(0.001, a.magma));
    this.magma.visible = a.magma > 0.03;
    this.magma.rotation.y += dt * 4;
    const f = this.flash * 5;
    this.mats.rocha.emissive.setRGB(f, f, f);
    this.mats.rocha2.emissive.setRGB(f, f, f);
    this.mats.nucleo.emissiveIntensity = a.nucleo;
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
    Object.assign(a, { recolher: 0, erguer: 0.15, ajoelhar: 0, abrir: 0, inclinar: 0.08, nucleo: 1.6 + Math.sin(this.t * 3) * 0.3, olho: 2.2, magma: 0 });

    switch (this.estado) {
      case 'dormindo': {
        Object.assign(a, { ajoelhar: 1, inclinar: 0.35, erguer: 0, nucleo: 0.4 + Math.sin(this.t * 1.2) * 0.2, olho: 0.2 });
        usarResolver = false;
        if (Math.random() < 0.03) this.fumacaNucleo(1);
        break;
      }
      case 'acordando': {
        const k = Math.min(1, this.t / 2.0);
        Object.assign(a, { ajoelhar: 1 - k, inclinar: 0.35 * (1 - k) - 0.15 * k, erguer: k > 0.6 ? 2.4 : 0, nucleo: 0.4 + k * 2.5, olho: 0.2 + k * 2.5 });
        velPose = 4;
        if (Math.random() < 0.4) this.fumacaNucleo(1);
        if (this.t > 2.0) { this.mudar('andar'); this.escolhaT = 1; }
        break;
      }
      case 'andar': {
        this.ang = girarPara(this.ang, angHeroi, 1.6 * rapido * dt);
        if (dist > 6) {
          const v = 2.3 * rapido;
          this.pos.x += Math.sin(this.ang) * v * dt;
          this.pos.z += Math.cos(this.ang) * v * dt;
          const antes = this.passo;
          this.passo += dt * 5 * rapido;
          // um tremor a cada passo pesado
          if (Math.floor(antes / Math.PI) !== Math.floor(this.passo / Math.PI)) {
            j.efeitos.poeira(this.pos, 2.5, 6);
            j.cam.tremer(0.12);
          }
        }
        this.escolhaT -= dt;
        if (this.escolhaT <= 0 && heroi.vida > 0) this.escolherAtaque(dist);
        break;
      }
      case 'socoPrep': {
        // levanta os dois punhos... e bate no chão
        const dur = 1.4 * prep;
        const k = Math.min(1, this.t / dur);
        this.ang = girarPara(this.ang, angHeroi, 1.2 * dt);
        if (k < 0.85) { a.erguer = 2.8 * (k / 0.85); a.inclinar = -0.12; velPose = 6; } else { a.erguer = 1.15; a.inclinar = 0.6; velPose = 30; }
        this.anel.position.set(this.pos.x, 0.12, this.pos.z);
        this.anel.scale.setScalar(RAIO + 1.8);
        this.anel.children[1].material.opacity = 0.15 + Math.sin(this.t * 20) * 0.08;
        if (this.t > dur) {
          this.anel.visible = false;
          this.mudar('soco');
          som('pisao');
          j.cam.tremer(1.0);
          j.efeitos.poeira(this.pos, RAIO + 2, 36);
          if (dist < RAIO + 1.8 + heroi.raio && heroi.pos.y < 0.9) heroi.tomarDano(2, this.pos, 'chefe');
          this.soltarOnda();
          if (this.fase === 2) this.ondaExtra = 0.55;
          this.avisarUmaVez('onda', 'Pule a onda de fogo!', 1.8);
        }
        break;
      }
      case 'soco': {
        if (this.t < 0.45) { a.erguer = 1.15; a.inclinar = 0.6; velPose = 20; }
        if (this.ondaExtra > 0) {
          this.ondaExtra -= dt;
          if (this.ondaExtra <= 0) { this.soltarOnda(); som('pisao'); j.cam.tremer(0.5); }
        }
        if (this.t > 1.2) { this.mudar('andar'); this.escolhaT = 1.0 * prep; }
        break;
      }
      case 'magmaPrep': {
        // junta uma bola de magma acima da cabeça
        const dur = 1.1 * prep;
        const k = Math.min(1, this.t / dur);
        this.ang = girarPara(this.ang, angHeroi, 1.5 * dt);
        Object.assign(a, { erguer: 2.8, inclinar: -0.15, magma: 0.3 + k * 1.1, nucleo: 2 + k * 4 });
        if (Math.random() < 0.5) j.efeitos.part(j.efeitos.luz, ...this.xyzMagma(rnd(-0.8, 0.8)), 0, rnd(0.5, 1.5), 0, 0.4, 0.4, 0.05, cores.fogoA, cores.fogoB);
        if (this.t > dur) {
          const n = this.fase === 2 ? 7 : 4;
          for (let i = 0; i < n; i++) {
            const x = i === 0 ? heroi.pos.x : heroi.pos.x + rnd(-7, 7);
            const z = i === 0 ? heroi.pos.z : heroi.pos.z + rnd(-7, 7);
            const ar = this.area;
            this.lancarBomba(new THREE.Vector3(clamp(x, ar.x0, ar.x1), 0, clamp(z, ar.z0, ar.z1)), 1.4 + i * 0.12);
          }
          som('investida');
          j.cam.tremer(0.5);
          j.efeitos.faiscas(this.pontoMagma(), 30, cores.fogoA, cores.fogoB, 8, 0.4);
          this.mudar('magma');
        }
        break;
      }
      case 'magma': {
        // arremessa para a frente
        Object.assign(a, { erguer: 1.0, inclinar: 0.35, magma: 0, nucleo: 5 });
        velPose = 14;
        if (this.t > 0.6) this.mudar('cansado');
        break;
      }
      case 'cansado': {
        // gastou o magma: ajoelha, abre as placas do peito e o núcleo fica à mostra (leva o dobro de dano)
        const fechando = this.t > 2.4;
        Object.assign(a, { ajoelhar: fechando ? 0 : 0.7, inclinar: 0.15, erguer: 0.05, abrir: fechando ? 0 : 1, nucleo: 3.5 + Math.sin(this.t * 8) * 1, olho: 0.8 });
        velPose = 6;
        this.danoMult = fechando ? 1 : 2;
        if (Math.random() < 0.12) this.fumacaNucleo(1);
        if (Math.random() < dt * 8) {
          const ang = this.t * 5;
          j.efeitos.part(j.efeitos.luz, this.pos.x + Math.cos(ang) * 1.5, 5.0, this.pos.z + Math.sin(ang) * 1.5, 0, 0.3, 0, 0.5, 0.4, 0.1, cores.ouro, cores.laranja);
        }
        if (this.t < 0.1) this.avisarUmaVez('cansado', 'O peito dele abriu: acerte o núcleo agora!', 2.2);
        if (this.t > 3.2) { this.danoMult = 1; this.mudar('andar'); this.escolhaT = 0.8 * prep; }
        break;
      }
      case 'rolarPrep': {
        const dur = 1.25 * prep;
        if (this.t < dur * 0.7) this.ang = girarPara(this.ang, angHeroi, 3 * dt);
        this.dirG.set(Math.sin(this.ang), 0, Math.cos(this.ang));
        a.recolher = 1;
        velPose = 5;
        this.linha.visible = true;
        this.linha.position.set(this.pos.x, 0.12, this.pos.z);
        this.linha.rotation.y = this.ang;
        this.linha.material.opacity = 0.22 + Math.sin(this.t * 30) * 0.1;
        this.rolarAng += dt * 8 * Math.min(1, this.t / dur);
        if (Math.random() < 0.2) j.efeitos.poeira(this.pos, 2.5, 2);
        if (this.t > dur) {
          this.linha.visible = false;
          this.mudar('rolar');
          this.acertouG = false;
          this.percorrido = 0;
          this.quiques = 0;
          som('investida');
        }
        break;
      }
      case 'rolar': {
        // bola de pedra: quica nas paredes e nas colunas até 3 vezes
        usarResolver = false;
        a.recolher = 1;
        velPose = 20;
        const passo = 14 * rapido * dt;
        const ix = this.pos.x + this.dirG.x * passo, iz = this.pos.z + this.dirG.z * passo;
        this.pos.x = ix; this.pos.z = iz;
        this.rolarAng += passo / 2.6;
        // normal da batida: numa coluna, aponta do centro dela para a bola; numa parede, é o empurrão do resolver
        let nx = 0, nz = 0;
        for (const c of this.colunas) {
          const cx = this.pos.x - c.x, cz = this.pos.z - c.z, cd = Math.hypot(cx, cz);
          if (cd < RAIO + c.r + 0.1) { nx = cx / cd; nz = cz / cd; break; }
        }
        j.mundo.resolver(this.pos, RAIO, this.ant);
        const ex = this.pos.x - ix, ez = this.pos.z - iz, desvio = Math.hypot(ex, ez);
        if (!nx && !nz && desvio > passo * 0.3) { nx = ex / desvio; nz = ez / desvio; }
        this.percorrido += passo;
        if (Math.random() < 0.5) j.efeitos.poeira(this.pos, 2, 2);
        if (Math.random() < 0.5) j.efeitos.part(j.efeitos.luz, this.pos.x + rnd(-2, 2), 0.5, this.pos.z + rnd(-2, 2), 0, 2, 0, 0.3, 0.4, 0.05, cores.fogoA, cores.fogoB);
        if (!this.acertouG && dist < RAIO + heroi.raio + 0.2 && heroi.pos.y < 2.8) {
          if (heroi.tomarDano(2, this.pos, 'chefe')) heroi.empurrao.addScaledVector(this.dirG, 12);
          this.acertouG = true;
        }
        const indo = this.dirG.x * nx + this.dirG.z * nz;
        if ((nx || nz) && indo < 0 && this.t > 0.08) {
          // quicou: reflete a direção
          this.dirG.x -= 2 * indo * nx;
          this.dirG.z -= 2 * indo * nz;
          this.dirG.normalize();
          this.ang = Math.atan2(this.dirG.x, this.dirG.z);
          this.pos.x += nx * 0.3; this.pos.z += nz * 0.3;
          this.quiques += 1;
          this.acertouG = false;
          som('pedra');
          j.cam.tremer(0.5);
          j.efeitos.poeira(this.pos, 3, 14);
          j.efeitos.faiscas({ x: this.pos.x - nx * RAIO, y: 1.5, z: this.pos.z - nz * RAIO }, 14, cores.fogoA, cores.laranja, 6, 0.3);
          if (this.quiques === 1) this.avisarUmaVez('quica', 'Cuidado: a bola quica nas paredes!', 1.8);
          if (this.quiques >= 3) { this.mudar('tonto'); break; }
        }
        if (this.percorrido > 60 || this.t > 4.5) this.mudar('tonto');
        break;
      }
      case 'tonto': {
        // desenrola tonto depois de rolar
        Object.assign(a, { ajoelhar: 0.3, inclinar: 0.25, erguer: 0.05, olho: 1, nucleo: 1 });
        velPose = 6;
        this.danoMult = 1.3;
        if (Math.random() < dt * 6) {
          const ang = this.t * 6;
          j.efeitos.part(j.efeitos.luz, this.pos.x + Math.cos(ang) * 1.2, 5.6, this.pos.z + Math.sin(ang) * 1.2, 0, 0.3, 0, 0.5, 0.35, 0.1, cores.ouro, cores.laranja);
        }
        if (this.t > 1.6) { this.danoMult = 1; this.mudar('andar'); this.escolhaT = 0.8; }
        break;
      }
      case 'rugido': {
        Object.assign(a, { erguer: 2.8, inclinar: -0.2, nucleo: 6, olho: 3.5 });
        if (Math.random() < 0.6) this.fumacaNucleo(2);
        if (Math.random() < 0.5) j.efeitos.faiscas({ x: this.pos.x, y: 4.5, z: this.pos.z }, 3, cores.fogoA, cores.fogoB, 7);
        if (!this.invocou && this.t > 0.7) {
          this.invocou = true;
          j.invocarSombras();
        }
        if (this.t > 1.8) { this.mudar('andar'); this.escolhaT = 0.8; }
        break;
      }
      case 'morrendo': {
        usarResolver = false;
        Object.assign(a, { ajoelhar: 0.6 + Math.sin(this.t * 9) * 0.1, inclinar: 0.25, erguer: 0.3, abrir: 0.6, nucleo: 2 + Math.sin(this.t * 25) * 2, olho: 2 });
        if (Math.random() < 0.6) j.efeitos.brilho({ x: this.pos.x + rnd(-2, 2), y: rnd(1, 5), z: this.pos.z + rnd(-2, 2) }, 2, cores.roxo, cores.roxoEsc, 4, 0.4);
        if (this.t > 2.6) this.esfriar();
        break;
      }
      case 'purificada': {
        // calmo: volta devagar para o lugar dele, vira para a porta e se ajoelha, com a lava esfriada
        const dx2 = this.casa.x - this.pos.x, dz2 = this.casa.z - this.pos.z;
        const longe = Math.hypot(dx2, dz2);
        const andando = this.t > 1.2 && longe > 0.4;
        if (andando) {
          this.ang = girarPara(this.ang, Math.atan2(dx2, dz2), 1.4 * dt);
          const v = Math.min(2, longe);
          this.pos.x += Math.sin(this.ang) * v * dt;
          this.pos.z += Math.cos(this.ang) * v * dt;
          this.passo += dt * 4;
        } else if (this.t > 1.2) this.ang = girarPara(this.ang, 0, 1.2 * dt);
        const parado = this.t > 1.2 && !andando;
        Object.assign(a, { ajoelhar: parado ? 1 : 0, inclinar: parado ? 0.15 : 0.05, erguer: 0, nucleo: 0.8, olho: andando ? 0.6 : 0.3 });
        velPose = 1.5;
        usarResolver = false;
        const k = Math.min(1, dt * 0.8);
        this.mats.rocha.color.lerp(COR_CALMA.rocha, k);
        this.mats.rocha2.color.lerp(COR_CALMA.rocha2, k);
        this.mats.brilho.emissive.lerp(COR_CALMA.brilho, k);
        this.mats.brilho.color.lerp(COR_CALMA.brilhoCor, k);
        this.mats.nucleo.emissive.lerp(COR_CALMA.brilho, k);
        this.mats.olho.emissive.lerp(COR_CALMA.brilho, k);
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

  pontoMagma() {
    const v = new THREE.Vector3();
    this.magma.getWorldPosition(v);
    return v;
  }

  xyzMagma(espalhar = 0) {
    const v = this.pontoMagma();
    return [v.x + espalhar, v.y, v.z + espalhar * 0.5];
  }

  fumacaNucleo(n) {
    const v = new THREE.Vector3();
    this.nucleo.getWorldPosition(v);
    this.jogo.efeitos.fumaca(v, n, cores.fumaca, cores.fumacaClara, 0.9);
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
    const ini = this.pontoMagma();
    me.position.copy(ini);
    const marca = new THREE.Mesh(this.geoMarca, matAviso(0.75));
    marca.position.set(alvo.x, 0.12, alvo.z);
    this.cena.add(me, marca);
    this.bombas.push({ me, marca, ini, fim: alvo, t: 0, dur });
  }

  // Ondas de fogo, pedras de magma e poças (continuam mesmo se ele mudar de ataque).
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
        heroi.tomarDano(1, { x: o.x, z: o.z }, 'chefe');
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
        if (Math.hypot(heroi.pos.x - b.fim.x, heroi.pos.z - b.fim.z) < 1.6 + heroi.raio && heroi.pos.y < 4.6) heroi.tomarDano(1, b.fim, 'chefe');
        // na segunda metade da luta, a pedra deixa uma poça de lava por um tempinho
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
      if (p.t < 4 && Math.hypot(heroi.pos.x - p.x, heroi.pos.z - p.z) < 1.5 + heroi.raio * 0.5 && heroi.pos.y < 0.3) heroi.tomarDano(1, p, 'chefe');
      if (p.t > 4.5) { this.cena.remove(p.me); p.me.material.dispose(); return false; }
      return true;
    });
  }

  // O herói não atravessa o golem (ele é alto: só voando muito alto passa por cima).
  empurrarHeroi(heroi) {
    const alto = 5.2 - this.atual.ajoelhar * 1.2;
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

  receberDano(n, origem, tipo) {
    if (!this.atingivel()) return;
    let k = 1;
    if (tipo === 'fogo') {
      k = DANO_FOGO;
      this.avisarUmaVez('fogo', 'Ele é feito de magma: o fogo machuca pouco. Use a garra ou a espada!', 2.4);
    } else if (tipo === 'agua') {
      k = DANO_AGUA;
      this.jogo.efeitos.fumaca({ x: this.pos.x + rnd(-1, 1), y: rnd(2, 4), z: this.pos.z + rnd(-1, 1) }, 3, cores.branco, cores.fumacaClara, 1);
      this.avisarUmaVez('agua', 'A água esfria o magma do Golem!', 2.2);
    }
    this.vida -= n * k * this.danoMult;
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

  // Vencido: a corrupção sai do núcleo e a lava dele esfria. Ele volta, calmo, para o lugar dele no templo.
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
  rocha: new THREE.Color('#5d655b'),
  rocha2: new THREE.Color('#7a8a70'),
  brilho: new THREE.Color('#1fa38a'),
  brilhoCor: new THREE.Color('#7fe0c8'),
};
