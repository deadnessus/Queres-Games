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
function roda(r, larg, corAro, tipo = 'classica') {
  const aceso = { neon: corAro, gelo: 0x7fe6ff, fogo: 0xff3a10 }[tipo];
  if (aceso) corAro = aceso;
  const g = new THREE.Group(), pneu = mat({ color: 0x15161a, roughness: 0.92 }), aro = mat({ color: tipo === 'ouro' ? 0xffc93c : aceso ?? 0xd3d9e2, metalness: 1, roughness: 0.22, emissive: aceso ?? 0x000000, emissiveIntensity: 0.8 });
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
    for (let i = 0; i < 5; i++) { const k = malha(new THREE.BoxGeometry(0.07, r * 1.16, 0.11), tipo === 'arco' ? mat({ color: [0xff4040, 0xffa520, 0xffe640, 0x3fd060, 0x3f80ff][i], emissive: [0x661010, 0x664008, 0x665810, 0x105020, 0x102a66][i] }) : aro, s * h * 0.78); k.rotation.x = i * Math.PI / 5; g.add(k); }
    if (tipo === 'disco') { const d = malha(new THREE.CylinderGeometry(r * 0.56, r * 0.56, 0.05, 28), aro, s * h * 0.84); d.rotation.z = Math.PI / 2; g.add(d); const e = malha(new THREE.BoxGeometry(0.06, r * 0.9, 0.09), mat({ color: corAro, emissive: corAro }), s * h * 0.95); g.add(e); }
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
// desenhos da loja, por cima da cor do carro
function padrao(cor, tipo) {
  return tela(512, 256, (g, w, h) => {
    const c = new THREE.Color(cor), claro = c.r + c.g + c.b > 1.6;
    g.fillStyle = '#' + c.getHexString(); g.fillRect(0, 0, w, h);
    g.fillStyle = g.strokeStyle = claro ? '#1b1d26' : '#ffffff'; g.lineWidth = 12;
    if (tipo === 'listras') for (let y = 0; y < h; y += 44) g.fillRect(0, y, w, 16);
    if (tipo === 'bolinhas') for (let y = 0; y < 7; y++) for (let x = 0; x < 13; x++) { g.beginPath(); g.arc(x * 44 + (y % 2) * 22, y * 42, 11, 0, 7); g.fill(); }
    if (tipo === 'xadrez') for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) g.fillRect(x * 32, y * 32, 32, 32);
    if (tipo === 'raios') for (let y = 20; y < h; y += 70) { g.beginPath(); for (let x = 0; x <= w; x += 40) g.lineTo(x, y + (x % 80 ? 30 : 0)); g.stroke(); }
    if (tipo === 'estrelas') for (let i = 0; i < 40; i++) estrela(g, sorte(0, w), sorte(0, h), sorte(9, 20), i);
  });
}
function criarCarro(time, cfg = {}) {
  const propria = CORES[cfg.cor], corT = time ? 0x0f9ad6 : 0xf0620e;
  const G = new THREE.Group(), cor = propria ?? corT, esc = propria !== undefined ? new THREE.Color(propria).multiplyScalar(0.45).getHex() : time ? 0x0a4f9e : 0xa81c06, D = THREE.DoubleSide;
  const desenho = cfg.pintura && cfg.pintura !== 'lisa' ? padrao(cor, cfg.pintura) : null;
  const tinta = (o) => new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25, ...o });
  const lata = tinta({ map: desenho || (propria !== undefined ? null : pintura(time)), color: desenho ? 0xffffff : propria ?? 0xffffff, metalness: 0.45, roughness: 0.28, side: D });
  const liso = tinta({ color: cor, metalness: 0.45, roughness: 0.28, side: D }), liso2 = tinta({ color: esc, metalness: 0.5, roughness: 0.3, side: D });
  const preto = mat({ color: 0x17191e, metalness: 0.5, roughness: 0.5 }), cromo = mat({ color: 0xaeb6c2, metalness: 1, roughness: 0.25 });
  const vidro = tinta({ color: 0x0a1420, envMapIntensity: 2, metalness: 0.9, roughness: 0.04, side: D });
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
    const rr = cfg.roda === 'gigante' || cfg.tipo === 'canguru' || cfg.tipo === 'caminhao' ? r * 1.18 : r;
    const eixo = new THREE.Group(), w = roda(rr, l, time ? 0x48c8ff : 0xffa02e, cfg.roda);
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
  const lanterna = mat({ color: 0xff2018, emissive: 0xc01008, roughness: 0.2 }), placa = mat({ map: tela(256, 128, (c) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#1b3f9a'; c.fillRect(0, 0, 256, 30); c.fillStyle = '#15171c'; c.font = 'bold 62px sans-serif'; c.textAlign = 'center'; c.fillText('TURBO', 128, 100); }), roughness: 0.4 });
  for (const s of [-1, 1]) { G.add(tubo([s * 0.7, 0.55, 0.62], [s * 1.02, 0.68, 0.55], 0.035, preto)); const esp = malha(new THREE.SphereGeometry(0.17, 16, 12), liso, s * 1.1, 0.7, 0.52); esp.scale.set(1.1, 0.75, 0.7); G.add(esp, malha(new THREE.BoxGeometry(0.34, 0.11, 0.05), lanterna, s * 0.5, 0.2, -2.23)); }
  G.add(malha(new THREE.BoxGeometry(0.62, 0.28, 0.03), placa, 0, 0.02, -2.25));
  extrasDoCarro(G, cfg, liso, liso2, preto, cromo);
  // luz do time embaixo: assim dá para saber o time com qualquer cor
  const aura = new THREE.Mesh(new THREE.RingGeometry(1.7, 2.15, 32), new THREE.MeshBasicMaterial({ color: corT, transparent: true, opacity: 0.55, side: D, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.scale.y = 1.35; aura.position.y = -0.66; G.add(aura);
  G.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  return G;
}

const CORES = { branco: 0xe9eef5, preto: 0x23262e, rosa: 0xff5fa8, roxo: 0x8a4dff, verde: 0x2fc45a, amarelo: 0xffd21f, vermelho: 0xe02a2a, turquesa: 0x16d0c0, laranja: 0xff7a1a, azul: 0x1f5fe0, lima: 0xb6ee22, dourado: 0xd9a514, vinho: 0x8c1f3d };
// o que muda em cada modelo de carro, mais os enfeites
function extrasDoCarro(G, cfg, liso, liso2, preto, cromo) {
  const cx = (w, h, d, m, x, y, z, rx = 0, rz = 0) => { const k = malha(new THREE.BoxGeometry(w, h, d), m, x, y, z); k.rotation.set(rx, 0, rz); G.add(k); return k; };
  const cone = (r, h, m, x, y, z) => { const k = malha(new THREE.ConeGeometry(r, h, 12), m, x, y, z); G.add(k); return k; };
  const t = cfg.tipo;
  if (t === 'raio') { cx(0.08, 0.7, 1.3, liso2, 0, 1.2, -1.5, -0.35); for (const s of [-1, 1]) cx(0.5, 0.05, 1.1, liso, s * 1.3, 0, -1.2, 0, s * 0.15); cone(0.4, 1.1, cromo, 0, -0.05, 2.7).rotation.x = Math.PI / 2; }
  if (t === 'gato') for (const s of [-1, 1]) { cone(0.24, 0.55, liso, s * 0.42, 1.3, -0.3); cone(0.12, 0.3, mat({ color: 0xff8fc0 }), s * 0.42, 1.26, -0.17); cx(0.7, 0.03, 0.03, preto, s * 0.8, 0.12, 2.3, 0, s * 0.12); }
  if (t === 'tanque') { for (const s of [-1, 1]) { cx(0.4, 0.55, 3.2, liso2, s * 1.2, 0.25, -0.1); cx(0.1, 0.1, 1.6, preto, s * 0.6, 1.28, -0.5); } cx(1.4, 0.1, 0.1, preto, 0, 1.28, 0.2); cx(1.4, 0.1, 0.1, preto, 0, 1.28, -1.2); cx(2.3, 0.5, 0.25, cromo, 0, -0.1, 2.45); }
  if (t === 'martelo') { cx(2.3, 0.45, 0.35, preto, 0, -0.1, 2.45); for (let i = -2; i <= 2; i++) cone(0.17, 0.55, cromo, i * 0.45, -0.1, 2.85).rotation.x = Math.PI / 2; cx(0.14, 0.9, 0.14, preto, 0, 1.35, -0.6); cx(1.0, 0.42, 0.42, cromo, 0, 1.85, -0.6); }
  if (t === 'canguru') for (const s of [-1, 1]) for (const z of [-1.0, 1.0]) for (let i = 0; i < 4; i++) { const m = malha(new THREE.TorusGeometry(0.2, 0.05, 6, 14), cromo, s * 0.95, 0.3 + i * 0.14, z); m.rotation.x = Math.PI / 2; G.add(m); }
  if (t === 'foguete') { for (const s of [-1, 1]) { const tur = malha(new THREE.CylinderGeometry(0.28, 0.34, 1.6, 14), cromo, s * 1.25, 0.35, -1.6); tur.rotation.x = Math.PI / 2; G.add(tur); cone(0.28, 0.6, liso2, s * 1.25, 0.35, -0.5).rotation.x = Math.PI / 2; } cx(0.1, 0.9, 0.9, liso, 0, 1.25, -1.7, -0.5); }
  if (t === 'besouro') { const casco = malha(new THREE.SphereGeometry(1.1, 24, 12, 0, 6.3, 0, 1.57), liso, 0, 0.5, -0.6); casco.scale.set(1, 0.85, 1.35); G.add(casco); cx(0.06, 0.06, 2.6, preto, 0, 1.44, -0.6); for (const s of [-1, 1]) { G.add(tubo([s * 0.3, 0.3, 1.9], [s * 0.6, 1.1, 2.5], 0.03, preto)); G.add(malha(new THREE.SphereGeometry(0.11, 10, 8), preto, s * 0.6, 1.1, 2.5)); } }
  if (t === 'caminhao') { cx(2.0, 0.95, 1.7, liso, 0, 0.95, -1.45); cx(2.1, 0.12, 1.8, liso2, 0, 1.48, -1.45); for (const s of [-1, 1]) G.add(tubo([s * 0.95, 0.5, -0.45], [s * 0.95, 2.0, -0.45], 0.1, cromo)); cx(2.4, 0.5, 0.3, cromo, 0, -0.1, 2.45); }
  const e = cfg.enfeite, ouro = mat({ color: 0xffc93c, metalness: 0.9, roughness: 0.25 });
  if (e === 'cartola') { G.add(malha(new THREE.CylinderGeometry(0.3, 0.3, 0.65, 20), preto, 0, 1.45, -0.45), malha(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 20), preto, 0, 1.12, -0.45), malha(new THREE.CylinderGeometry(0.31, 0.31, 0.12, 20), mat({ color: 0xe02a2a }), 0, 1.22, -0.45)); }
  if (e === 'oculos') { const m = mat({ color: 0x101018, metalness: 0.9, roughness: 0.1 }); for (const s of [-1, 1]) { const l = malha(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 20), m, s * 0.34, 0.72, 0.9); l.rotation.x = Math.PI / 2; G.add(l); } cx(0.2, 0.07, 0.07, m, 0, 0.78, 0.9); }
  if (e === 'unicornio') { cone(0.18, 1.1, mat({ color: 0xffe0f4, emissive: 0x80406a }), 0, 1.3, 0.55).rotation.x = 0.5; for (let i = 0; i < 5; i++) cx(0.14, 0.34, 0.24, mat({ color: [0xff4040, 0xffa520, 0xffe640, 0x3fd060, 0x3f80ff][i] }), 0, 1.12 - i * 0.07, -0.55 - i * 0.28); }
  if (e === 'asas') { const br = mat({ color: 0xffffff, emissive: 0x404858 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cx(1.2 - i * 0.22, 0.07, 0.38, br, s * (1.45 - i * 0.1), 0.75 - i * 0.14, -0.55 - i * 0.36, 0, s * (0.45 - i * 0.08)); }
  if (e === 'antena') { G.add(tubo([-0.55, 0.8, -1.3], [-0.55, 2.4, -1.3], 0.025, preto)); G.add(malha(new THREE.SphereGeometry(0.22, 14, 10), mat({ color: 0xff3040, emissive: 0x801018 }), -0.55, 2.5, -1.3)); }
  if (e === 'sorvete') { cone(0.3, 0.75, mat({ color: 0xd9a05a }), 0, 1.4, -0.45).rotation.x = Math.PI; for (const [c, y] of [[0xff8fc0, 1.85], [0x8ef0c0, 2.2]]) G.add(malha(new THREE.SphereGeometry(0.3, 16, 12), mat({ color: c }), 0, y, -0.45)); }
  if (e === 'bandeira') { G.add(tubo([0.5, 0.9, -1.4], [0.5, 2.5, -1.4], 0.03, preto)); cx(0.02, 0.45, 0.75, mat({ color: 0x3ee07a, emissive: 0x1a7a3c }), 0.5, 2.27, -1.78); }
  if (e === 'coroa') { const a = malha(new THREE.CylinderGeometry(0.36, 0.33, 0.22, 16, 1, true), mat({ color: 0xffc93c, metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide }), 0, 1.22, -0.45); G.add(a); for (let i = 0; i < 6; i++) cone(0.09, 0.26, ouro, Math.cos(i * Math.PI / 3) * 0.33, 1.44, -0.45 + Math.sin(i * Math.PI / 3) * 0.33); }
  if (e === 'chapeu') { cone(0.33, 0.8, mat({ color: 0xff4fa0 }), 0, 1.47, -0.45); G.add(malha(new THREE.SphereGeometry(0.12, 10, 8), mat({ color: 0xffe64a }), 0, 1.92, -0.45)); }
  if (e === 'pato') { const am = mat({ color: 0xffd93a }); G.add(malha(new THREE.SphereGeometry(0.34, 14, 10), am, 0, 1.33, -0.45), malha(new THREE.SphereGeometry(0.22, 14, 10), am, 0, 1.72, -0.28)); cone(0.09, 0.22, mat({ color: 0xff7a1a }), 0, 1.69, -0.03).rotation.x = Math.PI / 2; }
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
      if (this.tipo[i] === 1) this.v[j + 1] -= 16 * dt; // 2 = colorida e leve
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
const MAPAS = {
  grama: { nome: 'Grama', linha: '#a8c4d8', fundo: '#3a4a58', vidro: '220,240,255', nevoa: [0x5a7a7c, 220, 700], luz: [0xd4ecf4, 0x2f5a2c, 1.1] },
  espaco: { nome: 'Espaço', linha: '#b58cff', fundo: '#1b1238', vidro: '190,150,255', nevoa: null, luz: [0xb9a8ff, 0x1a1040, 1.3] },
  marte: { nome: 'Marte', linha: '#ffb08a', fundo: '#5a2b1e', vidro: '255,200,170', nevoa: [0x6a2e22, 280, 900], luz: [0xffd4c0, 0x7a2f18, 1.15] },
};
function chaoTex(mapa) {
  const { W, L, R, GW, GD, CANTO } = CFG, px = 8, gw = W * 2 * px, gh = (L + GD) * 2 * px;
  return tela(gw, gh, (g) => {
    if (mapa === 'grama') for (let i = 0; i < 22; i++) { g.fillStyle = i % 2 ? '#2f7d2b' : '#3f9634'; g.fillRect(0, i * gh / 22, gw, gh / 22 + 1); }
    else { g.fillStyle = mapa === 'marte' ? '#a5482a' : '#141031'; g.fillRect(0, 0, gw, gh); }
    if (mapa === 'marte') for (let i = 0; i < 260; i++) { const x = sorte(0, gw), y = sorte(0, gh), r = sorte(6, 60); g.fillStyle = Math.random() < 0.5 ? 'rgba(90,30,15,.22)' : 'rgba(230,130,80,.18)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    if (mapa === 'espaco') { g.strokeStyle = 'rgba(130,100,255,.28)'; g.lineWidth = 2; for (let x = 0; x < gw; x += 66) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, gh); g.stroke(); } for (let y = 0; y < gh; y += 66) { g.beginPath(); g.moveTo(0, y); g.lineTo(gw, y); g.stroke(); } }
    else { const n = g.getImageData(0, 0, gw, gh), d = n.data; for (let i = 0; i < d.length; i += 4) { const k = Math.random() * 30 - 15; d[i] += k * 0.8; d[i + 1] += k; d[i + 2] += k * 0.5; } g.putImageData(n, 0, 0); }
    const tinta = (y0, y1, c) => { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, c); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, Math.min(y0, y1), gw, Math.abs(y1 - y0)); };
    // no canvas, y=0 é o lado do gol azul
    tinta(0, gh * 0.34, 'rgba(0,120,255,.5)'); tinta(gh, gh * 0.66, 'rgba(255,100,0,.45)');
    g.translate(gw / 2, gh / 2); g.scale(px, px); g.strokeStyle = mapa === 'espaco' ? '#7ff6ff' : 'rgba(255,255,255,.85)'; g.lineWidth = 0.75;
    g.beginPath(); g.moveTo(-W + R, 0); g.lineTo(W - R, 0); g.stroke();
    g.beginPath(); g.arc(0, 0, 19, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 0.9, 0, 7); g.fill();
    for (const s of [-1, 1]) {
      g.strokeRect(-33, s > 0 ? L - 33 : -L, 66, 33); g.beginPath(); g.arc(0, s * (L - 33), 12, s > 0 ? Math.PI : 0, s > 0 ? Math.PI * 2 : Math.PI); g.stroke();
      g.beginPath(); g.moveTo(-GW, s * L); g.lineTo(GW, s * L); g.stroke();
    }
    g.beginPath(); g.roundRect(-(W - R), -(L - R), (W - R) * 2, (L - R) * 2, CANTO - R); g.stroke();
  });
}
function criarArena(cena, mapa) {
  const { W, L, H, R, GW, GH, GD } = CFG, D = THREE.DoubleSide, M = MAPAS[mapa];
  const pg = new THREE.PlaneGeometry(W * 2, (L + GD) * 2); pg.rotateX(-Math.PI / 2); pg.rotateY(Math.PI);
  // rotação de 180°: o topo do canvas fica em +z
  const chao = new THREE.Mesh(pg, mat({ map: chaoTex(mapa), roughness: 0.85, emissive: mapa === 'espaco' ? 0x0c0826 : 0x000000 })); chao.receiveShadow = true; chaoReal(chao.material, mapa); cena.add(chao);

  // rampa curva, parede de vidro e curva do teto
  const arco = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n * Math.PI / 2));
  const rampa = arco(10, (a) => [R * (1 - Math.sin(a)), R * (1 - Math.cos(a)) + 0.01, R * a]);
  const v0 = R * Math.PI / 2, parede = [[0, R, v0], [0, GH, v0 + GH - R], [0, H - R, v0 + H - 2 * R]];
  const topo = arco(8, (a) => [R * (1 - Math.cos(a)), H - R + R * Math.sin(a), v0 + H - 2 * R + R * a]);
  const mr = new THREE.Mesh(varrer(rampa, 6, 6 * 1.734, true), mat({ map: hexTex(M.linha, M.fundo), vertexColors: true, roughness: 0.45, metalness: 0.35, side: D })); mr.receiveShadow = true; cena.add(mr);
  const vidro = new THREE.MeshBasicMaterial({ map: hexTex(`rgba(${M.vidro},.36)`, `rgba(${M.vidro},.05)`), vertexColors: true, transparent: true, depthWrite: false, side: D });
  cena.add(new THREE.Mesh(varrer(parede, 6, 6 * 1.734, true), vidro));
  if (mapa !== 'marte') cena.add(new THREE.Mesh(varrer(topo, 6, 6 * 1.734), vidro)); // em Marte o céu fica livre
  const forma = new THREE.Shape(); contorno().forEach((p) => forma.lineTo(p.x - p.nx * R, p.z - p.nz * R));
  const tg = new THREE.ShapeGeometry(forma); tg.rotateX(Math.PI / 2);
  const tt = hexTex(`rgba(${M.vidro},.2)`, `rgba(${M.vidro},.02)`); tt.repeat.set(1 / 6, 1 / 10.4);
  cena.add(malha(tg, new THREE.MeshBasicMaterial({ visible: mapa === 'grama', map: tt, transparent: true, depthWrite: false, side: D }), 0, H, 0));
  // frisos luminosos no alto da rampa
  for (const [s, y, e] of [[-0.02, R, 0.16], [-0.02, H - R, 0.1]]) cena.add(new THREE.Mesh(varrer([[s, y - e, 0], [s, y + e, 1]], 1, 1, true), new THREE.MeshBasicMaterial({ vertexColors: true, side: D })));

  // gols
  const rede = tela(64, 64, (g) => { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); }, true);
  for (const s of [-1, 1]) {
    const cor = s > 0 ? AZUL : LARANJA, g = new THREE.Group(), luz = new THREE.MeshBasicMaterial({ color: cor });
    const tampa = new THREE.Shape(); tampa.moveTo(0, 0); rampa.forEach(([i, y]) => tampa.lineTo(R - i, y)); tampa.lineTo(R, 0);
    const mt = mat({ color: 0x2a3846, side: D, roughness: 0.5 });
    const branco = mat({ color: 0xf2f4f5, metalness: 0.35, roughness: 0.25 }), ferro = mat({ color: 0xaab0b8, metalness: 0.9, roughness: 0.3 });
    const trave = (p0, p1, raio, m) => g.add(tubo(p0, p1, raio, m));
    for (const k of [-1, 1]) {
      const t = malha(new THREE.ShapeGeometry(tampa), mt, k * GW, 0, s * (L - R)); t.rotation.y = -s * Math.PI / 2; g.add(t);
      trave([k * (GW + 0.3), 0, s * L], [k * (GW + 0.3), GH + 0.3, s * L], 0.38, branco);
      trave([k * (GW + 0.3), 0, s * (L + 0.35)], [k * (GW + 0.3), GH + 0.3, s * (L + 0.35)], 0.11, luz); // faixa na cor do time
      trave([k * GW, GH, s * L], [k * GW, GH, s * (L + GD * 0.55)], 0.14, ferro); trave([k * GW, GH, s * (L + GD * 0.55)], [k * GW, 0.1, s * (L + GD)], 0.14, ferro); trave([k * GW, 0.1, s * L], [k * GW, 0.1, s * (L + GD)], 0.14, ferro);
      g.add(malha(new THREE.SphereGeometry(0.38, 16, 12), branco, k * (GW + 0.3), GH + 0.3, s * L));
    }
    trave([-(GW + 0.3), GH + 0.3, s * L], [GW + 0.3, GH + 0.3, s * L], 0.38, branco); trave([-GW, 0.1, s * (L + GD)], [GW, 0.1, s * (L + GD)], 0.14, ferro);
    const malhaRede = tela(128, 128, (c) => { c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(128, 128); c.moveTo(128, 0); c.lineTo(0, 128); c.stroke(); }, true);
    const painel = (w, h, x, y, z, rx, ry, barriga) => { // rede que afunda um pouco no meio
      const t = malhaRede.clone(); t.repeat.set(w / 0.9, h / 0.9); t.needsUpdate = true;
      const geo = new THREE.PlaneGeometry(w, h, 24, 16), q = geo.attributes.position;
      for (let i = 0; i < q.count; i++) q.setZ(i, barriga * (1 - (2 * q.getX(i) / w) ** 2) * (1 - (2 * q.getY(i) / h) ** 2));
      const k = malha(geo, new THREE.MeshBasicMaterial({ map: t, color: 0xe8eef2, transparent: true, opacity: 0.8, depthWrite: false, side: D }), x, y, z); k.rotation.set(rx, ry, 0); g.add(k);
    };
    painel(GW * 2, GH, 0, GH / 2, s * (L + GD), 0, 0, s * 0.9); painel(GD, GH, GW, GH / 2, s * (L + GD / 2), 0, Math.PI / 2, 0.6); painel(GD, GH, -GW, GH / 2, s * (L + GD / 2), 0, Math.PI / 2, -0.6); painel(GW * 2, GD, 0, GH, s * (L + GD / 2), Math.PI / 2, 0, 0.7);
    const b = brilho(cor, 30, 0.18); b.position.set(0, GH / 2, s * (L + GD + 1)); g.add(b); cena.add(g);
  }

  if (mapa === 'espaco') espaco(cena);
  else if (mapa === 'marte') marte(cena);
  else estadio(cena);
}
function ceuTex(cores, estrelas, nuvens) {
  return tela(2048, 1024, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h); cores.forEach((c, i) => l.addColorStop(i / (cores.length - 1), c)); g.fillStyle = l; g.fillRect(0, 0, w, h);
    for (let i = 0; i < nuvens.length * 14; i++) { const x = sorte(200, w - 200), y = sorte(150, h - 150), r = sorte(60, 200), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, nuvens[i % nuvens.length]); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < estrelas; i++) { const k = Math.random() < 0.04 ? 3 : 1.5; g.fillStyle = `rgba(255,255,255,${sorte(0.35, 1)})`; g.fillRect(sorte(0, w), sorte(0, h), k, k); }
  });
}
const ceuEsfera = (t) => new THREE.Mesh(new THREE.SphereGeometry(600, 40, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
function planeta(cena, raio, pos, faixas, anel) {
  const t = tela(512, 256, (g, w, h) => {
    const terra = faixas === 'terra';
    g.fillStyle = terra ? '#1f6fd0' : faixas[0]; g.fillRect(0, 0, w, h);
    if (terra) { for (let i = 0; i < 70; i++) { g.fillStyle = i % 3 ? '#3fa34d' : '#c9a86a'; g.beginPath(); g.ellipse(sorte(0, w), sorte(30, 225), sorte(8, 45), sorte(5, 24), sorte(0, 3), 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.ellipse(sorte(0, w), sorte(0, h), sorte(8, 40), sorte(2, 7), 0, 0, 7); g.fill(); } }
    else for (let y = 0; y < h; y += 8) { g.fillStyle = faixas[Math.random() * faixas.length | 0]; g.fillRect(0, y, w, sorte(6, 16)); }
  });
  const p = new THREE.Group(); p.position.set(pos[0] * 1.2, pos[1] * 1.15, pos[2] * 1.2); p.rotation.set(0.35, 0, 0.2);
  p.add(new THREE.Mesh(new THREE.SphereGeometry(raio, 40, 28), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, fog: false })));
  if (anel) { const a = new THREE.Mesh(new THREE.RingGeometry(raio * 1.4, raio * 2.2, 64), new THREE.MeshBasicMaterial({ color: anel, side: THREE.DoubleSide, transparent: true, opacity: 0.7, fog: false, depthWrite: false })); a.rotation.x = -1.25; p.add(a); }
  cena.add(p);
}
function pedra(cena, r, x, y, z, cor) {
  const m = malha(new THREE.DodecahedronGeometry(r), mat({ color: cor, roughness: 1, flatShading: true }), x, y, z); m.rotation.set(sorte(0, 6), sorte(0, 6), sorte(0, 6)); cena.add(m); return m;
}
// ESPAÇO: o campo flutua e não tem nada em volta
function espaco(cena) {
  const { L, GD } = CFG;
  cena.add(ceuEsfera(ceuTex(['#05030f', '#0d0726', '#05030f'], 2600, ['rgba(150,60,255,.17)', 'rgba(0,190,255,.12)', 'rgba(255,60,160,.1)'])));
  const borda = new THREE.MeshBasicMaterial({ color: 0x7ff6ff });
  for (const y of [-0.6, -3]) cena.add(new THREE.Mesh(varrer([[-0.5, y, 0], [-0.5, y + 0.3, 1]], 1, 1), new THREE.MeshBasicMaterial({ color: 0x8a5cff, side: THREE.DoubleSide })));
  for (const s of [-1, 1]) cena.add(malha(new THREE.BoxGeometry(CFG.GW * 2 + 1, 0.4, GD), borda, 0, -0.5, s * (L + GD / 2)));
  for (let i = 0; i < 40; i++) { const a = sorte(0, 6.28), d = sorte(200, 380); pedra(cena, sorte(1.5, 7), Math.cos(a) * d, sorte(-90, 110), Math.sin(a) * d, 0x5a4a78); }
  planeta(cena, 40, [-230, 90, 210], ['#7a4dd0', '#b07cff', '#4d2a9a'], 0xd8b8ff);
}
// MARTE: chão vermelho, montanhas e planetas no céu em todas as direções
function marte(cena) {
  cena.add(ceuEsfera(ceuTex(['#06040c', '#12081a', '#3a1420', '#a04a2c', '#3a140e'], 2000, ['rgba(255,120,80,.07)'])));
  const solo = new THREE.Mesh(new THREE.RingGeometry(1, 500, 80, 12), mat({ color: 0x7e341f, roughness: 1 }));
  solo.rotation.x = -Math.PI / 2; solo.position.y = -0.25; cena.add(solo);
  for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, d = sorte(260, 340), h = sorte(18, 60); const m = malha(new THREE.ConeGeometry(sorte(22, 45), h, 6), mat({ color: i % 2 ? 0x6e2a18 : 0x8a3a22, roughness: 1, flatShading: true }), Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d); cena.add(m); }
  for (let i = 0; i < 90; i++) { const a = sorte(0, 6.28), d = sorte(160, 235); pedra(cena, sorte(0.8, 4), Math.cos(a) * d, 0, Math.sin(a) * d, 0x7a3320); }
  // cúpulas da base
  for (const [x, z] of [[-140, 60], [150, -75], [130, 110]]) { cena.add(malha(new THREE.SphereGeometry(11, 24, 12, 0, 6.3, 0, 1.57), mat({ color: 0xcfe8ff, metalness: 0.6, roughness: 0.2, emissive: 0x20405a }), x, 0, z)); }
  const jupiter = ['#d9a066', '#f0d2a8', '#a8663c', '#e8b888'], saturno = ['#e8d090', '#c8a860', '#f4e4b0'];
  planeta(cena, 28, [35, 135, 235], 'terra');
  planeta(cena, 46, [-190, 130, 200], jupiter);
  planeta(cena, 25, [175, 160, 190], saturno, 0xe8d8a8);
  planeta(cena, 40, [30, 155, -250], saturno, 0xe8d8a8);
  planeta(cena, 30, [-180, 140, -180], jupiter);
  planeta(cena, 16, [180, 120, -190], 'terra');
  planeta(cena, 12, [240, 190, -30], ['#b8b4b0', '#98948e', '#cfcac4']);
}
function estadio(cena) {
  const D = THREE.DoubleSide;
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
  for (const x of [-1, 1]) for (const z of [-135, -45, 45, 135]) {
    const g = new THREE.Group(); g.position.set(x * (CFG.W + 40), 66, z); g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 4, 12), lp));
    const b = brilho(0xdff2ff, 46, 0.75); g.add(b); cena.add(g);
  }
  // céu de tempestade
  const ceu = tela(1024, 512, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#12232c'); l.addColorStop(0.35, '#2b4a52'); l.addColorStop(0.52, '#7d9a90'); l.addColorStop(1, '#16252c'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) { const x = sorte(0, w), y = sorte(0, h * 0.5), r = sorte(20, 90), e = Math.random() < 0.55; for (const dx of [-w, 0, w]) { const q = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); q.addColorStop(0, e ? 'rgba(14,26,34,.32)' : 'rgba(150,180,175,.14)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.save(); g.translate(0, y * 0.55); g.scale(1, 0.45); g.fillRect(x + dx - r, y - r, r * 2, r * 2); g.restore(); } }
  });
  cena.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.MeshBasicMaterial({ map: ceu, side: THREE.BackSide, fog: false, depthWrite: false })));

}

// Uma bola diferente em cada mapa. userData.girar(t) mexe as partes soltas.
function criarBola(mapa) {
  const g = new THREE.Group(), r = CFG.BOLA_R, luz = (c) => new THREE.MeshBasicMaterial({ color: c });
  const casca = (o) => mat({ transparent: true, depthWrite: false, ...o });
  const soltas = new THREE.Group(); g.add(soltas);
  if (mapa === 'grama') { // bola-bolha: gelatina com um coração de estrela e três anéis
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), new THREE.MeshPhysicalMaterial({ color: 0x9fffe4, emissive: 0x06382c, transparent: true, depthWrite: false, opacity: 0.38, roughness: 0.02, metalness: 0.25, clearcoat: 1, iridescence: 1, envMapIntensity: 2.4 })));
    const miolo = malha(new THREE.OctahedronGeometry(r * 0.5), luz(0xfff27a)), miolo2 = malha(new THREE.OctahedronGeometry(r * 0.5), luz(0xff9ad5)); miolo2.rotation.set(0.78, 0.78, 0); soltas.add(miolo, miolo2);
    for (const [c, rx, ry] of [[0xffffff, 0, 0], [0xff7ac8, 1.57, 0], [0x6ad8ff, 0, 1.57]]) { const a = malha(new THREE.TorusGeometry(r * 0.96, 0.12, 8, 48), luz(c)); a.rotation.set(rx, ry, 0); soltas.add(a); }
    soltas.add(brilho(0xfff2a0, r * 3, 0.55));
  } else if (mapa === 'espaco') { // cometa de cristal com três luas
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), new THREE.MeshPhysicalMaterial({ color: 0xa890ff, emissive: 0x2a1470, roughness: 0.03, metalness: 0.65, flatShading: true, clearcoat: 1, iridescence: 1, envMapIntensity: 2.6 })));
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(r * 1.02, 0), new THREE.MeshBasicMaterial({ color: 0x9ff8ff, wireframe: true })));
    for (let i = 0; i < 3; i++) { const l = malha(new THREE.SphereGeometry(0.28, 10, 8), luz([0xffe27a, 0x7affc0, 0xff8ad0][i]), Math.cos(i * 2.09) * r * 1.45, Math.sin(i * 2.09) * r * 0.6, Math.sin(i * 2.09) * r * 1.3); soltas.add(l); }
    soltas.add(brilho(0x9a7cff, r * 4.2, 0.5));
  } else { // meteoro com rachaduras de lava
    const pele = unica('meteoro', () => esferica(512, 256, (x, y, z) => { const t = fbm(x * 2.6, y * 2.6, z * 2.6, 5), racha = Math.abs(fbm(x * 3.4 + 9, y * 3.4, z * 3.4, 4) - 0.47); return racha < 0.022 ? [255, 170 - racha * 3500, 30] : escala(t, [[0.3, [34, 24, 22]], [0.55, [86, 62, 52]], [0.75, [140, 108, 90]]]); }));
    const brasa = unica('brasa', () => esferica(512, 256, (x, y, z) => { const racha = Math.abs(fbm(x * 3.4 + 9, y * 3.4, z * 3.4, 4) - 0.47); return racha < 0.022 ? [255, 130 - racha * 3000, 10] : [0, 0, 0]; }));
    const geo = new THREE.SphereGeometry(r, 64, 48), q = geo.attributes.position, v = new V3();
    for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).normalize(); v.multiplyScalar(r * (0.86 + 0.28 * fbm(v.x * 2.2, v.y * 2.2, v.z * 2.2, 4))); q.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, mat({ map: pele, emissiveMap: brasa, emissive: 0xffffff, emissiveIntensity: 1.6, roughness: 0.95, bumpMap: pele, bumpScale: 3 })));
    soltas.add(brilho(0xff6a20, r * 3.4, 0.4));
  }
  g.traverse((o) => { if (o.isMesh && !o.material.transparent) o.castShadow = true; });
  g.userData.girar = (t) => soltas.rotation.set(t * 0.7, t * 1.1, t * 0.4);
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
