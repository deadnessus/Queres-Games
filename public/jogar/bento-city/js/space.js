// A Lua (crateras, montanhas, a Cratera Gigante com a porta secreta) e Lunópolis, a cidade embaixo do chão da Lua.
// Estas funções viram métodos do World (Object.assign no fim do world.js).
import * as THREE from 'three';
import { mulberry32, canvasTexture } from './util.js';
import * as TX from './textures.js';
import { Terrain, materialTerreno } from './terrain.js';
import { MX, MZ, UX, UZ } from './consts.js';
import { CITIES, boxUV, makeRocket, smooth, plano, fbm2, ridged, LUGARES } from './world.js';

const SPECIAL_UNDER = {
  '5,5': 'uplaza', '4,5': 'elevator', '2,3': 'mushfarm', '7,3': 'robotshop', '6,7': 'lab', '3,7': 'power',
  '7,6': 'ubus', '5,2': 'lunch', '8,8': 'gemmine', '4,4': 'upark',
  // lugares para entrar (os mesmos de Bento City e Queres City) e uma loja de roupas
  '3,4': 'shopping17', '6,4': 'shopping18', '4,6': 'shopping19', '2,6': 'shopping20', '6,2': 'shopping21',
  '3,2': 'arcade9', '5,6': 'cinema9', '2,5': 'clube7', '6,5': 'aquatico6', '4,3': 'lojaroupas',
};
const SIGNS_UNDER = {
  mushfarm: ['FAZENDA DE COGUMELOS', '#6a1b9a', '#e1f5fe'], robotshop: ['OFICINA DE ROBÔS', '#37474f', '#80deea'], lab: ['LABORATÓRIO', '#00695c', '#e0f7fa'],
  power: ['CENTRAL ELÉTRICA', '#f57f17', '#212121'], ubus: ['ÔNIBUS LUNAR', '#283593', '#80deea'], lunch: ['LANCHONETE ESPACIAL', '#ad1457', '#fff59d'],
  gemmine: ['MINA DE GEMAS', '#4e342e', '#ffd54f'], elevator: ['ELEVADOR ⬆ LUA', '#004d40', '#a7ffeb'],
};
export const GIGANTE = { x: MX - 300, z: MZ + 10, r: 55, fundo: -22 };
const DOMOS = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + 0.2, rr = 140 + (i % 3) * 35; return [MX + Math.cos(a) * rr, MZ + Math.sin(a) * rr]; });
const ANTENAS = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.5, rr = 90 + (i % 2) * 120; return [MX + Math.cos(a) * rr, MZ + Math.sin(a) * rr]; });
const ESTACOES = [[MX - 45, MZ - 40], [MX + 50, MZ - 45], [MX - 50, MZ + 40], [MX + 50, MZ + 40]];
const SINAL = { x: MX + 32, z: MZ + 78 };

export const espaco = {
  // ------------------------------------------------ Lua
  alturaLua(x, z) {
    const dx = x - MX, dz = z - MZ, r = Math.hypot(dx, dz);
    let h = 3 * (fbm2(x / 90, z / 90, 3, 61) - 0.5);
    h += smooth(370, 500, r) * (25 + 120 * ridged(x / 170, z / 170, 4, 51));
    for (const c of this.crateras) {
      const d = Math.hypot(x - c.x, z - c.z) / c.r;
      if (d > 1.8) continue;
      const borda = 0.3 * c.p * Math.exp(-(((d - 1) / 0.28) ** 2));
      const buraco = d < 1 ? -c.p * (1 - d * d) : 0;
      h += buraco + borda;
    }
    // Cratera Gigante: fundo plano onde fica a porta secreta
    const g = Math.hypot(x - GIGANTE.x, z - GIGANTE.z) / GIGANTE.r;
    if (g < 1.8) {
      const fundo = g < 1 ? GIGANTE.fundo * (1 - smooth(0.22, 1, g) ** 1.6) : 0;
      h = (g < 1 ? h * smooth(0.3, 1, g) : h) + fundo + 0.3 * -GIGANTE.fundo * Math.exp(-(((g - 1) / 0.25) ** 2));
    }
    // lugares planos: base, domos, estações, antenas, campo de cristais e a rocha do sinal
    let m = 1 - plano(x, z, MX - 70, MX + 70, MZ - 70, MZ + 70, 30);
    for (const [px, pz] of ESTACOES) m *= 1 - plano(x, z, px, px, pz, pz, 22 + 14);
    for (const [px, pz] of DOMOS) m *= 1 - plano(x, z, px - 10, px + 10, pz - 10, pz + 14, 12);
    for (const [px, pz] of ANTENAS) m *= 1 - plano(x, z, px, px, pz, pz, 10);
    m *= 1 - plano(x, z, MX + 85, MX + 155, MZ - 185, MZ - 115, 15);
    m *= 1 - plano(x, z, SINAL.x - 6, SINAL.x + 6, SINAL.z - 6, SINAL.z + 6, 10);
    return h * m;
  },

  buildMoon() {
    const T = THREE, S = this.S, r = mulberry32(2025);
    // crateras: algumas grandes, várias médias, longe das construções
    this.crateras = [];
    const livre = (x, z, rad) => {
      const rr = Math.hypot(x - MX, z - MZ);
      if (rr < 90 + rad || rr > 360) return false;
      if (Math.hypot(x - GIGANTE.x, z - GIGANTE.z) < GIGANTE.r * 1.8 + rad) return false;
      for (const [px, pz] of [...ESTACOES, ...DOMOS, ...ANTENAS, [MX + 120, MZ - 150], [SINAL.x, SINAL.z]]) if (Math.hypot(x - px, z - pz) < rad * 1.8 + 22) return false;
      for (const c of this.crateras) if (Math.hypot(x - c.x, z - c.z) < (rad + c.r) * 1.1) return false;
      return true;
    };
    for (let k = 0, t = 0; k < 34 && t < 3000; t++) {
      const big = k < 9, rad = big ? 16 + r() * 22 : 5 + r() * 9;
      const a = r() * Math.PI * 2, d = 90 + r() * 270, x = MX + Math.cos(a) * d, z = MZ + Math.sin(a) * d;
      if (!livre(x, z, rad)) continue;
      this.crateras.push({ x, z, r: rad, p: big ? 3.5 + rad * 0.16 : 1.2 + rad * 0.12 });
      k++;
    }
    const reg = TX.regolito(), rocha = TX.rocha('lua');
    const reg2 = reg.clone(); reg2.needsUpdate = true;
    const mat = materialTerreno({ chao: reg2, rocha, normal: reg.userData.normal, neve: new T.Color(0x9a9aa0) });
    this.lua = new Terrain({
      x0: MX - 520, z0: MZ - 520, cell: 5, nx: 208, nz: 208, uvMetros: 16, pedaco: 26,
      altura: (x, z) => this.alturaLua(x, z),
      cor: (x, z, y, inc, out) => { const n = fbm2(x / 140, z / 140, 3, 71); const k = 0.78 + n * 0.32 - smooth(0.5, 0.7, fbm2(x / 400, z / 400, 2, 72)) * 0.18; out[0] = k; out[1] = k; out[2] = k * 1.02; },
      mistura: (x, z, y, inc, out) => { out[0] = smooth(0.25, 0.55, inc); out[1] = 0; },
      material: mat,
    });
    S.add(this.lua.group);
    const A = (x, z) => this.lua.alturaEm(x, z) ?? 0;
    // pedras soltas
    const rockMat = new T.MeshStandardMaterial({ map: rocha, normalMap: rocha.userData.normal, color: 0xb0b0b4, flatShading: true });
    for (let i = 0; i < 110; i++) {
      const x = MX + (r() - 0.5) * 760, z = MZ + (r() - 0.5) * 760;
      if (Math.hypot(x - MX, z - MZ) < 60 || Math.hypot(x - SINAL.x, z - SINAL.z) < 12) continue;
      const s = 0.6 + r() * 2.6, y = A(x, z);
      const m = new T.Mesh(new T.DodecahedronGeometry(s), rockMat); m.position.set(x, y + s * 0.4, z); m.rotation.set(r(), r(), r()); m.castShadow = true; m.receiveShadow = true; S.add(m);
      if (s > 1.4) this.addCollider(x - s * 0.7, x + s * 0.7, z - s * 0.7, z + s * 0.7, y + s * 1.2, y - 1);
    }
    // plataforma de pouso + foguete
    const padMat = new T.MeshStandardMaterial({ map: TX.calcada('metal'), color: 0x8090a0 });
    const pad = new T.Mesh(new T.CylinderGeometry(12, 12, 0.3, 40), padMat); pad.position.set(MX, 0.15, MZ); pad.receiveShadow = true; S.add(pad);
    const ring = new T.Mesh(new T.RingGeometry(8, 9, 40), new T.MeshBasicMaterial({ color: 0xffeb3b, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(MX, 0.32, MZ); S.add(ring);
    this.moonRocket = makeRocket(); this.moonRocket.position.set(MX, 0.3, MZ - 2); S.add(this.moonRocket);
    this.addCollider(MX - 2.6, MX + 2.6, MZ - 4.6, MZ + 0.6, 30);
    this.locations.moonPad = { x: MX + 6, z: MZ + 10 };
    this.locations.moonReturn = { x: MX, z: MZ, zone: { x: MX - 10, z: MZ + 10 } };
    // domos
    const painel = TX.painelDomo();
    const domeMat = new T.MeshStandardMaterial({ map: painel, color: 0xf2f5f8, metalness: 0.3, roughness: 0.45, envMap: this.envDe('lua') });
    const glassMat = new T.MeshStandardMaterial({ color: 0x80deea, transparent: true, opacity: 0.55, metalness: 0.4, roughness: 0.1, envMap: this.envDe('lua') });
    const baseMat = new T.MeshStandardMaterial({ color: 0x607d8b, map: TX.calcada('metal') });
    const doorMat = new T.MeshStandardMaterial({ map: TX.portaEspacial(), roughness: 0.5, metalness: 0.4 });
    const dome = (x, z, rad, glass) => {
      const d = new T.Mesh(new T.SphereGeometry(rad, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), glass ? glassMat : domeMat);
      d.position.set(x, 0, z); d.castShadow = true; S.add(d);
      const base = new T.Mesh(new T.CylinderGeometry(rad + 0.3, rad + 0.3, 0.6, 28), baseMat); base.position.set(x, 0.3, z); S.add(base);
      const door = new T.Mesh(new T.BoxGeometry(2.2, 2.6, 1.2), doorMat); door.position.set(x, 1.3, z + rad - 0.3); S.add(door);
      const light = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), new T.MeshStandardMaterial({ color: 0x00e676, emissive: 0x00e676, emissiveIntensity: 1.5 })); light.position.set(x, 2.9, z + rad + 0.3); S.add(light);
      const h = rad * 0.72; this.addCollider(x - h, x + h, z - h, z + h, rad * 0.9);
      return { x, z: z + rad + 3, door: { x, z: z + rad + 0.5 } };
    };
    const station = (key, x, z, label, bg, rad = 11) => {
      const d = dome(x, z, rad, false);
      const sign = this.makeSign(label, bg, '#fff', 11, 2.2); sign.position.set(x, rad * 0.75 + 1.5, z + rad * 0.55); S.add(sign);
      this.locations[key] = { x, z, zone: { x, z: z + rad + 4 }, spawn: { x: x + rad + 6, z: z + rad + 6, ry: 0 } };
      return d;
    };
    station('spaceshop', ...ESTACOES[0], 'LOJA ESPACIAL', '#6a1b9a');
    station('mining', ...ESTACOES[1], 'MINERAÇÃO LUNAR', '#e65100');
    station('spacedelivery', ...ESTACOES[2], 'CORREIO ESPACIAL', '#1565c0');
    station('repair', ...ESTACOES[3], 'CONTROLE DE ANTENAS', '#2e7d32');
    this.locations.refinery = { x: MX + 50, z: MZ - 45 + 11 + 4 };
    this.moonHouses = DOMOS.map(([x, z], i) => dome(x, z, 6 + r() * 3, i % 2 === 0));
    this.crystalField = { x: MX + 120, z: MZ - 150 };
    for (let i = 0; i < 12; i++) {
      const c = new T.Mesh(new T.OctahedronGeometry(1 + r() * 1.5), new T.MeshStandardMaterial({ color: 0xb388ff, emissive: 0x7c4dff, emissiveIntensity: 0.5, flatShading: true }));
      c.position.set(this.crystalField.x + (r() - 0.5) * 70, 1, this.crystalField.z + (r() - 0.5) * 70); c.scale.y = 1.8; S.add(c);
    }
    this.antennas = [];
    for (const [x, z] of ANTENAS) {
      const pole = new T.Mesh(new T.CylinderGeometry(0.2, 0.3, 9, 8), new T.MeshStandardMaterial({ color: 0xb0bec5, metalness: 0.6 })); pole.position.set(x, 4.5, z); pole.castShadow = true; S.add(pole);
      const dish = new T.Mesh(new T.SphereGeometry(2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 3), new T.MeshStandardMaterial({ color: 0xeceff1, side: T.DoubleSide, metalness: 0.4 }));
      dish.position.set(x, 9, z); dish.rotation.x = 2.4; S.add(dish);
      const lamp = new T.Mesh(new T.SphereGeometry(0.35, 10, 8), new T.MeshStandardMaterial({ color: 0xff1744, emissive: 0xff1744, emissiveIntensity: 1.5 })); lamp.position.set(x, 9.6, z); S.add(lamp);
      this.addCollider(x - 0.4, x + 0.4, z - 0.4, z + 0.4, 9);
      this.antennas.push({ x, z, lamp });
    }
    this.buildSegredoLua(r);
    // limite da Lua (as montanhas da borda também seguram)
    const B = 470;
    this.addCollider(MX - B - 5, MX - B, MZ - B, MZ + B, 300); this.addCollider(MX + B, MX + B + 5, MZ - B, MZ + B, 300);
    this.addCollider(MX - B, MX + B, MZ - B - 5, MZ - B, 300); this.addCollider(MX - B, MX + B, MZ + B, MZ + B + 5, 300);
    // a Terra no céu e as estrelas
    this.earthSky = new T.Mesh(new T.SphereGeometry(110, 48, 28), new T.MeshBasicMaterial({ map: TX.planetaTerra(), fog: false }));
    this.earthSky.position.set(MX - 500, 420, MZ - 850); this.earthSky.visible = false; this.scene.add(this.earthSky);
    const sp = new Float32Array(2400 * 3);
    for (let i = 0; i < 2400; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, rr = 1100, q = Math.sqrt(1 - u * u);
      sp[i * 3] = MX + Math.cos(a) * q * rr; sp[i * 3 + 1] = Math.abs(u) * rr * 0.9 + 20; sp[i * 3 + 2] = MZ + Math.sin(a) * q * rr;
    }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    const st = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false }));
    st.frustumCulled = false; st.visible = false; this.scene.add(st);
    this.skyStars = st;
  },

  // Missão secreta: a rocha que manda um sinal, 3 cristais-chave no fundo de crateras e a porta na Cratera Gigante
  buildSegredoLua(r) {
    const T = THREE, S = this.S, A = (x, z) => this.lua.alturaEm(x, z) ?? 0;
    const rochaM = new T.MeshStandardMaterial({ map: TX.rocha('lua'), color: 0x6d6d78, flatShading: true });
    const roxo = new T.MeshStandardMaterial({ color: 0xd1a3ff, emissive: 0xa040ff, emissiveIntensity: 1.6, flatShading: true });
    const pedra = new T.Mesh(new T.DodecahedronGeometry(2.4), rochaM); pedra.scale.set(1.2, 0.8, 1); pedra.position.set(SINAL.x, 1.2, SINAL.z); pedra.castShadow = true; S.add(pedra);
    const cris = new T.Mesh(new T.OctahedronGeometry(0.9), roxo); cris.scale.y = 1.8; cris.position.set(SINAL.x, 3.6, SINAL.z); S.add(cris);
    const ondas = [0, 1, 2].map((k) => { const o = new T.Mesh(new T.RingGeometry(1.6, 1.8, 40), new T.MeshBasicMaterial({ color: 0xc58bff, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(SINAL.x, 0.15, SINAL.z); S.add(o); return o; });
    this.addCollider(SINAL.x - 2.6, SINAL.x + 2.6, SINAL.z - 2.2, SINAL.z + 2.2, 2.2);
    this.animados.push((dt, t) => {
      cris.rotation.y = t * 1.5; cris.position.y = 3.6 + Math.sin(t * 2) * 0.2;
      ondas.forEach((o, k) => { const f = (t * 0.5 + k / 3) % 1; o.scale.setScalar(1 + f * 6); o.material.opacity = 0.6 * (1 - f); });
    });
    this.locations.secretSignal = { x: SINAL.x, z: SINAL.z, zone: { x: SINAL.x, z: SINAL.z + 5.5 } };
    // os 3 cristais-chave ficam no fundo das 3 maiores crateras
    const grandes = [...this.crateras].sort((a, b) => b.r - a.r).slice(0, 3);
    this.chavesLua = grandes.map((c) => ({ x: c.x, z: c.z, y: A(c.x, c.z) }));
    // porta secreta no fundo da Cratera Gigante
    const G = GIGANTE, gy = A(G.x, G.z);
    const metal = new T.MeshStandardMaterial({ color: 0x8a94a6, metalness: 0.7, roughness: 0.35, map: TX.calcada('metal') });
    const anel = new T.Mesh(new T.CylinderGeometry(6.5, 7, 0.6, 40), metal); anel.position.set(G.x, gy + 0.2, G.z); anel.receiveShadow = true; S.add(anel);
    const luzAnel = new T.Mesh(new T.TorusGeometry(5.4, 0.18, 8, 48), new T.MeshStandardMaterial({ color: 0x80ffff, emissive: 0x00e5ff, emissiveIntensity: 1.2 })); luzAnel.rotation.x = -Math.PI / 2; luzAnel.position.set(G.x, gy + 0.55, G.z); S.add(luzAnel);
    const poco = new T.Mesh(new T.CircleGeometry(5.2, 40), new T.MeshBasicMaterial({ color: 0x0a2a3a })); poco.rotation.x = -Math.PI / 2; poco.position.set(G.x, gy + 0.52, G.z); S.add(poco);
    const tampa = TX.tampaSecreta();
    const meia = (s) => { const m = new T.Mesh(new T.CylinderGeometry(5.2, 5.2, 0.3, 40, 1, false, s > 0 ? 0 : Math.PI, Math.PI), new T.MeshStandardMaterial({ map: tampa, metalness: 0.6, roughness: 0.4 })); m.position.set(G.x, gy + 0.62, G.z); S.add(m); return m; };
    this.portaSecreta = { esquerda: meia(1), direita: meia(-1), aberta: 0, alvo: 0, x: G.x, z: G.z, y: gy, luz: luzAnel };
    this.animados.push((dt) => {
      const p = this.portaSecreta; p.aberta += (p.alvo - p.aberta) * Math.min(1, dt * 1.5);
      p.esquerda.position.x = p.x + p.aberta * 5.4; p.direita.position.x = p.x - p.aberta * 5.4;
      p.luz.material.emissiveIntensity = 0.8 + Math.sin(performance.now() * 0.004) * 0.4;
    });
    this.locations.elevatorMoon = { x: G.x, z: G.z, y: gy, zone: { x: G.x, z: G.z + 9 } };
    this.placa('CRATERA GIGANTE', '#263238', '#80deea', G.x, A(G.x, G.z - G.r - 6) + 3.2, G.z - G.r - 6, 0, 8, 1.6);
  },

  mapaLua() {
    const ox = -MX + 520, oz = -MZ + 520, s = 0.8, W = Math.round(1040 * s);
    const c = document.createElement('canvas'); c.width = W; c.height = W;
    const g = c.getContext('2d'), im = g.createImageData(W, W), d = im.data;
    for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
      const x = px / s - ox, z = py / s - oz, h = this.lua.alturaEm(x, z) ?? 0, hx = this.lua.alturaEm(x + 3, z) ?? 0;
      const v = Math.max(40, Math.min(235, 150 + h * 1.2 - (hx - h) * 22)), i = (py * W + px) * 4;
      d[i] = v; d[i + 1] = v; d[i + 2] = v + 4; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    const X = (x) => (x + ox) * s, Z = (z) => (z + oz) * s;
    g.fillStyle = '#455a64'; g.beginPath(); g.arc(X(MX), Z(MZ), 12 * s, 0, 7); g.fill();
    g.fillStyle = '#eceff1'; for (const h of this.moonHouses) { g.beginPath(); g.arc(X(h.x), Z(h.z - 9), 8 * s, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(179,136,255,0.4)'; g.beginPath(); g.arc(X(this.crystalField.x), Z(this.crystalField.z), 35 * s, 0, 7); g.fill();
    return { c, ox, oz, s };
  },

  // ------------------------------------------------ Lunópolis
  buildUnder() {
    const T = THREE, S = this.S, r = this.rng;
    this.estilos.under = {
      centro: [this.matFachada('scifi', 0xffffff, 0, 'under'), this.matFachada('vidro', 0x9ff3ff, 0, 'under'), this.matFachada('vidro', 0xd8b8ff, 0, 'under')],
      meio: [this.matFachada('scifi', 0xe0f0ff, 0, 'under'), this.matFachada('scifi', 0xd0e8ff, 0, 'under'), this.matFachada('escritorio', 0xb8c8ff, 0, 'under')],
      fora: [this.matFachada('scifi', 0xe8d8ff, 0, 'under'), this.matFachada('pastilha', 0x9aa8c8, 0, 'under')],
      calcada: this.sidewalkSub, rua: 'sub', vitrine: this.vitrineSub, laje: this.roofMatSub, arvore: 'cogumelo',
    };
    // caverna: chão de rocha em volta da cidade, parede e teto
    const rc = TX.rocha('caverna');
    const chaoT = rc.clone(); chaoT.needsUpdate = true; chaoT.repeat.set(1200 / 16, 1200 / 16);
    const chaoN = rc.userData.normal.clone(); chaoN.needsUpdate = true; chaoN.repeat.copy(chaoT.repeat);
    const chao = new T.Mesh(new T.PlaneGeometry(1200, 1200), new T.MeshStandardMaterial({ map: chaoT, normalMap: chaoN, color: 0x8a7f96, roughness: 1 }));
    chao.rotation.x = -Math.PI / 2; chao.position.set(UX, -0.05, UZ); chao.receiveShadow = true; S.add(chao);
    const paredeT = rc.clone(); paredeT.needsUpdate = true; paredeT.repeat.set(60, 6);
    const veios = new T.MeshStandardMaterial({ map: paredeT, color: 0x9a8aa8, roughness: 1, side: T.BackSide, emissive: 0x6a5acd, emissiveMap: paredeT, emissiveIntensity: 0.12 });
    const parede = new T.Mesh(new T.CylinderGeometry(560, 560, 140, 64, 1, true), veios); parede.position.set(UX, 70, UZ); S.add(parede);
    const tetoT = rc.clone(); tetoT.needsUpdate = true; tetoT.repeat.set(24, 12);
    const teto = new T.Mesh(new T.SphereGeometry(560, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ map: tetoT, color: 0x7a6f8c, roughness: 1, side: T.BackSide }));
    teto.scale.y = 40 / 560; teto.position.set(UX, 140, UZ); S.add(teto);
    // sol artificial no meio do teto
    const sol = new T.Mesh(new T.SphereGeometry(9, 24, 16), new T.MeshBasicMaterial({ color: 0xfff3c4, fog: false })); sol.position.set(UX, 128, UZ); S.add(sol);
    const brilho = new T.Sprite(new T.SpriteMaterial({ map: TX.brilho(), color: 0xffe9a8, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending })); brilho.scale.set(90, 90, 1); brilho.position.copy(sol.position); S.add(brilho);
    // estalactites e pedras na borda, cristais que brilham na parede
    const pedraM = new T.MeshStandardMaterial({ map: rc, normalMap: rc.userData.normal, color: 0xb8aed0, flatShading: true, emissive: 0x2a1e48, emissiveIntensity: 0.8 });
    for (let k = 0; k < 70; k++) {
      const a = r() * Math.PI * 2, rr = 470 + r() * 80, x = UX + Math.cos(a) * rr, z = UZ + Math.sin(a) * rr, s = 4 + r() * 12;
      const p = new T.Mesh(new T.DodecahedronGeometry(s), pedraM); p.position.set(x, s * 0.4, z); p.rotation.set(r(), r(), r()); p.castShadow = true; S.add(p);
    }
    for (let k = 0; k < 45; k++) {
      const a = r() * Math.PI * 2, rr = r() * 520, x = UX + Math.cos(a) * rr, z = UZ + Math.sin(a) * rr, L = 8 + r() * 22;
      const teto = 140 + 40 * Math.sqrt(Math.max(0, 1 - (rr / 560) ** 2));
      const e = new T.Mesh(new T.ConeGeometry(1.5 + r() * 3, L, 7), pedraM); e.rotation.x = Math.PI; e.position.set(x, teto - L / 2 + 1, z); S.add(e);
    }
    const cristalM = [0x4ae3ff, 0xff6ef0, 0x9dff6a].map((c) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.3, flatShading: true, transparent: true, opacity: 0.92 }));
    for (let k = 0; k < 60; k++) {
      const a = r() * Math.PI * 2, x = UX + Math.cos(a) * 550, z = UZ + Math.sin(a) * 550, s = 2 + r() * 5;
      const c = new T.Mesh(new T.OctahedronGeometry(s), cristalM[k % 3]); c.scale.y = 2.2; c.position.set(x, 4 + r() * 90, z); c.rotation.set(r(), r(), r()); S.add(c);
    }
    // a cidade (igual em tamanho a Bento City)
    this.buildCity(CITIES.under, SPECIAL_UNDER, 'under');
    // limite (parede da caverna)
    const B = 540;
    this.addCollider(UX - B - 5, UX - B, UZ - B, UZ + B, 300); this.addCollider(UX + B, UX + B + 5, UZ - B, UZ + B, 300);
    this.addCollider(UX - B, UX + B, UZ - B - 5, UZ - B, 300); this.addCollider(UX - B, UX + B, UZ + B, UZ + B + 5, 300);
    // paradas do ônibus lunar e postes que podem queimar (emprego de Eletricista)
    this.paradasSub = this.criarParadas(CITIES.under, [[1, 2, 'n'], [3, 1, 's'], [6, 1, 'e'], [8, 3, 'n'], [8, 6, 'w'], [6, 8, 's'], [3, 8, 'n'], [1, 6, 'e']], 0x4ae3ff);
  },

  // casas-cápsula de Lunópolis (os subúrbios)
  buildSuburbSub(x, z, trees) {
    const T = THREE, r = this.rng;
    this.batch(this.sidewalkSub, boxUV(new T.BoxGeometry(52, 0.32, 52), 52, 0.32, 52, 4).translate(x, 0, z));
    this._capsula = this._capsula || {
      paredes: [this.matFachada('scifi', 0xffffff, 0, 'under'), this.matFachada('scifi', 0xd8f0ff, 0, 'under')],
      domo: new T.MeshStandardMaterial({ map: TX.painelDomo(), color: 0xe8f4ff, metalness: 0.3, roughness: 0.4, envMap: this.envDe('caverna') }),
      vidro: new T.MeshStandardMaterial({ color: 0x9ff3ff, emissive: 0x4ae3ff, emissiveIntensity: 0.5, transparent: true, opacity: 0.7 }),
    };
    const K = this._capsula;
    for (const [lx, lz] of this.lot(x, z)) {
      const face = Math.sign(lz - z), w = 9 + r() * 3, d = 9 + r() * 2, h = 4;
      const hz = lz - face * 2, mat = K.paredes[Math.floor(r() * 2)];
      this.addBuilding(w, h, d, lx, hz, mat, { roof: this.roofMatSub });
      const dg = new T.SphereGeometry(Math.min(w, d) * 0.48, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2); dg.translate(lx, 4.15, hz); this.batch(K.domo, dg);
      const doorX = lx, doorZ = hz + face * (d / 2 + 0.06);
      this.bbox(1.4, 2.4, 0.14, doorX, 0.15, doorZ, K.vidro);
      const casa = { x: doorX, z: doorZ + face * 3, door: { x: doorX, z: doorZ }, face, city: 'under' };
      this.cityHouses.under.push(casa);
      if (r() < 0.6) trees.push([lx + (r() < 0.5 ? -1 : 1) * (w / 2 + 2.5), 0.16, lz + face * 5, 0.7 + r() * 0.4, 'cogumelo']);
    }
  },

  buildSpecialUnder(type, i, j, x, z, trees) {
    const T = THREE, r = this.rng, S = this.S;
    const loc = { x, z, zone: { x, z: z + 25 }, spawn: { x: x + 10, z: z + 37 + 3.5, ry: Math.PI / 2 }, city: 'under' };
    this.locations[type] = loc;
    const chao = (mat) => { const g = new T.Mesh(boxUV(new T.BoxGeometry(52, 0.32, 52), 52, 0.32, 52, 4), mat); g.position.set(x, 0, z); g.receiveShadow = true; S.add(g); };
    const neon = (c) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4 });
    const base = type.replace(/\d+$/, '');
    if (LUGARES.includes(base)) { this.buildLugar(base, x, z, chao, trees, type); return; }
    if (type === 'lojaroupas') {
      // Loja de Roupas de Lunópolis (a mesma da Bento City), com a porta aberta
      const mat = this.matFachada('scifi', 0xe1bee7, 0, 'under');
      this.predioComEntrada(x, z - 10, 40, 26, 12, mat, 0xce93d8, { semTopo: true, chao: new T.MeshStandardMaterial({ color: 0x37474f, roughness: 0.6, metalness: 0.3 }) });
      const sign = this.makeSign('LOJA DE ROUPAS', '#8e24aa', '#fff'); sign.position.set(x, 5.6, z + 3.32); S.add(sign);
      this.bbox(14, 0.25, 3, x, 4.2, z + 4.6, neon(0x8e24aa));
      return;
    }
    if (type === 'uplaza') {
      chao(this.sidewalkSub);
      // chafariz de holograma: anéis que giram e um núcleo que brilha
      const base = new T.Mesh(new T.CylinderGeometry(7, 7.5, 0.8, 40), this.metalMat); base.position.set(x, 0.4, z); S.add(base);
      const nucleo = new T.Mesh(new T.IcosahedronGeometry(1.6, 1), neon(0x4ae3ff)); nucleo.position.set(x, 4, z); S.add(nucleo);
      const aneis = [0, 1, 2].map((k) => { const a = new T.Mesh(new T.TorusGeometry(3 + k * 1.1, 0.12, 8, 48), new T.MeshBasicMaterial({ color: [0x4ae3ff, 0xff6ef0, 0x9dff6a][k], transparent: true, opacity: 0.8 })); a.position.set(x, 4, z); S.add(a); return a; });
      this.animados.push((dt, t) => { nucleo.rotation.y = t; aneis.forEach((a, k) => { a.rotation.x = t * (0.6 + k * 0.3); a.rotation.y = t * (0.4 + k * 0.2); }); });
      this.addCollider(x - 7, x + 7, z - 7, z + 7, 0.8);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; trees.push([x + Math.cos(a) * 18, 0.16, z + Math.sin(a) * 18, 0.9, 'cogumelo']); }
      this.locations.underSpawn = { x, z: z + 14 };
      this.fountainUnder = { x, z };
      return;
    }
    if (type === 'elevator') {
      // elevador: tubo de vidro até o teto da caverna (é por aqui que se chega e se volta para a Lua)
      chao(this.sidewalkSub);
      const tubo = new T.Mesh(new T.CylinderGeometry(5, 5, 140, 32, 1, true), new T.MeshStandardMaterial({ color: 0x9ff3ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, side: T.DoubleSide, depthWrite: false }));
      tubo.position.set(x, 70, z - 6); S.add(tubo);
      for (let k = 0; k < 14; k++) { const a = new T.Mesh(new T.TorusGeometry(5.1, 0.2, 6, 32), this.metalMat); a.rotation.x = Math.PI / 2; a.position.set(x, 2 + k * 10, z - 6); S.add(a); }
      const cabine = new T.Mesh(new T.CylinderGeometry(4.2, 4.2, 4, 24), new T.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.6, roughness: 0.3 })); cabine.position.set(x, 2.15, z - 6); S.add(cabine);
      this.addCollider(x - 4.3, x + 4.3, z - 10.3, z - 1.7, 140);
      const [label, bg, fg] = SIGNS_UNDER.elevator; this.placa(label, bg, fg, x, 6, z + 1, 0, 10, 2);
      this.locations.elevatorUnder = { x, z: z - 6, zone: { x, z: z + 6 }, chegada: { x, z: z + 10 } };
      return;
    }
    if (type === 'upark') {
      chao(new T.MeshStandardMaterial({ map: TX.grama('seca'), color: 0x6f5fa0, roughness: 1 }));
      for (let k = 0; k < 18; k++) { const a = r() * Math.PI * 2, rr = 8 + r() * 16; trees.push([x + Math.cos(a) * rr, 0.16, z + Math.sin(a) * rr, 0.8 + r() * 0.8, 'cogumelo']); }
      const lago = new T.Mesh(new T.CylinderGeometry(7, 7, 0.34, 32), new T.MeshStandardMaterial({ color: 0x2bd4ff, emissive: 0x0a6a8a, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 })); lago.position.set(x, 0.02, z); S.add(lago);
      return;
    }
    if (type === 'mushfarm') {
      chao(new T.MeshStandardMaterial({ map: TX.terraArada(), color: 0x9a7ab0, roughness: 1 }));
      for (let k = 0; k < 30; k++) trees.push([x - 20 + (k % 6) * 8, 0.16, z - 18 + Math.floor(k / 6) * 7, 0.35 + r() * 0.25, 'cogumelo']);
      const [label, bg, fg] = SIGNS_UNDER.mushfarm; this.placa(label, bg, fg, x, 4.5, z + 24.5, 0, 12, 2);
      for (const sx of [-6, 6]) this.addBox(0.3, 4.6, 0.3, x + sx, 0.15, z + 24.4, this.metalMat);
      this.locations.mushfarm.campo = { x, z: z - 4, w: 44, d: 36 };
      return;
    }
    if (type === 'gemmine') {
      chao(new T.MeshStandardMaterial({ map: TX.rocha('caverna'), roughness: 1 }));
      const pedraM = new T.MeshStandardMaterial({ map: TX.rocha('caverna'), color: 0x8a7a8a, flatShading: true });
      for (let k = 0; k < 9; k++) { const s = 3 + r() * 4, px = x - 18 + (k % 3) * 18 + (r() - 0.5) * 6, pz = z - 16 + Math.floor(k / 3) * 14; const p = new T.Mesh(new T.DodecahedronGeometry(s), pedraM); p.position.set(px, s * 0.45, pz); p.castShadow = true; S.add(p); this.addCollider(px - s * 0.7, px + s * 0.7, pz - s * 0.7, pz + s * 0.7, s * 1.1); }
      for (let k = 0; k < 14; k++) { const c = new T.Mesh(new T.OctahedronGeometry(0.6 + r() * 0.6), neon([0xff5252, 0x40c4ff, 0x69f0ae, 0xffd740][k % 4])); c.position.set(x + (r() - 0.5) * 44, 0.8 + r() * 2, z + (r() - 0.5) * 40); c.scale.y = 1.6; S.add(c); }
      // trilhos do carrinho de mina
      for (let k = 0; k < 20; k++) this.bbox(2.2, 0.12, 0.3, x - 20 + k * 2.1, 0.17, z + 20, this.woodMat);
      for (const dz of [-0.6, 0.6]) this.bbox(42, 0.1, 0.1, x, 0.3, z + 20 + dz, this.metalMat);
      const [label, bg, fg] = SIGNS_UNDER.gemmine; this.placa(label, bg, fg, x, 5, z + 26, 0, 10, 2);
      this.locations.gemmine.campo = { x, z: z - 6, w: 46, d: 34 };
      return;
    }
    // os outros: prédio de trabalho com fachada futurista, letreiro de neon e porta de vidro
    const [label, bg, fg] = SIGNS_UNDER[type] || ['LUNÓPOLIS', '#311b92', '#fff'];
    const mat = this.matFachada('scifi', { robotshop: 0xc8d8e8, lab: 0xd8fff4, power: 0xfff0c8, ubus: 0xc8d0ff, lunch: 0xffd8ec }[type] || 0xffffff, 0, 'under');
    this.predioComEntrada(x, z - 10, 40, 26, type === 'lab' ? 16 : 12, mat, 0x90a4ae, { semTopo: true, chao: new T.MeshStandardMaterial({ color: 0x37474f, roughness: 0.6, metalness: 0.3 }) });
    const sign = this.makeSign(label, bg, fg); sign.position.set(x, 5.6, z + 3.32); S.add(sign);
    this.bbox(14, 0.25, 3, x, 4.2, z + 4.6, neon(new T.Color(bg).getHex()));
    if (type === 'power') {
      const reator = new T.Mesh(new T.CylinderGeometry(4, 4, 10, 24), new T.MeshStandardMaterial({ color: 0x546e7a, metalness: 0.7, roughness: 0.3 })); reator.position.set(x + 13, 5.15, z + 14); S.add(reator);
      const nucleo = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 10.4, 24), neon(0xffd740)); nucleo.position.copy(reator.position); nucleo.scale.set(0.8, 1, 0.8); S.add(nucleo);
      this.addCollider(x + 9, x + 17, z + 10, z + 18, 10.2);
      this.animados.push((dt, t) => { nucleo.material.emissiveIntensity = 1.2 + Math.sin(t * 6) * 0.5; });
    }
    if (type === 'lab') {
      const dom = new T.Mesh(new T.SphereGeometry(8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0xb2fff0, transparent: true, opacity: 0.45, metalness: 0.3, roughness: 0.1 })); dom.position.set(x, 16.15, z - 10); S.add(dom);
    }
    if (type === 'robotshop') {
      for (let k = 0; k < 2; k++) this.bbox(8, 6, 0.2, x - 11 + k * 22, 0.15, z + 3.1, new T.MeshStandardMaterial({ map: TX.chapaOndulada(), color: 0xffb300, metalness: 0.4 }), false, 0, [6, 6]);
    }
    if (type === 'ubus') {
      const tet = new T.Mesh(new T.BoxGeometry(44, 0.3, 8), neon(0x3d5afe)); tet.position.set(x, 5.2, z + 15); S.add(tet);
      for (let k = 0; k < 6; k++) this.bbox(0.3, 5, 0.3, x - 20 + k * 8, 0.15, z + 18.5, this.poleMat, true);
    }
    for (const sx of [-17, 17]) trees.push([x + sx, 0.16, z + 18, 0.8, 'cogumelo']);
  },

  mapaSub() {
    const ox = -UX + 560, oz = -UZ + 560, s = 0.8, W = Math.round(1120 * s);
    const c = document.createElement('canvas'); c.width = W; c.height = W;
    const g = c.getContext('2d'), X = (x) => (x + ox) * s, Z = (z) => (z + oz) * s;
    g.fillStyle = '#1a1226'; g.fillRect(0, 0, W, W);
    g.fillStyle = '#3a2f4a'; g.beginPath(); g.arc(X(UX), Z(UZ), 540 * s, 0, 7); g.fill();
    this.desenharCidade(g, X, Z, s, CITIES.under, SPECIAL_UNDER, { rua: '#2b3140', bloco: '#5b6478', especial: '#7a6a9a' });
    g.fillStyle = '#8a92a8';
    for (const b of this.buildings) if (b.zone === 'under') g.fillRect(X(b.x0), Z(b.z0), (b.x1 - b.x0) * s, (b.z1 - b.z0) * s);
    g.fillStyle = '#a7ffeb'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('LUNÓPOLIS', X(UX), Z(UZ - 410));
    return { c, ox, oz, s };
  },
};
