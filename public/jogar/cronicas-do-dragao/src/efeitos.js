// Partículas: fogo, faíscas, fumaça, poeira e o rastro da garra.
// Usa poucas malhas "instanciadas" para o celular não travar.

import * as THREE from '../vendor/three.module.min.js';
import { rnd } from './util.js';

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const S = new THREE.Vector3();
const P = new THREE.Vector3();
const E = new THREE.Euler();
const C = new THREE.Color();

export const cores = {
  fogoA: new THREE.Color('#fff3b0'),
  fogoB: new THREE.Color('#ff3a0a'),
  ouro: new THREE.Color('#ffd166'),
  laranja: new THREE.Color('#ff7b1f'),
  roxo: new THREE.Color('#c45cff'),
  roxoEsc: new THREE.Color('#5b1d8a'),
  rosa: new THREE.Color('#ff4fd8'),
  branco: new THREE.Color('#ffffff'),
  fumaca: new THREE.Color('#2a1d33'),
  fumacaClara: new THREE.Color('#6b5a73'),
  poeira: new THREE.Color('#b59a72'),
  poeiraEsc: new THREE.Color('#8a7556'),
  pedra: new THREE.Color('#8d877c'),
  madeira: new THREE.Color('#9a6a3c'),
  folha: new THREE.Color('#4c7f3c'),
  madeiraEsc: new THREE.Color('#5e3b22'),
  folha: new THREE.Color('#6fae3f'),
  azul: new THREE.Color('#7fe8ff'),
  // cores do sopro: mais escuras porque as partículas se somam (senão vira branco)
  soproA: new THREE.Color('#ffa63d').multiplyScalar(0.55),
  soproB: new THREE.Color('#c42a00').multiplyScalar(0.5),
};

class Reserva {
  constructor(cena, max, aditivo) {
    this.max = max;
    this.aditivo = aditivo;
    this.lista = [];
    const m = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: aditivo,
      depthWrite: !aditivo,
      blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending,
      fog: !aditivo,
    });
    this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), m, max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.setColorAt(0, C.set(0xffffff));
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = aditivo ? 10 : 1;
    cena.add(this.mesh);
  }

  emitir(a) {
    if (this.lista.length < this.max) this.lista.push(a);
  }

  atualizar(dt) {
    const L = this.lista;
    let n = 0;
    for (let i = 0; i < L.length; i++) {
      const a = L[i];
      a.t += dt;
      if (a.t >= a.vida) continue;
      a.vy -= a.g * dt;
      const arr = Math.exp(-a.arrasto * dt);
      a.vx *= arr; a.vy *= arr; a.vz *= arr;
      a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt;
      if (a.y < a.chao) { a.y = a.chao; a.vy *= -0.3; a.vx *= 0.6; a.vz *= 0.6; }
      const k = a.t / a.vida;
      const s = a.s0 + (a.s1 - a.s0) * k;
      a.rx += a.giro * dt;
      a.ry += a.giro * 0.7 * dt;
      E.set(a.rx, a.ry, 0);
      Q.setFromEuler(E);
      P.set(a.x, a.y, a.z);
      S.set(s, s, s);
      M.compose(P, Q, S);
      this.mesh.setMatrixAt(n, M);
      C.copy(a.c0).lerp(a.c1, k);
      if (this.aditivo) C.multiplyScalar(Math.pow(1 - k, 1.2));
      this.mesh.setColorAt(n, C);
      L[n++] = a;
    }
    L.length = n;
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor.needsUpdate = true;
  }
}

export class Efeitos {
  constructor(cena) {
    this.cena = cena;
    this.luz = new Reserva(cena, 1100, true);
    this.solido = new Reserva(cena, 500, false);
    this.acumulo = 0;

    // Rastro da garra: um arco que aparece e some.
    this.cortes = [];
    const geo = new THREE.RingGeometry(0.9, 2.7, 20, 1, -Math.PI / 3, (Math.PI * 2) / 3);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.MeshBasicMaterial({
        color: '#ffe2a8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
        depthWrite: false, side: THREE.DoubleSide, fog: false,
      });
      const me = new THREE.Mesh(geo, m);
      me.rotation.order = 'YXZ';
      me.visible = false;
      cena.add(me);
      this.cortes.push({ me, t: 0 });
    }
  }

  // Onda do Rugido do Dragão: um anel dourado que cresce em volta do herói e some.
  onda(pos, raio, cor = '#ffc94a') {
    if (!this.ondas) {
      this.ondas = [];
      const geo = new THREE.RingGeometry(0.8, 1, 48);
      for (let i = 0; i < 3; i++) {
        const m = new THREE.MeshBasicMaterial({
          color: cor, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
          depthWrite: false, side: THREE.DoubleSide, fog: false,
        });
        const me = new THREE.Mesh(geo, m);
        me.rotation.x = -Math.PI / 2;
        me.visible = false;
        this.cena.add(me);
        this.ondas.push({ me, t: 0, raio: 1, atraso: 0 });
      }
    }
    // duas ondas, uma logo depois da outra
    this.ondas.forEach((o, i) => {
      if (i > 1) return;
      o.t = 0.5 + i * 0.12;
      o.atraso = i * 0.12;
      o.raio = raio * (1 - i * 0.2);
      o.me.material.color.set(cor);
      o.me.position.set(pos.x, pos.y + 0.6, pos.z);
      o.me.scale.setScalar(0.5);
      o.me.visible = true;
    });
  }

  part(reserva, x, y, z, vx, vy, vz, vida, s0, s1, c0, c1, g = 0, arrasto = 0, chao = -99) {
    reserva.emitir({
      x, y, z, vx, vy, vz, vida, t: 0, s0, s1, c0, c1, g, arrasto, chao,
      rx: Math.random() * 6, ry: Math.random() * 6, giro: (Math.random() - 0.5) * 8,
    });
  }

  // Sopro de fogo saindo da boca na direção "dir" (vetor unitário).
  sopro(boca, dir, dt) {
    this.acumulo += dt * 85;
    while (this.acumulo >= 1) {
      this.acumulo -= 1;
      const v = rnd(9, 13.5);
      const px = -dir.z, pz = dir.x;
      const lado = rnd(-2.4, 2.4), cima = rnd(-0.6, 1.4);
      this.part(this.luz, boca.x, boca.y, boca.z,
        dir.x * v + px * lado, (dir.y || 0) * v + cima, dir.z * v + pz * lado,
        rnd(0.42, 0.6), 0.22, rnd(1.0, 1.5), cores.soproA, cores.soproB, -2.5, 1.4);
    }
  }

  faiscas(pos, n, c0 = cores.fogoA, c1 = cores.laranja, forca = 6, tam = 0.22) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const f = rnd(0.4, 1) * forca;
      this.part(this.luz, pos.x, pos.y, pos.z, Math.cos(a) * f, rnd(1, 1.6) * forca * 0.6, Math.sin(a) * f,
        rnd(0.3, 0.6), tam, 0.02, c0, c1, 14, 1, 0.05);
    }
  }

  fumaca(pos, n, c0 = cores.fumaca, c1 = cores.fumacaClara, tam = 0.9) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const f = rnd(0.5, 2.5);
      this.part(this.solido, pos.x + Math.cos(a) * 0.3, pos.y + rnd(0, 0.8), pos.z + Math.sin(a) * 0.3,
        Math.cos(a) * f, rnd(1, 2.5), Math.sin(a) * f, rnd(0.6, 1.1), tam * rnd(0.6, 1.2), 0, c0, c1, -1, 2);
    }
  }

  brilho(pos, n, c0 = cores.roxo, c1 = cores.roxoEsc, forca = 3, tam = 0.35) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const f = rnd(0.3, 1) * forca;
      this.part(this.luz, pos.x, pos.y, pos.z, Math.cos(a) * f, rnd(0.5, 2) * forca * 0.5, Math.sin(a) * f,
        rnd(0.5, 1), tam, 0.05, c0, c1, -1, 1.5);
    }
  }

  poeira(pos, raio, n = 24) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.2;
      const f = rnd(3, 7);
      this.part(this.solido, pos.x + Math.cos(a) * raio * 0.5, 0.3, pos.z + Math.sin(a) * raio * 0.5,
        Math.cos(a) * f, rnd(1, 3), Math.sin(a) * f, rnd(0.5, 0.9), rnd(0.6, 1.1), 0, cores.poeira, cores.poeiraEsc, 2, 3, 0.2);
    }
  }

  chama(pos, forca = 1) {
    this.part(this.luz, pos.x + rnd(-0.15, 0.15), pos.y, pos.z + rnd(-0.15, 0.15),
      rnd(-0.3, 0.3), rnd(1.5, 2.5) * forca, rnd(-0.3, 0.3), rnd(0.35, 0.6), 0.35 * forca, 0.05, cores.fogoA, cores.fogoB, -1, 0.5);
  }

  corte(pos, ang, cor = '#ffe2a8', escala = 1) {
    const c = this.cortes.find((x) => x.t <= 0) || this.cortes[0];
    c.t = 0.18;
    c.esc = escala;
    c.me.visible = true;
    c.me.position.set(pos.x, pos.y + 1.0, pos.z);
    c.me.rotation.set(-Math.PI / 2, ang - Math.PI / 2, 0);
    c.me.scale.setScalar(0.9 * escala);
    c.me.material.color.set(cor);
    c.me.material.opacity = 0.9;
  }

  atualizar(dt) {
    this.luz.atualizar(dt);
    this.solido.atualizar(dt);
    for (const c of this.cortes) {
      if (c.t <= 0) continue;
      c.t -= dt;
      const k = Math.max(0, c.t / 0.18);
      c.me.material.opacity = 0.9 * k;
      c.me.scale.setScalar((0.9 + (1 - k) * 0.25) * (c.esc || 1));
      if (c.t <= 0) c.me.visible = false;
    }
    for (const o of this.ondas || []) {
      if (o.t <= 0) continue;
      o.t -= dt;
      const vida = 0.5;
      const passou = (0.5 + o.atraso) - o.t - o.atraso;   // tempo desde que a onda começou
      if (passou < 0) { o.me.material.opacity = 0; continue; }
      const k = Math.min(1, passou / vida);
      o.me.scale.setScalar(0.5 + (o.raio - 0.5) * (1 - (1 - k) * (1 - k)));
      o.me.material.opacity = 0.85 * (1 - k);
      if (o.t <= 0) o.me.visible = false;
    }
  }
}
