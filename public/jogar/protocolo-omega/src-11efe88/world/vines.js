// Invasão alienígena na cidade (como na imagem do Jojô): cipós verdes pendurados nos prédios e esticados
// entre eles por cima das ruas, raízes espalhadas no chão, casulos que brilham, poças d'água nas ruas
// e placas "REFÚGIO – ZONA SEGURA" na entrada dos refúgios.
import { edgeAt } from './round.js';
import * as THREE from 'three';
import { RNG } from '../core/utils.js';
import { MAP, REFUGES, inRefuge, CRATER_R, roadX } from './layout.js';

// tubo que afina da base até a ponta, ao longo de uma curva
function taper(pts, r0, r1, radial, seg, out, col, c0, c1) {
  const curve = new THREE.CatmullRomCurve3(pts); const fr = curve.computeFrenetFrames(seg, false);
  const base = out.pos.length / 3; const P = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg; curve.getPointAt(t, P); const r = r0 + (r1 - r0) * Math.pow(t, 0.8) + Math.sin(t * 40) * r0 * 0.06; const N = fr.normals[i], Bn = fr.binormals[i];
    const k = t; const cr = c0[0] + (c1[0] - c0[0]) * k, cg = c0[1] + (c1[1] - c0[1]) * k, cb = c0[2] + (c1[2] - c0[2]) * k;
    for (let j = 0; j < radial; j++) { const a = j / radial * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      out.pos.push(P.x + (N.x * ca + Bn.x * sa) * r, P.y + (N.y * ca + Bn.y * sa) * r, P.z + (N.z * ca + Bn.z * sa) * r);
      out.nor.push(N.x * ca + Bn.x * sa, N.y * ca + Bn.y * sa, N.z * ca + Bn.z * sa); out.col.push(cr, cg, cb); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) { const a = base + i * radial + j, b = base + i * radial + (j + 1) % radial, c = a + radial, d = b + radial; out.idx.push(a, b, c, b, d, c); }
}
function blob(out, x, y, z, r, sy, col, ws = 10, hs = 8) {
  const g = new THREE.SphereGeometry(r, ws, hs); g.scale(1, sy, 1); g.translate(x, y, z);
  const base = out.pos.length / 3; const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { out.pos.push(p.getX(i), p.getY(i), p.getZ(i)); out.nor.push(n.getX(i), n.getY(i), n.getZ(i)); out.col.push(col[0], col[1], col[2]); }
  const ix = g.index.array; for (let i = 0; i < ix.length; i++) out.idx.push(base + ix[i]); g.dispose();
}
const newBuf = () => ({ pos: [], nor: [], col: [], idx: [] });
function toGeo(o) { if (!o.idx.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.col, 3)); g.setIndex(o.idx); g.computeBoundingSphere(); return g; }

export class CityInvasion {
  constructor(scene, world, plan, quality = 'high') {
    this.scene = scene; this.spots = []; this.group = new THREE.Group(); this.group.name = 'invasao'; scene.add(this.group);
    const rng = new RNG(4242); const k = quality === 'low' ? 0.5 : quality === 'medium' ? 0.8 : 1; const radial = quality === 'low' ? 4 : 6;
    const gy = (x, z) => (world.groundBase ? world.groundBase(x, z) : 0);
    const chunks = new Map(); const CH = 200; const chunk = (x, z) => { const key = Math.floor(x / CH) + ',' + Math.floor(z / CH); let c = chunks.get(key); if (!c) { c = { v: newBuf(), p: newBuf(), w: newBuf() }; chunks.set(key, c); } return c; };
    const VC0 = [0.36, 0.5, 0.13], VC1 = [0.66, 0.8, 0.28];      // cipó: base escura, ponta clara
    const okB = (b) => !inRefuge(b.x, b.z, 55) && Math.hypot(b.x, b.z) > CRATER_R + 10 && b.kind !== 'military' && b.damage < 3;
    // altura de verdade do prédio naquele ponto da fachada (partes desabadas são mais baixas)
    const topAt = (b, x, z) => { if (b.round) return b.round.top; const c = b.cells; if (!c || !c.hs) return b.h; const i = Math.max(0, Math.min(c.nx - 1, Math.floor((x - c.xmin) / c.cw))), j = Math.max(0, Math.min(c.nz - 1, Math.floor((z - c.zmin) / c.cd))); return c.hs[j * c.nx + i]; };
    const tall = plan.buildings.filter((b) => b.h > 12 && okB(b));
    let nT = 0, nW = 0, nP = 0;
    const faceP = (b, f, u) => { // ponto na fachada f (0..3), u de -0.5 a 0.5, com a normal para fora
      if (b.round) { const [x, z, nx, nz] = edgeAt(b.round, [Math.PI / 2, -Math.PI / 2, 0, Math.PI][f] + u * 1.5); return [x + nx * 0.18, z + nz * 0.18, nx, nz]; }
      const hx = b.w / 2, hz = b.d / 2;
      if (f === 0) return [b.x + u * b.w, b.z + hz + 0.18, 0, 1]; if (f === 1) return [b.x + u * b.w, b.z - hz - 0.18, 0, -1];
      if (f === 2) return [b.x + hx + 0.18, b.z + u * b.d, 1, 0]; return [b.x - hx - 0.18, b.z + u * b.d, -1, 0]; };
    // 1) cipós pendurados nas fachadas, com casulos agarrados
    for (const b of tall) {
      if (!rng.chance(0.62 * k)) continue;
      const y0 = gy(b.x, b.z); const n = rng.int(3, 9);
      for (let i = 0; i < n; i++) {
        const f = rng.int(0, 3); const [x, z, nx, nz] = faceP(b, f, rng.range(-0.45, 0.45)); const hT = topAt(b, x - nx * 0.5, z - nz * 0.5); if (hT < 8) continue; const top = y0 + hT; const L = hT * rng.range(0.35, 0.95);
        const pts = []; const steps = 7; const sx = nz !== 0 ? 1 : 0, sz = nx !== 0 ? 1 : 0; let ox = 0;
        for (let s = 0; s <= steps; s++) { const t = s / steps; ox += rng.range(-0.9, 0.9); const bulge = Math.sin(t * Math.PI) * rng.range(0.1, 0.5);
          pts.push(new THREE.Vector3(x + sx * ox + nx * (0.05 + bulge), top + 0.3 - L * t, z + sz * ox + nz * (0.05 + bulge))); }
        // começa por cima do telhado (dobrando na borda)
        pts.unshift(new THREE.Vector3(x - nx * 1.2, top + 0.25, z - nz * 1.2));
        const c = chunk(x, z); taper(pts, rng.range(0.3, 0.7), 0.05, radial + 2, 24, c.v, null, VC0, VC1); nT++; if (this.spots.length < 60 && hT > 18) this.spots.push([x, top, z, nx, nz]);
        if (rng.chance(0.5)) { const p = pts[rng.int(2, pts.length - 2)]; const bp = [p.clone()]; for (let s = 1; s <= 4; s++) bp.push(new THREE.Vector3(p.x + sx * s * rng.range(0.4, 0.9) * (rng.chance(0.5) ? 1 : -1), p.y - s * rng.range(0.4, 1.0), p.z + sz * s * 0.6)); taper(bp, 0.08, 0.015, radial, 10, c.v, null, VC0, VC1); }
        if (rng.chance(0.45)) { const p = pts[rng.int(2, pts.length - 1)]; const m = rng.int(2, 5); for (let q = 0; q < m; q++) { const r = rng.range(0.25, 0.55); blob(c.p, p.x + nx * r * 0.6 + rng.range(-0.4, 0.4) * sx, p.y + rng.range(-0.6, 0.6), p.z + nz * r * 0.6 + rng.range(-0.4, 0.4) * sz, r, rng.range(1.1, 1.5), [1, 1, 1]); nP++; } }
      }
      // raízes espalhadas no chão em volta do prédio, subindo um pouco a parede
      if (rng.chance(0.35 * k)) { const f = rng.int(0, 3); const [x, z, nx, nz] = faceP(b, f, rng.range(-0.3, 0.3)); const c = chunk(x, z);
        for (let q = 0; q < rng.int(4, 8); q++) { const a = Math.atan2(nz, nx) + rng.range(-1.3, 1.3); const len = rng.range(2.5, 7); const pts = [new THREE.Vector3(x - nx * 0.1, y0 + rng.range(0.8, 2.5), z - nz * 0.1)];
          for (let s = 1; s <= 5; s++) { const t = s / 5; pts.push(new THREE.Vector3(x + Math.cos(a) * len * t + rng.range(-0.3, 0.3), y0 + 0.12 + Math.max(0, (1 - t * 2.5)) * 1.5, z + Math.sin(a) * len * t + rng.range(-0.3, 0.3))); }
          taper(pts, rng.range(0.12, 0.22), 0.03, radial, 14, c.v, null, VC0, VC1); }
        if (rng.chance(0.6)) { const r = rng.range(0.7, 1.2); blob(c.p, x + nx * 1.2, y0 + r * 0.8, z + nz * 1.2, r, 1.25, [1, 1, 1], 14, 10); nP++; } }
    }
    // 2) teias de cipó esticadas entre prédios altos, por cima das ruas
    for (let i = 0; i < tall.length; i++) {
      const a = tall[i]; if (a.h < 16 || !rng.chance(0.5 * k)) continue;
      let best = null, bd = 1e9;
      for (const b of tall) { if (b === a || b.h < 14) continue; const d = Math.hypot(b.x - a.x, b.z - a.z); if (d > 18 && d < 46 && d < bd && rng.chance(0.7)) { bd = d; best = b; } }
      if (!best) continue;
      const ya = gy(a.x, a.z), yb = gy(best.x, best.z); const dx = best.x - a.x, dz = best.z - a.z, dl = Math.hypot(dx, dz);
      const ux = dx / dl, uz = dz / dl; const ha = Math.min(topAt(a, a.x + ux * a.w / 2, a.z + uz * a.d / 2), topAt(best, best.x - ux * best.w / 2, best.z - uz * best.d / 2)); if (ha < 10) continue;
      const pa = [a.x + ux * a.w / 2, a.z + uz * a.d / 2], pb = [best.x - ux * best.w / 2, best.z - uz * best.d / 2];
      const c = chunk((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2);
      for (let s = 0; s < rng.int(3, 7); s++) {
        const h1 = ya + ha * rng.range(0.45, 0.95), h2 = yb + ha * rng.range(0.45, 0.95); const sag = rng.range(2, 6); const off = rng.range(-3, 3);
        const pts = []; for (let q = 0; q <= 8; q++) { const t = q / 8; pts.push(new THREE.Vector3(pa[0] + (pb[0] - pa[0]) * t - uz * off, h1 + (h2 - h1) * t - Math.sin(t * Math.PI) * sag, pa[1] + (pb[1] - pa[1]) * t + ux * off)); }
        taper(pts, rng.range(0.12, 0.28), rng.range(0.08, 0.16), radial, 26, c.w, null, VC0, [0.55, 0.7, 0.22]); nW++;
        if (rng.chance(0.5)) { const t = rng.range(0.3, 0.7); const p = pts[Math.round(t * 8)]; const dl2 = rng.range(1.5, 6); taper([p.clone(), new THREE.Vector3(p.x + rng.range(-0.3, 0.3), p.y - dl2 * 0.5, p.z), new THREE.Vector3(p.x + rng.range(-0.4, 0.4), p.y - dl2, p.z + rng.range(-0.3, 0.3))], 0.06, 0.012, radial, 8, c.w, null, VC0, VC1); }
      }
    }
    // materiais: cipó úmido e brilhante, casulos translúcidos que brilham
    const vineMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new THREE.Color(0.6, 0.9, 0.3), emissive: new THREE.Color(0.1, 0.22, 0.02), emissiveIntensity: 0.3 });
    const podMat = new THREE.MeshPhysicalMaterial({ color: 0xc8e878, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color(0.45, 0.85, 0.12), emissiveIntensity: 0.55, transmission: 0, sheen: 0.6, sheenColor: new THREE.Color(0.8, 1, 0.5) });
    for (const c of chunks.values()) {
      for (const [buf, mat] of [[c.v, vineMat], [c.w, vineMat], [c.p, podMat]]) { const g = toGeo(buf); if (!g) continue; const m = new THREE.Mesh(g, mat); m.castShadow = mat === vineMat; m.receiveShadow = true; this.group.add(m); }
    }
    // 3) poças d'água nas ruas (refletem o céu e os prédios)
    const pud = newBuf(); const roads = [];
    for (let i = MAP.I0; i <= MAP.I1 + 1; i++) roads.push(roadX(i));
    const puddleMat = new THREE.MeshPhysicalMaterial({ color: 0x15181a, roughness: 0.03, metalness: 0.35, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.88, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
    let nPud = 0;
    for (let n = 0; n < Math.round(650 * k); n++) {
      const along = rng.range(-MAP.HALF + 10, MAP.COAST - 10); const r = roads[rng.int(0, roads.length - 1)] + rng.range(-5, 5); const vert = rng.chance(0.5);
      const x = vert ? r : along, z = vert ? along : r; if (Math.hypot(x, z) < CRATER_R || z > MAP.COAST - 4 || Math.abs(x) > MAP.HALF - 4) continue;
      const y = gy(x, z) + 0.012; const m = rng.int(2, 4); const base = pud.pos.length / 3;
      for (let q = 0; q < m; q++) { const cx = x + rng.range(-1.2, 1.2), cz = z + rng.range(-1.2, 1.2), rx = rng.range(0.6, 1.8), rz = rng.range(0.5, 1.4); const b0 = pud.pos.length / 3; pud.pos.push(cx, y, cz); pud.nor.push(0, 1, 0); pud.col.push(1, 1, 1);
        const segs = 14; for (let s = 0; s < segs; s++) { const a = s / segs * Math.PI * 2; const w = 1 + rng.range(-0.18, 0.18); pud.pos.push(cx + Math.cos(a) * rx * w, y, cz + Math.sin(a) * rz * w); pud.nor.push(0, 1, 0); pud.col.push(1, 1, 1); }
        for (let s = 0; s < segs; s++) pud.idx.push(b0, b0 + 1 + (s + 1) % segs, b0 + 1 + s); }
      nPud++; void base;
    }
    { const g = toGeo(pud); if (g) { const m = new THREE.Mesh(g, puddleMat); m.receiveShadow = true; m.renderOrder = 1; this.group.add(m); } }
    // 4) placas na entrada dos refúgios
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x2 = cv.getContext('2d');
    x2.fillStyle = '#e9e4d6'; x2.fillRect(0, 0, 512, 256); x2.strokeStyle = '#2a2a28'; x2.lineWidth = 10; x2.strokeRect(8, 8, 496, 240);
    for (let i = 0; i < 900; i++) { x2.fillStyle = `rgba(${90 + Math.random() * 60},${70 + Math.random() * 40},40,${Math.random() * 0.12})`; x2.fillRect(Math.random() * 512, Math.random() * 256, Math.random() * 6, Math.random() * 6); }
    x2.fillStyle = '#1d1d1b'; x2.font = 'bold 82px Oswald, Arial Narrow, Arial, sans-serif'; x2.textAlign = 'center'; x2.fillText('REFÚGIO', 256, 105);
    x2.font = 'bold 54px Oswald, Arial Narrow, Arial, sans-serif'; x2.fillText('ZONA SEGURA ➜', 256, 190);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const signMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }); const postMat = new THREE.MeshStandardMaterial({ color: 0x3a3936, roughness: 0.7, metalness: 0.5 });
    for (const R of REFUGES) for (const [ox, oz] of [[30, 0], [-30, 0], [0, 30], [0, -30]]) {
      const x = R.x + ox, z = R.z + oz; const y = gy(x, z); const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = Math.atan2(ox, oz);
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 0.06), [postMat, postMat, postMat, postMat, signMat, postMat]); board.position.y = 1.55; board.rotation.z = (rng.range(-1, 1)) * 0.04; board.castShadow = true; s.add(board);
      for (const px of [-0.9, 0.9]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), postMat); p.position.set(px, 0.8, -0.05); s.add(p); }
      this.group.add(s);
    }
    this.stats = { cipos: nT, teias: nW, casulos: nP, pocas: nPud };
  }
}
