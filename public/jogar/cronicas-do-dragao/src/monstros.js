// Salamandra de Lava: o monstro novo do Mundo 2.
// - Sai da lava e fica de longe, cuspindo bolas de lava (um círculo vermelho mostra onde vão cair;
//   elas acertam até quem voa baixo).
// - Se o herói chega muito perto, ela gira a cauda (círculo vermelho em volta dela: fuja ou pule).
// - Ela é feita de lava: o fogo quase não machuca. Garra e espadas de corte funcionam bem.

import * as THREE from '../vendor/three.module.min.js';
import { salamandraModelo } from './modelos.js';
import { girarPara, rnd, lerp } from './util.js';
import { som } from './som.js';
import { cores } from './efeitos.js';

const RESISTE_FOGO = 0.3;   // o fogo tira só 30% do dano normal
const FRACA_AGUA = 2;      // a água tira o dobro
let avisouFogo = false;

function matAviso(opac) {
  return new THREE.MeshBasicMaterial({
    color: '#ff2a1a', transparent: true, opacity: opac, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
}

// ---------- Bolas de lava cuspidas (as de todas as salamandras numa lista só) ----------
const geoBolaLava = new THREE.IcosahedronGeometry(0.42, 0);
const matBolaLava = new THREE.MeshBasicMaterial({ color: '#ffb347' });
const geoMarca = new THREE.RingGeometry(1.1, 1.5, 28);
geoMarca.rotateX(-Math.PI / 2);
const matMarca = matAviso(0.75);
let bolasLava = [];

export function cuspirLava(cena, ini, fim, dur) {
  const me = new THREE.Mesh(geoBolaLava, matBolaLava);
  me.position.copy(ini);
  const marca = new THREE.Mesh(geoMarca, matMarca);
  marca.position.set(fim.x, 0.1, fim.z);
  cena.add(me, marca);
  bolasLava.push({ me, marca, ini: ini.clone(), fim: fim.clone(), t: 0, dur, cena });
}

export function atualizarLava(dt, jogo, heroi) {
  const e = jogo.efeitos;
  bolasLava = bolasLava.filter((b) => {
    b.t += dt;
    const k = Math.min(1, b.t / b.dur);
    b.me.position.set(lerp(b.ini.x, b.fim.x, k), lerp(b.ini.y, 0.4, k) + Math.sin(Math.PI * k) * 4.5, lerp(b.ini.z, b.fim.z, k));
    b.me.rotation.x += dt * 8;
    b.marca.scale.setScalar(0.6 + k * 0.4);
    if (Math.random() < 0.7) e.part(e.luz, b.me.position.x, b.me.position.y, b.me.position.z, rnd(-0.4, 0.4), rnd(0, 0.8), rnd(-0.4, 0.4), 0.35, 0.4, 0.05, cores.fogoA, cores.fogoB);
    if (k >= 1) {
      b.cena.remove(b.me, b.marca);
      e.faiscas({ x: b.fim.x, y: 0.4, z: b.fim.z }, 16, cores.fogoA, cores.fogoB, 5, 0.3);
      e.fumaca({ x: b.fim.x, y: 0.2, z: b.fim.z }, 4, cores.fumaca, cores.fumacaClara, 0.6);
      som('lava');
      if (Math.hypot(heroi.pos.x - b.fim.x, heroi.pos.z - b.fim.z) < 1.5 + heroi.raio && heroi.pos.y < 4.6) heroi.tomarDano(1, b.fim);
      return false;
    }
    return true;
  });
}

export function limparLava() {
  for (const b of bolasLava) b.cena.remove(b.me, b.marca);
  bolasLava = [];
}

// ---------- Salamandra ----------
const geoAnel = new THREE.RingGeometry(0.9, 1, 36);
geoAnel.rotateX(-Math.PI / 2);
const geoDisco = new THREE.CircleGeometry(1, 36);
geoDisco.rotateX(-Math.PI / 2);
const RAIO_CAUDA = 2.7;

export class Salamandra {
  constructor(cena, jogo, x, z, grupoId) {
    this.jogo = jogo;
    this.cena = cena;
    const m = salamandraModelo();
    Object.assign(this, { grupo: m.grupo, corpo: m.corpo, cabeca: m.cabeca, boca: m.boca, pernas: m.pernas, cauda1: m.cauda1, cauda2: m.cauda2 });
    this.matCorpo = m.matCorpo;
    this.matBrilho = m.matBrilho;
    this.matOlho = m.matOlho;
    cena.add(this.grupo);
    this.pos = this.grupo.position;
    this.pos.set(x, -1.3, z);
    this.casa = { x, z };
    this.ant = new THREE.Vector3(x, 0, z);
    this.empurrao = new THREE.Vector3();
    this.grupoId = grupoId;
    this.raio = 0.8;
    this.vida = 75;
    this.estado = 'surgindo';
    this.t = 0;
    this.cd = rnd(1.0, 2.0);       // tempo até poder cuspir de novo
    this.cdCauda = 0.5;
    this.lado = Math.random() < 0.5 ? -1 : 1;
    this.trocaLado = rnd(2, 4);
    this.ang = rnd(0, 6.28);
    this.fase = rnd(0, 6);
    this.flash = 0;
    this.giro = 0;
    this.ehChefe = false;
    this.ehSalamandra = true;
    // aviso da cauda: círculo vermelho em volta
    this.anel = new THREE.Group();
    this.anel.add(new THREE.Mesh(geoAnel, matAviso(0.8)), new THREE.Mesh(geoDisco, matAviso(0.16)));
    this.anel.visible = false;
    cena.add(this.anel);
    som('surgir');
  }

  atingivel() { return this.estado !== 'morto' && this.estado !== 'surgindo'; }

  voltarParaCasa() {
    if (this.estado === 'morto') return;
    this.pos.set(this.casa.x, 0, this.casa.z);
    this.ant.copy(this.pos);
    this.estado = 'andar';
    this.anel.visible = false;
    this.cd = 2;
  }

  mudar(e) { this.estado = e; this.t = 0; }

  atualizar(dt, heroi, outras) {
    if (this.estado === 'morto') return;
    const j = this.jogo;
    this.t += dt;
    this.fase += dt;
    this.flash = Math.max(0, this.flash - dt);
    this.matCorpo.emissiveIntensity = this.flash * 10;
    this.cd -= dt;
    this.cdCauda -= dt;

    if (this.estado === 'surgindo') {
      const k = Math.min(1, this.t / 1.0);
      this.pos.y = -1.3 + k * 1.3;
      if (Math.random() < 0.6) j.efeitos.part(j.efeitos.luz, this.pos.x + rnd(-0.8, 0.8), 0.3, this.pos.z + rnd(-0.8, 0.8), 0, rnd(2, 4), 0, 0.45, 0.4, 0.05, cores.fogoA, cores.fogoB, 6);
      if (this.t > 1.0) { this.pos.y = 0; this.mudar('andar'); }
      this.grupo.rotation.y = this.ang;
      return;
    }

    this.ant.copy(this.pos);
    const dx = heroi.pos.x - this.pos.x, dz = heroi.pos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const vivo = heroi.vida > 0;
    let anda = 0;
    let cabecaX = 0, bocaX = 0;

    if (this.tontoT > 0) this.tontear(dt);
    else switch (this.estado) {
      case 'andar': {
        if (!vivo || dist > 32) break;
        this.ang = girarPara(this.ang, Math.atan2(dx, dz), 6 * dt);
        const fx = dx / dist, fz = dz / dist;
        let vx = 0, vz = 0;
        this.trocaLado -= dt;
        if (this.trocaLado <= 0) { this.lado = -this.lado; this.trocaLado = rnd(2, 4); }
        if (dist > 11) { vx = fx * 3.3; vz = fz * 3.3; }
        else if (dist < 4.5) {
          if (this.cdCauda <= 0 && dist < 3.6) { this.mudar('caudaPrep'); this.anel.visible = true; break; }
          vx = -fx * 2.8; vz = -fz * 2.8;
        } else {
          // anda de lado em volta do herói
          vx = -fz * this.lado * 2.1 + fx * 0.4;
          vz = fx * this.lado * 2.1 + fz * 0.4;
        }
        this.pos.x += vx * dt;
        this.pos.z += vz * dt;
        anda = Math.min(1, Math.hypot(vx, vz) / 3);
        if (this.cd <= 0 && dist < 15 && dist > 3.6) this.mudar('cuspirPrep');
        break;
      }
      case 'cuspirPrep': {
        this.ang = girarPara(this.ang, Math.atan2(dx, dz), 8 * dt);
        const k = Math.min(1, this.t / 0.75);
        cabecaX = -0.5 * k;
        bocaX = 0.7 * k;
        this.matBrilho.emissiveIntensity = 1.6 + k * 3;
        if (this.t > 0.75) {
          const boca = new THREE.Vector3(this.pos.x + Math.sin(this.ang) * 1.2, 1.0, this.pos.z + Math.cos(this.ang) * 1.2);
          const dur = 1.1 + dist * 0.025;
          cuspirLava(this.cena, boca, new THREE.Vector3(heroi.pos.x, 0, heroi.pos.z), dur);
          if (Math.random() < 0.35) cuspirLava(this.cena, boca, new THREE.Vector3(heroi.pos.x + rnd(-3, 3), 0, heroi.pos.z + rnd(-3, 3)), dur + 0.15);
          som('bolaFogo');
          this.matBrilho.emissiveIntensity = 1.6;
          this.cd = rnd(2.4, 3.4);
          this.mudar('andar');
        }
        break;
      }
      case 'caudaPrep': {
        const k = Math.min(1, this.t / 0.65);
        this.anel.position.set(this.pos.x, 0.09, this.pos.z);
        this.anel.scale.setScalar(Math.max(0.01, RAIO_CAUDA * k));
        this.corpo.scale.set(1.08, 0.85, 1.08);
        if (this.t > 0.65) { this.mudar('cauda'); this.anel.visible = false; som('esquiva'); this.acertou = false; }
        break;
      }
      case 'cauda': {
        this.giro += dt * 18;
        this.corpo.scale.set(1, 1, 1);
        if (!this.acertou && dist < RAIO_CAUDA + heroi.raio && heroi.pos.y < 1.1) {
          this.acertou = true;
          heroi.tomarDano(1, this.pos);
        }
        if (Math.random() < 0.6) j.efeitos.part(j.efeitos.luz, this.pos.x + rnd(-1.5, 1.5), 0.4, this.pos.z + rnd(-1.5, 1.5), 0, 1, 0, 0.3, 0.3, 0.05, cores.fogoA, cores.fogoB);
        if (this.t > 0.38) { this.giro = 0; this.cdCauda = 2.6; this.mudar('andar'); }
        break;
      }
      default: break;
    }

    // não ficar uma em cima da outra
    for (const o of outras) {
      if (o === this || o.estado === 'morto') continue;
      const ox = this.pos.x - o.pos.x, oz = this.pos.z - o.pos.z;
      const d = Math.hypot(ox, oz);
      if (d < 1.6 && d > 0.001) {
        this.pos.x += (ox / d) * (1.6 - d) * 0.5;
        this.pos.z += (oz / d) * (1.6 - d) * 0.5;
      }
    }
    this.pos.addScaledVector(this.empurrao, dt);
    this.empurrao.multiplyScalar(Math.exp(-6 * dt));
    j.mundo.resolver(this.pos, this.raio, this.ant);

    // animação: patas, cauda balançando, cabeça
    const passo = Math.sin(this.fase * 12) * anda;
    this.pernas.forEach((p, i) => { p.rotation.x = (i === 0 || i === 3 ? passo : -passo) * 0.7; });
    this.cauda1.rotation.y = Math.sin(this.fase * 5) * (0.25 + anda * 0.3);
    this.cauda2.rotation.y = Math.sin(this.fase * 5 - 0.8) * 0.4;
    this.cabeca.rotation.x = lerp(this.cabeca.rotation.x, cabecaX, Math.min(1, dt * 12));
    this.boca.rotation.x = lerp(this.boca.rotation.x, bocaX, Math.min(1, dt * 12));
    this.corpo.position.y = 0.45 + Math.abs(Math.sin(this.fase * 6)) * 0.05 * anda;
    this.grupo.rotation.y = this.ang + this.giro;
    this.matOlho.emissiveIntensity = this.estado === 'cuspirPrep' ? 4 : 2.2;
  }

  // Rugido do Dragão: fica tonta um tempo, sem cuspir nem bater a cauda
  atordoar(seg) {
    if (!this.atingivel()) return;
    this.tontoT = seg;
    this.anel.visible = false;
    this.corpo.scale.set(1, 1, 1);
    this.matBrilho.emissiveIntensity = 1.6;
    this.giro = 0;
    this.cd = Math.max(this.cd, 1.2);
    this.mudar('andar');
  }

  tontear(dt) {
    this.tontoT -= dt;
    if (Math.random() < 0.4) {
      const a = this.fase * 7;
      this.jogo.efeitos.part(this.jogo.efeitos.luz, this.pos.x + Math.cos(a) * 0.7, 1.6, this.pos.z + Math.sin(a) * 0.7, 0, 0.2, 0, 0.35, 0.26, 0.05, cores.ouro, cores.branco);
    }
  }

  receberDano(n, origem, tipo) {
    if (!this.atingivel()) return;
    let k = 1;
    if (tipo === 'fogo') {
      k = RESISTE_FOGO;
      if (!avisouFogo) {
        avisouFogo = true;
        this.jogo.aviso('O fogo quase não machuca as Salamandras de Lava. Use a garra ou a espada!', 3.2);
      }
    } else if (tipo === 'agua') {
      // a água esfria a lava: o dobro do dano, com vapor
      k = FRACA_AGUA;
      this.jogo.efeitos.fumaca({ x: this.pos.x, y: 0.9, z: this.pos.z }, 3, cores.branco, cores.fumacaClara, 0.7);
    }
    const dano = n * k;
    this.vida -= dano;
    this.flash = Math.max(this.flash, dano >= 10 ? 0.12 : 0.03);
    const dx = this.pos.x - origem.x, dz = this.pos.z - origem.z;
    const d = Math.hypot(dx, dz) || 1;
    if (dano >= 10) {
      this.empurrao.set((dx / d) * 8, 0, (dz / d) * 8);
      // um golpe forte atrapalha a cuspida e a cauda
      if (this.estado === 'cuspirPrep' || this.estado === 'caudaPrep') {
        this.anel.visible = false;
        this.corpo.scale.set(1, 1, 1);
        this.matBrilho.emissiveIntensity = 1.6;
        this.cd = 1.2;
        this.mudar('andar');
      }
    }
    if (this.vida <= 0) this.morrer();
  }

  morrer() {
    this.estado = 'morto';
    const j = this.jogo;
    const c = { x: this.pos.x, y: 0.8, z: this.pos.z };
    j.efeitos.faiscas(c, 26, cores.fogoA, cores.fogoB, 6, 0.3);
    j.efeitos.fumaca(c, 12);
    j.efeitos.part(j.efeitos.solido, c.x, 0.6, c.z, 0, 4, 0, 0.7, 0.5, 0.1, cores.pedra, cores.fumaca, 10);
    som('salamandra');
    this.remover(true);
    j.aoMorrerSombra(this);
  }

  // Tira da cena (sem contar como vencida).
  remover(jaMorta = false) {
    if (this.estado === 'morto' && !jaMorta) return;
    this.estado = 'morto';
    this.cena.remove(this.grupo, this.anel);
    this.matCorpo.dispose();
    this.matBrilho.dispose();
    this.matOlho.dispose();
  }
}
