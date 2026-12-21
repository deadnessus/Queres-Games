// Monstros novos do Mundo 2 (ideia do time):
// - Mini Golem de Magma: lento e forte. Ergue os punhos (círculo vermelho no chão) e soca o chão:
//   saia do círculo ou pule na hora do soco. O fogo machuca pouco; a água machuca mais.
// - Sombra Queimada: uma sombra do Anti-Herói pegando fogo. É mais rápida que a sombra comum e,
//   quando cai, EXPLODE depois de um instante (círculo vermelho): saia de perto!

import * as THREE from '../vendor/three.module.min.js';
import { miniGolemModelo } from './modelos.js';
import { Sombra } from './personagens.js';
import { girarPara, rnd } from './util.js';
import { som } from './som.js';
import { cores } from './efeitos.js';

const geoAnel = new THREE.RingGeometry(0.9, 1, 36);
geoAnel.rotateX(-Math.PI / 2);
const geoDisco = new THREE.CircleGeometry(1, 36);
geoDisco.rotateX(-Math.PI / 2);
function matAviso(opac) {
  return new THREE.MeshBasicMaterial({
    color: '#ff2a1a', transparent: true, opacity: opac, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
}
function anelAviso(cena, raio) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geoAnel, matAviso(0.8)), new THREE.Mesh(geoDisco, matAviso(0.16)));
  g.scale.setScalar(raio);
  g.visible = false;
  cena.add(g);
  return g;
}
function estrelinhas(j, pos, alt, fase) {
  if (Math.random() < 0.4) {
    const a = fase * 7;
    j.efeitos.part(j.efeitos.luz, pos.x + Math.cos(a) * 0.6, alt, pos.z + Math.sin(a) * 0.6, 0, 0.2, 0, 0.35, 0.26, 0.05, cores.ouro, cores.branco);
  }
}

// ======================= MINI GOLEM DE MAGMA =======================
const MINI = { vida: 150, raioSoco: 3, preparo: 0.85, veloc: 2.3, fogo: 0.4, agua: 1.8 };
let avisouFogoMini = false;

export class MiniGolem {
  constructor(cena, jogo, x, z, grupoId) {
    this.jogo = jogo;
    this.cena = cena;
    const m = miniGolemModelo();
    Object.assign(this, { grupo: m.grupo, corpo: m.corpo, cabeca: m.cabeca, pernas: m.pernas, bracos: m.bracos, nucleo: m.nucleo, mats: m.mats });
    this.mats.rocha.emissive.set('#ff3a00');
    this.mats.rocha.emissiveIntensity = 0;
    cena.add(this.grupo);
    this.pos = this.grupo.position;
    this.pos.set(x, -2.4, z);
    this.casa = { x, z };
    this.ant = new THREE.Vector3(x, 0, z);
    this.empurrao = new THREE.Vector3();
    this.grupoId = grupoId;
    this.raio = 1.0;
    this.vida = MINI.vida;
    this.estado = 'surgindo';
    this.t = 0;
    this.cd = rnd(1.0, 2.0);
    this.ang = rnd(0, 6.28);
    this.fase = rnd(0, 6);
    this.flash = 0;
    this.erguer = 0;
    this.tontoT = 0;
    this.ehChefe = false;
    this.anel = anelAviso(cena, MINI.raioSoco);
    som('surgir');
  }

  atingivel() { return this.estado !== 'morto' && this.estado !== 'surgindo'; }

  mudar(e) { this.estado = e; this.t = 0; }

  voltarParaCasa() {
    if (this.estado === 'morto') return;
    this.pos.set(this.casa.x, 0, this.casa.z);
    this.ant.copy(this.pos);
    this.anel.visible = false;
    this.erguer = 0;
    this.cd = 2;
    this.mudar('andar');
  }

  // Rugido do Dragão: fica tonto um tempo, sem socar
  atordoar(seg) {
    if (!this.atingivel()) return;
    this.tontoT = seg;
    this.anel.visible = false;
    this.erguer = 0;
    this.cd = Math.max(this.cd, 1.2);
    this.mudar('andar');
  }

  atualizar(dt, heroi, outras) {
    if (this.estado === 'morto') return;
    const j = this.jogo;
    this.t += dt;
    this.fase += dt;
    this.flash = Math.max(0, this.flash - dt);
    this.mats.rocha.emissiveIntensity = this.flash * 6;
    this.mats.brilho.emissiveIntensity = 1.4 + this.erguer * 1.6 + this.flash * 6;

    if (this.estado === 'surgindo') {
      const k = Math.min(1, this.t / 1.2);
      this.pos.y = -2.4 + k * 2.4;
      if (Math.random() < 0.6) j.efeitos.part(j.efeitos.luz, this.pos.x + rnd(-1, 1), 0.3, this.pos.z + rnd(-1, 1), 0, rnd(2, 4), 0, 0.45, 0.4, 0.05, cores.fogoA, cores.fogoB, 6);
      if (this.t > 1.2) { this.pos.y = 0; this.mudar('andar'); }
      this.grupo.rotation.y = this.ang;
      return;
    }

    this.ant.copy(this.pos);
    const dx = heroi.pos.x - this.pos.x, dz = heroi.pos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const vivo = heroi.vida > 0;
    let anda = 0;

    if (this.tontoT > 0) {
      this.tontoT -= dt;
      estrelinhas(j, this.pos, 3.0, this.fase);
    } else {
      switch (this.estado) {
        case 'andar':
          this.cd -= dt;
          if (vivo && dist < 30) {
            this.ang = girarPara(this.ang, Math.atan2(dx, dz), 5 * dt);
            if (dist > 2.0) {
              this.pos.x += (dx / dist) * MINI.veloc * dt;
              this.pos.z += (dz / dist) * MINI.veloc * dt;
              anda = 1;
            }
            if (dist < MINI.raioSoco + 0.4 && this.cd <= 0) {
              this.mudar('socoPrep');
              this.anel.visible = true;
            }
          }
          break;
        case 'socoPrep': {
          this.erguer = Math.min(1, this.t / MINI.preparo);
          this.anel.position.set(this.pos.x, 0.08, this.pos.z);
          this.anel.children[1].material.opacity = 0.12 + this.erguer * 0.25;
          if (this.t > MINI.preparo) {
            this.mudar('soco');
            this.anel.visible = false;
            som('pisao');
            j.cam.tremer(0.45);
            j.efeitos.poeira(this.pos, MINI.raioSoco, 22);
            j.efeitos.faiscas({ x: this.pos.x + Math.sin(this.ang) * 1.2, y: 0.3, z: this.pos.z + Math.cos(this.ang) * 1.2 }, 18, cores.fogoA, cores.fogoB, 6, 0.3);
            // quem pula na hora certa escapa do soco
            if (dist < MINI.raioSoco + heroi.raio && heroi.pos.y < 0.9) heroi.tomarDano(1, this.pos);
          }
          break;
        }
        case 'soco':
          this.erguer = Math.max(-0.35, -this.t * 6);
          if (this.t > 0.9) { this.erguer = 0; this.cd = rnd(1.6, 2.4); this.mudar('andar'); }
          break;
        default: break;
      }
    }

    // não ficar um em cima do outro
    for (const o of outras) {
      if (o === this || o.estado === 'morto') continue;
      const ox = this.pos.x - o.pos.x, oz = this.pos.z - o.pos.z;
      const d = Math.hypot(ox, oz);
      const min = this.raio + (o.raio || 0.6) + 0.2;
      if (d < min && d > 0.001) {
        this.pos.x += (ox / d) * (min - d) * 0.5;
        this.pos.z += (oz / d) * (min - d) * 0.5;
      }
    }
    // é pesado: o empurrão leva só metade
    this.pos.addScaledVector(this.empurrao, dt * 0.5);
    this.empurrao.multiplyScalar(Math.exp(-6 * dt));
    j.mundo.resolver(this.pos, this.raio, this.ant);

    // animação
    const passo = Math.sin(this.fase * 7) * anda;
    this.pernas[0].rotation.x = passo * 0.5;
    this.pernas[1].rotation.x = -passo * 0.5;
    const e = this.erguer;
    for (const b of this.bracos) b.rotation.x = e > 0 ? -e * 2.7 : -e * 1.5 - passo * 0.4 * (b === this.bracos[0] ? 1 : -1);
    this.corpo.rotation.x = e > 0 ? -e * 0.15 : -e * 0.6;
    this.corpo.rotation.z = this.tontoT > 0 ? Math.sin(this.fase * 8) * 0.12 : 0;
    this.corpo.position.y = 0.8 + Math.abs(Math.sin(this.fase * 7)) * 0.06 * anda;
    this.nucleo.scale.setScalar(1 + Math.sin(this.fase * 5) * 0.12 + e * 0.3);
    this.grupo.rotation.y = this.ang;
  }

  receberDano(n, origem, tipo) {
    if (!this.atingivel()) return;
    let k = 1;
    if (tipo === 'fogo') {
      k = MINI.fogo;
      if (!avisouFogoMini) {
        avisouFogoMini = true;
        this.jogo.aviso('O Mini Golem é de magma: o fogo machuca pouco. Use a garra, a espada ou a água!', 3.2);
      }
    } else if (tipo === 'agua') {
      k = MINI.agua;
      this.jogo.efeitos.fumaca({ x: this.pos.x, y: 1.4, z: this.pos.z }, 3, cores.branco, cores.fumacaClara, 0.7);
    }
    const dano = n * k;
    this.vida -= dano;
    this.flash = Math.max(this.flash, dano >= 10 ? 0.12 : 0.03);
    if (dano >= 10) {
      const dx = this.pos.x - origem.x, dz = this.pos.z - origem.z;
      const d = Math.hypot(dx, dz) || 1;
      this.empurrao.set((dx / d) * 5, 0, (dz / d) * 5);
    }
    if (this.vida <= 0) this.morrer();
  }

  morrer() {
    this.estado = 'morto';
    const j = this.jogo;
    const c = { x: this.pos.x, y: 1.2, z: this.pos.z };
    j.efeitos.faiscas(c, 30, cores.fogoA, cores.fogoB, 6, 0.3);
    j.efeitos.fumaca(c, 12);
    for (let i = 0; i < 14; i++) {
      j.efeitos.part(j.efeitos.solido, c.x + rnd(-0.6, 0.6), c.y + rnd(0, 1), c.z + rnd(-0.6, 0.6), rnd(-4, 4), rnd(3, 7), rnd(-4, 4), 1.1, 0.4, 0.3, cores.pedra, cores.fumaca, -18, 0, 0.15);
    }
    som('pedra');
    j.cam.tremer(0.3);
    this.remover(true);
    j.aoMorrerSombra(this);
  }

  // Tira da cena (sem contar como vencido).
  remover(jaMorto = false) {
    if (this.estado === 'morto' && !jaMorto) return;
    this.estado = 'morto';
    this.cena.remove(this.grupo, this.anel);
    for (const m of Object.values(this.mats)) m.dispose();
  }
}

// ======================= SOMBRA QUEIMADA =======================
const QUEIMADA = { vida: 50, veloc: 4.8, fogo: 0.3, agua: 2, raioExplosao: 2.6, pavio: 0.9 };
let avisouFogoQueimada = false;

export class SombraQueimada extends Sombra {
  constructor(cena, jogo, x, z, grupoId) {
    super(cena, jogo, x, z, grupoId);
    this.matCorpo.color.set('#2a1208');
    this.matCorpo.emissive.set('#ff4a00');
    this.matOlho.color.set('#fff1a0');
    this.matOlho.emissive.set('#ffb000');
    this.vida = QUEIMADA.vida;
    this.veloc = QUEIMADA.veloc;
    this.anel = anelAviso(cena, QUEIMADA.raioExplosao);
  }

  atingivel() { return super.atingivel() && this.estado !== 'explodindo'; }

  atualizar(dt, heroi, outras) {
    if (this.estado === 'explodindo') {
      // o pavio: pisca, incha e solta fogo antes de explodir
      this.t += dt;
      const k = this.t / QUEIMADA.pavio;
      this.corpo.scale.setScalar(1 + k * 0.45);
      this.matCorpo.emissiveIntensity = 1 + (Math.sin(this.t * 40) > 0 ? 3 : 0);
      this.anel.position.set(this.pos.x, 0.08, this.pos.z);
      this.anel.children[1].material.opacity = 0.15 + k * 0.3;
      if (Math.random() < 0.8) this.jogo.efeitos.chama({ x: this.pos.x + rnd(-0.4, 0.4), y: 1, z: this.pos.z + rnd(-0.4, 0.4) }, 1.2);
      if (this.t > QUEIMADA.pavio) this.explodir(heroi);
      return;
    }
    super.atualizar(dt, heroi, outras);
    if (this.estado !== 'morto' && Math.random() < 0.35) {
      this.jogo.efeitos.chama({ x: this.pos.x + rnd(-0.35, 0.35), y: this.pos.y + 1.2 + rnd(0, 0.5), z: this.pos.z + rnd(-0.35, 0.35) }, 0.7);
    }
  }

  receberDano(n, origem, tipo) {
    if (!this.atingivel()) return;
    let k = 1;
    if (tipo === 'fogo') {
      k = QUEIMADA.fogo;
      if (!avisouFogoQueimada) {
        avisouFogoQueimada = true;
        this.jogo.aviso('A Sombra Queimada já está pegando fogo: o fogo quase não machuca!', 3);
      }
    } else if (tipo === 'agua') {
      k = QUEIMADA.agua;
      this.jogo.efeitos.fumaca({ x: this.pos.x, y: 1.2, z: this.pos.z }, 3, cores.branco, cores.fumacaClara, 0.6);
    }
    super.receberDano(n * k, origem);
  }

  // Quando a vida acaba, ela não some na hora: começa o pavio e depois explode.
  morrer() {
    this.estado = 'explodindo';
    this.t = 0;
    this.morrendo = true;
    this.anel.position.set(this.pos.x, 0.08, this.pos.z);
    this.anel.visible = true;
    som('bolaFogo');
  }

  explodir(heroi) {
    const j = this.jogo;
    const c = { x: this.pos.x, y: 0.8, z: this.pos.z };
    j.efeitos.faiscas(c, 40, cores.fogoA, cores.fogoB, 9, 0.35);
    j.efeitos.fumaca(c, 10);
    j.efeitos.poeira(this.pos, QUEIMADA.raioExplosao, 16);
    j.cam.tremer(0.4);
    som('lava');
    const d = Math.hypot(heroi.pos.x - this.pos.x, heroi.pos.z - this.pos.z);
    if (heroi.vida > 0 && d < QUEIMADA.raioExplosao + heroi.raio && heroi.pos.y < 1.6) heroi.tomarDano(1, this.pos);
    this.cena.remove(this.anel);
    this.anel.children.forEach((m) => m.material.dispose());
    super.morrer();
  }

  voltarParaCasa() {
    // se o herói caiu enquanto ela ia explodir, ela some (e conta como vencida)
    if (this.estado === 'explodindo') {
      this.cena.remove(this.anel);
      super.morrer();
      return;
    }
    super.voltarParaCasa();
  }

  remover() {
    if (this.estado === 'morto') return;
    this.estado = 'morto';
    this.cena.remove(this.grupo, this.anel);
    this.matCorpo.dispose();
    this.matOlho.dispose();
  }
}
