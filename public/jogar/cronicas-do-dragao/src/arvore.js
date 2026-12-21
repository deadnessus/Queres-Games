// Árvore Monstro: o monstro novo do Mundo 1 (ideia do time).
// - Fica disfarçada de árvore comum. Quando o herói chega perto, ela acorda.
// - De longe: raízes saem do chão embaixo do herói (o chão fica vermelho antes: saia dali).
// - De perto: gira os galhos (círculo vermelho em volta dela: fuja ou pule).
// - Ela é de madeira: o sopro de fogo machuca muito mais.

import * as THREE from '../vendor/three.module.min.js';
import { arvoreMonstroModelo } from './modelos.js';
import { girarPara, rnd } from './util.js';
import { som } from './som.js';
import { cores } from './efeitos.js';

const ARV = { vida: 240, veloc: 1.5, acordar: 8, raioGalho: 3.6, raioRaiz: 1.7, preparoRaiz: 0.95, preparoGalho: 0.75, fogo: 1.6, agua: 0.7 };
let avisouFogo = false;

const geoAnel = new THREE.RingGeometry(0.9, 1, 36);
geoAnel.rotateX(-Math.PI / 2);
const geoDisco = new THREE.CircleGeometry(1, 36);
geoDisco.rotateX(-Math.PI / 2);
const geoEspinho = new THREE.ConeGeometry(0.3, 1.7, 5);
const matEspinho = new THREE.MeshStandardMaterial({ color: '#5a3d26', flatShading: true, roughness: 0.9 });
// na grama clara, o vermelho "somado" fica amarelo: aqui o aviso é vermelho de verdade
function matAviso(opac) {
  return new THREE.MeshBasicMaterial({
    color: '#e01a10', transparent: true, opacity: Math.min(0.9, opac * 1.6), depthWrite: false,
    side: THREE.DoubleSide, fog: false,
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

export class ArvoreMonstro {
  constructor(cena, jogo, x, z, grupoId) {
    this.jogo = jogo;
    this.cena = cena;
    const m = arvoreMonstroModelo();
    Object.assign(this, { grupo: m.grupo, corpo: m.corpo, rosto: m.rosto, boca: m.boca, bracos: m.bracos, raizesPe: m.raizes, copa: m.copa, mats: m.mats });
    this.mats.casca.emissive.set('#ff4a00');
    this.mats.casca.emissiveIntensity = 0;
    cena.add(this.grupo);
    this.pos = this.grupo.position;
    this.pos.set(x, 0, z);
    this.casa = { x, z };
    this.ant = new THREE.Vector3(x, 0, z);
    this.empurrao = new THREE.Vector3();
    this.grupoId = grupoId;
    this.raio = 1.1;
    this.vida = ARV.vida;
    this.vidaMax = ARV.vida;
    this.estado = 'disfarcada';
    this.t = 0;
    this.cd = 1.2;
    this.ang = rnd(0, 6.28);
    this.fase = rnd(0, 6);
    this.flash = 0;
    this.queimaT = 0;
    this.braco = 0;      // 0 = galhos caídos (disfarce), 1 = galhos levantados
    this.giro = 0;
    this.tontoT = 0;
    this.ehChefe = false;
    this.anelGalho = anelAviso(cena, ARV.raioGalho);
    this.ataques = [];   // raízes saindo do chão: { marca, espinhos, t, x, z, acertou }
  }

  // disfarçada, ninguém mira nela (nem a Kira)
  atingivel() { return this.estado !== 'morto' && this.estado !== 'disfarcada' && this.estado !== 'acordando'; }

  mudar(e) { this.estado = e; this.t = 0; }

  acordar() {
    if (this.estado !== 'disfarcada') return;
    this.mudar('acordando');
    som('madeira');
    som('rugido');
    this.jogo.cam.tremer(0.4);
    this.jogo.apresentarArvore();
  }

  voltarParaCasa() {
    if (this.estado === 'morto') return;
    this.limparAtaques();
    this.pos.set(this.casa.x, 0, this.casa.z);
    this.ant.copy(this.pos);
    this.anelGalho.visible = false;
    this.giro = 0;
    this.tontoT = 0;
    this.cd = 1.5;
    // volta a se disfarçar (mas não recupera a vida)
    this.mudar('disfarcada');
  }

  // Rugido do Dragão: fica tonta um tempo
  atordoar(seg) {
    if (!this.atingivel()) return;
    this.tontoT = seg;
    this.anelGalho.visible = false;
    this.giro = 0;
    this.cd = Math.max(this.cd, 1.2);
    this.mudar('andar');
  }

  lancarRaiz(x, z) {
    const marca = anelAviso(this.cena, ARV.raioRaiz);
    marca.position.set(x, 0.08, z);
    marca.visible = true;
    const espinhos = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + rnd(0, 1);
      const e = new THREE.Mesh(geoEspinho, matEspinho);
      const d = i === 0 ? 0 : rnd(0.6, 1.1);
      e.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
      e.rotation.set(rnd(-0.25, 0.25), 0, rnd(-0.25, 0.25));
      e.scale.setScalar(i === 0 ? 1.2 : rnd(0.7, 1));
      e.castShadow = true;
      espinhos.add(e);
    }
    espinhos.position.set(x, -1.9, z);
    espinhos.visible = false;
    this.cena.add(espinhos);
    this.ataques.push({ marca, espinhos, t: 0, x, z, acertou: false });
  }

  atualizarRaizes(dt, heroi) {
    const j = this.jogo;
    this.ataques = this.ataques.filter((a) => {
      a.t += dt;
      const P = ARV.preparoRaiz;
      if (a.t < P) {
        a.marca.children[1].material.opacity = 0.2 + (a.t / P) * 0.35;
        if (Math.random() < 0.3) j.efeitos.poeira({ x: a.x, y: 0, z: a.z }, 0.6, 1);
        return true;
      }
      if (!a.espinhos.visible) {
        a.espinhos.visible = true;
        a.marca.visible = false;
        som('madeira');
        j.efeitos.poeira({ x: a.x, y: 0, z: a.z }, ARV.raioRaiz, 12);
      }
      const k = a.t - P;
      // sobe rápido, fica um pouco e desce
      a.espinhos.position.y = k < 0.12 ? -1.9 + (k / 0.12) * 2.0 : k < 0.7 ? 0.1 : 0.1 - (k - 0.7) * 4;
      if (!a.acertou && k < 0.3 && heroi.pos.y < 1.0 && Math.hypot(heroi.pos.x - a.x, heroi.pos.z - a.z) < ARV.raioRaiz + heroi.raio * 0.5) {
        a.acertou = true;
        heroi.tomarDano(1, { x: a.x, z: a.z });
      }
      if (k > 1.2) { this.removerAtaque(a); return false; }
      return true;
    });
  }

  removerAtaque(a) {
    this.cena.remove(a.marca, a.espinhos);
    a.marca.children.forEach((m) => m.material.dispose());
  }

  limparAtaques() {
    for (const a of this.ataques) this.removerAtaque(a);
    this.ataques = [];
  }

  atualizar(dt, heroi, outras) {
    if (this.estado === 'morto') return;
    const j = this.jogo;
    this.t += dt;
    this.fase += dt;
    this.flash = Math.max(0, this.flash - dt);
    this.queimaT = Math.max(0, this.queimaT - dt);
    this.mats.casca.emissiveIntensity = this.flash * 6 + this.queimaT * 0.8;
    if (this.queimaT > 0 && Math.random() < 0.5) j.efeitos.chama({ x: this.pos.x + rnd(-0.6, 0.6), y: rnd(0.8, 3), z: this.pos.z + rnd(-0.6, 0.6) }, 0.8);
    this.atualizarRaizes(dt, heroi);

    const dx = heroi.pos.x - this.pos.x, dz = heroi.pos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const vivo = heroi.vida > 0;
    let anda = 0;
    this.ant.copy(this.pos);

    if (this.estado === 'disfarcada') {
      // balança como as outras árvores e espera o herói chegar perto
      this.braco += (0 - this.braco) * Math.min(1, dt * 3);
      this.mats.olho.emissiveIntensity = 0;
      this.corpo.rotation.z = Math.sin(this.fase * 0.9) * 0.02;
      if (vivo && dist < ARV.acordar) this.acordar();
    } else if (this.estado === 'acordando') {
      const k = Math.min(1, this.t / 1.3);
      this.braco = k;
      this.mats.olho.emissiveIntensity = k * 2.4;
      this.mats.olho.color.set(k > 0.3 ? '#fff6a0' : '#3a2a1a');
      this.corpo.rotation.z = Math.sin(this.t * 30) * 0.05 * (1 - k);
      if (Math.random() < 0.6) j.efeitos.part(j.efeitos.solido, this.pos.x + rnd(-1.5, 1.5), rnd(3.5, 5), this.pos.z + rnd(-1.5, 1.5), rnd(-1, 1), rnd(0, 1), rnd(-1, 1), 1.2, 0.22, 0.12, cores.folha, cores.folha, -4, 0.5, 0.1);
      this.ang = girarPara(this.ang, Math.atan2(dx, dz), 3 * dt);
      if (this.t > 1.3) { this.cd = 0.6; this.mudar('andar'); }
    } else if (this.tontoT > 0) {
      this.tontoT -= dt;
      if (Math.random() < 0.4) {
        const a = this.fase * 7;
        j.efeitos.part(j.efeitos.luz, this.pos.x + Math.cos(a) * 0.8, 3.4, this.pos.z + Math.sin(a) * 0.8, 0, 0.2, 0, 0.35, 0.28, 0.05, cores.ouro, cores.branco);
      }
      this.corpo.rotation.z = Math.sin(this.fase * 8) * 0.08;
    } else {
      this.corpo.rotation.z = 0;
      switch (this.estado) {
        case 'andar':
          this.cd -= dt;
          this.braco += (1 - this.braco) * Math.min(1, dt * 4);
          if (vivo && dist < 30) {
            this.ang = girarPara(this.ang, Math.atan2(dx, dz), 3 * dt);
            if (dist > 3) {
              this.pos.x += (dx / dist) * ARV.veloc * dt;
              this.pos.z += (dz / dist) * ARV.veloc * dt;
              anda = 1;
            }
            if (this.cd <= 0) {
              if (dist < ARV.raioGalho + 0.5) {
                this.mudar('galhoPrep');
                this.anelGalho.visible = true;
              } else if (dist < 17) {
                this.mudar('raizPrep');
                som('silvo');
              }
            }
          }
          break;
        case 'raizPrep':
          // levanta os galhos e chama as raízes: embaixo do herói (e dos lados, se estiver brava)
          this.braco = 1 + Math.min(1, this.t / 0.4) * 0.6;
          if (this.t > 0.4) {
            const brava = this.vida < this.vidaMax * 0.5;
            const lx = heroi.vel ? heroi.vel.x * 0.35 : 0, lz = heroi.vel ? heroi.vel.z * 0.35 : 0;
            this.lancarRaiz(heroi.pos.x + lx, heroi.pos.z + lz);
            if (brava) {
              const px = -dz / dist, pz = dx / dist;
              this.lancarRaiz(heroi.pos.x + px * 3, heroi.pos.z + pz * 3);
              this.lancarRaiz(heroi.pos.x - px * 3, heroi.pos.z - pz * 3);
            }
            this.cd = rnd(1.8, 2.6);
            this.mudar('andar');
          }
          break;
        case 'galhoPrep': {
          const k = Math.min(1, this.t / ARV.preparoGalho);
          this.braco = 1 + k * 0.5;
          this.giro = -k * 0.8;
          this.anelGalho.position.set(this.pos.x, 0.08, this.pos.z);
          this.anelGalho.children[1].material.opacity = 0.2 + k * 0.3;
          if (this.t > ARV.preparoGalho) {
            this.mudar('galho');
            this.anelGalho.visible = false;
            som('investida');
            // quem pula na hora certa escapa dos galhos
            if (dist < ARV.raioGalho + heroi.raio && heroi.pos.y < 0.9) heroi.tomarDano(1, this.pos);
          }
          break;
        }
        case 'galho':
          this.giro += dt * 22;
          if (Math.random() < 0.6) j.efeitos.poeira(this.pos, 2.5, 2);
          if (this.t > 0.35) { this.giro = 0; this.cd = rnd(1.4, 2.2); this.mudar('andar'); }
          break;
        default: break;
      }
    }

    if (this.estado !== 'disfarcada') {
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
      // tem raízes: o empurrão quase não mexe nela
      this.pos.addScaledVector(this.empurrao, dt * 0.25);
      this.empurrao.multiplyScalar(Math.exp(-6 * dt));
      j.mundo.resolver(this.pos, this.raio, this.ant);
    }

    // animação: galhos caídos (disfarce) ou levantados; raízes andando; copa balançando
    const b = this.braco;
    this.bracos.forEach((p, i) => {
      const lado = i === 0 ? -1 : 1;
      p.rotation.z = lado * (-1.1 + b * 1.4);
      p.rotation.y = Math.sin(this.fase * 2 + i) * 0.15 * Math.min(1, b);
    });
    this.raizesPe.forEach((p, i) => { p.rotation.z = Math.sin(this.fase * 6 + i * 1.3) * 0.25 * anda; });
    this.copa.rotation.z = Math.sin(this.fase * 1.3) * 0.04 + this.corpo.rotation.z;
    this.boca.scale.y = this.estado === 'disfarcada' ? 0.4 : 1 + (this.estado === 'raizPrep' || this.estado === 'galhoPrep' ? 1.5 : 0);
    this.corpo.position.y = Math.abs(Math.sin(this.fase * 5)) * 0.06 * anda;
    this.grupo.rotation.y = this.ang + this.giro;
  }

  receberDano(n, origem, tipo) {
    if (!this.atingivel()) return;
    let k = 1;
    if (tipo === 'fogo') {
      k = ARV.fogo;
      this.queimaT = 1;
      if (!avisouFogo) {
        avisouFogo = true;
        this.jogo.aviso('A Árvore Monstro é de madeira: o fogo machuca muito!', 2.8);
      }
    } else if (tipo === 'agua') k = ARV.agua;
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
    const c = { x: this.pos.x, y: 2, z: this.pos.z };
    for (let i = 0; i < 24; i++) {
      j.efeitos.part(j.efeitos.solido, c.x + rnd(-0.8, 0.8), rnd(0.5, 4), c.z + rnd(-0.8, 0.8), rnd(-4, 4), rnd(2, 6), rnd(-4, 4), 1.2, 0.35, 0.25, cores.madeira, cores.madeira, -16, 0, 0.12);
    }
    j.efeitos.fumaca(c, 12);
    som('quebra');
    som('madeira');
    j.cam.tremer(0.5);
    this.remover(true);
    j.aoMorrerSombra(this);
  }

  // Tira da cena (sem contar como vencida).
  remover(jaMorta = false) {
    if (this.estado === 'morto' && !jaMorta) return;
    this.estado = 'morto';
    this.limparAtaques();
    this.cena.remove(this.grupo, this.anelGalho);
    this.anelGalho.children.forEach((m) => m.material.dispose());
    for (const m of Object.values(this.mats)) m.dispose();
  }
}
