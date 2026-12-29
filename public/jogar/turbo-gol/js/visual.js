// VISUAL: carros, estádio, bola, cristais e fogo. Tudo desenhado por código.
const LARANJA = 0xff6a12, AZUL = 0x18a8e8;
const mat = (o) => new THREE.MeshStandardMaterial(o);
const malha = (g, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); return k; };
function tela(w, h, f, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const sorte = (a, b) => a + Math.random() * (b - a);
const brilhoTex = tela(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, '#fff'); r.addColorStop(0.2, 'rgba(255,255,255,.55)'); r.addColorStop(0.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});
function brilho(cor, tam, op = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilhoTex, color: cor, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op, fog: false }));
  s.scale.setScalar(tam); return s;
}

// ---------- CARRO ----------
function estrela(g, x, y, r, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, k = i % 2 ? r * 0.42 : r; g.lineTo(Math.cos(a) * k, Math.sin(a) * k); }
  g.closePath(); g.fill(); g.restore();
}
function pintura(time) {
  return tela(1024, 512, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, w, 0);
    if (time === 0) { l.addColorStop(0, '#c62f08'); l.addColorStop(0.45, '#f2660d'); l.addColorStop(1, '#ff9a1f'); }
    else { l.addColorStop(0, '#0b62c4'); l.addColorStop(0.5, '#0fa3d8'); l.addColorStop(1, '#25d3d0'); }
    g.fillStyle = l; g.fillRect(0, 0, w, h);
    if (time === 0) {
      g.fillStyle = '#8e1206';
      for (const [x, y, r] of [[860, 256, 40], [770, 215, 27], [775, 300, 29], [690, 256, 44], [610, 208, 24], [600, 305, 26], [500, 150, 30], [430, 365, 32], [330, 145, 40], [250, 370, 42], [180, 256, 48], [110, 190, 30], [90, 330, 32], [930, 205, 18], [930, 305, 18]]) estrela(g, x, y, r, x);
      g.globalAlpha = 0.5;
      for (let i = 0; i < 26; i++) estrela(g, sorte(0, 500), sorte(60, 450), sorte(6, 14), i);
    } else {
      g.fillStyle = '#d8ec1c';
      for (let i = 0; i < 12; i++) { const y = 90 + i * 30, c = sorte(180, 460); g.beginPath(); g.moveTo(0, y - 15); g.quadraticCurveTo(c * 0.6, y - 15, c, y); g.quadraticCurveTo(c * 0.6, y + 13, 0, y + 15); g.fill(); }
      for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(sorte(200, 760), sorte(80, 430), sorte(2, 9), 0, 7); g.fill(); }
      g.fillStyle = '#0a3f86'; g.fillRect(560, 238, 460, 12); g.fillRect(560, 262, 460, 12);
    }
  });
}
// Une várias seções [z, [[x,y]...]] numa carroceria facetada.
function carroceria(secs) {
  const P = [], U = [], z0 = secs[0][0], z1 = secs[secs.length - 1][0];
  const S = secs.map(([z, m]) => {
    const p = [...m, ...m.slice().reverse().map(([x, y]) => [-x, y])];
    const ac = [0]; for (let i = 1; i < p.length; i++) ac.push(ac[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    return p.map(([x, y], i) => ({ p: [x, y, z], u: [(z - z0) / (z1 - z0), ac[i] / ac[ac.length - 1]] }));
  });
  const tri = (...a) => a.forEach((k) => { P.push(...k.p); U.push(...k.u); });
  for (let s = 0; s < S.length - 1; s++) for (let i = 0; i < S[s].length; i++) {
    const j = (i + 1) % S[s].length, a = S[s][i], b = S[s][j], c = S[s + 1][j], d = S[s + 1][i];
    tri(a, b, c); tri(a, c, d);
  }
  for (const s of [S[0], S[S.length - 1]]) for (let i = 1; i < s.length - 1; i++) tri(s[0], s[i], s[i + 1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.computeVertexNormals(); return g;
}
function tubo(a, b, r, m) {
  const A = new V3(...a), B = new V3(...b), k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8), m);
  k.position.copy(A).add(B).multiplyScalar(0.5); k.quaternion.setFromUnitVectors(UP, B.sub(A).normalize()); return k;
}
function roda(r, larg, corAro) {
  const g = new THREE.Group(), pneu = mat({ color: 0x15161a, roughness: 0.92 }), aro = mat({ color: 0xd3d9e2, metalness: 1, roughness: 0.22 });
  const h = larg / 2, per = [[r * 0.62, -h], [r * 0.9, -h], [r, -h * 0.6], [r, h * 0.6], [r * 0.9, h], [r * 0.62, h]].map((p) => new THREE.Vector2(...p));
  const deita = (k) => { k.rotation.z = Math.PI / 2; g.add(k); return k; };
  deita(new THREE.Mesh(new THREE.LatheGeometry(per, 28), pneu));
  const gomo = new THREE.InstancedMesh(new THREE.BoxGeometry(larg * 0.94, 0.05, 0.09), pneu, 24), o = new THREE.Object3D();
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.position.set(0, Math.cos(a) * r, Math.sin(a) * r); o.rotation.x = a; o.updateMatrix(); gomo.setMatrixAt(i, o.matrix); }
  g.add(gomo);
  deita(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, larg * 0.55, 24), mat({ color: 0x24262c, metalness: 0.7, roughness: 0.5 })));
  for (const s of [-1, 1]) {
    const t = malha(new THREE.TorusGeometry(r * 0.63, 0.045, 8, 28), aro, s * h * 0.9); t.rotation.y = Math.PI / 2; g.add(t);
    const t2 = malha(new THREE.TorusGeometry(r * 0.56, 0.022, 6, 28), mat({ color: corAro, emissive: corAro, emissiveIntensity: 0.7 }), s * h * 0.93); t2.rotation.y = Math.PI / 2; g.add(t2);
    for (let i = 0; i < 5; i++) { const k = malha(new THREE.BoxGeometry(0.07, r * 1.16, 0.11), aro, s * h * 0.78); k.rotation.x = i * Math.PI / 5; g.add(k); }
    const c = malha(new THREE.CylinderGeometry(0.1, 0.13, 0.1, 6), aro, s * h * 0.95); c.rotation.z = Math.PI / 2; g.add(c);
  }
  return g;
}
const fogoCorpo = [];
function coneFogo(r, comp, c1, c2) {
  const g = new THREE.ConeGeometry(r, comp, 12, 6, true); g.rotateX(-Math.PI / 2); g.translate(0, 0, -comp / 2);
  const p = g.attributes.position, cor = [], a = new THREE.Color(c1), b = new THREE.Color(c2), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const t = clamp(-p.getZ(i) / comp, 0, 1); k.copy(a).lerp(b, t).multiplyScalar(Math.pow(1 - t, 1.3)); cor.push(k.r, k.g, k.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
}
function criarCarro(time) {
  const G = new THREE.Group(), cor = time ? 0x0f9ad6 : 0xf0620e, esc = time ? 0x0a4f9e : 0xa81c06, D = THREE.DoubleSide;
  const lata = mat({ map: pintura(time), metalness: 0.45, roughness: 0.28, side: D });
  const liso = mat({ color: cor, metalness: 0.45, roughness: 0.28, side: D }), liso2 = mat({ color: esc, metalness: 0.5, roughness: 0.3, side: D });
  const preto = mat({ color: 0x17191e, metalness: 0.5, roughness: 0.5 }), cromo = mat({ color: 0xaeb6c2, metalness: 1, roughness: 0.25 });
  const vidro = mat({ color: 0x0a1420, metalness: 0.9, roughness: 0.08, side: D });
  // corpo
  G.add(new THREE.Mesh(carroceria([
    [-2.2, [[0.6, -0.2], [0.8, 0.0], [0.82, 0.36], [0.68, 0.5]]],
    [-1.9, [[0.7, -0.34], [0.95, -0.1], [0.98, 0.42], [0.76, 0.6]]],
    [-0.9, [[0.8, -0.4], [1.06, -0.16], [1.0, 0.36], [0.8, 0.54]]],
    [0.5, [[0.8, -0.4], [1.04, -0.16], [0.95, 0.3], [0.74, 0.46]]],
    [1.5, [[0.7, -0.36], [0.86, -0.14], [0.8, 0.16], [0.6, 0.28]]],
    [2.15, [[0.55, -0.26], [0.72, -0.12], [0.68, 0.04], [0.5, 0.11]]],
  ]), lata));
  G.add(malha(new THREE.BoxGeometry(1.5, 0.12, 3.9), preto, 0, -0.38, 0));
  // cabine
  G.add(new THREE.Mesh(carroceria([
    [-1.65, [[0.7, 0.48], [0.68, 0.55]]], [-0.95, [[0.76, 0.46], [0.54, 0.98]]],
    [-0.1, [[0.76, 0.44], [0.55, 1.0]]], [0.75, [[0.7, 0.36], [0.66, 0.44]]],
  ]), vidro));
  G.add(new THREE.Mesh(carroceria([[-1.02, [[0.58, 0.95], [0.5, 1.03]]], [-0.5, [[0.6, 0.98], [0.52, 1.07]]], [0.0, [[0.59, 0.96], [0.5, 1.02]]]]), lata));
  for (const s of [-1, 1]) {
    G.add(tubo([s * 0.56, 0.98, -0.05], [s * 0.69, 0.4, 0.78], 0.05, liso), tubo([s * 0.55, 0.96, -0.95], [s * 0.7, 0.5, -1.68], 0.07, liso), tubo([s * 0.57, 0.97, -0.5], [s * 0.77, 0.44, -0.55], 0.045, liso));
    // saia lateral e entrada de ar
    G.add(malha(new THREE.BoxGeometry(0.16, 0.16, 1.5), liso2, s * 1.05, -0.3, -0.05));
    const ar = malha(new THREE.BoxGeometry(0.1, 0.22, 0.5), preto, s * 1.03, 0.12, -0.45); ar.rotation.x = 0.3; G.add(ar);
  }
  // persianas no vidro de trás
  for (let i = 0; i < 3; i++) { const p = malha(new THREE.BoxGeometry(1.12 + i * 0.1, 0.035, 0.17), liso, 0, 0.93 - i * 0.13, -1.13 - i * 0.2); p.rotation.x = -0.15; G.add(p); }
  // entrada de ar no capô
  const capo = malha(new THREE.BoxGeometry(0.5, 0.14, 0.62), liso2, 0, 0.42, 0.98); capo.rotation.x = 0.18; G.add(capo);
  G.add(malha(new THREE.BoxGeometry(0.4, 0.08, 0.05), preto, 0, 0.4, 1.29));
  // rodas e para-lamas
  G.rodas = [];
  for (const [z, r, l, x] of [[1.4, 0.6, 0.46, 1.08], [-1.35, 0.7, 0.58, 1.12]]) for (const s of [-1, 1]) {
    const eixo = new THREE.Group(), w = roda(r, l, time ? 0xc8f02a : 0xffb52e);
    eixo.position.set(s * x, r - CFG.ALTURA, z); eixo.add(w); G.add(eixo); G.rodas.push({ eixo, w, r, frente: z > 0 });
    const a0 = 0.25, a1 = Math.PI - 0.25, sh = new THREE.Shape(), n = 14;
    for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); sh.lineTo(Math.cos(a) * (r + 0.2), Math.sin(a) * (r + 0.2)); }
    for (let i = n; i >= 0; i--) { const a = lerp(a0, a1, i / n); sh.lineTo(Math.cos(a) * (r + 0.09), Math.sin(a) * (r + 0.09)); }
    const pg = new THREE.ExtrudeGeometry(sh, { depth: l * 0.95, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 1 });
    pg.rotateY(-Math.PI / 2); pg.translate(l * 0.475, 0, 0);
    G.add(malha(pg, liso, s * x, r - CFG.ALTURA, z));
    G.add(tubo([s * 0.5, -0.25, z], [s * x, r - CFG.ALTURA, z], 0.07, cromo));
  }
  // para-choque de tubos com faróis
  const T = (a, b, r = 0.055) => G.add(tubo(a, b, r, preto));
  T([-0.95, -0.02, 2.28], [0.95, -0.02, 2.28], 0.07); T([-0.85, -0.32, 2.26], [0.85, -0.32, 2.26], 0.07);
  for (const x of [-0.45, -0.15, 0.15, 0.45]) T([x, -0.34, 2.27], [x, 0.0, 2.29], 0.04);
  for (const s of [-1, 1]) {
    T([s * 0.95, -0.02, 2.28], [s * 0.85, -0.32, 2.26], 0.06); T([s * 0.7, -0.02, 2.28], [s * 0.6, -0.05, 1.8]); T([s * 0.6, -0.32, 2.26], [s * 0.55, -0.3, 1.8]);
    for (const [x, y] of [[0.72, 0.13], [0.72, -0.17]]) {
      const c = malha(new THREE.CylinderGeometry(0.15, 0.11, 0.16, 16), cromo, s * x, y, 2.27); c.rotation.x = Math.PI / 2; G.add(c);
      G.add(malha(new THREE.SphereGeometry(0.115, 12, 8), new THREE.MeshBasicMaterial({ color: 0xe8fbff }), s * x, y, 2.31));
      const b = brilho(0x9fe4ff, 0.85, 0.55); b.position.set(s * x, y, 2.48); G.add(b);
    }
    G.add(malha(new THREE.BoxGeometry(0.34, 0.09, 0.05), new THREE.MeshBasicMaterial({ color: 0xff2418 }), s * 0.58, 0.32, -2.21));
    // aerofólio
    G.add(tubo([s * 0.6, 0.5, -1.85], [s * 0.66, 0.86, -2.08], 0.045, preto));
    G.add(malha(new THREE.BoxGeometry(0.06, 0.3, 0.55), liso2, s * 1.02, 0.92, -2.1));
  }
  const asa = malha(new THREE.BoxGeometry(2.04, 0.06, 0.48), liso, 0, 0.9, -2.1); asa.rotation.x = 0.16; G.add(asa);
  G.add(tubo([-0.4, 1.0, -0.8], [-0.52, 1.55, -0.95], 0.012, preto));
  // escapamentos: é daqui que sai o fogo
  G.escapes = []; G.fogo = new THREE.Group();
  for (const s of [-1, 1]) {
    const e = malha(new THREE.CylinderGeometry(0.15, 0.12, 0.42, 16, 1, true), mat({ color: 0xaeb6c2, metalness: 1, roughness: 0.25, side: D }), s * 0.34, -0.08, -2.28); e.rotation.x = -Math.PI / 2; G.add(e);
    G.add(malha(new THREE.SphereGeometry(0.1, 10, 8), preto, s * 0.34, -0.08, -2.2));
    G.escapes.push(new V3(s * 0.34, -0.08, -2.5));
    const fora = coneFogo(0.17, 1.25, 0xff8a1c, 0xd81e00), dentro = coneFogo(0.1, 0.65, 0x9fc8ff, 0xffd070);
    const f = new THREE.Group(); f.position.set(s * 0.34, -0.08, -2.46); f.add(fora, dentro); G.fogo.add(f);
  }
  const luzFogo = brilho(0xff7a20, 1.5, 0.5); luzFogo.position.set(0, -0.08, -2.7); G.fogo.add(luzFogo);
  G.fogo.visible = false; G.add(G.fogo);
  G.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  return G;
}

// ---------- PARTÍCULAS (fogo, faíscas, explosão do gol) ----------
class Particulas {
  constructor(max) {
    this.max = max; this.i = 0; this.v = new Float32Array(max * 3); this.vida = new Float32Array(max); this.dura = new Float32Array(max).fill(1);
    this.t0 = new Float32Array(max); this.c = new Float32Array(max * 3); this.tipo = new Uint8Array(max);
    const g = this.g = new THREE.BufferGeometry(), a = (n, k) => { const b = new THREE.BufferAttribute(new Float32Array(max * k), k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b.array; };
    this.p = a('position', 3); this.cor = a('cor', 3); this.tam = a('tam', 1);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { mapa: { value: brilhoTex }, esc: { value: 500 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 cor;attribute float tam;varying vec3 c;uniform float esc;void main(){c=cor;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(tam*esc/max(.1,-m.z),160.);}',
      fragmentShader: 'uniform sampler2D mapa;varying vec3 c;void main(){gl_FragColor=vec4(c,1.)*texture2D(mapa,gl_PointCoord).a;}',
    });
    this.obj = new THREE.Points(g, this.mat); this.obj.frustumCulled = false;
  }
  nova(p, vx, vy, vz, dura, tam, tipo, r = 1, g = 1, b = 1) {
    const i = this.i; this.i = (i + 1) % this.max;
    this.p.set([p.x, p.y, p.z], i * 3); this.v.set([vx, vy, vz], i * 3); this.c.set([r, g, b], i * 3);
    this.vida[i] = this.dura[i] = dura; this.t0[i] = tam; this.tipo[i] = tipo;
  }
  passo(dt) {
    for (let i = 0; i < this.max; i++) {
      if (this.vida[i] <= 0) { this.tam[i] = 0; continue; }
      this.vida[i] -= dt; const k = Math.max(0, this.vida[i] / this.dura[i]), j = i * 3;
      if (this.tipo[i] === 1) this.v[j + 1] -= 16 * dt;
      this.p[j] += this.v[j] * dt; this.p[j + 1] += this.v[j + 1] * dt; this.p[j + 2] += this.v[j + 2] * dt;
      if (this.tipo[i] === 0) { // fogo: amarelo claro -> laranja -> vermelho
        this.cor[j] = Math.min(1, k * 1.7) * 0.9; this.cor[j + 1] = k * k * 0.72; this.cor[j + 2] = k * k * k * k * 0.4; this.tam[i] = this.t0[i] * (0.45 + 0.55 * k);
      } else { this.cor[j] = this.c[j] * k; this.cor[j + 1] = this.c[j + 1] * k; this.cor[j + 2] = this.c[j + 2] * k; this.tam[i] = this.t0[i] * (0.4 + 0.6 * k); }
    }
    for (const n of ['position', 'cor', 'tam']) this.g.attributes[n].needsUpdate = true;
  }
}

// ---------- ESTÁDIO ----------
function contorno() {
  const { W, L, CANTO: C, GW } = CFG, P = [], add = (x, z, nx, nz) => P.push({ x, z, nx, nz });
  const canto = (cx, cz, a0) => { for (let i = 0; i <= 10; i++) { const a = a0 + i / 10 * Math.PI / 2; add(cx + Math.cos(a) * C, cz + Math.sin(a) * C, Math.cos(a), Math.sin(a)); } };
  canto(W - C, L - C, 0); add(GW, L, 0, 1); add(-GW, L, 0, 1);
  canto(-(W - C), L - C, Math.PI / 2); for (let i = 1; i < 16; i++) add(-W, lerp(L - C, -(L - C), i / 16), -1, 0);
  canto(-(W - C), -(L - C), Math.PI); add(-GW, -L, 0, -1); add(GW, -L, 0, -1);
  canto(W - C, -(L - C), Math.PI * 1.5); for (let i = 1; i <= 16; i++) add(W, lerp(-(L - C), L - C, i / 16), 1, 0);
  let s = 0; P.forEach((p, i) => { if (i) s += Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z); p.s = s; });
  return P;
}
function varrer(perfil, uvx, uvy, buraco) {
  const C = contorno(), P = [], U = [], I = [], K = [], n = perfil.length, a = new THREE.Color(0xff9a50), b = new THREE.Color(0x58b8ff), k = new THREE.Color();
  for (const c of C) for (const [s, y, v] of perfil) {
    P.push(c.x - c.nx * s, y, c.z - c.nz * s); U.push(c.s / uvx, v / uvy);
    k.copy(a).lerp(b, clamp(c.z / CFG.L * 0.9 + 0.5, 0, 1)); K.push(k.r, k.g, k.b);
  }
  for (let i = 0; i < C.length - 1; i++) for (let j = 0; j < n - 1; j++) {
    if (buraco && Math.abs(C[i].x) <= CFG.GW + 0.01 && Math.abs(C[i + 1].x) <= CFG.GW + 0.01 && perfil[j + 1][1] <= CFG.GH + 0.01) continue;
    const q = i * n + j; I.push(q, q + 1, q + n, q + 1, q + n + 1, q + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  g.setIndex(I); g.computeVertexNormals(); return g;
}
function hexTex(linha, fundo) {
  return tela(256, 444, (g, w, h) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.strokeStyle = linha; g.lineWidth = 5;
    const r = 256 / Math.sqrt(3);
    for (let l = -1; l < 4; l++) for (let c = -1; c < 3; c++) {
      const x = c * w + (l & 1 ? w / 2 : 0), y = l * r * 1.5; g.beginPath();
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      g.closePath(); g.stroke();
    }
  }, true);
}
function criarArena(cena) {
  const { W, L, H, R, GW, GH, GD, CANTO } = CFG, D = THREE.DoubleSide;
  // gramado
  const px = 14, gw = W * 2 * px, gh = (L + GD) * 2 * px;
  const grama = tela(gw, gh, (g) => {
    for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#2f7d2b' : '#3f9634'; g.fillRect(0, i * gh / 18, gw, gh / 18 + 1); }
    const n = g.getImageData(0, 0, gw, gh), d = n.data;
    for (let i = 0; i < d.length; i += 4) { const k = Math.random() * 34 - 17; d[i] += k * 0.8; d[i + 1] += k; d[i + 2] += k * 0.5; }
    g.putImageData(n, 0, 0);
    const tinta = (y0, y1, c) => { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, c); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, Math.min(y0, y1), gw, Math.abs(y1 - y0)); };
    // no canvas, y=0 é o lado do gol azul
    tinta(0, gh * 0.36, 'rgba(0,120,255,.55)'); tinta(gh, gh * 0.64, 'rgba(255,100,0,.5)');
    g.translate(gw / 2, gh / 2); g.scale(px, px); g.strokeStyle = 'rgba(255,255,255,.88)'; g.lineWidth = 0.45;
    g.beginPath(); g.moveTo(-W + R, 0); g.lineTo(W - R, 0); g.stroke();
    g.beginPath(); g.arc(0, 0, 10, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 0.8, 0, 7); g.fill();
    for (const s of [-1, 1]) {
      g.strokeRect(-17, s > 0 ? L - 17 : -L, 34, 17); g.beginPath(); g.arc(0, s * (L - 17), 6, s > 0 ? Math.PI : 0, s > 0 ? Math.PI * 2 : Math.PI); g.stroke();
      g.beginPath(); g.moveTo(-GW, s * L); g.lineTo(GW, s * L); g.stroke();
    }
    g.beginPath(); g.roundRect(-(W - R), -(L - R), (W - R) * 2, (L - R) * 2, CANTO - R); g.stroke();
  });
  const grao = tela(256, 256, (g, w, h) => { g.fillStyle = '#777'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const c = Math.random() * 255 | 0; g.strokeStyle = `rgba(${c},${c},${c},.6)`; const x = sorte(0, w), y = sorte(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + sorte(-3, 3), y + sorte(3, 9)); g.stroke(); } }, true);
  grao.repeat.set(26, 40); grao.colorSpace = THREE.NoColorSpace;
  const pg = new THREE.PlaneGeometry(W * 2, (L + GD) * 2); pg.rotateX(-Math.PI / 2); pg.rotateY(Math.PI);
  // rotação de 180°: o topo do canvas fica em +z
  const chao = new THREE.Mesh(pg, mat({ map: grama, bumpMap: grao, bumpScale: 3, roughness: 0.85 })); chao.receiveShadow = true; cena.add(chao);

  // rampa curva, parede de vidro e curva do teto
  const arco = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n * Math.PI / 2));
  const rampa = arco(10, (a) => [R * (1 - Math.sin(a)), R * (1 - Math.cos(a)) + 0.01, R * a]);
  const v0 = R * Math.PI / 2, parede = [[0, R, v0], [0, GH, v0 + GH - R], [0, H - R, v0 + H - 2 * R]];
  const topo = arco(8, (a) => [R * (1 - Math.cos(a)), H - R + R * Math.sin(a), v0 + H - 2 * R + R * a]);
  const mr = new THREE.Mesh(varrer(rampa, 6, 6 * 1.734, true), mat({ map: hexTex('#a8c4d8', '#3a4a58'), vertexColors: true, roughness: 0.45, metalness: 0.35, side: D })); mr.receiveShadow = true; cena.add(mr);
  const vidro = new THREE.MeshBasicMaterial({ map: hexTex('rgba(220,240,255,.42)', 'rgba(150,190,220,.07)'), vertexColors: true, transparent: true, depthWrite: false, side: D });
  cena.add(new THREE.Mesh(varrer(parede, 6, 6 * 1.734, true), vidro), new THREE.Mesh(varrer(topo, 6, 6 * 1.734), vidro));
  const forma = new THREE.Shape(); contorno().forEach((p) => forma.lineTo(p.x - p.nx * R, p.z - p.nz * R));
  const tg = new THREE.ShapeGeometry(forma); tg.rotateX(Math.PI / 2);
  const tt = hexTex('rgba(200,230,255,.3)', 'rgba(150,190,220,.04)'); tt.repeat.set(1 / 6, 1 / 10.4);
  cena.add(malha(tg, new THREE.MeshBasicMaterial({ map: tt, transparent: true, depthWrite: false, side: D }), 0, H, 0));
  // frisos luminosos no alto da rampa
  for (const [s, y, e] of [[-0.02, R, 0.16], [-0.02, H - R, 0.1]]) cena.add(new THREE.Mesh(varrer([[s, y - e, 0], [s, y + e, 1]], 1, 1, true), new THREE.MeshBasicMaterial({ vertexColors: true, side: D })));

  // gols
  const rede = tela(64, 64, (g) => { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); }, true);
  for (const s of [-1, 1]) {
    const cor = s > 0 ? AZUL : LARANJA, g = new THREE.Group(), luz = new THREE.MeshBasicMaterial({ color: cor });
    const tampa = new THREE.Shape(); tampa.moveTo(0, 0); rampa.forEach(([i, y]) => tampa.lineTo(R - i, y)); tampa.lineTo(R, 0);
    const mt = mat({ color: 0x2a3846, side: D, roughness: 0.5 });
    for (const k of [-1, 1]) {
      const t = malha(new THREE.ShapeGeometry(tampa), mt, k * GW, 0, s * (L - R)); t.rotation.y = -s * Math.PI / 2; g.add(t);
      g.add(malha(new THREE.BoxGeometry(0.5, GH + 0.5, 0.5), luz, k * (GW + 0.25), GH / 2, s * L));
    }
    g.add(malha(new THREE.BoxGeometry(GW * 2 + 1, 0.5, 0.5), luz, 0, GH + 0.25, s * L));
    const painel = (w, h, x, y, z, rx, ry) => {
      const t = rede.clone(); t.repeat.set(w / 1.1, h / 1.1);
      for (const m of [new THREE.MeshBasicMaterial({ map: t, color: cor, transparent: true, opacity: 0.9, depthWrite: false, side: D }), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.13, depthWrite: false, side: D })]) { const k = malha(new THREE.PlaneGeometry(w, h), m, x, y, z); k.rotation.set(rx, ry, 0); g.add(k); }
    };
    painel(GW * 2, GH, 0, GH / 2, s * (L + GD), 0, 0); painel(GD, GH, GW, GH / 2, s * (L + GD / 2), 0, Math.PI / 2); painel(GD, GH, -GW, GH / 2, s * (L + GD / 2), 0, Math.PI / 2); painel(GW * 2, GD, 0, GH, s * (L + GD / 2), Math.PI / 2, 0);
    const b = brilho(cor, 34, 0.32); b.position.set(0, GH / 2, s * (L + GD + 1)); g.add(b); cena.add(g);
  }

  // arquibancada com torcida
  const torcida = tela(1024, 512, (g, w, h) => {
    g.fillStyle = '#0d151d'; g.fillRect(0, 0, w, h);
    const cs = ['#ff7a1a', '#ff9a40', '#d84a10', '#2aa5ef', '#1c6fc4', '#7fd0ff', '#e8e2d6', '#6a7480', '#c9a37c', '#39434e'];
    for (let y = 0; y < 16; y++) { g.fillStyle = '#1e2a35'; g.fillRect(0, y * 32 + 25, w, 7); for (let x = 0; x < 64; x++) { if (Math.random() < 0.1) continue; const X = x * 16 + sorte(2, 5), Y = y * 32 + sorte(3, 7); g.fillStyle = cs[Math.random() * cs.length | 0]; g.fillRect(X, Y + 8, 10, 14); g.fillStyle = ['#e2b28c', '#8a5a3c', '#c48a62'][Math.random() * 3 | 0]; g.beginPath(); g.arc(X + 5, Y + 5, 4, 0, 7); g.fill(); } }
  }, true);
  const mt = new THREE.MeshBasicMaterial({ map: torcida, color: 0x8a96a2, side: D });
  cena.add(new THREE.Mesh(varrer([[-13, 2, 0], [-32, 17, 24]], 34, 16), mt), new THREE.Mesh(varrer([[-34, 23, 0], [-52, 42, 26]], 34, 16), mt));
  const conc = mat({ color: 0x263542, roughness: 0.9, side: D });
  cena.add(new THREE.Mesh(varrer([[-0.4, -0.05, 0], [-13, -0.05, 0], [-13, 2, 0]], 1, 1), conc), new THREE.Mesh(varrer([[-32, 17, 0], [-34, 17, 0], [-34, 23, 0]], 1, 1), conc), new THREE.Mesh(varrer([[-54, 42, 0], [-56, 58, 0], [-36, 63, 0], [-36, 61, 0]], 1, 1), conc));
  const faixa = tela(1024, 64, (g, w, h) => { g.fillStyle = '#07131d'; g.fillRect(0, 0, w, h); g.font = 'italic 800 40px "Barlow Condensed",sans-serif'; g.textBaseline = 'middle'; ['TURBO GOL', 'ACELERA', 'TURBO GOL', 'GOOOL'].forEach((t, i) => { g.fillStyle = i % 2 ? '#48b8ff' : '#ff8a2a'; g.fillText(t, i * 256 + 24, 34); }); }, true);
  faixa.wrapS = THREE.RepeatWrapping;
  cena.add(new THREE.Mesh(varrer([[-33.9, 18.2, 0], [-33.9, 22, 1]], 60, 1), new THREE.MeshBasicMaterial({ map: faixa, side: D })));
  // refletores
  const lp = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  for (const x of [-1, 1]) for (const z of [-66, -22, 22, 66]) {
    const g = new THREE.Group(); g.position.set(x * 76, 61, z); g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 4, 12), lp));
    const b = brilho(0xdff2ff, 46, 0.75); g.add(b); cena.add(g);
  }
  // céu de tempestade
  const ceu = tela(1024, 512, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#12232c'); l.addColorStop(0.35, '#2b4a52'); l.addColorStop(0.52, '#7d9a90'); l.addColorStop(1, '#16252c'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) { const x = sorte(0, w), y = sorte(0, h * 0.5), r = sorte(20, 90), e = Math.random() < 0.55; for (const dx of [-w, 0, w]) { const q = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); q.addColorStop(0, e ? 'rgba(14,26,34,.32)' : 'rgba(150,180,175,.14)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.save(); g.translate(0, y * 0.55); g.scale(1, 0.45); g.fillRect(x + dx - r, y - r, r * 2, r * 2); g.restore(); } }
  });
  cena.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ map: ceu, side: THREE.BackSide, fog: false, depthWrite: false })));
}

function criarBola() {
  const g = new THREE.Group(), r = CFG.BOLA_R;
  const t = tela(1024, 512, (c, w, h) => {
    c.fillStyle = '#c3c8b4'; c.fillRect(0, 0, w, h); c.lineWidth = 9;
    const cel = 128;
    for (let l = 0; l < 4; l++) for (let k = -1; k < 9; k++) {
      const x = k * cel + (l & 1 ? 64 : 0) + 64, y = l * cel + 64; c.beginPath();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; c.lineTo(x + Math.cos(a) * 60, y + Math.sin(a) * 60); }
      c.closePath(); c.fillStyle = (k + l) % 3 ? '#a9b096' : '#5d6650'; c.fill(); c.strokeStyle = '#2f352b'; c.stroke();
      c.fillStyle = '#e9edd8'; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill();
    }
  });
  const b = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), mat({ map: t, metalness: 0.35, roughness: 0.4 })); b.castShadow = true; g.add(b);
  // luzes embutidas
  const dirs = new THREE.IcosahedronGeometry(1).attributes.position, vistos = new Set();
  for (let i = 0; i < dirs.count; i++) {
    const d = new V3().fromBufferAttribute(dirs, i).normalize(), k = d.toArray().map((x) => x.toFixed(1)).join(); if (vistos.has(k)) continue; vistos.add(k);
    const m = malha(new THREE.CylinderGeometry(0.34, 0.42, 0.12, 6), new THREE.MeshBasicMaterial({ color: 0xffe9b0 })); m.position.copy(d).multiplyScalar(r); m.quaternion.setFromUnitVectors(UP, d); g.add(m);
  }
  return g;
}
function criarCristal() {
  const g = new THREE.Group(), geo = new THREE.OctahedronGeometry(0.62); geo.scale(0.8, 1.5, 0.8);
  const m = mat({ color: 0x4df5ff, emissive: 0x08c8e8, emissiveIntensity: 1.1, roughness: 0.1, metalness: 0.2, flatShading: true });
  g.gema = new THREE.Group(); g.gema.add(new THREE.Mesh(geo, m));
  for (const [x, z, s, r] of [[0.55, 0.1, 0.5, -0.35], [-0.5, 0.2, 0.42, 0.35], [0, -0.5, 0.4, 0]]) { const k = malha(geo, m, x, -0.35, z); k.scale.setScalar(s); k.rotation.z = r; g.gema.add(k); }
  g.gema.position.y = 1.5; g.gema.add(brilho(0x30e0ff, 4.2, 0.6)); g.add(g.gema);
  const an = malha(new THREE.RingGeometry(1.0, 1.3, 32), new THREE.MeshBasicMaterial({ color: 0x30e0ff, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }), 0, 0.06); an.rotation.x = -Math.PI / 2; g.add(an);
  return g;
}
