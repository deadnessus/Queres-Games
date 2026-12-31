// Corpos orgânicos dos aliens: formas contínuas (sem peças encaixadas), com músculos,
// placas sobrepostas, barriga clara e costas escuras.
import * as THREE from 'three';

const V = (p) => new THREE.Vector3(p[0], p[1], p[2]);
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const cl = (v) => Math.max(0, Math.min(1, v));

// Tubo de carne: passa pelos pontos [x, y, z, largura, altura]; `side` é o lado direito do corpo.
// o: plates (nº de placas nas costas), keel (quilha), ribs, back/belly (cores), sq (quadratura), stripes
export function loft(pts, C, o = {}) {
  const seg = o.seg || Math.max(14, pts.length * 6), rad = o.rad || 16, side0 = V(o.side || [1, 0, 0]);
  const curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'centripetal'); const n = pts.length - 1;
  const pos = [], uv = [], col = [], idx = [], back = o.back || C.map((v) => v * 0.45), belly = o.belly || C.map((v) => Math.min(1, v * 1.35 + 0.05));
  const at = (k, t) => { const f = t * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, g = (j) => pts[Math.max(0, Math.min(n, j))][k]; const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return Math.max(0.002, 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u)); };
  const T = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3(), P = new THREE.Vector3();
  let len = 0, flip = 1; const prev = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg; curve.getPoint(t, P); curve.getTangent(t, T); U.crossVectors(T, side0).normalize(); R.crossVectors(U, T).normalize(); if (!i && o.side && U.y < -0.3) flip = -1; U.multiplyScalar(flip); if (i) len += prev.distanceTo(P); prev.copy(P);
    const cap = Math.sqrt(cl(Math.min(t, 1 - t) / 0.045 + 0.02)), w = at(3, t) * cap, h = at(4, t) * cap;
    for (let j = 0; j <= rad; j++) {
      const a = (j / rad) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), up = sa; let k = 1;
      if (o.sq) k *= 1 + o.sq * Math.pow(Math.sin(a * 2), 2) * 0.5;
      const top = cl(up * 1.5 + 0.15); let pl = 0;
      if (o.plates) { pl = (t * o.plates) % 1; k *= 1 + top * (0.13 * pl - 0.045); }
      if (o.keel) k *= 1 + o.keel * Math.pow(cl(up), 9);
      if (o.ribs) k *= 1 + 0.05 * Math.sin(t * o.ribs * Math.PI * 2) * cl(1 - Math.abs(up)) ;
      if (o.mod) k *= o.mod(t, a, up);
      pos.push(P.x + R.x * ca * w * k + U.x * sa * h * k, P.y + R.y * ca * w * k + U.y * sa * h * k, P.z + R.z * ca * w * k + U.z * sa * h * k);
      uv.push((j / rad) * 1.2, len * 1.1);
      let c = up > 0 ? mixc(C, back, cl(up * 1.25)) : mixc(C, belly, cl(-up * 1.1));
      if (o.plates) c = mixc(c, back, top * (pl > 0.82 ? 0.8 : pl < 0.12 ? 0.6 : 0));
      if (o.stripes) c = mixc(c, back, 0.75 * cl(Math.sin(t * o.stripes * Math.PI * 2 + Math.abs(ca) * 1.4) * 2 - 0.7) * cl(up + 0.7));
      col.push(c[0], c[1], c[2]);
    }
  }
  const m = rad + 1; for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  // emenda da volta: a primeira e a última coluna têm a mesma normal
  const N = g.attributes.normal; for (let i = 0; i <= seg; i++) { const a = i * m, b = a + rad; T.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, T.x, T.y, T.z); N.setXYZ(b, T.x, T.y, T.z); }
  // confere o lado de fora
  let s = 0; for (let i = 0; i < N.count; i += 7) { curve.getPoint(Math.floor(i / m) / seg, P); s += (pos[i * 3] - P.x) * N.getX(i) + (pos[i * 3 + 1] - P.y) * N.getY(i) + (pos[i * 3 + 2] - P.z) * N.getZ(i); }
  if (s < 0) { const x = g.index; for (let i = 0; i < x.count; i += 3) { const a = x.getX(i); x.setX(i, x.getX(i + 1)); x.setX(i + 1, a); } for (let i = 0; i < N.count; i++) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); }
  return g;
}

// membro que desce de 0 até -L: músculo em cima, fino na junta
export const limb = (L, r0, r1, C, o = {}) => loft([[0, 0.03, 0, r0 * 0.9, r0 * 0.9], [0, -L * 0.12, 0, r0 * 1.12, r0 * 1.15], [0, -L * 0.34, (o.bow ?? 0.02), r0 * (o.fat ?? 1.18), r0 * (o.fat ?? 1.18) * 1.12], [0, -L * 0.66, (o.bow ?? 0.02) * 0.6, r1 * 1.12, r1 * 1.18], [0, -L * 0.9, 0, r1, r1 * 1.05], [0, -L - 0.02, 0, r1 * 1.15, r1 * 1.15]], C, { rad: 12, seg: 16, ...o });
// garra curva
export const claw = (x, y, z, L, r, C, o = {}) => { const b = o.bend ?? 0.35, sx = o.sx || 0; return loft([[x, y, z, r, r], [x + sx * L * 0.3, y - L * 0.4, z + L * b * 0.75, r * 0.8, r * 0.85], [x + sx * L * 0.45, y - L * 0.8, z + L * b * 0.6, r * 0.45, r * 0.5], [x + sx * L * 0.4, y - L, z + L * b * 0.1, 0.003, 0.003]], C, { rad: 7, seg: 9, back: C.map((v) => v * 0.6), belly: C }); };

// costela: arco que abraça o peito
export const rib = (y, w, d, z0, r, C) => loft([-1.25, -0.8, -0.35, 0.35, 0.8, 1.25].map((a) => [Math.sin(a) * w, y - (1 - Math.abs(a) / 1.25) * 0.05, z0 + Math.cos(a) * d, r, r]), C, { side: [0, 1, 0], rad: 7, seg: 18 });
export { mixc };
