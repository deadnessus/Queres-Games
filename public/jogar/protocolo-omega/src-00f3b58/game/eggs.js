// Ovos e gosma alienígena espalhados pela cidade. Os ovos estouram com tiro, soco ou explosão;
// alguns chocam quando o jogador chega perto e soltam filhotes.
import * as THREE from 'three';
import { Audio } from '../core/audio.js';
import { G, Bus } from './ctx.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const mergeG = (arr) => { const out = mergeGeometries(arr.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; })); return out; };

function veinTexture() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#5d6b3a'); g.addColorStop(0.55, '#3e4a26'); g.addColorStop(1, '#262c18'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  // manchas
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${120 + Math.random() * 60},${110 + Math.random() * 50},${60 + Math.random() * 30},${0.08 + Math.random() * 0.12})`; x.beginPath(); x.ellipse(Math.random() * S, Math.random() * S, 3 + Math.random() * 14, 2 + Math.random() * 8, Math.random() * 3, 0, 7); x.fill(); }
  // veias que sobem da base e se ramificam
  const vein = (px, py, ang, w, len) => {
    x.lineCap = 'round';
    for (let k = 0; k < len; k++) {
      const nx = px + Math.cos(ang) * 4, ny = py + Math.sin(ang) * 4;
      x.strokeStyle = `rgba(170,40,60,${0.55 * w})`; x.lineWidth = 3.2 * w; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
      x.strokeStyle = `rgba(255,140,120,${0.35 * w})`; x.lineWidth = 1.1 * w; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
      px = nx; py = ny; ang += (Math.random() - 0.5) * 0.6;
      if (w > 0.35 && Math.random() < 0.07) vein(px, py, ang + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6), w * 0.6, len * 0.5);
    }
  };
  for (let i = 0; i < 9; i++) vein(Math.random() * S, S, -Math.PI / 2 + (Math.random() - 0.5) * 0.6, 1, 40 + Math.random() * 25);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

// relevo da gosma: bolhas e escorridos, para o brilho não ficar liso como tinta
function gooNormal() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const h = new Float32Array(S * S);
  for (let k = 0; k < 140; k++) { const cx = Math.random() * S, cy = Math.random() * S, r = 3 + Math.random() * 16, a = 0.4 + Math.random() * 0.8;
    for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) { const d = Math.hypot(xx, yy) / r; if (d > 1) continue; const px = (Math.floor(cx + xx) + S) % S, py = (Math.floor(cy + yy) + S) % S; h[py * S + px] += a * Math.cos(d * Math.PI / 2) ** 2; } }
  const img = x.createImageData(S, S);
  for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) {
    const hl = h[yy * S + (xx + S - 1) % S], hr = h[yy * S + (xx + 1) % S], hu = h[((yy + S - 1) % S) * S + xx], hd = h[((yy + 1) % S) * S + xx];
    let nx = (hl - hr) * 2.2, ny = (hu - hd) * 2.2, nz = 1; const L = Math.hypot(nx, ny, nz); const i = (yy * S + xx) * 4;
    img.data[i] = (nx / L * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / L * 0.5 + 0.5) * 255; img.data[i + 2] = (nz / L * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// gosma de várias cores: âmbar ácido, verde tóxico, roxa e azul
const GOO_PAL = [
  { base: '#7a3206', a: [230, 120, 20], dk: [70, 22, 4], vn: [255, 200, 60], emi: 0xff6a10, bub: 0xffa040, bemi: 0xff7a1a },
  { base: '#1d4a0b', a: [120, 220, 40], dk: [8, 32, 4], vn: [215, 255, 100], emi: 0x55ff1a, bub: 0x9cff50, bemi: 0x66ff22 },
  { base: '#3a0e50', a: [175, 70, 235], dk: [22, 4, 38], vn: [240, 160, 255], emi: 0xa030ff, bub: 0xd080ff, bemi: 0xb040ff },
  { base: '#06324a', a: [40, 190, 235], dk: [2, 18, 32], vn: [160, 250, 255], emi: 0x18c8ff, bub: 0x70e8ff, bemi: 0x30d0ff },
];
function gooColor(P) {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  x.fillStyle = P.base; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 180; i++) { const c = Math.random(); x.fillStyle = c < 0.45 ? rgba(P.a, 0.15 + Math.random() * 0.25) : c < 0.75 ? rgba(P.dk, 0.2 + Math.random() * 0.3) : rgba(P.vn, 0.12 + Math.random() * 0.2); x.beginPath(); x.ellipse(Math.random() * S, Math.random() * S, 4 + Math.random() * 22, 3 + Math.random() * 14, Math.random() * 3, 0, 6.28); x.fill(); }
  x.lineCap = 'round'; for (let i = 0; i < 40; i++) { x.strokeStyle = rgba(P.vn, 0.15 + Math.random() * 0.25); x.lineWidth = 1 + Math.random() * 2; x.beginPath(); let px = Math.random() * S, py = Math.random() * S; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (Math.random() - 0.5) * 30; py += (Math.random() - 0.5) * 30; x.lineTo(px, py); } x.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// ovos: 4 formatos e 4 cores diferentes
const EGG_V = [
  { color: 0xb8b8a8, emi: 0xff8a2a, sheen: 0xd09050, core: 0xffb030 }, // oval cor de âmbar
  { color: 0x98c488, emi: 0x55ff22, sheen: 0x80d060, core: 0x9cff40 }, // redondo verde
  { color: 0xb492d0, emi: 0xa040ff, sheen: 0xc080ff, core: 0xd070ff }, // alto com gomos, roxo
  { color: 0xa4d4f0, emi: 0x20c8ff, sheen: 0x70d0ff, core: 0x80f0ff }, // com calombos pontudos, azul
];
function eggGeo(v) {
  const g = new THREE.SphereGeometry(0.42, 28, 20);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), h = y / 0.42;
    if (v === 0) { y *= 1.38; if (y > 0.46) { const k = (y - 0.46) / 0.12; x *= 1 - 0.25 * k; z *= 1 - 0.25 * k; } }
    else if (v === 1) { x *= 1.12; z *= 1.12; y *= 1.02; }
    else if (v === 2) { const rib = 1 + 0.09 * Math.max(0, Math.cos(a * 7)) ; x *= 0.78 * rib; z *= 0.78 * rib; y *= 1.85; }
    else { const bump = 1 + 0.16 * Math.pow(Math.max(0, Math.sin(a * 5) * Math.sin(h * 4.5 + 0.6)), 3); x *= 1.05 * bump; z *= 1.05 * bump; y *= 1.15 * (1 + (bump - 1) * 0.4); }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); g.computeBoundingBox(); g.translate(0, -g.boundingBox.min.y, 0);
  return g;
}
// plantas alienígenas: bulbos que brilham, cogumelos e cristais
const PLANT_COL = [0x30e8ff, 0xb050ff, 0xff50c0, 0x80ff40, 0x40a0ff];

export class Eggs {
  constructor(scene, world, plan, fx) {
    this.scene = scene; this.world = world; this.fx = fx; this.aliens = null; this.player = null;
    this.list = []; this.burst = new Set(); this.t = 0;
    this.buildGoo(plan.goo || []);
    this.buildEggs(plan.eggs || []);
    this.buildPlants(plan.aplants || []);
  }
  buildGoo(all) {
    this.gooMats = []; this.bubSets = [];
    for (let c = 0; c < GOO_PAL.length; c++) { const list = all.filter((g) => (g.c || 0) === c); if (list.length) this.buildGooSet(list, GOO_PAL[c]); }
  }
  buildGooSet(list, PAL) {
    let pos = [], idx = [], base = 0;
    const blob = (cx, cz, r, sx, rot, y) => {
      const N = 20; pos.push(cx, y + Math.min(0.07, r * 0.035), cz); const c0 = base; base++;
      const ph = Math.random() * 6.28, ph2 = Math.random() * 6.28;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2; const rr = r * (0.72 + 0.18 * Math.sin(a * 3 + ph) + 0.12 * Math.sin(a * 5 + ph2));
        const lx = Math.cos(a) * rr * sx, lz = Math.sin(a) * rr;
        pos.push(cx + lx * Math.cos(rot) - lz * Math.sin(rot), y, cz + lx * Math.sin(rot) + lz * Math.cos(rot)); base++;
      }
      for (let i = 0; i < N; i++) idx.push(c0, c0 + 1 + ((i + 1) % N), c0 + 1 + i);
    };
    // dividida em pedaços de 150 m: só a gosma que está na tela é desenhada
    const parts = new Map(); for (const g of list) { const k = Math.floor(g.x / 150) + ',' + Math.floor(g.z / 150); let a = parts.get(k); if (!a) parts.set(k, a = []); a.push(g); }
    if (!this._gooN) this._gooN = gooNormal();
    const cm = gooColor(PAL);
    const mat = new THREE.MeshPhysicalMaterial({ map: cm, color: 0xffffff, normalMap: this._gooN, normalScale: new THREE.Vector2(1.1, 1.1), emissive: PAL.emi, emissiveMap: cm, emissiveIntensity: 0.14, roughness: 0.06, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.93, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
    this.gooMats.push(mat);
    for (const part of parts.values()) { pos = []; idx = []; base = 0; for (const g of part) {
      const y = this.world.groundBase(g.x, g.z) + 0.035;
      blob(g.x, g.z, g.s, g.trail ? 2.6 : 1.15, g.rot, y);
      const nd = 2 + Math.floor(Math.random() * 4);
      for (let k = 0; k < nd; k++) { const a = Math.random() * 6.28, r = g.s * (1.1 + Math.random() * 0.9); blob(g.x + Math.cos(a) * r, g.z + Math.sin(a) * r, g.s * (0.12 + Math.random() * 0.18), 1, 0, y + 0.002); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] * 0.45, pos[i + 2] * 0.45); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; mesh.renderOrder = 1; this.scene.add(mesh); }
    // bolhas na gosma (estouram e voltam devagar)
    const bub = []; for (const g of list) { const nb = Math.floor(g.s * 2.2); for (let k = 0; k < nb; k++) { const a = Math.random() * 6.28, r = Math.random() * g.s * 0.8; bub.push({ x: g.x + Math.cos(a) * r, z: g.z + Math.sin(a) * r, y: this.world.groundBase(g.x, g.z) + 0.04, s: 0.04 + Math.random() * 0.12, ph: Math.random() * 6, sp: 0.15 + Math.random() * 0.35 }); } }
    if (bub.length) {
      if (!this._bubG) this._bubG = new THREE.SphereGeometry(1, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2);
      const bm = new THREE.MeshPhysicalMaterial({ color: PAL.bub, emissive: PAL.bemi, emissiveIntensity: 0.25, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.75, depthWrite: false });
      const im = new THREE.InstancedMesh(this._bubG, bm, bub.length); im.renderOrder = 2; im.count = 0; im.frustumCulled = false; this.scene.add(im); this.bubSets.push({ mesh: im, list: bub });
    }
  }
  buildEggs(list) {
    if (!list.length) return;
    const tex = veinTexture(); this.eggSets = [];
    for (let v = 0; v < EGG_V.length; v++) {
      const L = list.filter((d) => (d.v || 0) === v); const total = L.reduce((a, e) => a + e.n, 0); if (!total) continue;
      const V = EGG_V[v]; const shellGeo = eggGeo(v); const hgt = shellGeo.boundingBox.max.y - shellGeo.boundingBox.min.y;
      const shellMat = new THREE.MeshPhysicalMaterial({ map: tex, color: V.color, emissive: V.emi, emissiveMap: tex, emissiveIntensity: 0.1, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.5, sheenColor: new THREE.Color(V.sheen), transparent: true, opacity: 0.82 });
      const coreGeo = new THREE.SphereGeometry(0.22, 12, 10); coreGeo.scale(1, hgt / 0.62, 1); coreGeo.translate(0, hgt * 0.48, 0);
      const coreMat = new THREE.MeshBasicMaterial({ color: V.core, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
      // um conjunto por pedaço da cidade (128 m): os ovos longe não são desenhados
      const byChunk = new Map(); for (const d of L) { const key = Math.floor(d.x / 128) + ',' + Math.floor(d.z / 128); (byChunk.get(key) || byChunk.set(key, []).get(key)).push(d); }
      for (const CL of byChunk.values()) {
      const ctot = CL.reduce((a, e) => a + e.n, 0);
      const shell = new THREE.InstancedMesh(shellGeo, shellMat, ctot); shell.castShadow = true; shell.receiveShadow = true;
      const core = new THREE.InstancedMesh(coreGeo, coreMat, ctot); shell.userData.cullD = core.userData.cullD = 'small';
      const set = { shell, core, shellMat, coreMat, ph: v * 1.3 }; this.eggSets.push(set);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
      let k = 0;
      for (const d of CL) {
        const y = this.world.groundBase(d.x, d.z);
        const c = { id: d.id, x: d.x, z: d.z, y, hatch: d.hatch, alive: true, hp: 30, i0: k, n: d.n, set };
        for (let i = 0; i < d.n; i++) {
          const a = d.rot + (i / d.n) * Math.PI * 2 + Math.random() * 0.4, r = i === 0 ? 0 : 0.45 + Math.random() * 0.45 + (v === 1 ? 0.1 : 0);
          const sc = (i === 0 ? 1.15 : 0.7 + Math.random() * 0.4);
          e.set((Math.random() - 0.5) * 0.35, Math.random() * 6.28, (Math.random() - 0.5) * 0.35); q.setFromEuler(e); sv.setScalar(sc);
          pv.set(d.x + Math.cos(a) * r, y - 0.05, d.z + Math.sin(a) * r); m.compose(pv, q, sv);
          shell.setMatrixAt(k, m); core.setMatrixAt(k, m); k++;
        }
        c.pos = new THREE.Vector3(d.x, y + 0.5, d.z); c.r = 1.15;
        c.hit = (dmg) => { if (!c.alive) return; c.hp -= dmg; Bus.dmgNum(c.pos.clone().setY(c.pos.y + 0.4), dmg, false); if (c.hp <= 0) this.pop(c, false); };
        this.list.push(c);
      }
      shell.instanceMatrix.needsUpdate = true; core.instanceMatrix.needsUpdate = true;
      shell.computeBoundingSphere(); core.computeBoundingSphere();
      this.scene.add(shell); this.scene.add(core);
      }
    }
  }
  buildPlants(list) {
    if (!list.length) return;
    this.plantMats = [];
    const kinds = [[], [], []]; for (const p of list) if (!this.world.nav || this.world.nav.isFree(p.x, p.z)) kinds[p.k].push(p);
    const col = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
    const place = (protos, LL, glowIdx) => {
      const byChunk = new Map(); for (const p of LL) { const key = Math.floor(p.x / 128) + ',' + Math.floor(p.z / 128); (byChunk.get(key) || byChunk.set(key, []).get(key)).push(p); }
      for (const L of byChunk.values()) {
      const meshes = protos.map((pr) => { const me = new THREE.InstancedMesh(pr.geometry, pr.material, L.length); me.castShadow = pr.castShadow; me.receiveShadow = pr.receiveShadow; me.userData.cullD = 'small'; return me; });
      L.forEach((p, i) => {
        const y = this.world.groundBase(p.x, p.z); e.set((Math.random() - 0.5) * 0.15, p.rot, (Math.random() - 0.5) * 0.15); q.setFromEuler(e); sv.setScalar(p.s); pv.set(p.x, y - 0.02, p.z); m.compose(pv, q, sv);
        for (const me of meshes) me.setMatrixAt(i, m);
        col.set(PLANT_COL[p.c % PLANT_COL.length]); for (const gi of glowIdx) meshes[gi].setColorAt(i, col);
      });
      for (const me of meshes) { me.instanceMatrix.needsUpdate = true; if (me.instanceColor) me.instanceColor.needsUpdate = true; me.computeBoundingSphere(); this.scene.add(me); }
      }
      for (const pr of protos) pr.dispose?.();
    };
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x1c3a40, roughness: 0.55, metalness: 0.05 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.0, roughness: 0.3, transparent: true, opacity: 0.95 });
    glowMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * 0.85;'); }; // brilha na cor de cada planta
    this.plantMats.push(glowMat);
    // 1) bulbos: talos finos e curvados com uma bolinha que brilha na ponta
    if (kinds[0].length) {
      const stems = [], bulbs = [];
      for (let j = 0; j < 5; j++) {
        const a = j * 1.3, lean = 0.15 + (j % 3) * 0.12, h = 0.6 + (j % 4) * 0.22, bx = Math.cos(a) * 0.12, bz = Math.sin(a) * 0.12;
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(bx, 0, bz), new THREE.Vector3(bx, h * 0.6, bz), new THREE.Vector3(bx + Math.cos(a) * lean, h, bz + Math.sin(a) * lean));
        stems.push(new THREE.TubeGeometry(curve, 8, 0.018, 5, false));
        const bg = new THREE.SphereGeometry(0.055 + (j % 2) * 0.02, 10, 8); const tp = curve.getPoint(1); bg.translate(tp.x, tp.y, tp.z); bulbs.push(bg);
      }
      const sG = mergeG(stems), bG = mergeG(bulbs);
      place([new THREE.InstancedMesh(sG, stemMat, kinds[0].length), new THREE.InstancedMesh(bG, glowMat, kinds[0].length)], kinds[0], [1]);
    }
    // 2) cogumelos alienígenas: pé claro e chapéu que brilha
    if (kinds[1].length) {
      const st = [], cap = [];
      for (let j = 0; j < 3; j++) {
        const ox = [0, 0.22, -0.16][j], oz = [0, 0.1, 0.18][j], sc = [1, 0.6, 0.45][j];
        const sg = new THREE.CylinderGeometry(0.035 * sc, 0.05 * sc, 0.42 * sc, 8); sg.translate(ox, 0.21 * sc, oz); st.push(sg);
        const cg = new THREE.SphereGeometry(0.17 * sc, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); cg.scale(1, 0.65, 1); cg.translate(ox, 0.4 * sc, oz); cap.push(cg);
      }
      const stM = new THREE.MeshStandardMaterial({ color: 0xbcc4d0, roughness: 0.6 });
      place([new THREE.InstancedMesh(mergeG(st), stM, kinds[1].length), new THREE.InstancedMesh(mergeG(cap), glowMat, kinds[1].length)], kinds[1], [1]);
    }
    // 3) cristais: pontas de cristal transparentes e brilhantes
    if (kinds[2].length) {
      const cr = [];
      for (let j = 0; j < 6; j++) {
        const h = 0.35 + (j * 37 % 5) * 0.12, r = 0.05 + (j % 3) * 0.02; const g = new THREE.CylinderGeometry(r, r * 1.1, h, 6); const tip = new THREE.ConeGeometry(r, r * 2.2, 6); tip.translate(0, h / 2 + r * 1.1, 0);
        const one = mergeG([g, tip]); one.translate(0, h / 2, 0); one.rotateZ((j % 2 ? 1 : -1) * (0.15 + j * 0.06)); one.rotateY(j * 1.05); one.translate(Math.cos(j * 1.05) * 0.08, 0, Math.sin(j * 1.05) * 0.08); cr.push(one);
      }
      const crM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0.0, transmission: 0.0, transparent: true, opacity: 0.8, clearcoat: 1, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0.0 });
      crM.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * 0.55;'); };
      place([new THREE.InstancedMesh(mergeG(cr), crM, kinds[2].length)], kinds[2], [0]);
    }
  }
  register(combat) { this.combat = combat; for (const c of this.list) combat.targets.push(c); }
  hide(c) {
    const z = new THREE.Matrix4().makeScale(0, 0, 0); const S = c.set;
    for (let i = 0; i < c.n; i++) { S.shell.setMatrixAt(c.i0 + i, z); S.core.setMatrixAt(c.i0 + i, z); }
    S.shell.instanceMatrix.needsUpdate = true; S.core.instanceMatrix.needsUpdate = true;
  }
  // estoura o ovo; hatch = chocou sozinho (solta filhotes)
  pop(c, hatch, silent = false) {
    if (!c.alive) return; c.alive = false; this.burst.add(c.id); this.hide(c);
    if (silent) return;
    this.fx.acidSplash(c.pos); this.fx.acidSplash(c.pos.clone().setY(c.pos.y + 0.3));
    Audio.play('alienDeath', { pos: c.pos, vol: 0.55 });
    if (hatch && this.aliens) {
      this.aliens.wave(Math.random() < 0.7 ? ['rastejador', 'rastejador'] : ['rastejador', 'peconhento'], c.x, c.z);
      Bus.notify('Os ovos chocaram!', 'bad');
    }
  }
  update(dt, P) {
    this.t += dt;
    if (this.bubSets && P) for (const B of this.bubSets) {
      // só as bolhas perto do jogador mexem (as outras ficam paradas)
      const m = this._bm || (this._bm = new THREE.Matrix4()); let n = 0; const lv = !!P.level;
      for (let i = 0; i < B.list.length; i++) {
        const b = B.list[i]; if (lv || Math.abs(b.x - P.p.x) + Math.abs(b.z - P.p.z) > 60) continue; // longe são pequenas demais para ver
        const c = (this.t * b.sp + b.ph) % 1; const s = b.s * (c < 0.85 ? c / 0.85 : 0.01);
        m.makeScale(s, s * 0.8, s); m.setPosition(b.x, b.y, b.z); B.mesh.setMatrixAt(n++, m);
      }
      B.mesh.count = n; B.mesh.visible = n > 0; if (n) B.mesh.instanceMatrix.needsUpdate = true;
    }
    if (this.gooMats) for (const gm of this.gooMats) gm.emissiveIntensity = 0.11 + 0.05 * Math.sin(this.t * 1.3);
    if (this.eggSets) for (const S of this.eggSets) { const k = 0.5 + 0.5 * Math.sin(this.t * 1.7 + S.ph); S.shellMat.emissiveIntensity = 0.06 + 0.12 * k; S.coreMat.opacity = 0.55 + 0.4 * k; }
    if (!P || P.level || P.dead) return;
    for (const c of this.list) {
      if (!c.alive || !c.hatch) continue;
      const dx = c.x - P.p.x, dz = c.z - P.p.z; if (dx * dx + dz * dz > 30) continue;
      this.pop(c, true);
    }
  }
  save() { return [...this.burst]; }
  load(ids) { for (const id of ids || []) { const c = this.list.find((x) => x.id === id); if (c) this.pop(c, false, true); } }
}
