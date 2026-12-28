// Objetos que se repetem pela cidade (carros, árvores, lixo, mato, postes, sacos, bancos…).
// A cidade guarda só ONDE fica cada um. Perto do jogador a malha completa é montada aos poucos, um pedaço por quadro;
// longe aparece uma versão bem mais simples, e o que é pequeno demais para ser visto nem existe.
import * as THREE from 'three';
import { pack, simplify, slim, fat, NO_UV } from './geom.js';
import { lean, upload } from '../gfx/mem.js';
import { G } from '../game/ctx.js';

const CH = 48, HALF = CH / 2;
const CARDS = new Set(['foliage', 'needle', 'flower']); // folhas recortadas: continuam com a própria textura
const NOFAR = new Set(['glow', 'leaf', 'bottle', 'shard', 'mesh', 'pool', 'water', 'tin', 'trash']); // de longe não aparece
const NOCAST = new Set(['glow', 'bottle', 'shard', 'water', 'pool', 'mesh', 'granule', 'sand']);

// cor média do material em cada ponto da textura (para a versão de longe ter a mesma cor da de perto)
function sampler(m) {
  const k = m.color || new THREE.Color(1, 1, 1), im = m.map && m.map.image, mini = m.map && m.map.userData.mini; if (!mini && (!im || !im.width)) { const o = [k.r, k.g, k.b]; return () => o; }
  const S = 48; let d = mini;
  if (!d) { const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, S, S); d = x.getImageData(0, 0, S, S).data; }
  const L = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; L[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  const o = [0, 0, 0], fl = m.map.flipY !== false; return (u, v) => { u -= Math.floor(u); v -= Math.floor(v); const i = ((Math.min(S - 1, ((fl ? 1 - v : v) * S) | 0)) * S + Math.min(S - 1, (u * S) | 0)) * 4; o[0] = L[d[i]] * k.r; o[1] = L[d[i + 1]] * k.g; o[2] = L[d[i + 2]] * k.b; return o; };
}

export class Detail {
  constructor() {
    this.group = new THREE.Group(); this.group.name = 'detalhe'; this.map = new Map(); this.cells = []; this.kNear = 1; this.stats = { near: 0, built: 0, ms: 0, max: 0 };
  }
  add(tpl, x, y, z, r, s) {
    if (!tpl.slim) { tpl.slim = true; tpl.geo = tpl.geo.map(([mat, g]) => [mat, slim(g, !NO_UV.has(mat))]); } // o modelo fica guardado compactado
    const i = Math.floor(x / CH), j = Math.floor(z / CH), key = i + ',' + j; let c = this.map.get(key);
    if (!c) { c = { x: (i + 0.5) * CH, z: (j + 0.5) * CH, items: [], near: null, far: null, y0: 0 }; this.map.set(key, c); this.cells.push(c); }
    c.items.push({ t: tpl, x, y, z, c: Math.cos(r), s: Math.sin(r), k: s });
  }
  lod(t, M) { // versão de longe de um modelo
    if (t.far !== undefined) return t.far; const solid = [], cards = {}; let r = 0;
    for (const [mat, g] of t.geo) { if (!g.boundingSphere) g.computeBoundingSphere(); r = Math.max(r, g.boundingSphere.center.length() + g.boundingSphere.radius); if (NOFAR.has(mat)) continue; if (CARDS.has(mat)) (cards[mat] ||= []).push(g); else solid.push([fat(g), this.smp[mat] || (this.smp[mat] = sampler(M[mat]))]); }
    t.r = r; const cell = Math.max(0.22, Math.min(0.6, r / 9)); const g = solid.length ? simplify(solid, cell) : null; return t.far = { g, cards };
  }
  finalize(M, q) {
    this.M = M; this.q = q; this.smp ||= {}; let up = []; this.rNear = [44, 56, 78, 100][q]; this.rFar = [250, 310, 385, 430][q]; if (q === 0 && G.settings.lite) { this.rNear = 36; this.rFar = 180; } const all = [];
    for (const c of this.cells) {
      const L = { plain: [] }; for (const it of c.items) { const f = this.lod(it.t, M); if (f.g) L.plain.push({ ...it, g: f.g }); for (const m in f.cards) for (const g of f.cards[m]) (L[m] ||= []).push({ ...it, g }); }
      c.far = []; for (const m in L) if (L[m].length) { const g = pack(L[m], { uv: m !== 'plain' }); const o = new THREE.Mesh(g, M[m]); o.castShadow = false; o.receiveShadow = q >= 2; o.matrixAutoUpdate = false; o.visible = false; lean(g); up.push(g); if (up.length > 24) { upload(up); up = []; } c.far.push(o); this.group.add(o); all.push(o); }
      c.r = 0; for (const o of c.far) c.r = Math.max(c.r, o.geometry.boundingSphere.radius); let y0 = Infinity; for (const it of c.items) y0 = Math.min(y0, it.y); c.y0 = y0;
    }
    upload(up); this.smp = null; this.group.matrixAutoUpdate = false; return all;
  }
  build(c) { // malha completa de um pedaço
    const by = new Map(); for (const it of c.items) for (const [mat, g] of it.t.geo) { let a = by.get(mat); if (!a) by.set(mat, a = []); a.push({ g, x: it.x, y: it.y, z: it.z, c: it.c, s: it.s, k: it.k }); }
    c.near = []; for (const [mat, L] of by) { const g = pack(L, { uv: !NO_UV.has(mat) }); if (!g) continue; lean(g); const m = this.M[mat], o = new THREE.Mesh(g, m); o.castShadow = this.q >= 1 && !NOCAST.has(mat); o.receiveShadow = mat !== 'glow'; o.matrixAutoUpdate = false; if (m.transparent) o.renderOrder = 1; this.group.add(o); c.near.push(o); }
    this.stats.built++;
  }
  drop(c) { for (const o of c.near) { this.group.remove(o); o.geometry.dispose(); } c.near = null; }
  // chamada a cada quadro. all: monta tudo o que está perto de uma vez (começo do jogo, teletransporte)
  update(cam, all = false) {
    const x = cam.x, z = cam.z, zm = this.zoom || 1, R = this.rNear * this.kNear * zm, F = this.rFar * Math.min(1.4, zm); let best = null, bd = Infinity; const t0 = performance.now(); let n = 0;
    for (const c of this.cells) {
      const dx = Math.max(0, Math.abs(x - c.x) - HALF), dz = Math.max(0, Math.abs(z - c.z) - HALF), d = c.d = Math.hypot(dx, dz, Math.max(0, cam.y - c.y0 - 12) * 0.8);
      if (c.near) { n++; if (d > R + 16) { this.drop(c); } } else if (d < R) { if (all) this.build(c); else if (d < bd) { bd = d; best = c; } }
      const f = !c.near && d < F; if (c.vis !== f) { c.vis = f; for (const o of c.far) o.visible = f; }
    }
    if (best) { this.build(best); best.vis = false; for (const o of best.far) o.visible = false; const ms = performance.now() - t0; this.stats.ms += ms; this.stats.max = Math.max(this.stats.max, ms); }
    this.stats.near = n;
  }
}
