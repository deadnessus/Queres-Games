// REALISMO: texturas feitas por ruído, planetas com luz, carro liso, torcidas 3D.
// Este arquivo vem depois do visual.js e troca algumas funções dele.

const TOQUE_REAL = matchMedia('(pointer: coarse)').matches;

// ---------- ruído ----------
const hash3 = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function ruido(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = s(z - Z);
  const p = (a, b, c) => hash3(X + a, Y + b, Z + c);
  return lerp(lerp(lerp(p(0, 0, 0), p(1, 0, 0), u), lerp(p(0, 1, 0), p(1, 1, 0), u), v), lerp(lerp(p(0, 0, 1), p(1, 0, 1), u), lerp(p(0, 1, 1), p(1, 1, 1), u), v), w);
}
const fbm = (x, y, z, n = 5) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * ruido(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return s; };
const guardadasTex = {};
const unica = (nome, fazer) => guardadasTex[nome] || (guardadasTex[nome] = fazer());
function pixels(w, h, f, rep) {
  return tela(w, h, (g) => {
    const im = g.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y), i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3] ?? 255; }
    g.putImageData(im, 0, 0);
  }, rep);
}
const mistura = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function escala(t, paradas) { // paradas: [[posição, [r,g,b]], ...]
  if (t <= paradas[0][0]) return paradas[0][1];
  for (let i = 1; i < paradas.length; i++) if (t <= paradas[i][0]) return mistura(paradas[i - 1][1], paradas[i][1], (t - paradas[i - 1][0]) / (paradas[i][0] - paradas[i - 1][0]));
  return paradas[paradas.length - 1][1];
}
// textura em volta de uma esfera, sem emenda
const esferica = (w, h, f) => pixels(w, h, (i, j) => { const a = i / w * Math.PI * 2, b = j / h * Math.PI, s = Math.sin(b); return f(Math.cos(a) * s, Math.cos(b), Math.sin(a) * s, i / w, j / h); });

// ---------- planetas ----------
const PLANETAS = {
  terra: () => esferica(768, 384, (x, y, z) => {
    const t = fbm(x * 2.2 + 3, y * 2.2, z * 2.2, 6), gelo = Math.abs(y) + fbm(x * 9, y * 9, z * 9, 3) * 0.18;
    if (gelo > 0.94) return [236, 241, 246];
    if (t < 0.5) return escala(t, [[0.3, [6, 22, 66]], [0.47, [14, 58, 118]], [0.5, [40, 118, 150]]]);
    return escala(t + (fbm(x * 8, y * 8, z * 8, 4) - 0.5) * 0.12, [[0.5, [172, 154, 108]], [0.53, [62, 108, 48]], [0.6, [36, 78, 36]], [0.66, [128, 108, 70]], [0.75, [222, 218, 212]]]);
  }),
  nuvens: () => esferica(768, 384, (x, y, z) => [255, 255, 255, clamp((fbm(x * 3 + fbm(x * 5, y * 5, z * 5, 3) * 1.6, y * 7, z * 3, 6) - 0.5) * 900, 0, 235)]),
  jupiter: () => esferica(768, 384, (x, y, z) => {
    const t = fbm(x * 5, y * 14, z * 5, 5) - 0.5, f = y * 9 + t * 1.8;
    let c = escala(0.5 + 0.5 * Math.sin(f * 2.1) * 0.7 + 0.3 * Math.sin(f * 5.3) + t * 0.6, [[0, [128, 78, 50]], [0.3, [190, 132, 88]], [0.55, [226, 196, 156]], [0.8, [244, 232, 210]], [1, [170, 140, 120]]]);
    const m = Math.hypot((x - 0.8) * 2.6, (y + 0.35) * 5, (z - 0.45) * 2.6);
    if (m < 1) c = mistura(c, [178, 74, 44], clamp((1 - m) * 2.5 + t, 0, 1));
    return mistura(c, [96, 90, 100], clamp(Math.abs(y) * 1.8 - 1, 0, 1));
  }),
  saturno: () => esferica(768, 384, (x, y, z) => { const t = fbm(x * 3, y * 16, z * 3, 5); return escala(0.5 + 0.32 * Math.sin(y * 17 + t * 4) + (t - 0.5), [[0, [150, 120, 80]], [0.4, [204, 176, 122]], [0.65, [236, 216, 168]], [1, [250, 238, 205]]]); }),
  rocha: () => esferica(512, 256, (x, y, z) => {
    let t = fbm(x * 3, y * 3, z * 3, 6);
    const c = ruido(x * 7, y * 7, z * 7); if (c > 0.68) t -= (c - 0.68) * 1.1; else if (c > 0.62) t += 0.08;
    return escala(t, [[0.2, [56, 52, 50]], [0.5, [126, 120, 114]], [0.75, [188, 182, 172]]]);
  }),
  violeta: () => esferica(768, 384, (x, y, z) => { const t = fbm(x * 3, y * 11 + fbm(x * 4, y * 4, z * 4, 3) * 2.5, z * 3, 5); return escala(t, [[0.3, [44, 20, 90]], [0.45, [104, 62, 176]], [0.55, [170, 122, 228]], [0.68, [226, 208, 250]]]); }),
};
const SOL = new V3(-0.45, 0.55, -0.7).normalize();
function globo(raio, mapa, borda, forca, transparente) {
  return new THREE.Mesh(new THREE.SphereGeometry(raio, 64, 48), new THREE.ShaderMaterial({
    uniforms: { m: { value: mapa }, sol: { value: SOL }, borda: { value: new THREE.Color(borda) }, f: { value: forca } }, transparent: !!transparente, depthWrite: !transparente,
    vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: 'uniform sampler2D m;uniform vec3 sol,borda;uniform float f;varying vec2 u;varying vec3 n,v;void main(){vec4 c=texture2D(m,u);float d=dot(n,sol);float luz=.16+1.25*smoothstep(-.25,.9,d);float r=pow(1.-max(dot(n,v),0.),2.6);gl_FragColor=vec4(c.rgb*luz+borda*r*f*(.35+.65*smoothstep(-.3,.6,d)),c.a);\n#include <colorspace_fragment>\n}',
  }));
}
const aneisTex = () => unica('aneis', () => tela(512, 4, (g, w, h) => { for (let x = 0; x < w; x++) { const t = x / w, a = clamp((ruido(t * 60, 1, 1) * 0.8 + ruido(t * 13, 2, 2) * 0.7 - 0.35), 0, 1) * (t > 0.66 && t < 0.72 ? 0.08 : 1) * Math.min(1, t * 12, (1 - t) * 14); g.fillStyle = `rgba(${200 + ruido(t * 20, 0, 0) * 50 | 0},${184 + ruido(t * 20, 0, 0) * 44 | 0},150,${a})`; g.fillRect(x, 0, 1, h); } }));
function planeta(cena, raio, pos, faixas, anel) {
  const tipo = faixas === 'terra' ? 'terra' : anel && faixas[0] !== '#7a4dd0' ? 'saturno' : faixas[0] === '#7a4dd0' ? 'violeta' : faixas[0] === '#d9a066' ? 'jupiter' : faixas[0] === '#e8d090' ? 'saturno' : 'rocha';
  const p = new THREE.Group(); p.position.set(pos[0] * 1.2, pos[1] * 1.15, pos[2] * 1.2); p.rotation.set(0.35, 0, 0.2);
  const borda = { terra: 0x4fa8ff, jupiter: 0xf0c090, saturno: 0xf0e0b0, violeta: 0xc090ff, rocha: 0x808088 }[tipo];
  p.add(globo(raio, unica(tipo, PLANETAS[tipo]), borda, tipo === 'rocha' ? 0.15 : 0.8));
  if (tipo === 'terra') p.add(globo(raio * 1.015, unica('nuvens', PLANETAS.nuvens), 0x88c4ff, 0.4, true));
  if (anel) {
    const a0 = raio * 1.3, a1 = raio * 2.3, g = new THREE.RingGeometry(a0, a1, 128, 1), q = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < q.count; i++) uv.setXY(i, (Math.hypot(q.getX(i), q.getY(i)) - a0) / (a1 - a0), 0.5);
    const a = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: aneisTex(), side: THREE.DoubleSide, transparent: true, fog: false, depthWrite: false })); a.rotation.x = -1.25; p.add(a);
  }
  cena.add(p);
}

// ---------- céu com estrelas redondas ----------
const pontoTex = tela(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
function estrelas(cena, n, tam, soCima) {
  const P = [], C = [], N = new V3(0.5, 0.75, 0.43).normalize(), v = new V3();
  for (let i = 0; i < n; i++) {
    v.set(sorte(-1, 1), sorte(soCima ? 0 : -1, 1), sorte(-1, 1)); if (v.lengthSq() > 1 || v.lengthSq() < 0.01) { i--; continue; }
    v.normalize(); if (i % 2) { v.addScaledVector(N, -v.dot(N) * sorte(0.7, 1)).normalize(); if (soCima) v.y = Math.abs(v.y); } // metade forma a faixa da galáxia
    v.multiplyScalar(590); P.push(v.x, v.y, v.z);
    const k = Math.pow(Math.random(), 3) * 0.9 + 0.1, t = Math.random(); C.push(k * (t < 0.2 ? 1 : 0.9), k * 0.92, k * (t > 0.8 ? 0.8 : 1));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  cena.add(new THREE.Points(g, new THREE.PointsMaterial({ size: tam, sizeAttenuation: false, map: pontoTex, vertexColors: true, transparent: true, depthWrite: false, fog: false })));
}
function ceuLiso(cena, cores, nevoa = [], forca = 0.3) {
  const t = pixels(512, 256, (i, j) => {
    const a = i / 512 * Math.PI * 2, b = j / 256 * Math.PI, s = Math.sin(b), x = Math.cos(a) * s, y = Math.cos(b), z = Math.sin(a) * s;
    let c = escala(j / 256, cores);
    nevoa.forEach((cor, k) => { c = mistura(c, cor, clamp((fbm(x * 2.4 + k * 7, y * 2.4, z * 2.4, 5) - 0.48) * 2.6, 0, 1) * forca); });
    return c;
  });
  cena.add(ceuEsfera(t));
}

// ---------- chão ----------
function detalheTex(mapa) {
  return unica('det-' + mapa, () => {
    const t = mapa === 'grama'
      ? tela(512, 512, (g, w, h) => { // folhinhas de grama
        g.fillStyle = 'rgb(118,118,118)'; g.fillRect(0, 0, w, h); g.lineWidth = 1.6;
        for (let i = 0; i < 9000; i++) { const x = Math.random() * w, y = Math.random() * h, c = sorte(60, 215) | 0, dx = sorte(-4, 4), dy = sorte(-11, -3); g.strokeStyle = `rgb(${c * 0.92 | 0},${c},${c * 0.75 | 0})`; for (const ox of [0, w, -w]) for (const oy of [0, h, -h]) { if (x + ox < -12 || x + ox > w + 12 || y + oy < -12 || y + oy > h + 12) continue; g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + dx, y + oy + dy); g.stroke(); } }
      }, true)
      : pixels(256, 256, (i, j) => { // areia e pedrinhas, sem emenda
        const a = i / 256 * Math.PI * 2, b = j / 256 * Math.PI * 2, k = 6;
        const v = 40 + 190 * fbm(Math.cos(a) * k + Math.cos(b) * 2, Math.sin(a) * k, Math.sin(b) * k + Math.cos(b) * k, 4) + (hash3(i, j, 3) - 0.5) * 60;
        return [v, v, v];
      }, true);
    t.colorSpace = THREE.NoColorSpace; return t;
  });
}
function chaoReal(m, mapa) {
  if (mapa === 'espaco') { m.roughness = 0.3; m.metalness = 0.6; return; } // chão de nave, brilhante
  const rep = new THREE.Vector2((CFG.W * 2) / 9, ((CFG.L + CFG.GD) * 2) / 9), det = detalheTex(mapa);
  const relevo = det.clone(); relevo.repeat.copy(rep); relevo.needsUpdate = true;
  m.bumpMap = relevo; m.bumpScale = mapa === 'grama' ? 1.6 : 2.4; m.roughness = 0.93;
  m.onBeforeCompile = (s) => {
    s.uniforms.det = { value: det }; s.uniforms.rep = { value: rep };
    s.fragmentShader = 'uniform sampler2D det;uniform vec2 rep;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= 0.45 + 1.15 * texture2D(det, vMapUv * rep).rgb;');
  };
}

// ---------- bancadas, naves e quem assiste ----------
function junta(partes) { // une várias formas simples numa só
  const P = [], N = [];
  for (const [g, x, y, z, rx = 0] of partes) { const k = g.index ? g.toNonIndexed() : g; k.rotateX(rx); k.translate(x, y, z); P.push(...k.attributes.position.array); N.push(...k.attributes.normal.array); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return r;
}
const caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d), bolinha = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), cano = (r0, r1, h, n = 7) => new THREE.CylinderGeometry(r0, r1, h, n);
// lista = [{pos, ang}]; cada peça vira um desenho só (rápido no celular)
function multidao(cena, lista, pecas, pula) {
  const o = new THREE.Object3D(), c = new THREE.Color();
  for (const [geo, material, cores] of pecas) {
    if (pula && material.userData.pula !== false) material.onBeforeCompile = (s) => {
      s.uniforms.t = pula.t; s.uniforms.amp = pula.amp;
      s.vertexShader = 'uniform float t,amp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y += abs(sin(t * 7. + float(gl_InstanceID) * 2.4)) * amp;');
    };
    const im = new THREE.InstancedMesh(geo, material, lista.length); im.frustumCulled = false;
    lista.forEach((p, i) => { o.position.copy(p.pos); o.rotation.set(0, p.ang, 0); o.scale.setScalar(p.esc || 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (cores) im.setColorAt(i, c.set(cores[(hash3(i, cores.length, 7) * cores.length) | 0])); });
    cena.add(im);
  }
}
function lugares(passo, fileiras) { // um lugar a cada "passo" em volta do campo
  const C = contorno(), R = [];
  let i = 1;
  for (let s = 0; s < C[C.length - 1].s; s += passo) {
    while (C[i].s < s) i++;
    const a = C[i - 1], b = C[i], k = (s - a.s) / (b.s - a.s || 1), x = lerp(a.x, b.x, k), z = lerp(a.z, b.z, k), nx = lerp(a.nx, b.nx, k), nz = lerp(a.nz, b.nz, k), n = Math.hypot(nx, nz) || 1;
    if (Math.floor(s / passo) % 17 === 0) continue; // corredor com escada
    for (const [fora, alto] of fileiras) R.push({ pos: new V3(x + nx / n * fora, alto, z + nz / n * fora), ang: Math.atan2(-nx, -nz) });
  }
  return R;
}
const animar = () => ({ t: { value: 0 }, amp: { value: 0.08 } });
const ligarAnim = (cena, a, extra) => { cena.userData.anim = (t, gol) => { a.t.value = t; a.amp.value = gol ? 0.9 : 0.07; extra?.(t); }; };
const lisa = (o) => new THREE.MeshLambertMaterial(o);
const PELES = [0xf1c7a3, 0xe0ac82, 0xc68863, 0x9a6440, 0x6e4329, 0x4a2c1c], CABELOS = [0x15100c, 0x3b2414, 0x6b4423, 0xb98a45, 0x8a8a8a, 0x7a2e12];
const ROUPAS = [0xff6a12, 0xff8c30, 0x16a0e8, 0x2266c0, 0xe8e4da, 0x2f3a46, 0xc22a2a, 0x2f8a44, 0xe0b820, 0x7a3fa0];
function degraus(cena, fileiras, cor) {
  const perfil = []; fileiras.forEach(([fora, alto], i) => { perfil.push([-(fora - 1), alto - 0.15, i * 2], [-(fora + 1.4), alto - 0.15, i * 2 + 1]); });
  cena.add(new THREE.Mesh(varrer(perfil, 12, 4), mat({ color: cor, roughness: 0.95, side: THREE.DoubleSide, bumpMap: detalheTex('marte'), bumpScale: 0.6 })));
}
const fileirasDe = (n, fora, alto) => Array.from({ length: n }, (_, i) => [fora + i * 2.4, alto + i * 1.75]);
const cadeira = () => junta([[caixa(1.3, 0.18, 1.0), 0, 0.55, 0], [caixa(1.3, 1.25, 0.16), 0, 1.2, -0.55, -0.12], [caixa(0.18, 0.55, 0.18), 0, 0.27, -0.2]]);
function torcida(cena, filas, a) {
  const q = lugares(TOQUE_REAL ? 2.1 : 1.8, filas);
  multidao(cena, q, [[cadeira(), lisa({ userData: {} }), [0x1c4f8a, 0x1c4f8a, 0x174273]]].map(([g, m, c]) => { m.userData.pula = false; return [g, m, c]; }));
  const gente = q.filter((_, i) => hash3(i, 1, 2) < 0.93);
  multidao(cena, gente, [
    [junta([[cano(0.34, 0.42, 1.05, 5), 0, 1.25, -0.1], [caixa(0.2, 0.72, 0.22), -0.46, 1.35, 0.06, -0.5], [caixa(0.2, 0.72, 0.22), 0.46, 1.35, 0.06, -0.5]]), lisa(), ROUPAS],
    [junta([[bolinha(0.3, 7, 5), 0, 2.08, -0.06]]), lisa(), PELES],
    [junta([[new THREE.SphereGeometry(0.32, 7, 3, 0, Math.PI * 2, 0, 1.5), 0, 2.13, -0.09, -0.3]]), lisa(), CABELOS],
    [junta([[caixa(0.22, 0.24, 0.8), -0.2, 0.72, 0.3], [caixa(0.22, 0.24, 0.8), 0.2, 0.72, 0.3], [caixa(0.2, 0.7, 0.22), -0.2, 0.35, 0.66], [caixa(0.2, 0.7, 0.22), 0.2, 0.35, 0.66]]), lisa(), [0x22304a, 0x3a3a42, 0x6a5238, 0x2a4a6a]],
  ], a);
}
function astronautas(cena, filas, a) {
  const q = lugares(3.1, filas); for (const p of q) p.esc = 1.4;
  const banco = lisa({ color: 0x8b919a }); banco.userData.pula = false; multidao(cena, q, [[cadeira(), banco]]);
  multidao(cena, q.filter((_, i) => hash3(i, 3, 2) < 0.9), [
    [junta([[cano(0.42, 0.48, 1.05, 6), 0, 1.3, -0.08], [cano(0.15, 0.17, 0.8), -0.55, 1.4, 0.1, -0.8], [cano(0.15, 0.17, 0.8), 0.55, 1.4, 0.1, -0.8], [cano(0.19, 0.17, 0.85), -0.22, 0.74, 0.34, 1.57], [cano(0.19, 0.17, 0.85), 0.22, 0.74, 0.34, 1.57], [cano(0.17, 0.17, 0.7), -0.22, 0.38, 0.72], [cano(0.17, 0.17, 0.7), 0.22, 0.38, 0.72], [caixa(0.7, 0.8, 0.34), 0, 1.45, -0.5], [bolinha(0.46, 8, 6), 0, 2.24, -0.05]]), mat({ color: 0xe9e9e4, roughness: 0.6 })],
    [junta([[bolinha(0.34, 8, 6), 0, 2.24, 0.18]]), mat({ color: 0xd99a20, metalness: 1, roughness: 0.12, emissive: 0x3a2400 })],
    [junta([[caixa(0.3, 0.2, 0.06), 0, 1.45, 0.4]]), lisa(), [0xff5a20, 0x2a8ae0, 0x30b060, 0xd03040]],
  ], a);
}
function naves(cena, a) {
  const q = [];
  for (const [passo, fora, alto] of [[22, 17, 12], [27, 33, 23], [33, 50, 35]]) for (const p of lugares(passo, [[fora, alto]])) { p.pos.y += sorte(-1.5, 2); p.esc = 1.75; q.push(p); }
  const metal = mat({ color: 0xaab4c4, metalness: 0.95, roughness: 0.22, emissive: 0x141a28 }), luz = new THREE.MeshBasicMaterial({ color: 0xffffff }), vidro = mat({ color: 0x8fd8ff, transparent: true, opacity: 0.25, metalness: 0.4, roughness: 0.05, depthWrite: false });
  const disco = new THREE.LatheGeometry([[0, -1.5], [2.2, -1.25], [4.6, -0.45], [6, 0], [4.8, 0.45], [3.6, 0.5], [0, 0.5]].map((v) => new THREE.Vector2(...v)), 28);
  const lampadas = []; for (let i = 0; i < 14; i++) lampadas.push([bolinha(0.24, 6, 4), Math.cos(i / 14 * 6.283) * 5.5, -0.15, Math.sin(i / 14 * 6.283) * 5.5]);
  const aliens = [], corpo = [], olhos = [], brancos = [], antenas = [], bancos = [];
  for (const x of [-2.6, -0.85, 0.85, 2.6]) {
    const z = 2.2 - Math.abs(x) * 0.25;
    bancos.push([caixa(1.1, 0.16, 0.8), x, 0.85, z - 0.2], [caixa(1.1, 1.1, 0.14), x, 1.4, z - 0.62]);
    corpo.push([cano(0.24, 0.42, 0.9), x, 1.4, z - 0.2], [caixa(0.14, 0.7, 0.14), x - 0.42, 1.5, z, -0.7], [caixa(0.14, 0.7, 0.14), x + 0.42, 1.5, z, -0.7], [caixa(0.18, 0.18, 0.75), x - 0.2, 0.98, z + 0.15], [caixa(0.18, 0.18, 0.75), x + 0.2, 0.98, z + 0.15]);
    const cab = bolinha(0.55, 14, 10); cab.scale(1, 0.9, 0.9); aliens.push([cab, x, 2.25, z - 0.2]);
    for (const s of [-1, 1]) { const o = bolinha(0.19, 10, 8); o.scale(0.85, 1.35, 0.5); olhos.push([o, x + s * 0.22, 2.25, z + 0.27]); brancos.push([bolinha(0.045, 6, 4), x + s * 0.2, 2.34, z + 0.38]); }
    antenas.push([cano(0.025, 0.025, 0.45, 5), x, 2.9, z - 0.2], [bolinha(0.11, 6, 4), x, 3.15, z - 0.2]);
  }
  const fixa = (m) => { m.userData.pula = false; return m; };
  multidao(cena, q, [[disco, fixa(metal)], [junta(lampadas), fixa(luz), [0xfff06a, 0x6affc8, 0xff6ad0, 0x6ac8ff]], [new THREE.SphereGeometry(2.1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.5, -1.4), fixa(vidro)], [junta(bancos), fixa(mat({ color: 0x2a2450, metalness: 0.6, roughness: 0.4 }))]]);
  multidao(cena, q, [
    [junta(corpo), mat({ color: 0xffffff, roughness: 0.55 }), [0x66d455, 0x8ae06a, 0x4fc0b0, 0xa78bfa]],
    [junta(aliens), mat({ color: 0xffffff, roughness: 0.45 }), [0x66d455, 0x8ae06a, 0x4fc0b0, 0xa78bfa]],
    [junta(olhos), mat({ color: 0x05060a, roughness: 0.05, metalness: 0.4 })], [junta(brancos), new THREE.MeshBasicMaterial({ color: 0xffffff })],
    [junta(antenas), lisa({ color: 0xffd93a, emissive: 0x806000 })],
  ], a);
}

// ---------- os três lugares ----------
function espaco(cena) {
  const { L, GD } = CFG;
  ceuLiso(cena, [[0, [3, 3, 12]], [0.5, [10, 7, 30]], [1, [3, 3, 12]]], [[96, 50, 170], [20, 110, 170], [170, 50, 110]], 0.55);
  estrelas(cena, 4200, 2.4);
  const borda = new THREE.MeshBasicMaterial({ color: 0x7ff6ff });
  for (const y of [-0.6, -3]) cena.add(new THREE.Mesh(varrer([[-0.5, y, 0], [-0.5, y + 0.3, 1]], 1, 1), new THREE.MeshBasicMaterial({ color: 0x8a5cff, side: THREE.DoubleSide })));
  for (const s of [-1, 1]) cena.add(malha(new THREE.BoxGeometry(CFG.GW * 2 + 1, 0.4, GD), borda, 0, -0.5, s * (L + GD / 2)));
  for (let i = 0; i < 50; i++) { const a = sorte(0, 6.28), d = sorte(220, 400); rochedo(cena, sorte(2, 9), Math.cos(a) * d, sorte(-110, 130), Math.sin(a) * d, 0x6a5c80); }
  planeta(cena, 40, [-230, 90, 210], ['#7a4dd0'], 0xd8b8ff);
  planeta(cena, 26, [220, 130, -160], ['#d9a066']);
  planeta(cena, 14, [150, 60, 270], ['#b8b4b0']);
  const a = animar(); naves(cena, a); ligarAnim(cena, a);
}
function rochedo(cena, r, x, y, z, cor) {
  const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position, v = new V3(), s = sorte(0, 50);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(0.55 + 0.9 * fbm(v.x / r * 1.7 + s, v.y / r * 1.7, v.z / r * 1.7, 4)); p.setXYZ(i, v.x, v.y * 0.75, v.z); }
  g.computeVertexNormals();
  const m = malha(g, mat({ color: cor, roughness: 1, flatShading: true }), x, y, z); m.rotation.y = sorte(0, 6); cena.add(m); return m;
}
function marte(cena) {
  ceuLiso(cena, [[0, [8, 5, 14]], [0.3, [22, 10, 24]], [0.44, [78, 32, 30]], [0.5, [190, 108, 74]], [1, [60, 26, 18]]], [[150, 80, 70]], 0.18);
  estrelas(cena, 2200, 2.2, true);
  // deserto com morros e montanhas de verdade, numa peça só
  const g = new THREE.RingGeometry(1, 520, 180, 70), p = g.attributes.position, cor = [], uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getY(i), d = Math.hypot(x, z), fora = clamp((d - 190) / 110, 0, 1), t = fbm(x * 0.016, 3, z * 0.016, 6);
    const alto = fora * Math.pow(clamp(t * 1.9 - 0.55, 0, 1), 1.6) * 110 + (d > 175 ? fbm(x * 0.07, 9, z * 0.07, 4) * 6 * clamp((d - 175) / 30, 0, 1) : 0);
    p.setZ(i, alto); uv.setXY(i, x / 14, z / 14);
    const c = escala(fbm(x * 0.03, 1, z * 0.03, 4) + alto / 260, [[0.3, [105, 42, 24]], [0.5, [150, 68, 36]], [0.65, [178, 96, 54]], [0.85, [200, 140, 100]]]);
    const k = new THREE.Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace); cor.push(k.r, k.g, k.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.rotateX(-Math.PI / 2); g.computeVertexNormals();
  const solo = new THREE.Mesh(g, mat({ vertexColors: true, roughness: 1, bumpMap: detalheTex('marte'), bumpScale: 2 })); solo.position.y = -0.3; cena.add(solo);
  for (let i = 0; i < 70; i++) { const a = sorte(0, 6.28), d = sorte(150, 215); rochedo(cena, sorte(1, 5), Math.cos(a) * d, 0.4, Math.sin(a) * d, 0x8a3c24); }
  for (const [x, z] of [[-150, 70], [160, -80], [140, 120]]) { cena.add(malha(new THREE.SphereGeometry(13, 32, 16, 0, 6.3, 0, 1.57), mat({ color: 0xcfe8ff, metalness: 0.85, roughness: 0.1, emissive: 0x20405a }), x, 0, z)); cena.add(malha(new THREE.TorusGeometry(13, 0.8, 8, 40).rotateX(Math.PI / 2), mat({ color: 0x9aa0a8, metalness: 0.7, roughness: 0.4 }), x, 0.6, z)); }
  planeta(cena, 28, [35, 135, 235], 'terra');
  planeta(cena, 46, [-190, 130, 200], ['#d9a066']);
  planeta(cena, 25, [175, 160, 190], ['#e8d090'], 1);
  planeta(cena, 40, [30, 155, -250], ['#e8d090'], 1);
  planeta(cena, 30, [-180, 140, -180], ['#d9a066']);
  planeta(cena, 16, [180, 120, -190], 'terra');
  planeta(cena, 12, [240, 190, -30], ['#b8b4b0']);
  const filas = Array.from({ length: 5 }, (_, i) => [13 + i * 3.4, 10 + i * 2.7]); // alto, para aparecer por cima da rampa
  degraus(cena, filas, 0x6b5048); cena.add(new THREE.Mesh(varrer([[-11.8, -0.3, 0], [-11.8, 9.9, 1]], 1, 1), mat({ color: 0x55403a, roughness: 0.9, side: THREE.DoubleSide }))); const a = animar(); astronautas(cena, filas, a); ligarAnim(cena, a);
}
function estadio(cena) {
  const D = THREE.DoubleSide, conc = mat({ color: 0x8d9094, roughness: 0.92, side: D, bumpMap: detalheTex('marte'), bumpScale: 0.6 });
  // gramado em volta, placas, arquibancadas e cobertura
  cena.add(new THREE.Mesh(varrer([[-0.4, -0.08, 0], [-10, -0.08, 0]], 4, 1), mat({ color: 0x2f6a2a, roughness: 1, side: D })));
  const baixo = fileirasDe(TOQUE_REAL ? 7 : 8, 13, 2.6), alto = fileirasDe(TOQUE_REAL ? 5 : 7, 36, 22);
  degraus(cena, baixo, 0x80848a); degraus(cena, alto, 0x74787e);
  cena.add(new THREE.Mesh(varrer([[-10, -0.08, 0], [-11.8, -0.08, 0], [-11.8, 2.4, 0]], 1, 1), conc), new THREE.Mesh(varrer([[-32.6, 15, 0], [-34.6, 15, 0], [-34.6, 21.8, 0]], 1, 1), conc), new THREE.Mesh(varrer([[-53, 32, 0], [-55, 46, 0]], 1, 1), conc));
  cena.add(new THREE.Mesh(varrer([[-55, 46, 0], [-34, 50, 1]], 1, 1), mat({ color: 0x39424c, metalness: 0.6, roughness: 0.45, side: D })));
  const faixa = tela(2048, 128, (g, w) => { g.fillStyle = '#07131d'; g.fillRect(0, 0, w, 128); g.font = 'italic 800 84px "Barlow Condensed",sans-serif'; g.textBaseline = 'middle'; ['TURBO GOL', 'ACELERA', 'TURBO GOL', 'GOOOL'].forEach((t, i) => { g.fillStyle = i % 2 ? '#48b8ff' : '#ff8a2a'; g.fillText(t, i * 512 + 48, 68); }); }, true);
  const placa = new THREE.MeshBasicMaterial({ map: faixa, side: D });
  cena.add(new THREE.Mesh(varrer([[-11.75, 0.15, 0], [-11.75, 2.2, 1]], 46, 1), placa), new THREE.Mesh(varrer([[-34.5, 17, 0], [-34.5, 20.6, 1]], 70, 1), placa));
  const a = animar(); torcida(cena, [...baixo, ...alto], a); ligarAnim(cena, a);
  // refletores com torre
  const lp = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), aco = mat({ color: 0x8a929c, metalness: 0.8, roughness: 0.35 });
  for (const x of [-1, 1]) for (const z of [-135, -45, 45, 135]) {
    const g = new THREE.Group(); g.position.set(x * (CFG.W + 58), 66, z);
    g.add(malha(new THREE.CylinderGeometry(0.8, 1.3, 66, 8), aco, x * 1.5, -33, 0), malha(new THREE.BoxGeometry(1.2, 8, 15), aco, x * 0.6, 0, 0));
    for (let i = 0; i < 15; i++) g.add(malha(new THREE.CircleGeometry(1, 12).rotateY(-x * Math.PI / 2), lp, -x * 0.05, (i % 3 - 1) * 2.5, (Math.floor(i / 3) - 2) * 2.8));
    g.add(brilho(0xdff2ff, 40, 0.6)); cena.add(g);
  }
  // céu de fim de tarde com nuvens
  cena.add(ceuEsfera(pixels(1024, 512, (i, j) => {
    const a2 = i / 1024 * Math.PI * 2, b = j / 512 * Math.PI, s = Math.sin(b), x = Math.cos(a2) * s, y = Math.cos(b), z = Math.sin(a2) * s;
    const base = escala(j / 512, [[0, [38, 78, 140]], [0.3, [96, 144, 196]], [0.45, [196, 204, 214]], [0.5, [244, 208, 170]], [1, [60, 66, 72]]]);
    const n = j < 270 ? clamp((fbm(x * 3.2 + fbm(x * 6, y * 9, z * 6, 3), y * 9, z * 3.2, 6) - 0.5) * 3.2, 0, 1) : 0;
    return mistura(base, mistura([255, 250, 242], [250, 190, 160], clamp((j - 140) / 110, 0, 1)), n * 0.92);
  })));
}

// ---------- carro liso ----------
function lisoNormais(g, limite = 0.62) { // junta as faces vizinhas para a lataria ficar curva
  g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, orig = n.array.slice(), grupos = new Map(), cos = Math.cos(limite + 0.2);
  for (let i = 0; i < p.count; i++) { const k = `${Math.round(p.getX(i) * 200)},${Math.round(p.getY(i) * 200)},${Math.round(p.getZ(i) * 200)}`; (grupos.get(k) || grupos.set(k, []).get(k)).push(i); }
  const a = new V3(), b = new V3(), s = new V3();
  for (const g2 of grupos.values()) for (const i of g2) { a.fromArray(orig, i * 3); s.set(0, 0, 0); for (const j of g2) { b.fromArray(orig, j * 3); if (a.dot(b) > cos) s.add(b); } s.normalize(); n.setXYZ(i, s.x, s.y, s.z); }
  return g;
}
const curvaSuave = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const carroceriaFacetada = carroceria;
carroceria = function (secs) { // mais fatias e cantos arredondados
  const N = 5, at = (v, i) => v[clamp(i, 0, v.length - 1)];
  const perfis = secs.map(([z, m]) => { // arredonda cada fatia
    const r = [];
    for (let i = 0; i < m.length - 1; i++) for (let k = 0; k < N; k++) r.push([0, 1].map((e) => curvaSuave(at(m, i - 1)[e], at(m, i)[e], at(m, i + 1)[e], at(m, i + 2)[e], k / N)));
    r.push(m[m.length - 1]); return [z, r];
  });
  const fim = [];
  for (let s = 0; s < perfis.length - 1; s++) for (let k = 0; k < N; k++) {
    const t = k / N, P = [-1, 0, 1, 2].map((d) => at(perfis, s + d));
    fim.push([lerp(P[1][0], P[2][0], t), P[1][1].map((_, i) => [0, 1].map((e) => curvaSuave(P[0][1][i][e], P[1][1][i][e], P[2][1][i][e], P[3][1][i][e], t)))]);
  }
  fim.push(perfis[perfis.length - 1]);
  return lisoNormais(carroceriaFacetada(fim));
};
