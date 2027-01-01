// "Molde": junta muitas formas simples numa malha só (rápido de desenhar) e guarda, em cada ponto,
// a cor e o jeito que ele se mexe (perna, antena, asa...). A placa de vídeo faz a animação.
import * as THREE from '../vendor/three/three.min.js';
import { GLSL_RUIDO, TAU, nuvem, sorteio } from './util.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _s = new THREE.Vector3(), _nm = new THREE.Matrix3(), _c = new THREE.Color();
export const PERNA = 1, ANTENA = 2, PINCA = 3, ASA = 4, ONDA = 5, RABO = 6;

// três tipos de aparelho: computador bom (tudo ligado), tablet (quase tudo) e celular ou computador fraco (leve)
const TOQUE = matchMedia('(pointer: coarse)').matches, MACA = /iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 2;
export const MEDIO = (TOQUE || MACA) && Math.min(screen.width, screen.height) >= 700;
export const LEVE = !MEDIO && (TOQUE || (navigator.hardwareConcurrency || 8) <= 4);
const cache = {};
const g = (k, f) => cache[k] || (cache[k] = f());
export const formas = {
  bola: (a = 18, b = 14) => g('b' + a + b, () => new THREE.SphereGeometry(1, a, b)),
  cubo: () => g('c', () => new THREE.BoxGeometry(1, 1, 1)),
  tubo: (r1 = 1, r2 = 1, n = 14, aberto = false) => g('t' + [r1, r2, n, aberto], () => new THREE.CylinderGeometry(r1, r2, 1, n, 1, aberto)),
  cone: (n = 12) => g('k' + n, () => new THREE.ConeGeometry(1, 1, n, 1)),
  rosca: (r = .3, a = 10, b = 28, arco = TAU) => g('r' + [r, a, b, arco], () => new THREE.TorusGeometry(1, r, a, b, arco)),
  // pedra de verdade: lascada em várias faces e gasta nas quinas
  pedra: (s, det = LEVE ? 2 : 3) => g('p' + s + '_' + det, () => {
    const b = new THREE.IcosahedronGeometry(1, det).attributes.position, mapa = new Map(), P = [], I = [], r = sorteio(s * 31 + 7), F = []; for (let i = 0; i < 8; i++) { const y = 1 - (i + .5) / 4, a = i * 2.4 + r() * 1.4, w = Math.sqrt(1 - y * y); F.push([Math.sin(a) * w, y, Math.cos(a) * w, .56 + r() * .34]); }
    for (let i = 0; i < b.count; i++) { const k = [b.getX(i), b.getY(i), b.getZ(i)].map(v => v.toFixed(3)).join(); let q = mapa.get(k); if (q === undefined) { mapa.set(k, q = P.length / 3); _v.fromBufferAttribute(b, i).normalize(); let R = 1.04; for (const f of F) { const d = _v.x * f[0] + _v.y * f[1] + _v.z * f[2]; if (d > .05) { const e = f[3] / d, h = Math.max(0, .07 - Math.abs(R - e)) / .07; R = Math.min(R, e) - h * h * .017; } } R *= 1 + (nuvem(_v.x * 2.6 + s, _v.y * 2.6 + _v.z * 1.9 + s * 3) - .5) * .13; P.push(_v.x * R, _v.y * R, _v.z * R); } I.push(q); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setIndex(I); o.computeVertexNormals(); return o;
  }),
  // cano que segue uma linha, com grossura mudando do começo ao fim
  cano(pontos, r0, r1, seg = 8, lados = 7, meio) {
    const curva = new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p)));
    const pos = [], nor = [], idx = [], fr = curva.computeFrenetFrames(seg, false);
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, p = curva.getPoint(t), r = meio ? meio(t) : r0 + (r1 - r0) * t;
      for (let j = 0; j <= lados; j++) {
        const a = j / lados * TAU, cx = Math.cos(a), sx = Math.sin(a);
        _n.copy(fr.normals[i]).multiplyScalar(cx).addScaledVector(fr.binormals[i], sx);
        pos.push(p.x + _n.x * r, p.y + _n.y * r, p.z + _n.z * r); nor.push(_n.x, _n.y, _n.z);
      }
    }
    const w = lados + 1;
    for (let i = 0; i < seg; i++) for (let j = 0; j < lados; j++) { const a = i * w + j; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setIndex(idx);
    return o;
  },
  // folha de verdade: contorno pontudo, nervura funda e pontas curvadas
  folha(curva = .25, dobra = .25, n = 10, larg = .42) {
    return g('f' + [curva, dobra, n, larg], () => {
      const pos = [], uv = [], idx = [], m = n > 6 ? 6 : 2;
      for (let i = 0; i <= n; i++) {
        const t = i / n, w = larg * Math.pow(Math.sin(Math.PI * Math.min(1, t * .97 + .03)), .8) * (1 - t * .35);
        for (let j = 0; j <= m; j++) { const u = j / m * 2 - 1; pos.push(u * w, Math.abs(u) * w * dobra * 1.6 - curva * t * t + Math.sin(t * 22) * Math.abs(u) * .012, t); uv.push(u, t); }
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; idx.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); }
      const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(idx); o.computeVertexNormals(); o.userData.folha = uv; return o;
    });
  },
};

export class Molde {
  constructor(madeira = false) { this.p = []; this.n = []; this.c = []; this.a = []; this.f = []; this.i = []; this.u = []; this.eMadeira = madeira; }
  // cor: texto '#rrggbb' ou função (x,y,z da forma, de -1 a 1) => '#rrggbb'
  junta(geo, { pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, cor = '#ffffff', anim = 0, pivo, fase = 0, matriz } = {}) {
    const e = typeof esc === 'number' ? [esc, esc, esc] : esc, base = this.p.length / 3;
    _m.compose(_v.set(...pos), _q.setFromEuler(_e.set(...rot)), _s.set(...e)); if (matriz) _m.premultiply(matriz);
    _nm.getNormalMatrix(_m); const vira = _m.determinant() < 0;
    const P = geo.attributes.position, N = geo.attributes.normal, pv = pivo || pos; const fixa = typeof cor === 'function' ? null : _c.set(cor).toArray();
    const F = geo.userData.folha; if (F) for (let i = 0; i < P.count; i++) this.u.push(F[i * 2] + 2, F[i * 2 + 1] + 1); else for (let i = 0; i < P.count; i++) this.u.push(0, 0);
    for (let i = 0; i < P.count; i++) {
      const c = fixa || _c.set(cor(P.getX(i), P.getY(i), P.getZ(i))).toArray();
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); _n.fromBufferAttribute(N, i).applyMatrix3(_nm); if (_n.lengthSq() < 1e-12) _n.set(0, 1, 0); _n.normalize();
      this.p.push(_v.x, _v.y, _v.z); this.n.push(_n.x, _n.y, _n.z); this.c.push(c[0], c[1], c[2]); this.a.push(pv[0], pv[1], pv[2], anim); this.f.push(fase);
    }
    const I = geo.index, t = I ? I.count : P.count, k = I ? j => I.getX(j) : j => j;
    for (let i = 0; i < t; i += 3) { const a = base + k(i), b = base + k(i + 1), c = base + k(i + 2); if (vira) this.i.push(a, c, b); else this.i.push(a, b, c); }
    return this;
  }
  geoLivre(p, x) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); return g; }
  bola(pos, esc, cor, o = {}) { return this.junta(formas.bola(o.a, o.b), { pos, esc, cor, ...o }); }
  // galho, raiz ou tronco: a casca acompanha o caminho, com sulcos fundos e pontas quebradas. forma(ângulo, t) engorda um lado
  madeira(pts, r0, r1, cor = '#ffffff', { seg = 12, lados = 9, meio, forma, passo = 1 } = {}) {
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), L = cv.getLength(), fr = cv.computeFrenetFrames(seg, false), ra = t => (meio ? meio(t) : r0 + (r1 - r0) * t); let R = 0; for (let i = 0; i <= 8; i++) R = Math.max(R, Math.min(ra(i / 8), r0 * 1.2)); const S = 6 * Math.pow(R, .55), volta = TAU * R / S, inteiro = volta > 1.4 ? Math.round(volta) : 0, s0 = (Math.abs(pts[0][0] * 7.3 + pts[0][2] * 3.1)) % 17, k = _c.set(cor).toArray(), w = lados + 1, base = this.p.length / 3, P = [], C = [], UV = [], I = [];
    for (let i = 0; i <= seg; i++) { const t = Math.pow(i / seg, passo), p = cv.getPoint(t), j0 = Math.min(seg, Math.round(t * seg)), N = fr.normals[j0], B = fr.binormals[j0], s = t * L;
      for (let j = 0; j <= lados; j++) { const a = (j % lados) / lados * TAU, cx = Math.cos(a), sx = Math.sin(a), q = R > .8 ? 1 : .6, g = nuvem(cx * 3.4 + s * .16 / q + s0, sx * 3.4 + s * .09 / q), e = nuvem(cx * 9 + s0 * 2, sx * 9 + s * .35 / Math.sqrt(R)), sulco = 1 - Math.abs(e * 2 - 1), r = ra(t) * (forma ? forma(a, t) : 1) * (.93 + (g - .5) * .3 + (sulco - .5) * .13);
        P.push(p.x + (N.x * cx + B.x * sx) * r, p.y + (N.y * cx + B.y * sx) * r, p.z + (N.z * cx + B.z * sx) * r); const l = .72 + .4 * sulco; C.push(k[0] * l, k[1] * l, k[2] * l); UV.push(inteiro ? j / lados * inteiro : Math.abs(j / lados * 2 - 1) * volta * .5 + s0 * .31, s / S + s0 * .17); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < lados; j++) { const a = i * w + j; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i <= seg; i++) { const a = i * w, b = a + lados; _n.fromBufferAttribute(n, a).add(_v.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, _n.x, _n.y, _n.z); n.setXYZ(b, _n.x, _n.y, _n.z); }
    const nn = Array.from(n.array); for (const [i, sg] of [[0, -1], [seg, 1]]) { const t = i ? 1 : 0, c = cv.getPoint(t), d = cv.getTangent(t).multiplyScalar(sg), m0 = P.length / 3; P.push(c.x + d.x * ra(t) * .12, c.y + d.y * ra(t) * .12, c.z + d.z * ra(t) * .12); nn.push(d.x, d.y, d.z); C.push(k[0] * 1.25, k[1] * 1.05, k[2] * .8); UV.push(-9, 0); for (let j = 0; j <= lados; j++) { const q = (i * w + j) * 3; P.push(P[q], P[q + 1], P[q + 2]); nn.push(d.x, d.y, d.z); C.push(k[0] * .7, k[1] * .56, k[2] * .42); UV.push(-9, 1); if (j) { if (sg > 0) I.push(m0, m0 + j, m0 + j + 1); else I.push(m0, m0 + j + 1, m0 + j); } } }
    for (let i = 0; i < P.length / 3; i++) { this.p.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); this.n.push(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]); this.c.push(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]); this.a.push(0, 0, 0, 0); this.f.push(0); this.u.push(UV[i * 2], UV[i * 2 + 1]); } for (const i of I) this.i.push(base + i); return this;
  }
  zera() { for (const k of ['p', 'n', 'c', 'a', 'f', 'i', 'u']) this[k].length = 0; }
  cano(pts, r0, r1, cor, o = {}) { if (this.eMadeira) return this.madeira(pts, r0, r1, '#ffffff', { ...o, seg: Math.max(o.seg || 8, Math.round((o.seg || 8) * (LEVE ? 1 : 1.8))), lados: Math.max(o.lados || 7, LEVE ? 6 : 10) }); return this.junta(formas.cano(pts, r0, r1, o.seg, o.lados, o.meio), { cor, ...o, pos: o.pos || [0, 0, 0], pivo: o.pivo || pts[0] }); }
  geometria(animada = true) {
    const o = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute;
    o.setAttribute('position', new F(this.p, 3)); o.setAttribute('normal', new F(this.n, 3)); o.setAttribute('color', new F(this.c, 3));
    if (animada) { o.setAttribute('aAnim', new F(this.a, 4)); o.setAttribute('aFase', new F(this.f, 1)); }
    o.setAttribute('aU', new F(this.u, 2)); o.setIndex(this.i); o.computeBoundingSphere(); return o;
  }
}

// ---------- fotos de textura ----------
const vazia = () => { const t = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); t.needsUpdate = true; return t; };
export const TX = {}; for (const n of ['chao', 'graos', 'casca-bicho', 'pele-folha']) { TX[n] = { value: vazia() }; TX[n + 'R'] = { value: (() => { const t = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); t.needsUpdate = true; return t; })() }; }
// transforma o desenho da altura em relevo (r, g), altura (b) e sombra dos vãos (a)
function relevoDe(img, alto, r, max) {
  const n = Math.min(max, img.width), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, n, n); const p = g.getImageData(0, 0, n, n).data, H = new Float32Array(n * n), k = alto / 255 * n / img.width; for (let i = 0; i < H.length; i++) H[i] = p[i * 4] * k;
  const borra = f => { const s = n / f, a = new Float32Array(s * s); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) a[(y / f | 0) * s + (x / f | 0)] += H[y * n + x]; for (let i = 0; i < a.length; i++) a[i] /= f * f; return (x, y) => { const u = x / f - .5 + s, v = y / f - .5 + s, i = u | 0, j = v | 0, e = u - i, d = v - j, A = i % s, B = (i + 1) % s, C = j % s * s, D = (j + 1) % s * s; return (a[C + A] * (1 - e) + a[C + B] * e) * (1 - d) + (a[D + A] * (1 - e) + a[D + B] * e) * d; }; };
  const b1 = borra(4), b2 = borra(16), o = new Uint8Array(n * n * 4), m = n - 1;
  for (let y = 0; y < n; y++) { const c0 = (y - 1 & m) * n, c1 = y * n, c2 = (y + 1 & m) * n; for (let x = 0; x < n; x++) { const e = x - 1 & m, d = x + 1 & m, gx = (H[c0 + d] + 2 * H[c1 + d] + H[c2 + d] - H[c0 + e] - 2 * H[c1 + e] - H[c2 + e]) * .125, gy = (H[c2 + e] + 2 * H[c2 + x] + H[c2 + d] - H[c0 + e] - 2 * H[c0 + x] - H[c0 + d]) * .125, l = 127 / Math.sqrt(1 + gx * gx + gy * gy), h = H[c1 + x], q = (c1 + x) * 4, s = Math.max(0, b1(x, y) - h) * .55 / k / 9 * alto / 50 + Math.max(0, b2(x, y) - h) * .8 / k / 22 * alto / 50; o[q] = 128 - gx * l; o[q + 1] = 128 - gy * l; o[q + 2] = p[q]; o[q + 3] = 255 * Math.max(.12, 1 - s); } }
  const t = new THREE.DataTexture(o, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = LEVE ? 4 : Math.min(8, r.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
}
TX.gramado = { value: vazia() }; TX.neveR = { value: vazia() }; for (const n of ['mata', 'trilha', 'casca', 'pedra']) { TX[n] = { value: vazia() }; TX[n + 'R'] = { value: vazia() }; } TX.folhas = { value: null }; TX.ceu = { value: null };
export async function carregaTexturas(leve, r) {
  const base = new URL('../texturas/', import.meta.url), img = n => new Promise((ok, ruim) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ruim(Error('textura ' + n)); i.src = new URL(n + '.webp', base); });
  const faz = async (n, cor, repete = true, max = 512, vira = true) => { let i = await img(n); if (leve && i.width > max) { const c = document.createElement('canvas'); c.width = c.height = max; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, max, max); i = c; } const t = new THREE.Texture(i); t.flipY = vira; if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = leve ? 4 : Math.min(8, r.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; };
  await Promise.all([...[['chao', 51], ['graos', 25]].flatMap(([n, a]) => [faz(n, true, true, 1024, false).then(t => (TX[n].value = t)), img(n + '-altura').then(i => (TX[n + 'R'].value = relevoDe(i, a, r, leve ? 1024 : 2048)))]), ...[['casca-bicho', 9], ['pele-folha', 9]].map(([n, a]) => img(n + '-altura').then(i => (TX[n + 'R'].value = relevoDe(i, a, r, leve ? 512 : 1024)))), faz('gramado', true, true, 512).then(t => (TX.gramado.value = t)), faz('neve-relevo', false).then(t => (TX.neveR.value = t)), ...['mata', 'trilha'].flatMap(n => [faz(n, true, true, 1024).then(t => (TX[n].value = t)), faz(n + '-relevo', false).then(t => (TX[n + 'R'].value = t))]), ...['casca', 'pedra'].flatMap(n => [faz(n, true).then(t => (TX[n].value = t)), faz(n + '-relevo', false).then(t => (TX[n + 'R'].value = t))]), faz('folhas', true, false).then(t => (TX.folhas.value = t)), img('ceu-floresta').then(i => { const t = new THREE.Texture(i); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; TX.ceu.value = t; })]);
}
// lê a mesma foto em duas escalas e mistura, para não dar para ver que ela repete
export const GLSL_FOTO = `
vec4 foto(sampler2D t, vec2 p, float m){ vec4 a=texture2D(t,p), b=texture2D(t,vec2(p.y*.61-p.x*.13,-p.x*.61-p.y*.13)+.37); return mix(a,b,m); }
vec3 tripla(sampler2D t, vec3 p, vec3 w, float e){ return texture2D(t,p.zy*e).rgb*w.x+texture2D(t,p.xz*e).rgb*w.y+texture2D(t,p.xy*e).rgb*w.z; }
vec3 triplaR(sampler2D t, vec3 p, vec3 n, vec3 w, float e, float f){ vec2 a=texture2D(t,p.zy*e).xy*2.-1., b=texture2D(t,p.xz*e).xy*2.-1., c=texture2D(t,p.xy*e).xy*2.-1.;
  return normalize(n+f*(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z)); }
// terra vista de pertinho: cor, relevo, altura e vãos de cada grão, nos três lados. A segunda leitura, girada, esconde a repetição
void grao(sampler2D tc, sampler2D tr, vec3 p, vec3 w, float e, float m, inout vec3 c, inout vec3 n, inout float ao, inout float al){ c=vec3(0.); n=vec3(0.); ao=0.; al=0.; vec3 q=p*e, dx=dFdx(q), dy=dFdy(q);
  for(int i=0;i<3;i++){ float k=i==0?w.x:i==1?w.y:w.z; if(k<.06) continue; vec2 u=i==0?q.zy:i==1?q.xz:q.xy, a=i==0?dx.zy:i==1?dx.xz:dx.xy, b=i==0?dy.zy:i==1?dy.xz:dy.xy; vec4 r=textureGrad(tr,u,a,b); vec3 t=textureGrad(tc,u,a,b).rgb; vec2 g=r.xy*2.-1.;
    if(m>.02){ mat2 M=mat2(-.13,-.76,.76,-.13); vec2 u2=M*u+.37; vec4 r2=textureGrad(tr,u2,M*a,M*b); float s=smoothstep(.0,.22,m-.5+(r2.z-r.z)*.5+.11); t=mix(t,textureGrad(tc,u2,M*a,M*b).rgb,s); g=mix(g,(r2.xy*2.-1.)*M*1.297,s); r=mix(r,r2,s); }
    c+=t*k; ao+=r.w*k; al+=r.z*k; n+=(i==0?vec3(0.,g.y,g.x):i==1?vec3(g.x,0.,g.y):vec3(g.x,g.y,0.))*k; } float z=w.x*step(.06,w.x)+w.y*step(.06,w.y)+w.z*step(.06,w.z); c/=z; ao/=z; al/=z; n/=z; }
vec3 pesos(vec3 n){ vec3 w=pow(abs(n),vec3(4.)); return w/(w.x+w.y+w.z); }
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
`;

// ---------- materiais ----------
export const U = { // valores que todos os materiais dividem; a estação do ano muda estes números
  uR: { value: 0 }, uNeve: { value: 0 }, uFolha: { value: new THREE.Color('#86c95a') }, uGrama1: { value: new THREE.Color('#4f8f2f') }, uGrama2: { value: new THREE.Color('#a9d75a') },
  uMolha: { value: 0 }, uChuva: { value: 0 }, // chão molhado e pingos caindo
  uChao: { value: new THREE.Color('#6d5a3a') }, uFlor: { value: 1 }, uSolD: { value: new THREE.Vector3(-.42, .8, .34).normalize() }, uJog: { value: new THREE.Vector3(0, -99, 0) }, uCam: { value: new THREE.Vector3(0, 50, 0) }, uCorte: { value: 999 }, // acima desta altura as coisas somem, para a câmera de cima enxergar o chão
};
const DECL = `attribute vec4 aAnim; attribute float aFase; uniform float uR,uT,uAnda,uMord; uniform vec2 uAsa;
mat2 gira(float a){ float s=sin(a),c=cos(a); return mat2(c,s,-s,c); }
vec3 mexe(vec3 p){ float k=aAnim.w; if(k<.5) return p; vec3 q=p-aAnim.xyz;
 if(k<1.5){ float f=fract((uT+aFase)/6.2831853), g=clamp((f-.6)/.4,0.,1.), s=(f<.6?1.-f/.3:-1.+2.*g*g*(3.-2.*g))*.44*uAnda, l=sin(g*3.14159)*.17*uAnda; float d=smoothstep(0.,.5,length(q.xz)); q.xz=gira(-s*sign(aAnim.x+.0001))*q.xz; q.y+=l*d; }
 else if(k<2.5){ q.xy=gira(sin(uR*2.3+aFase)*.11+sin(uR*6.1+aFase*3.)*.07)*q.xy; q.yz=gira(sin(uR*1.7+aFase*2.)*.12+sin(uR*9.7+aFase*5.)*.07*(1.-.4*uAnda)-uMord*.38)*q.yz; }
 else if(k<3.5){ q.xz=gira(aFase*(.05+.05*sin(uR*1.7)+.55*uMord))*q.xz; }
 else if(k<4.5){ q.xz=gira(aFase*.95*uAsa.y)*q.xz; q.xy=gira(sin(uR*62.)*.75*aFase*uAsa.x)*q.xy; }
 else if(k<5.5){ q.x+=sin(uT*.55-p.z*1.5)*.16*(.25+uAnda); q.y+=max(0.,sin(uT*.55-p.z*1.5+1.))*.05*uAnda; }
 else { q.yz=gira(sin(uR*1.6+aFase)*.05+uMord*.5)*q.yz; }
 return aAnim.xyz+q; }`;
// casca dos insetos: dura, com relevo fininho, manchas e reflexo do céu
export function materialBicho(rugoso = .38) {
  const m = LEVE ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rugoso, metalness: 0, envMapIntensity: 1.3 }) : new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: rugoso + .12, metalness: 0, envMapIntensity: 1.25, clearcoat: rugoso < .6 ? .3 : .08, clearcoatRoughness: .36, specularIntensity: .8 });
  const u = m.userData.u = { uT: { value: 0 }, uAnda: { value: 0 }, uMord: { value: 0 }, uPisca: { value: 0 }, uAsa: { value: new THREE.Vector2(1, 0) }, uR: U.uR, uCorpo: { value: new THREE.Vector2() }, uBoca: { value: -99 }, uMarca: { value: new THREE.Vector3() }, uCorMarca: { value: new THREE.Color('#ffffff') } }; // corpo e manchinhas de cada formiga
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { tC: TX['casca-bichoR'] });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying vec3 vNo; varying mat3 vMO; varying float vRabo; attribute vec2 aU; varying vec3 vAs; uniform vec2 uCorpo; uniform float uBoca;\n' + DECL).replace('#include <begin_vertex>', 'vec3 transformed=mexe(position); vO=position; vNo=normal; vMO=mat3(normalize(modelViewMatrix[0].xyz),normalize(modelViewMatrix[1].xyz),normalize(modelViewMatrix[2].xyz)); vRabo=step(5.5,aAnim.w); vAs=vec3(aU,step(3.5,aAnim.w)*step(aAnim.w,4.5)); { float kr=vRabo*smoothstep(-.5,-.66,position.z)*uCorpo.x; transformed+=(transformed-vec3(0.,.48,-.62))*vec3(kr,kr*.8,kr*.7); float kc=uCorpo.y*smoothstep(.36,.46,position.z)*(1.-step(.5,aAnim.w)*(1.-step(1.5,aAnim.w))); transformed+=(transformed-vec3(0.,.54,.42))*kc; } if(uBoca>-9.&&aAnim.w>.5&&aAnim.w<2.5){ float pr=smoothstep(uBoca+.14,uBoca-.08,transformed.z); transformed=mix(transformed,vec3(transformed.x*.24,mix(transformed.y,.46,.55),transformed.z),pr); } // dentro do ovo, pernas e antenas ficam dobradas');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPisca; uniform vec3 uMarca,uCorMarca; varying vec3 vO; varying vec3 vNo; varying mat3 vMO; varying float vRabo; varying vec3 vAs; uniform sampler2D tC;' + GLSL_RUIDO + GLSL_FOTO)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float g1=qf(vO.xz*7.+vO.y*5.), g3=qn(vec2(atan(vO.x,vO.y-.45)*26.,vO.z*7.)); vec3 nO=normalize(vNo), wO=pesos(nO); float olho=1.-smoothstep(.003,.0045,lum(vColor.rgb));
        float eC=mix(1.5,7.,olho); vec4 cc=texture2D(tC,vO.zy*eC)*wO.x+texture2D(tC,vO.xz*eC)*wO.y+texture2D(tC,vO.xy*eC)*wO.z; vec2 qa=texture2D(tC,vO.zy*eC).xy*2.-1., qb=texture2D(tC,vO.xz*eC).xy*2.-1., qc=texture2D(tC,vO.xy*eC).xy*2.-1.; vec3 rC=vec3(0.,qa.y,qa.x)*wO.x+vec3(qb.x,0.,qb.y)*wO.y+vec3(qc.x,qc.y,0.)*wO.z;
        diffuseColor.rgb*=(.6+.6*g1)*(.86+.2*g3)*mix(.62,1.06,cc.a)*mix(.8,1.,smoothstep(-.7,.3,nO.y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.009,.008)+vec3(.05,.025,.012)*cc.b,olho);
        { float po=smoothstep(.1,.9,nO.y)*smoothstep(.42,.7,g1*.6+cc.b*.45)*(1.-olho)*(1.-vAs.z); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.15,.1)*(.7+.5*g1),po*.3); diffuseColor.rgb*=mix(1.,.72+.4*cc.b,.6*(1.-olho)); } // poeira de terra pousada na casca
        if(vAs.z>.5&&vAs.x>.5){ float u=vAs.x-2., t=vAs.y-1., v1=abs(fract(u*2.6+t*.9*sign(u)+.5)-.5), v2=abs(fract(t*7.+u*1.3)-.5), a1=fwidth(u*2.6)+.035, a2=fwidth(t*7.)+.05, ve=max(max(1.-smoothstep(0.,a1,v1),(1.-smoothstep(0.,a2,v2))*.8),max(smoothstep(.9,.97,abs(u)),1.-smoothstep(.0,.05,abs(u-.72))))*mix(1.,.1,smoothstep(.1,.36,max(fwidth(u*2.6),fwidth(t*7.))));  diffuseColor.rgb=mix(vec3(.5,.47,.4),vec3(.09,.05,.025),ve); diffuseColor.a=mix(.2,.92,ve); }
        if(uMarca.x>.5){ float mk=0.,cima=smoothstep(.5,.6,vO.y);
          if(uMarca.x<1.5){ vec2 q=vO.xz*vec2(8.5,7.)+uMarca.y, c=floor(q); vec2 f=fract(q)-.5; mk=vRabo*(1.-smoothstep(.24,.32,length(f+.12*sin(c.yx*5.))))*step(.35,fract(sin(dot(c,vec2(12.9,78.2)))*43758.5)); }
          else if(uMarca.x<2.5) mk=vRabo*(1.-smoothstep(.035,.055,abs(vO.x+.015*sin(vO.z*22.))));
          else if(uMarca.x<3.5) mk=vRabo*(1.-smoothstep(.11,.14,length(vec2(vO.x*1.15,vO.z+.93)+.02*sin(vO.zx*30.+uMarca.y))))*cima;
          else if(uMarca.x<4.5) mk=(1.-vRabo)*(1.-smoothstep(.07,.1,length(vec2(vO.x,vO.z-.58))))*cima;
          else mk=vRabo*smoothstep(-1.05,-1.13,vO.z+.02*sin(vO.x*40.));
          diffuseColor.rgb=mix(diffuseColor.rgb,uCorMarca*(.55+.5*g1),mk*uMarca.z); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(roughness*(.7+.5*g1+.35*(1.-cc.a)),.25,1.); roughnessFactor=mix(roughnessFactor,.16,olho);')
      .replace('#include <normal_fragment_maps>', `normal=normalize(normal+(vMO*rC)*mix(.42,.8,olho));`)
      .replace('#include <opaque_fragment>', `float borda=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),4.);
        outgoingLight+=borda*(diffuseColor.rgb*vec3(1.1,.75,.45)+vec3(.035,.028,.018))*(1.-olho); outgoingLight=mix(outgoingLight,vec3(1.,.9,.75),uPisca*.24);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'bicho8' + LEVE + m.alphaToCoverage; return m;
}
// coisas paradas do mundo, com foto de pedra, casca ou folha por cima; no inverno a neve pousa em cima delas
export function materialMundo({ rugoso = .85, neve = 1, dois = false, folhagem = false, brilho = 0, foto = 'pedra', forca = .6, relevo = .5, escala = .23, preso = false, deitado = false, copa = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rugoso, metalness: 0, side: dois ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: 1.1 }); if (copa) { m.colorWrite = m.depthWrite = false; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uMolha: U.uMolha, uNeve: U.uNeve, uFolha: U.uFolha, uR: U.uR, uCorte: U.uCorte, tF: TX[foto === 'folha' ? 'pele-folhaR' : foto], tN: TX[foto === 'folha' ? 'pele-folhaR' : foto + 'R'], uSolD: U.uSolD });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMun; varying vec3 vNor; varying vec3 vPt; varying vec3 vNo; attribute vec2 aU; varying vec2 vU; uniform float uR;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vU=aU; vec4 wq=vec4(position,1.); vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq; wn=mat3(instanceMatrix)*wn;
      #endif
      wq=modelMatrix*wq; vMun=wq.xyz; vNor=normalize(mat3(modelMatrix)*wn); vPt=${preso ? 'position' : 'wq.xyz'}; vNo=${preso ? 'objectNormal' : 'vNor'};
      ${folhagem ? 'transformed.y+=sin(uR*1.1+wq.x*.13+wq.z*.17)*.12;' : ''}`);
    const P = deitado ? 'vPt.yxz' : 'vPt', N = deitado ? 'vNo.yxz' : 'vNo';
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMun; varying vec3 vNor; varying vec3 vPt; varying vec3 vNo; varying vec2 vU; uniform float uNeve,uCorte,uMolha; uniform vec3 uFolha,uSolD; uniform sampler2D tF,tN;' + GLSL_RUIDO + GLSL_FOTO)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if(vMun.y>uCorte && smoothstep(uCorte,uCorte+1.2,vMun.y)>qh(floor(gl_FragCoord.xy))*.98) discard;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${folhagem ? 'diffuseColor.rgb*=uFolha*.8;' : ''}
      vec3 nW=normalize(vNo), pw=pesos(${deitado ? 'nW.yxz' : 'nW'}); float rr=qf(vMun.xz*.9+vMun.y*.7); vec3 fo=tripla(tF,${P},pw,${escala.toFixed(3)}); ${foto === 'folha' ? `fo=vec3(mix(.17,.33,fo.b)); float veia=0.; if(vU.x>.5){ float u=abs(vU.x-2.), t=vU.y-1., y=(t-u*.17)*8.5, f=abs(fract(y)-.5)*2., aa=fwidth(y)*2.+.02; veia=max(smoothstep(.055+fwidth(u)*1.5,.02,u),smoothstep(1.-.13-aa,1.,f)*(1.-u*.75)*.75*(1.-smoothstep(.3,1.,aa))); float y2=(t+u*.6)*46., aa2=fwidth(y2); veia+=smoothstep(.8,1.,abs(fract(y2)-.5)*2.)*.16*(1.-smoothstep(.2,.7,aa2)); fo*=1.-.16*smoothstep(.8,1.,u); }` : ''} float fl=lum(fo);
      diffuseColor.rgb*=mix(vec3(1.),${foto === 'casca' ? 'fo*vec3(2.2,1.8,1.45)' : 'vec3(fl*3.5)'},${forca.toFixed(2)})*(.84+.3*rr);
      ${foto === 'folha' ? 'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+vec3(.03,.035,.012),veia*.6);' : ''}
      { float ls=lum(diffuseColor.rgb), st=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(ls)*vec3(1.06,1.,.9),clamp(st*.55,.08,.34))*.9; }
      float nv=uNeve*${neve.toFixed(2)}*smoothstep(.35,.7,vNor.y+(rr-.5)*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.7,.76),nv);`)
      .replace('#include <roughnessmap_fragment>', `float mo=uMolha*${neve ? '1.' : '0.'}*smoothstep(-.2,.6,vNor.y); diffuseColor.rgb*=1.-.34*mo; float roughnessFactor=clamp(roughness*(1.18-fl*1.4)*(1.-.62*mo),.08,1.);`)
      .replace('#include <normal_fragment_maps>', `vec3 nT=triplaR(tN,${P},${N},pw,${escala.toFixed(3)},${relevo.toFixed(2)}*(1.-.6*nv)); ${deitado ? 'nT=nT.yxz;' : ''}
        vec3 dn=nT-normalize(${'vNo'}); normal=normalize(normal+(viewMatrix*vec4(dn,0.)).xyz*${dois ? 'faceDirection' : '1.'}); ${foto === 'folha' ? 'if(vU.x>.5){ vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float dt=dot(px,r1), g=length(px)+length(py); normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(veia)*r1+dFdy(veia)*r2)*min(.018,g*2.)); }' : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n ${brilho ? `totalEmissiveRadiance+=diffuseColor.rgb*${brilho.toFixed(2)};` : folhagem || dois ? 'totalEmissiveRadiance+=diffuseColor.rgb*(diffuseColor.rgb*.9+vec3(.02,.03,.0))*(.12+.75*max(0.,dot(-normalize(vNor)*faceDirection,uSolD)));' : ''}`);
  };
  m.customProgramCacheKey = () => 'mundo3' + [neve, dois, folhagem, brilho, foto, forca, relevo, escala, preso, deitado]; return m;
}
// água de verdade: quase invisível no meio, com a borda e o brilho do céu
export function materialAgua(cheia = .2) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .03, metalness: 0, transparent: true, envMapIntensity: 2.2, depthWrite: false });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float bd=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),2.6); diffuseColor.a=clamp(${cheia.toFixed(2)}+bd*.62+dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.5)),0.,1.); outgoingLight+=diffuseColor.rgb*vec3(.10,.14,.16)*(1.-bd);
    #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'agua' + cheia; return m;
}
// casca de árvore: foto de tronco que acompanha o galho, com musgo do lado de cima e manchinhas de líquen
export function materialMadeira(seco = false) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, envMapIntensity: .9 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uMolha: U.uMolha, uNeve: U.uNeve, uCorte: U.uCorte, tF: TX.casca, tN: TX.cascaR });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aU; varying vec2 vU; varying vec3 vMun; varying vec3 vNor;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vU=aU; vMun=(modelMatrix*vec4(position,1.)).xyz; vNor=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vU; varying vec3 vMun; varying vec3 vNor; uniform float uNeve,uCorte,uMolha; uniform sampler2D tF,tN;' + GLSL_RUIDO + GLSL_FOTO)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if(vMun.y>uCorte && smoothstep(uCorte,uCorte+1.2,vMun.y)>qh(floor(gl_FragCoord.xy))*.98) discard;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float ponta=step(vU.x,-5.), n1=qf(vMun.xz*.55+vMun.y*.4), la=smoothstep(.35,.65,abs(vNor.x)/(abs(vNor.x)+abs(vNor.z)+.001)), ci=smoothstep(.5,.8,vNor.y), n2=mix(mix(qn(vMun.xy*9.),qn(vMun.zy*9.),la),qn(vMun.xz*9.),ci); vec3 fo=texture2D(tF,vU).rgb; float fl=lum(fo); fo=mix(vec3(fl)*vec3(1.12,1.,.84),fo,.6); float anel=.8+.3*sin(vU.y*34.+n1*5.);
        diffuseColor.rgb*=mix(fo*2.3,vec3(.36,.25,.15)*anel,ponta); float mus=${seco ? '0.' : 'smoothstep(.5,.72,n1*.75+vNor.y*.24+vNor.z*-.1+.12*exp(-max(0.,vMun.y)*.25)-(.5-fl)*.12)*(1.-ponta)'};
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.05,.07,.018),vec3(.17,.2,.055),n2)*(.75+fl),mus*.88); float lq=${seco ? '0.' : 'smoothstep(.7,.78,mix(mix(qf(vMun.xy*1.7+30.),qf(vMun.zy*1.7+30.),la),qf(vMun.xz*1.7+30.),ci))*(1.-mus)*(1.-ponta)'}; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4,.43,.34)*(.5+.5*n2)*(.5+1.3*fl),lq*.6);
        float nv=uNeve*${seco ? '0.' : '1.'}*smoothstep(.35,.7,vNor.y+(n1-.5)*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.7,.76),nv); diffuseColor.rgb*=1.-.4*uMolha;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*(1.-.5*uMolha*(1.-nv));')
      .replace('#include <normal_fragment_maps>', `{ vec2 q=(texture2D(tN,vU).xy*2.-1.)*1.35*(1.-ponta)*(1.-.5*nv)*(1.-.4*mus)+(n2-.5)*mus*1.1; vec3 a=dFdx(-vViewPosition), b=dFdy(-vViewPosition), p2=cross(b,normal), p1=cross(normal,a); vec2 u1=dFdx(vU), u2=dFdy(vU); vec3 T=p2*u1.x+p1*u2.x, B=p2*u1.y+p1*u2.y; float k=max(dot(T,T),dot(B,B)); if(k>0.) normal=normalize(normal+(T*q.x+B*q.y)*inversesqrt(k)); }`); };
  m.customProgramCacheKey = () => 'madeira3' + seco; return m;
}
export const MAT = {};
export function preparaMateriais() {
  MAT.mundo = materialMundo({ relevo: .8 }); MAT.liso = materialMundo({ rugoso: .42, forca: .22, relevo: .16, escala: .11 }); MAT.dentro = materialMundo({ neve: 0, relevo: .8 }); MAT.dentroDois = materialMundo({ foto: 'folha', escala: .55, neve: 0, dois: true, rugoso: .6, forca: .75, relevo: .55 });
  MAT.casca = MAT.tronco = materialMadeira(); MAT.raiz = materialMadeira(true);
  MAT.folhagem = materialMundo({ foto: 'folha', escala: .55, folhagem: true, dois: true, neve: .8, rugoso: .62, forca: .75, relevo: .55 }); MAT.copa = materialMundo({ folhagem: true, dois: true, copa: true }); MAT.dois = materialMundo({ foto: 'folha', escala: .55, dois: true, rugoso: .6, forca: .75, relevo: .55 }); MAT.luz = materialMundo({ neve: 0, brilho: .1, rugoso: .5, forca: .25 });
  MAT.lampada = new THREE.MeshBasicMaterial({ vertexColors: true }); MAT.lampada.color.setScalar(1.25);
  MAT.coisa = materialMundo({ neve: 0, dois: true, rugoso: .55, preso: true, forca: .4, relevo: .45, escala: .6 });
}
