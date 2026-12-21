// Cobra de Madeira: a chefona do Templo 1, corrompida pelo Anti-Herói.
// Ataques (todos avisados em vermelho no chão, com tempo para fugir):
// - cabeçada: ergue a cabeça bem alto e bate no chão (círculo vermelho). Quem pula na hora certa escapa.
// - bote: abre a boca e dá um bote reto (faixa vermelha). Se bater a cabeça numa coluna ou parede, fica tonta.
// - cuspe: cospe sementes de espinho que caem nos círculos vermelhos (acertam até quem voa baixo).
// Na metade da vida ela silva e chama sombras.
// Ela é de madeira: o fogo machuca mais (ver FRACA_FOGO).
// O corpo é feito de gomos que seguem o caminho por onde a cabeça passou: por isso ela serpenteia.

import * as THREE from '../vendor/three.module.min.js';
import { cobraModelo } from './modelos.js';
import { girarPara, rnd, suave, lerp } from './util.js';
import { som } from './som.js';
import { cores } from './efeitos.js';

const RAIO_CABECADA = 6.5;
const VIDA = 900;
const FRACA_FOGO = 1.6;  // o fogo tira 60% a mais (decisão do time: a cobra é fraca contra fogo)
const RAIO_CAB = 1.3;   // tamanho da cabeça para acertar e para bater nas colunas
const DIST_CAB = 1.2;   // da cabeça até o primeiro gomo
const ESP = 0.9;        // distância entre os gomos
const PASSO_RASTRO = 0.3;

function matAviso(opac) {
  return new THREE.MeshBasicMaterial({
    color: '#ff2a1a', transparent: true, opacity: opac, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
}

const P = new THREE.Vector3();
const T = new THREE.Vector3();

export class CobraDeMadeira {
  constructor(cena, jogo, x, z) {
    this.cena = cena;
    this.jogo = jogo;
    const m = cobraModelo();
    this.grupo = m.grupo;
    this.cabeca = m.cabeca;
    this.mandibula = m.mandibula;
    this.gomos = m.gomos;
    this.raios = m.raios;
    this.mats = m.mats;
    cena.add(this.grupo);
    this.pos = new THREE.Vector3(x, 0, z);   // a cabeça, no chão
    this.casa = new THREE.Vector3(x, 0, z);
    this.ant = new THREE.Vector3();
    this.dirI = new THREE.Vector3();
    this.raio = RAIO_CAB;
    this.ehChefe = true;
    this.vidaMax = VIDA;
    this.gomosPos = this.gomos.map(() => new THREE.Vector3());
    this.comprimento = DIST_CAB + this.gomos.length * ESP + 1.5;
    this.ponto = { x: 0, z: 0, r: 0 };

    // Avisos no chão
    const anel = new THREE.Group();
    const g1 = new THREE.RingGeometry(0.9, 1, 48); g1.rotateX(-Math.PI / 2);
    const g2 = new THREE.CircleGeometry(1, 48); g2.rotateX(-Math.PI / 2);
    anel.add(new THREE.Mesh(g1, matAviso(0.8)), new THREE.Mesh(g2, matAviso(0.18)));
    anel.position.y = 0.08;
    anel.visible = false;
    cena.add(anel);
    this.anel = anel;

    const gl = new THREE.PlaneGeometry(3.0, 24); gl.rotateX(-Math.PI / 2); gl.translate(0, 0, 12);
    this.linha = new THREE.Mesh(gl, matAviso(0.3));
    this.linha.position.y = 0.08;
    this.linha.visible = false;
    cena.add(this.linha);

    this.sementes = [];
    this.pedacos = [];
    this.geoSemente = new THREE.OctahedronGeometry(0.55, 0);
    this.geoMarca = new THREE.RingGeometry(1.1, 1.5, 32); this.geoMarca.rotateX(-Math.PI / 2);
    this.reiniciar();
  }

  reiniciar() {
    for (const pd of this.pedacos) this.cena.remove(pd.me);
    this.pedacos = [];
    for (const r of this.sementes) { this.cena.remove(r.me); this.cena.remove(r.marca); }
    this.sementes = [];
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
    this.queimaT = 0;
    this.avisouFogo = false;
    this.danoMult = 1;
    this.escolhaT = 1;
    this.anel.visible = false;
    this.linha.visible = false;
    this.grupo.visible = true;
    this.mats.matOlho.emissiveIntensity = 0.4;
    this.mats.matCristal.emissiveIntensity = 0.5;
    // pose: erg = quanto a cabeça está erguida, boca aberta (0 a 1), incl = cabeça olhando para baixo
    this.pose = { erg: -0.35, boca: 0, incl: 0.15, balanco: 0 };
    this.atual = { ...this.pose };
    this.ondaFase = 0;
    this.ondaAmp = 0;
    this.enrolar();
    this.posicionar(0);
  }

  // O corpo começa enrolado em espiral atrás da cabeça, dormindo.
  enrolar() {
    this.rastro = [];
    const cx = this.casa.x, cz = this.casa.z - 1.6;
    let a = Math.PI / 2, len = 0;
    while (len < this.comprimento + 2) {
      const r = 1.6 + 0.28 * (a - Math.PI / 2);
      a += PASSO_RASTRO / r;
      len += PASSO_RASTRO;
      this.rastro.push({ x: cx + Math.cos(a) * (1.6 + 0.28 * (a - Math.PI / 2)), z: cz + Math.sin(a) * (1.6 + 0.28 * (a - Math.PI / 2)) });
    }
  }

  destruir() {
    for (const pd of this.pedacos) this.cena.remove(pd.me);
    for (const r of this.sementes) { this.cena.remove(r.me); this.cena.remove(r.marca); }
    this.cena.remove(this.grupo, this.anel, this.linha);
  }

  atingivel() {
    return !['dormindo', 'acordando', 'morrendo', 'morto'].includes(this.estado);
  }

  ativo() { return this.estado !== 'dormindo' && this.estado !== 'morto'; }

  acordar() {
    if (this.estado !== 'dormindo') return;
    this.estado = 'acordando';
    this.t = 0;
    som('silvo');
    this.jogo.cam.tremer(0.5);
  }

  mudar(estado) {
    this.estado = estado;
    this.t = 0;
  }

  escolherAtaque(dist) {
    const r = Math.random();
    // se o herói está voando, a Cobra prefere cuspir sementes nele
    if (this.jogo.heroi.voando && r < 0.75) this.mudar('cuspe');
    else if (dist < 7.5) this.mudar(r < 0.6 ? 'cabecadaPrep' : 'botePrep');
    else this.mudar(r < 0.5 ? 'botePrep' : 'cuspe');
    this.lancou = false;
    if (this.estado === 'cabecadaPrep') this.anel.visible = true;
    if (this.estado === 'botePrep') som('silvo');
  }

  // Ponto do caminho que fica a "d" de distância da cabeça (P) e a direção para a cabeça (T).
  pontoNoRastro(d) {
    let ax = this.pos.x, az = this.pos.z, falta = d;
    for (let i = 0; i < this.rastro.length; i++) {
      const b = this.rastro[i];
      const seg = Math.hypot(b.x - ax, b.z - az);
      if (seg > 0.0001) {
        if (falta <= seg) {
          const k = falta / seg;
          P.set(ax + (b.x - ax) * k, 0, az + (b.z - az) * k);
          T.set(ax - b.x, 0, az - b.z).divideScalar(seg);
          return;
        }
        falta -= seg;
      }
      ax = b.x; az = b.z;
    }
    // caminho curto demais: continua reto para trás
    const u = this.rastro[this.rastro.length - 1];
    const v = this.rastro[this.rastro.length - 2] || this.pos;
    T.set(v.x - u.x, 0, v.z - u.z);
    if (T.lengthSq() < 1e-6) T.set(Math.sin(this.ang), 0, Math.cos(this.ang));
    T.normalize();
    P.set(u.x - T.x * falta, 0, u.z - T.z * falta);
  }

  atualizarRastro() {
    const r0 = this.rastro[0];
    if (!r0 || Math.hypot(this.pos.x - r0.x, this.pos.z - r0.z) > PASSO_RASTRO) {
      this.rastro.unshift({ x: this.pos.x, z: this.pos.z });
    }
    let ax = this.pos.x, az = this.pos.z, len = 0;
    for (let i = 0; i < this.rastro.length; i++) {
      len += Math.hypot(this.rastro[i].x - ax, this.rastro[i].z - az);
      ax = this.rastro[i].x; az = this.rastro[i].z;
      if (len > this.comprimento + 2) { this.rastro.length = i + 1; break; }
    }
  }

  // Coloca a cabeça e cada gomo do corpo no lugar.
  posicionar(dt) {
    const a = this.atual;
    const hy = 1.0 + a.erg;
    const cab = this.cabeca;
    cab.position.set(this.pos.x, hy, this.pos.z);
    cab.rotation.set(a.incl, this.ang, a.balanco);
    this.mandibula.rotation.x = a.boca * 0.75;

    const respira = this.estado === 'dormindo' ? Math.sin(this.t * 1.6) * 0.05 : 0;
    let px = this.pos.x, py = hy - 0.1, pz = this.pos.z;
    for (let i = 0; i < this.gomos.length; i++) {
      const d = DIST_CAB + i * ESP;
      this.pontoNoRastro(d);
      const onda = Math.sin(this.ondaFase - i * 0.55) * this.ondaAmp * Math.min(1, i / 3);
      const r = this.raios[i];
      const pesc = Math.max(0, 1 - d / 6);
      const y = r + respira + (hy - 1.0) * Math.pow(pesc, 1.4) * 0.95;
      const x = P.x + T.z * onda, z = P.z - T.x * onda;
      const g = this.gomos[i];
      g.position.set(x, y, z);
      g.lookAt(px, py, pz);
      this.gomosPos[i].set(x, y, z);
      px = x; py = y; pz = z;
    }
  }

  // Ponto da cobra mais perto de quem ataca (a cabeça ou um gomo do corpo).
  pontoPerto(origem) {
    const o = this.ponto;
    let md = Math.hypot(origem.x - this.pos.x, origem.z - this.pos.z) - RAIO_CAB;
    o.x = this.pos.x; o.z = this.pos.z; o.r = RAIO_CAB;
    for (let i = 0; i < this.gomosPos.length; i++) {
      const g = this.gomosPos[i];
      const r = this.raios[i] + 0.15;
      const d = Math.hypot(origem.x - g.x, origem.z - g.z) - r;
      if (d < md) { md = d; o.x = g.x; o.z = g.z; o.r = r; }
    }
    return o;
  }

  atualizar(dt, heroi) {
    const j = this.jogo;
    this.t += dt;
    this.flash = Math.max(0, this.flash - dt);
    const f = this.flash * 6;
    // pegando fogo: a madeira fica alaranjada e solta chamas
    this.queimaT = Math.max(0, this.queimaT - dt);
    const q = this.queimaT;
    this.mats.madeira.emissive.setRGB(f + q * 0.9, f + q * 0.3, f);
    this.mats.madeira2.emissive.setRGB(f + q * 0.9, f + q * 0.3, f);
    if (q > 0 && this.estado !== 'morto' && Math.random() < 0.7) {
      const g = Math.random() < 0.3 ? this.pos : this.gomosPos[Math.floor(Math.random() * this.gomosPos.length)];
      j.efeitos.chama({ x: g.x + rnd(-0.4, 0.4), y: (g.y || 0) + 0.9, z: g.z + rnd(-0.4, 0.4) }, 0.9);
    }
    this.atualizarSementes(dt, heroi);
    if (this.estado === 'morto') { this.atualizarPedacos(dt); return; }

    const dx = heroi.pos.x - this.pos.x, dz = heroi.pos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const angHeroi = Math.atan2(dx, dz);
    const rapido = this.fase === 2 ? 1.25 : 1;
    // tempo de preparo dos ataques (na fase 2 fica um pouco mais rápido)
    const prep = this.fase === 2 ? 0.8 : 1;
    const a = this.pose;
    this.ant.copy(this.pos);
    let usarResolver = true;
    let velPose = 10;
    let ondaAlvo = 0;

    // pose padrão: cabeça um pouco erguida, olhando o herói
    Object.assign(a, { erg: 0.7 + Math.sin(this.t * 2.2) * 0.12, boca: 0.1, incl: 0.12, balanco: 0 });

    switch (this.estado) {
      case 'dormindo': {
        Object.assign(a, { erg: -0.35, boca: 0, incl: 0.15 });
        this.mats.matOlho.emissiveIntensity = 0.3 + Math.sin(this.t * 1.5) * 0.15;
        usarResolver = false;
        break;
      }
      case 'acordando': {
        const k = Math.min(1, this.t / 1.6);
        Object.assign(a, { erg: -0.35 + 2.6 * k, boca: k > 0.6 ? 0.9 : 0, incl: 0.15 - 0.45 * k });
        velPose = 5;
        this.mats.matOlho.emissiveIntensity = 0.4 + k * 2.6;
        this.mats.matCristal.emissiveIntensity = 0.5 + k * 1.2;
        if (Math.random() < 0.3) j.efeitos.brilho({ x: this.pos.x, y: 2.5, z: this.pos.z }, 2, cores.roxo, cores.roxoEsc, 3);
        if (this.t > 1.6) { this.mudar('andar'); this.escolhaT = 1; }
        break;
      }
      case 'andar': {
        this.ang = girarPara(this.ang, angHeroi, 2.4 * dt);
        if (dist > 3.6) {
          this.pos.x += Math.sin(this.ang) * 3.0 * rapido * dt;
          this.pos.z += Math.cos(this.ang) * 3.0 * rapido * dt;
          ondaAlvo = 0.5;
          this.ondaFase += dt * 6 * rapido;
        }
        this.escolhaT -= dt;
        if (this.escolhaT <= 0 && heroi.vida > 0) this.escolherAtaque(dist);
        break;
      }
      case 'cabecadaPrep': {
        // ergue a cabeça bem alto... e bate no chão
        const dur = 1.45 * prep;
        const k = Math.min(1, this.t / dur);
        if (k < 0.85) { Object.assign(a, { erg: 3.4 * (k / 0.85), boca: 0.7, incl: -0.25 }); velPose = 6; }
        else { Object.assign(a, { erg: -0.4, boca: 0.2, incl: 0.55 }); velPose = 30; }
        this.anel.position.set(this.pos.x, 0.08, this.pos.z);
        this.anel.scale.setScalar(Math.max(0.01, RAIO_CABECADA * k));
        if (this.t > dur) {
          this.mudar('cabecada');
          this.anel.visible = false;
          som('pisao');
          j.cam.tremer(0.9);
          j.efeitos.poeira(this.pos, RAIO_CABECADA, 36);
          this.lascas(this.pos, 16);
          // quem pula na hora certa escapa da cabeçada
          if (dist < RAIO_CABECADA + heroi.raio && heroi.pos.y < 0.9) heroi.tomarDano(2, this.pos, 'chefe');
        }
        break;
      }
      case 'cabecada': {
        Object.assign(a, { erg: -0.35, boca: 0, incl: 0.5 });
        velPose = 4;
        if (this.t > 0.95) { this.mudar('andar'); this.escolhaT = 1.1 * prep; }
        break;
      }
      case 'botePrep': {
        // se encolhe em "S", com a boca aberta, mirando no herói
        const dur = 1.3 * prep;
        if (this.t < dur * 0.7) this.ang = girarPara(this.ang, angHeroi, 5 * dt);
        this.dirI.set(Math.sin(this.ang), 0, Math.cos(this.ang));
        this.linha.visible = true;
        this.linha.position.set(this.pos.x, 0.08, this.pos.z);
        this.linha.rotation.y = this.ang;
        this.linha.material.opacity = 0.2 + Math.sin(this.t * 30) * 0.1;
        Object.assign(a, { erg: 1.3, boca: 1, incl: 0.05, balanco: Math.sin(this.t * 25) * 0.05 });
        ondaAlvo = 0.9;
        this.ondaFase += dt * 2;
        if (this.t > dur) {
          this.mudar('bote');
          this.linha.visible = false;
          this.acertouI = false;
          this.percorrido = 0;
          som('investida');
        }
        break;
      }
      case 'bote': {
        usarResolver = false;
        const passo = 17 * rapido * dt;
        const ix = this.pos.x + this.dirI.x * passo, iz = this.pos.z + this.dirI.z * passo;
        this.pos.x = ix; this.pos.z = iz;
        j.mundo.resolver(this.pos, RAIO_CAB, this.ant);
        const desvio = Math.hypot(this.pos.x - ix, this.pos.z - iz);
        this.percorrido += passo;
        this.ondaFase += dt * 14;
        ondaAlvo = 0.35;
        Object.assign(a, { erg: 0.4, boca: this.acertouI ? 0 : 1, incl: 0.1 });
        velPose = 20;
        if (Math.random() < 0.5) j.efeitos.poeira(this.pos, 1, 2);
        if (!this.acertouI && dist < RAIO_CAB + heroi.raio + 0.5 && heroi.pos.y < 2.4) {
          if (heroi.tomarDano(2, this.pos, 'chefe')) {
            heroi.empurrao.addScaledVector(this.dirI, 10);
          }
          this.acertouI = true;
        }
        if (desvio > passo * 0.5 && this.t > 0.08) {
          this.mudar('atordoado');
          this.danoMult = 1.6;
          som('madeira');
          j.cam.tremer(0.7);
          j.efeitos.poeira(this.pos, 2.5, 20);
          this.lascas(this.pos, 12);
          j.aviso('Ela ficou tonta! Ataque agora!', 1.8);
        } else if (this.percorrido > 22 || this.t > 1.6) {
          this.mudar('andar');
          this.escolhaT = 1.0 * prep;
        }
        break;
      }
      case 'atordoado': {
        Object.assign(a, { erg: -0.3, boca: 0.5, incl: 0.45, balanco: Math.sin(this.t * 6) * 0.3 });
        this.mats.matOlho.emissiveIntensity = 0.6;
        if (Math.random() < dt * 8) {
          const ang = this.t * 5;
          j.efeitos.part(j.efeitos.luz, this.pos.x + Math.cos(ang) * 1.1, 2.6, this.pos.z + Math.sin(ang) * 1.1, 0, 0.3, 0, 0.5, 0.35, 0.1, cores.ouro, cores.laranja);
        }
        if (this.t > 2.6) {
          this.danoMult = 1;
          this.mats.matOlho.emissiveIntensity = 3;
          this.mudar('andar');
          this.escolhaT = 0.6;
        }
        break;
      }
      case 'cuspe': {
        this.ang = girarPara(this.ang, angHeroi, 3 * dt);
        const k = Math.min(1, this.t / 0.9);
        Object.assign(a, { erg: 0.7 + 1.9 * k, boca: k, incl: -0.35 * k });
        if (this.t > 0.9 && !this.lancou) {
          this.lancou = true;
          const n = this.fase === 2 ? 5 : 3;
          for (let i = 0; i < n; i++) {
            const alvo = i === 0
              ? new THREE.Vector3(heroi.pos.x, 0, heroi.pos.z)
              : new THREE.Vector3(heroi.pos.x + rnd(-4, 4), 0, heroi.pos.z + rnd(-4, 4));
            this.cuspirSemente(alvo, 1.3 + i * 0.15);
          }
          som('investida');
        }
        if (this.t > 0.9) Object.assign(a, { erg: 2.2, boca: 0.3, incl: 0.3 });
        if (this.t > 1.6) { this.mudar('andar'); this.escolhaT = 1.2 * prep; }
        break;
      }
      case 'rugido': {
        // silva bem alto e chama as sombras
        Object.assign(a, { erg: 3.0, boca: 1, incl: -0.45, balanco: Math.sin(this.t * 20) * 0.08 });
        if (Math.random() < 0.5) j.efeitos.brilho({ x: this.pos.x, y: 4, z: this.pos.z }, 3, cores.roxo, cores.roxoEsc, 5);
        if (!this.invocou && this.t > 0.6) {
          this.invocou = true;
          j.invocarSombras();
        }
        if (this.t > 1.6) { this.mudar('andar'); this.escolhaT = 0.8; }
        break;
      }
      case 'morrendo': {
        usarResolver = false;
        Object.assign(a, { erg: 1.4 + Math.sin(this.t * 9) * 1.1, boca: 1, incl: -0.2, balanco: Math.sin(this.t * 13) * 0.35 });
        ondaAlvo = 1.0;
        this.ondaFase += dt * 14;
        if (Math.random() < 0.6) {
          const g = this.gomosPos[(Math.random() * this.gomosPos.length) | 0];
          j.efeitos.brilho({ x: g.x + rnd(-0.6, 0.6), y: g.y + rnd(0, 1), z: g.z + rnd(-0.6, 0.6) }, 2, cores.roxo, cores.roxoEsc, 4, 0.4);
        }
        this.mats.matCristal.emissiveIntensity = 1.5 + Math.sin(this.t * 30) * 1.2;
        if (this.t > 2.4) this.desmoronar();
        break;
      }
      default: break;
    }

    if (usarResolver) j.mundo.resolver(this.pos, RAIO_CAB, this.ant);
    this.atualizarRastro();
    const k = suave(velPose, dt);
    for (const c in a) this.atual[c] = lerp(this.atual[c], a[c], k);
    this.ondaAmp = lerp(this.ondaAmp, ondaAlvo, suave(4, dt));
    if (this.estado === 'morto') return;
    this.posicionar(dt);

    if (this.estado !== 'morrendo') this.empurrarHeroi(heroi);
  }

  // O herói não atravessa a cabeça nem o corpo (mas voando passa por cima).
  empurrarHeroi(heroi) {
    if (heroi.pos.y > 1.8) return;
    let empurrou = false;
    for (let i = -1; i < this.gomosPos.length; i++) {
      const c = i < 0 ? this.pos : this.gomosPos[i];
      const r = i < 0 ? RAIO_CAB * 0.85 : this.raios[i];
      if (i < 0 && this.atual.erg > 1.6) continue;  // cabeça erguida: dá para passar por baixo
      const hx = heroi.pos.x - c.x, hz = heroi.pos.z - c.z;
      const hd = Math.hypot(hx, hz);
      const min = r + heroi.raio;
      if (hd < min && hd > 0.001) {
        heroi.pos.x = c.x + (hx / hd) * min;
        heroi.pos.z = c.z + (hz / hd) * min;
        empurrou = true;
      }
    }
    if (empurrou) this.jogo.mundo.resolver(heroi.pos, heroi.raio, heroi.ant);
  }

  // Lascas de madeira voando
  lascas(pos, n) {
    const j = this.jogo;
    j.efeitos.part(j.efeitos.solido, pos.x, 0.5, pos.z, 0, 5, 0, 0.7, 0.6, 0.12, cores.madeira, cores.madeiraEsc, n);
  }

  cuspirSemente(alvo, dur) {
    const me = new THREE.Mesh(this.geoSemente, this.mats.semente);
    me.castShadow = true;
    me.scale.set(0.8, 1.3, 0.8);
    const hy = 1.0 + this.atual.erg;
    const ini = new THREE.Vector3(this.pos.x + Math.sin(this.ang) * 1.6, hy + 0.2, this.pos.z + Math.cos(this.ang) * 1.6);
    me.position.copy(ini);
    const marca = new THREE.Mesh(this.geoMarca, matAviso(0.75));
    marca.position.set(alvo.x, 0.09, alvo.z);
    this.cena.add(me, marca);
    this.sementes.push({ me, marca, ini, fim: alvo, t: 0, dur });
  }

  atualizarSementes(dt, heroi) {
    const j = this.jogo;
    this.sementes = this.sementes.filter((r) => {
      r.t += dt;
      const k = Math.min(1, r.t / r.dur);
      r.me.position.set(lerp(r.ini.x, r.fim.x, k), lerp(r.ini.y, 0.6, k) + Math.sin(Math.PI * k) * 6, lerp(r.ini.z, r.fim.z, k));
      r.me.rotation.x += dt * 6;
      r.me.rotation.y += dt * 4;
      r.marca.scale.setScalar(0.6 + k * 0.4);
      if (k >= 1) {
        this.cena.remove(r.me);
        this.cena.remove(r.marca);
        j.efeitos.poeira(r.fim, 1.5, 12);
        j.efeitos.part(j.efeitos.solido, r.fim.x, 0.5, r.fim.z, 0, 4, 0, 0.6, 0.6, 0.1, cores.madeira, cores.folha, 14);
        som('madeira');
        j.cam.tremer(0.25);
        // as sementes acertam até quem está voando baixo
        if (Math.hypot(heroi.pos.x - r.fim.x, heroi.pos.z - r.fim.z) < 1.5 + heroi.raio && heroi.pos.y < 4.6) heroi.tomarDano(1, r.fim, 'chefe');
        return false;
      }
      return true;
    });
  }

  receberDano(n, origem, tipo) {
    if (!this.atingivel()) return;
    if (tipo === 'fogo') {
      n *= FRACA_FOGO;
      this.queimaT = 1;
      if (!this.avisouFogo) {
        this.avisouFogo = true;
        this.jogo.aviso('A Cobra é de madeira: o fogo machuca muito!', 2.6);
      }
    }
    this.vida -= n * this.danoMult;
    this.flash = Math.max(this.flash, n >= 15 ? 0.1 : 0.04);
    if (this.vida <= VIDA / 2 && !this.invocou && this.estado !== 'rugido' && this.vida > 0) {
      this.fase = 2;
      this.anel.visible = false;
      this.linha.visible = false;
      this.mudar('rugido');
      som('silvo');
      this.jogo.cam.tremer(0.8);
      this.mats.matCristal.emissiveIntensity = 2;
    }
    if (this.vida <= 0) {
      this.vida = 0;
      this.anel.visible = false;
      this.linha.visible = false;
      this.casaMorte = this.pos.clone();
      this.mudar('morrendo');
      som('silvo');
      this.jogo.aoChefeCair();
    }
  }

  // Quando é vencida, a madeira corrompida se solta em pedaços.
  desmoronar() {
    const j = this.jogo;
    this.estado = 'morto';
    this.grupo.updateMatrixWorld(true);
    const malhas = [];
    this.grupo.traverse((o) => { if (o.isMesh) malhas.push(o); });
    for (const me of malhas) {
      this.cena.attach(me);
      const dx = me.position.x - this.casaMorte.x, dz = me.position.z - this.casaMorte.z;
      const d = Math.hypot(dx, dz) || 1;
      this.pedacos.push({
        me, t: 0,
        v: new THREE.Vector3((dx / d) * rnd(1, 4), rnd(3, 7), (dz / d) * rnd(1, 4)),
        w: new THREE.Vector3(rnd(-4, 4), rnd(-4, 4), rnd(-4, 4)),
      });
    }
    this.cena.remove(this.grupo);
    j.efeitos.brilho({ x: this.casaMorte.x, y: 2.5, z: this.casaMorte.z }, 80, cores.roxo, cores.roxoEsc, 9, 0.5);
    j.efeitos.fumaca({ x: this.casaMorte.x, y: 1, z: this.casaMorte.z }, 30, cores.poeira, cores.poeiraEsc, 1.4);
    for (const g of this.gomosPos) {
      if (Math.random() < 0.5) j.efeitos.part(j.efeitos.solido, g.x, g.y, g.z, 0, 4, 0, 0.8, 0.5, 0.1, cores.folha, cores.madeira, 4);
    }
    j.cam.tremer(1.2);
    som('pisao');
    som('madeira');
    j.aoChefeDesmoronar(this.casaMorte);
  }

  atualizarPedacos(dt) {
    this.pedacos = this.pedacos.filter((pd) => {
      pd.t += dt;
      const me = pd.me;
      if (pd.t < 3) {
        pd.v.y -= 20 * dt;
        me.position.addScaledVector(pd.v, dt);
        if (me.position.y < 0.3) {
          me.position.y = 0.3;
          pd.v.multiplyScalar(0.45);
          pd.v.y = Math.abs(pd.v.y) * 0.3;
          pd.w.multiplyScalar(0.6);
        }
        me.rotation.x += pd.w.x * dt;
        me.rotation.y += pd.w.y * dt;
        me.rotation.z += pd.w.z * dt;
      } else {
        me.position.y -= dt * 0.6;
      }
      if (pd.t > 6) { this.cena.remove(me); return false; }
      return true;
    });
  }
}
