// A toca aberta, vista de cima. A terra é um relevo: onde tem sala ou túnel, ela afunda.
// As contas da toca usam (x, y), com y negativo para o fundo; no mundo 3D isso vira (x, altura, OZ - y).
import * as THREE from '../vendor/three/three.min.js';
import { Molde, formas, MAT, U, TX, GLSL_FOTO } from './molde.js';
import { mix, novaCoisa } from './modelos.js';
import { flor } from './plantas.js';
import { nuvem, suave, sorteio, TAU, limita, mistura, GLSL_RUIDO } from './util.js';

// lugar de cada sala (x, y), tamanho (rx, ry) e com quem ela se liga
export const PLANTA = [
  { id: 'salao', x: 0, y: -10, rx: 6.6, ry: 4, inicio: 'salao' },
  { id: 'bercario', x: -14, y: -9.4, rx: 4.7, ry: 3, pai: 'salao', inicio: 'bercario' },
  { id: 'despensa', x: 14.6, y: -10, rx: 4.7, ry: 3, pai: 'salao', inicio: 'despensa' },
  { id: 'dormitorio', x: -8.4, y: -19, rx: 5, ry: 3, pai: 'salao', inicio: 'dormitorio' },
  { id: 's1', x: 8.6, y: -19.4, rx: 4.6, ry: 2.9, pai: 'salao' },
  { id: 's2', x: -23.5, y: -15.6, rx: 4.2, ry: 2.8, pai: 'bercario' },
  { id: 's3', x: 23.6, y: -16.4, rx: 4.2, ry: 2.8, pai: 'despensa' },
  { id: 's4', x: 0, y: -27, rx: 4.8, ry: 3, pai: 'dormitorio', par: 's1' },
  { id: 's5', x: -14.5, y: -27.4, rx: 4.5, ry: 2.8, pai: 'dormitorio' },
  { id: 's6', x: 14.4, y: -27.8, rx: 4.5, ry: 2.8, pai: 's1' },
  { id: 's7', x: -25, y: -24.6, rx: 4, ry: 2.7, pai: 's5', par: 's2' },
  { id: 's8', x: 25, y: -25.4, rx: 4, ry: 2.7, pai: 's6', par: 's3' },
  { id: 's9', x: -7.2, y: -35.4, rx: 4.8, ry: 2.9, pai: 's4', par: 's5' },
  { id: 's10', x: 7.6, y: -35.8, rx: 4.8, ry: 2.9, pai: 's4', par: 's6' },
  { id: 's11', x: -21, y: -35, rx: 4.6, ry: 2.8, pai: 's9', par: 's7' },
  { id: 's12', x: 21.4, y: -35.4, rx: 4.6, ry: 2.8, pai: 's10', par: 's8' },
  // a parte grande e funda, para quem quer uma toca enorme
  { id: 's13', x: -35, y: -20, rx: 4.6, ry: 2.9, pai: 's2' },
  { id: 's14', x: 35.2, y: -21, rx: 4.6, ry: 2.9, pai: 's3' },
  { id: 's15', x: -35.6, y: -30.4, rx: 4.6, ry: 2.9, pai: 's7', par: 's13' },
  { id: 's16', x: 35.8, y: -31.2, rx: 4.6, ry: 2.9, pai: 's8', par: 's14' },
  { id: 's17', x: 0, y: -45, rx: 6, ry: 3.6, pai: 's9', par: 's10' },
  { id: 's18', x: -15, y: -45.4, rx: 5, ry: 3, pai: 's17', par: 's11' },
  { id: 's19', x: 15.4, y: -45.6, rx: 5, ry: 3, pai: 's17', par: 's12' },
  { id: 's20', x: -30.5, y: -43.6, rx: 5, ry: 3, pai: 's18', par: 's15' },
  { id: 's21', x: 31, y: -44, rx: 5, ry: 3, pai: 's19', par: 's16' },
];
// quanto uma sala cresce em cada nível
export const cresce = s => 1 + ((s.nivel || 1) - 1) * .1;
export const SALA = Object.fromEntries(PLANTA.map(s => [s.id, s]));
export const ENTRADA = { x: 0, y: -.2 }, OZ = 4;
const PROF_SALA = 3.1, PROF_TUNEL = 2.3, RAIO_TUNEL = 1.15;

function curva(a, b, c, d, n = 14) { const l = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; l.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } return l; }
function tunelEntre(A, B) { // sai da beirada de uma sala e entra na beirada da outra, fazendo uma curva
  const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, borda = (S, s) => { const k = .74 / Math.hypot(ux / S.rx, uy / S.ry); return [S.x + ux * k * s, S.y + uy * k * s]; }, a = borda(A, 1), d = borda(B, -1), w = Math.sin(A.x * 3 + B.y) * Math.min(2.4, l * .16);
  return curva(a, [a[0] + ux * l * .2 - uy * w, a[1] + uy * l * .2 + ux * w], [d[0] - ux * l * .2 + uy * w, d[1] - uy * l * .2 - ux * w], d);
}
const LIGA = []; // túneis: de, para, pontos
{ const S = SALA.salao; LIGA.push({ de: 'entrada', para: 'salao', pts: curva([ENTRADA.x, .7], [.5, -2], [-.5, -4.5], [S.x, S.y + S.ry * .7]) }); }
for (const s of PLANTA) { if (s.pai) LIGA.push({ de: s.pai, para: s.id, pts: tunelEntre(SALA[s.pai], s) }); if (s.par) LIGA.push({ de: s.par, para: s.id, pts: tunelEntre(SALA[s.par], s), extra: true }); }
for (const l of LIGA) { l.cx = [Math.min(...l.pts.map(p => p[0])) - 3, Math.max(...l.pts.map(p => p[0])) + 3, Math.min(...l.pts.map(p => p[1])) - 3, Math.max(...l.pts.map(p => p[1])) + 3]; }
export { LIGA };
const dSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = limita(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };

// buraco: terra que escurece até o fundo
export const escuro = f => new THREE.ShaderMaterial({ uniforms: { f: { value: f } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float f; varying vec2 v; void main(){ float d=length(v-vec2(.5,.62))*2.; gl_FragColor=vec4(mix(vec3(.05,.03,.02),vec3(.33,.22,.14),smoothstep(.12,f*1.7,d)),1.); }' });
export class Toca {
  constructor(lugar, salas, leve, cena) {
    this.lugar = lugar; this.salas = salas; this.leve = leve; this.cena = cena; this.enfeites = {}; this.r = sorteio(77); this.terra(); this.recheio(); this.porta(); for (const q of salas) this.arruma(q);
  }
  sala(id) { return this.salas.find(s => s.id === id); }
  // quão fundo é a terra no ponto (x, y): 0 na frente, negativo dentro das salas
  fundo(x, y, ru) {
    let dS = 9, dT = 9;
    for (const s of this.salas) {
      const q = SALA[s.id], k = s.id === 'salao' ? 1 : suave(.4, 1, s.prog); if (k <= .02 || Math.abs(x - q.x) > q.rx + 3 || Math.abs(y - q.y) > q.ry + 3) continue;
      const G = cresce(s), rx = q.rx * k * G, ry = q.ry * k * G, d = (Math.hypot((x - q.x) / rx, (y - q.y) / ry) - 1) * Math.min(rx, ry); if (d < dS) dS = d;
    }
    for (const l of LIGA) {
      if (x < l.cx[0] || x > l.cx[1] || y < l.cx[2] || y > l.cx[3]) continue; const a = this.aberto(l); if (a <= 0) continue; const n = (l.pts.length - 1) * a;
      for (let i = 0; i < n; i++) { let A = l.pts[i], B = l.pts[i + 1]; if (i + 1 > n) B = [mistura(A[0], B[0], n - i), mistura(A[1], B[1], n - i)]; const d = dSeg(x, y, A, B) - RAIO_TUNEL; if (d < dT) dT = d; }
    }
    return Math.min(-PROF_SALA * suave(.45, -.7, dS + ru), -PROF_TUNEL * suave(.35, -.6, dT + ru * .8));
  }
  aberto(l) { if (l.de === 'entrada') return 1; const a = this.sala(l.de), b = this.sala(l.para); if (!a || !b) return 0; if (l.extra) return a.prog >= 1 && b.prog >= 1 ? 1 : 0; return a.prog >= 1 ? limita(b.prog / .5, 0, 1) : 0; }
  terra() {
    const P = this.passo = this.leve ? .4 : .3; this.x0 = -43; this.y0 = -51; const nx = this.nx = Math.round(86 / P) + 1, ny = this.ny = Math.round(51.6 / P) + 1; this.z = new Float32Array(nx * ny); this.ru = new Float32Array(nx * ny);
    const g = new THREE.BufferGeometry(), pos = new Float32Array(nx * ny * 3), nor = new Float32Array(nx * ny * 3), idx = new Uint32Array((nx - 1) * (ny - 1) * 6); let k = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * nx + i, x = this.x0 + i * P, y = this.y0 + j * P; this.ru[q] = (nuvem(x * .55 + 50, y * .55 + 50) - .5) * .62; pos[q * 3] = x; pos[q * 3 + 2] = OZ - y; if (i < nx - 1 && j < ny - 1) { idx.set([q, q + 1, q + nx, q + 1, q + nx + 1, q + nx], k); k += 6; } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); this.geo = g; this.refaz();
    const m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .5 });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { uNeve: U.uNeve, tT: TX.terra, tTn: TX.terraR, tP: TX.pedra, tPn: TX.pedraR });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position; vNo=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vNo; uniform float uNeve; uniform sampler2D tT,tTn,tP,tPn;' + GLSL_RUIDO + GLSL_FOTO)
      .replace('#include <color_fragment>', `vec3 nb=normalize(vNo), pw=pesos(nb); float n1=qf(vW.xz*.09+3.), n2=qf(vW.xz*.7), pf=clamp(-vW.y/3.1,0.,1.), kp=smoothstep(.5,.75,qf(vW.xz*.13+9.))*(1.-pf*.7); vec3 fT=tripla(tT,vW,pw,.075), fP=tripla(tP,vW,pw,.06); vec3 fo=mix(fT,fP*1.1,kp*.6);
        vec3 fora=mix(vec3(.25,.165,.105),vec3(.34,.225,.14),n1), parede=mix(vec3(.4,.24,.14),vec3(.26,.155,.095),smoothstep(.3,.7,qn(vec2(vW.y*2.6+n2*1.5,n1*3.)))), chao=mix(vec3(.74,.51,.33),vec3(.6,.4,.25),n1);
        vec3 tom=mix(fora,parede,smoothstep(.03,.2,pf)); tom=mix(tom,chao,smoothstep(.55,.85,pf)); vec3 c=tom*mix(vec3(lum(fo)),fo,.4)*3.1*(.72+.5*n2);
        c*=1.-.42*smoothstep(.12,.4,pf)*(1.-smoothstep(.62,.95,pf)); float nv=uNeve*smoothstep(.3,.55,qf(vW.xz*.4)+.12)*(1.-smoothstep(.02,.12,pf)); c=mix(c,vec3(.82,.87,.95),nv); diffuseColor.rgb=c;`)
      .replace('#include <normal_fragment_maps>', `vec3 nT=triplaR(tTn,vW,nb,pw,.075,1.7*(1.-kp)), nP=triplaR(tPn,vW,nb,pw,.06,1.4*kp); normal=normalize(normal+(viewMatrix*vec4((nT-nb)+(nP-nb),0.)).xyz*(1.-.7*nv));`); };
    const o = this.malhaTerra = new THREE.Mesh(g, m); o.receiveShadow = true; o.castShadow = true; o.frustumCulled = false; this.cena.add(o);
  }
  refaz(area) {
    const { nx, ny, x0, y0, passo: P, z, ru, geo: g } = this, p = g.attributes.position.array, n = g.attributes.normal.array;
    const i0 = area ? limita(Math.floor((area[0] - x0) / P), 0, nx - 1) : 0, i1 = area ? limita(Math.ceil((area[1] - x0) / P), 0, nx - 1) : nx - 1, j0 = area ? limita(Math.floor((area[2] - y0) / P), 0, ny - 1) : 0, j1 = area ? limita(Math.ceil((area[3] - y0) / P), 0, ny - 1) : ny - 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = j * nx + i, x = x0 + i * P, y = y0 + j * P; z[q] = this.fundo(x, y, ru[q]); p[q * 3 + 1] = z[q] + (nuvem(x * .9, y * .9) - .5) * (z[q] > -.3 ? .34 : .12) * (Math.abs(x) > 41 || y > -1.5 || y < -49 ? 0 : 1); }
    for (let j = Math.max(1, j0 - 1); j <= Math.min(ny - 2, j1 + 1); j++) for (let i = Math.max(1, i0 - 1); i <= Math.min(nx - 2, i1 + 1); i++) { const q = j * nx + i, a = (p[(q - 1) * 3 + 1] - p[(q + 1) * 3 + 1]) / (2 * P), b = (p[(q - nx) * 3 + 1] - p[(q + nx) * 3 + 1]) / (2 * P), l = 1 / Math.sqrt(a * a + b * b + 1); n[q * 3] = a * l; n[q * 3 + 1] = l; n[q * 3 + 2] = -b * l; }
    if (!area) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (!i || !j || i === nx - 1 || j === ny - 1) n[(j * nx + i) * 3 + 1] = 1;
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
  areaDe(id) { const s = SALA[id]; let a = [s.x - s.rx - 2, s.x + s.rx + 2, s.y - s.ry - 2, s.y + s.ry + 3]; for (const l of LIGA) if (l.para === id || l.de === id) a = [Math.min(a[0], l.cx[0]), Math.max(a[1], l.cx[1]), Math.min(a[2], l.cx[2]), Math.max(a[3], l.cx[3])]; return a; }
  profundidade(x, y) { const i = (x - this.x0) / this.passo, j = (y - this.y0) / this.passo, a = Math.floor(i), b = Math.floor(j); if (a < 0 || b < 0 || a >= this.nx - 1) return 0; if (b >= this.ny - 1) return Math.abs(x - ENTRADA.x) < 1 ? -PROF_TUNEL : 0; const q = b * this.nx + a, f = i - a, h = j - b, z = this.z; return mistura(mistura(z[q], z[q + 1], f), mistura(z[q + this.nx], z[q + this.nx + 1], f), h); }
  // onde uma formiga pisa: a posição no mundo e a inclinação do chão
  pousa(x, y, s) { const h = this.profundidade(x, y), e = .45, a = limita(this.profundidade(x - e, y) - this.profundidade(x + e, y), -.7, .7), b = limita(this.profundidade(x, y + e) - this.profundidade(x, y - e), -.7, .7); s.p.set(x, h + .02, OZ - y); s.c.set(a, 2 * e, b).normalize(); return s; }
  chaoDe(id) { const q = SALA[id]; return this.profundidade(q.x, q.y); }
  // caminho de uma sala (ou da entrada) até outra, pelos túneis abertos
  caminho(de, para) {
    if (de === para) return []; const fila = [[de]], visto = new Set([de]);
    while (fila.length) { const c = fila.shift(), u = c[c.length - 1]; for (const l of LIGA) { const v = l.de === u ? l.para : l.para === u ? l.de : null; if (!v || visto.has(v) || this.aberto(l) < 1) continue; if (v !== 'entrada' && this.sala(v)?.prog < 1 && v !== para) continue; const n = [...c, v]; if (v === para) { const r = []; for (let i = 0; i < n.length - 1; i++) { const t = LIGA.find(q => (q.de === n[i] && q.para === n[i + 1]) || (q.de === n[i + 1] && q.para === n[i] ) && this.aberto(q) >= 1), p = t.de === n[i] ? t.pts : [...t.pts].reverse(); r.push(...p.map(([x, y]) => ({ x, y }))); } return r; } visto.add(v); fila.push(n); } }
    return null;
  }
  tunelPara(id) { return LIGA.find(l => l.para === id && !l.extra); }
  salaEm(x, y) { return this.salas.find(s => { const q = SALA[s.id]; return s.prog >= 1 && Math.abs(x - q.x) < q.rx && Math.abs(y - q.y) < q.ry; }); }
  salaPerto(x, y) { let m, d = 1e9; for (const s of this.salas) if (s.prog >= 1) { const q = SALA[s.id], k = Math.hypot(x - q.x, (y - q.y) * 1.3); if (k < d) { d = k; m = s; } } return m; }

  porta() { // o túnel que passa por baixo da grama, e a pedra que fecha a saída no começo
    const e = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3), escuro(.62)); e.position.set(ENTRADA.x, -1.3, OZ + .02); this.cena.add(e);
    const m = new Molde(); m.junta(formas.pedra(3), { pos: [.1, -1.1, OZ + .5], esc: [1.25, 1.35, .8], cor: '#9a9184' }); m.junta(formas.pedra(6), { pos: [-.8, -1.7, OZ + 1.1], esc: [.6, .55, .5], cor: '#857c70' }); m.junta(formas.pedra(8), { pos: [.9, -1.8, OZ + 1.1], esc: [.5, .45, .5], cor: '#a59c8e' }); const p = this.pedraPorta = new THREE.Mesh(m.geometria(false), MAT.dentro); p.castShadow = p.receiveShadow = true; this.cena.add(p);
  }
  recheio() { // pedras, raízes e coisas esquecidas em cima da terra que ainda não foi cavada
    const m = new Molde(), c = new Molde(), r = this.r, longe = (x, y, d) => Math.abs(x) < 41 - d && y < -1.5 - d && y > -49 + d && PLANTA.every(s => Math.hypot((x - s.x) / (s.rx * 1.25 + d), (y - s.y) / (s.ry * 1.25 + d)) > 1) && LIGA.every(l => l.pts.every(p => Math.hypot(p[0] - x, p[1] - y) > d + 1.5));
    for (let i = 0; i < 420; i++) { const x = (r() - .5) * 84, y = -1.5 - r() * 48, t = .1 + r() * r() * r() * 1.5; if (longe(x, y, t)) m.junta(formas.pedra(i % 8 + 1), { pos: [x, t * .18, OZ - y], rot: [r(), i, 0], esc: [t, t * .7, t * .85], cor: ['#8a857c', '#9a8a74', '#786f66'][i % 3] }); }
    for (let i = 0; i < 46; i++) { let x = (r() - .5) * 78, y = -4 - r() * 43, a = r() * TAU; const p = []; for (let k = 0; k < 6; k++) { if (!longe(x, y, .15)) break; p.push([x, .06 + Math.sin(k * 2 + i) * .06, OZ - y]); a += (r() - .5) * 1.1; x += Math.cos(a) * 1.1; y += Math.sin(a) * 1.1; } if (p.length > 2) c.cano(p, .11 + r() * .07, .02, '#e8cfae', { seg: 14, lados: 6 }); }
    for (const [k, mt] of [[m, MAT.mundo], [c, MAT.casca]]) { const o = new THREE.Mesh(k.geometria(false), mt); o.castShadow = o.receiveShadow = true; this.cena.add(o); }
  }

  // coloca os enfeites de cada sala (muda quando a sala é construída ou melhorada)
  arruma(s) {
    const velho = this.enfeites[s.id]; if (velho) { this.cena.remove(velho); velho.traverse(o => o.userData.meu && o.geometry.dispose()); } if (s.prog < 1) return;
    const q = SALA[s.id], g = new THREE.Group(), m = new Molde(), b = new Molde(), d = new Molde(), r = sorteio(q.x * 7 + 99); g.position.set(q.x, this.chaoDe(s.id) + .03, OZ - q.y + 2.6); const n = s.nivel || 1;
    const brilha = (x, z, t, cor = '#8ff0d8', y = 0) => { b.bola([x, y + t * .92, z], [t * .5, t * .3, t * .5], (a, h) => mix(mix(cor, '#7a5a3c', .62), '#e2cfa8', h * .4 + .2)); m.cano([[x, y - .1, z], [x + t * .08, y + t * .5, z], [x, y + t * .9, z]], t * .13, t * .1, '#e9dcc4', { seg: 5, lados: 8 }); };
    if (s.tipo === 'salao') { // trono de plantas
      for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; d.junta(formas.folha(.3, .3, 12, .48), { pos: [Math.sin(a) * .4, .55 + (i % 2) * .12, -3 + Math.cos(a) * .3], rot: [.12 - (i % 2) * .22, a, 0], esc: [2.3, 2, 2.5 - (i % 2) * .4], cor: (x, y, z) => (Math.abs(x) < .025 ? '#a8b878' : mix(i % 2 ? '#3c6428' : '#2e5424', '#6d9440', z)) }); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; d.junta(formas.folha(-.1, .3, 10, .45), { pos: [Math.sin(a) * .3, 1, -3 + Math.cos(a) * .25], rot: [-.12, a, 0], esc: [1.4, 1.2, 1.5], cor: (x, y, z) => mix('#547e32', '#8aa854', z) }); }
      m.bola([0, .4, -3], [1.5, .75, 1.1], '#4c5e2a'); for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; d.junta(formas.folha(-.35, .25, 14, .4), { pos: [Math.sin(a) * 1.7, .6, -4.1], rot: [-1.75, 0, -a * .9], esc: [2, 2.2, 3.3 - Math.abs(i - 2) * .5], cor: (x, y, z) => mix('#305826', '#7a9c48', z) }); }
      for (const [x, z, c] of [[-1.8, -2.2, '#ff8fb0'], [1.85, -2.3, '#ffffff'], [-2.3, -3.6, '#ffd04a'], [2.35, -3.5, '#c79bf5']]) flor(d, x, z, .1, .8, c, '#f0a92a', .55);
    } else if (s.tipo === 'bercario') {
      const N = n * 3; for (let i = 0; i < N; i++) { const p = lugarOvo(i); for (let k = 0; k < 46; k++) { const a = r() * TAU, y = r(), d = .46 + (r() - .5) * .16 + (1 - y) * .08; m.junta(formas.bola(7, 5), { pos: [p[0] + Math.sin(a) * d, .03 + y * .2, p[1] + Math.cos(a) * d], esc: [.06 + r() * .05, .055, .06 + r() * .05], cor: ['#7a5c3e', '#95754e', '#5f462f'][k % 3] }); } for (let k = 0; k < 16; k++) { const a = r() * TAU, d = .42 + r() * .14, h = .1 + r() * .14; m.cano([0, .5, 1].map(u => [p[0] + Math.sin(a + u) * d, h + Math.sin(u * 3) * .04, p[1] + Math.cos(a + u) * d]), .018, .01, ['#a89a5c', '#7f7a3e', '#c2ad78'][k % 3], { seg: 4, lados: 4 }); } m.bola([p[0], .04, p[1]], [.4, .1, .4], '#b8a878'); }
    } else if (s.tipo === 'despensa') {
      for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; m.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(a) * 2.05 - .9, .1, -2.7 + Math.cos(a) * 1.5], esc: [.26, .2, .24], cor: ['#8b8578', '#a0978a'][i % 2] }); }
    } else if (s.tipo === 'dormitorio') {
      for (let i = 0; i < 4 + n; i++) { const x = -3.3 + (i % 5) * 1.65, z = i < 5 ? -3.6 : -1.6; d.junta(formas.folha(-.15, .55, 8, .5), { pos: [x, .16, z - .75], esc: [1.3, 1, 1.6], cor: (a, b, c) => mix('#5a6e34', '#8f8f50', c) }); m.bola([x, .12, z], [.7, .14, .8], '#7f7a45'); }
    } else if (s.tipo === 'jardim') {
      m.bola([0, .02, -2.6], [3.3, .3, 1.5], '#6a7a34'); for (let i = 0; i < 8 + n * 7; i++) { const a = r() * TAU, k = Math.sqrt(r()); brilha(Math.sin(a) * k * 3, -2.6 + Math.cos(a) * k * 1.3, .45 + r() * .8, ['#8ff0d8', '#c9f59a', '#a8d8ff'][i % 3], .1); } for (let i = 0; i < 8; i++) d.junta(formas.folha(.15, .3), { pos: [(r() - .5) * 5, .22, -1.4 - r() * 2.4], rot: [0, r() * TAU, 0], esc: .8, cor: '#5a7a34' });
    } else if (s.tipo === 'quartel') { // pedras para empurrar e espinhos guardados
      for (const x of [-2.4, 2.4]) { m.junta(formas.pedra(x > 0 ? 4 : 7), { pos: [x, .55, -2.9], esc: [.85, .7, .8], cor: '#9a9287' }); m.junta(formas.pedra(2), { pos: [x + .7, .25, -2.1], esc: .35, cor: '#857d72' }); }
      for (let i = 0; i < 4 + n * 3; i++) { const x = -1.3 + i * (2.6 / (3 + n * 3)); m.cano([[x, 0, -3.6], [x + .05, .9, -4], [x + .02, 1.9 + (i % 3) * .3, -4.5]], .12, .01, i % 2 ? '#7a452a' : '#8f5c36', { seg: 6, lados: 7 }); }
    } else { for (let i = 0; i < 7; i++) m.junta(formas.pedra(i + 1), { pos: [(r() - .5) * q.rx, .1, -1 - r() * 3], esc: .12 + r() * .2, cor: '#a58a6c' }); }
    { const G = cresce(s), ch = this.chaoDe(s.id); for (let i = 0; i < 80; i++) { const a = r() * TAU, e = .66 + r() * .22, x = Math.sin(a) * q.rx * G * e, y = Math.cos(a) * q.ry * G * e, h = this.profundidade(q.x + x, q.y + y) - ch; if (h > .9) continue; m.junta(formas.bola(7, 5), { pos: [x, h + .02, -2.6 - y], esc: [.07 + r() * .1, .06 + r() * .06, .07 + r() * .1], cor: ['#8a6a48', '#6e5238', '#a5845c'][i % 3] }); } } // terra que elas tiraram ao cavar
    for (const [k, mt] of [[m, MAT.dentro], [b, MAT.luz], [d, MAT.dentroDois]]) if (k.i.length) { const o = new THREE.Mesh(k.geometria(false), mt); o.userData.meu = true; o.castShadow = mt !== MAT.luz; o.receiveShadow = true; g.add(o); }
    this.cena.add(g); this.enfeites[s.id] = g; if (s.tipo === 'despensa') { s.pilha = null; g.userData.pilha = []; for (let i = 0; i < 26; i++) { const c = novaCoisa(this.migalha || 'migalha'); const k = Math.sqrt((i + .5) / 26), a = i * 2.4; c.scale.setScalar(.75 + (i % 3) * .12); c.position.set(Math.sin(a) * k * 1.7 - .9, i < 14 ? 0 : i < 22 ? .55 : 1.05, -2.7 + Math.cos(a) * k * 1.1 * (i < 14 ? 1 : .6)); if (i >= 14) c.position.x = (c.position.x + .9) * .55 - .9; c.rotation.y = i; c.visible = false; g.add(c); g.userData.pilha.push(c); } g.userData.itens = new THREE.Group(); g.add(g.userData.itens); this._sig = null; }
  }
  // põe na despensa as folhas e os itens que o reino guardou
  mostraItens(J) { const sig = Object.values(J.itens).map(n => Math.min(n, 5)).join() + Math.min(6, Math.ceil(J.folhas / 8)); if (sig === this._sig) return; this._sig = sig; const d = this.salas.find(s => s.tipo === 'despensa'), G = d && this.enfeites[d.id]?.userData.itens; if (!G) return; G.clear(); let i = 0; const poe = (t, n, e) => { if (!n) return; const c = i++, x = 1.75 + (c % 3) * .95, z = -4.1 + Math.floor(c / 3) * 1.15; for (let k = 0; k < n; k++) { const o = novaCoisa(t); o.scale.setScalar(e); o.position.set(x + Math.sin(k * 2.4) * .22 * (k > 0), k * .14, z + Math.cos(k * 2.4) * .22 * (k > 0)); o.rotation.y = k * 1.7; G.add(o); } }; for (const t in J.itens) poe(t, Math.min(5, J.itens[t]), .42); poe('folha', Math.min(6, Math.ceil(J.folhas / 8)), .42); }
  mostraComida(frac) { for (const s of this.salas) { const p = this.enfeites[s.id]?.userData.pilha; if (p) p.forEach((c, i) => { c.visible = i / p.length < frac; }); } }
}
export function lugarOvo(i) { return [-2.4 + (i % 3) * 2.4 + (Math.floor(i / 3) % 2) * .7, -2.6 - Math.floor(i / 3) * 1.05]; }
