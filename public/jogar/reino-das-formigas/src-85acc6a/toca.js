// A toca, cortada ao meio como um formigueiro de vidro. A terra é um relevo: onde tem sala ou túnel, ela afunda.
import * as THREE from '../vendor/three/three.min.js';
import { Molde, formas, MAT, U } from './molde.js';
import { mix, novaCoisa } from './modelos.js';
import { novoCeu, grama, materialChao, arvore, cogumelo, flor, pedra, Caindo, UC } from './plantas.js';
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
for (const s of PLANTA) s.piso = s.y - s.ry * .55;
export const ENTRADA = { x: 9.5, y: -.2 };
const PROF_SALA = 5.2, PROF_TUNEL = 2.7, RAIO_TUNEL = 1.05;

function curva(a, b, c, d, n = 14) { const l = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; l.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } return l; }
function tunelEntre(A, B) {
  const sa = B.x >= A.x ? 1 : -1, sb = Math.abs(B.x - A.x) < 3 ? sa : -sa, a = [A.x + sa * A.rx * .72, A.piso + .85], d = [B.x + sb * B.rx * .72, B.piso + .85];
  const v = Math.abs(d[1] - a[1]); return curva(a, [a[0] + sa * (1.6 + v * .12), a[1] - v * .1], [d[0] + sb * (1.6 + v * .12), d[1] + v * .3], d);
}
const LIGA = []; // túneis: de, para, pontos
{ const S = SALA.salao; LIGA.push({ de: 'entrada', para: 'salao', pts: curva([ENTRADA.x, .7], [ENTRADA.x + .3, -5], [ENTRADA.x - .6, -11.4], [S.x + S.rx * .72, S.piso + .85]) }); }
for (const s of PLANTA) { if (s.pai) LIGA.push({ de: s.pai, para: s.id, pts: tunelEntre(SALA[s.pai], s) }); if (s.par) LIGA.push({ de: s.par, para: s.id, pts: tunelEntre(SALA[s.par], s), extra: true }); }
for (const l of LIGA) { l.cx = [Math.min(...l.pts.map(p => p[0])) - 3, Math.max(...l.pts.map(p => p[0])) + 3, Math.min(...l.pts.map(p => p[1])) - 3, Math.max(...l.pts.map(p => p[1])) + 3]; }
export { LIGA };
const dSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = limita(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };

export class Toca {
  constructor(lugar, salas, leve) {
    this.lugar = lugar; this.salas = salas; this.leve = leve; this.cena = new THREE.Scene(); this.cena.fog = new THREE.Fog('#dff0ea', 60, 190); this.enfeites = {}; this.r = sorteio(77);
    this.ceu = novoCeu(); this.cena.add(this.ceu); this.luz = new THREE.HemisphereLight('#fff3e0', '#7a5a48', 1); this.cena.add(this.luz);
    const s = this.sol = new THREE.DirectionalLight('#fff0d0', 1.7); s.castShadow = true; s.shadow.mapSize.setScalar(leve ? 1024 : 2048); const c = s.shadow.camera; c.left = c.bottom = -23; c.right = c.top = 23; c.near = 5; c.far = 90; s.shadow.bias = -.0008; s.shadow.normalBias = .06; s.shadow.radius = 4; this.cena.add(s, s.target);
    this.luzes = [[0, -8, -1.6, '#ffb04a', 26, 14], [-14, -8, -1.4, '#ff8f9f', 15, 10.5], [14.6, -8.6, -1.4, '#ffc768', 15, 10.5], [-8.4, -17.6, -1.4, '#9fc0ff', 15, 10.5]].map(([x, y, z, cor, f, d]) => { const l = new THREE.PointLight(cor, f, d, 1.7); l.position.set(x, y, z); this.cena.add(l); return l; });
    this.terra(); this.superficie(); this.recheio(); this.caindo = new Caindo(this.cena, leve ? 120 : 240, [70, 22, 34]); this.caindo.u.uCentro.value.set(0, 11.6, -14);
    for (const q of salas) this.arruma(q);
  }
  sala(id) { return this.salas.find(s => s.id === id); }
  // quão fundo é a terra no ponto (x, y): 0 na frente, negativo dentro das salas
  fundo(x, y, ru) {
    let dS = 9, dT = 9;
    for (const s of this.salas) {
      const q = SALA[s.id], k = s.id === 'salao' ? 1 : suave(.4, 1, s.prog); if (k <= .02 || Math.abs(x - q.x) > q.rx + 3 || Math.abs(y - q.y) > q.ry + 3) continue;
      const G = cresce(s), rx = q.rx * k * G, ry = q.ry * k * G, e = (Math.hypot((x - q.x) / rx, (y - mistura(q.y, q.piso + ry * .55, k)) / ry) - 1) * Math.min(rx, ry), p = mistura(q.y, q.piso, k) - y, h = Math.max(.6 - Math.abs(e - p), 0) / .6, d = Math.max(e, p) + h * h * .15; if (d < dS) dS = d;
    }
    for (const l of LIGA) {
      if (x < l.cx[0] || x > l.cx[1] || y < l.cx[2] || y > l.cx[3]) continue; const a = this.aberto(l); if (a <= 0) continue; const n = (l.pts.length - 1) * a;
      for (let i = 0; i < n; i++) { let A = l.pts[i], B = l.pts[i + 1]; if (i + 1 > n) B = [mistura(A[0], B[0], n - i), mistura(A[1], B[1], n - i)]; const d = dSeg(x, y, A, B) - RAIO_TUNEL; if (d < dT) dT = d; }
    }
    return Math.min(-PROF_SALA * suave(.32, -.5, dS + ru * .8), -PROF_TUNEL * suave(.3, -.5, dT + ru));
  }
  aberto(l) { if (l.de === 'entrada') return 1; const a = this.sala(l.de), b = this.sala(l.para); if (!a || !b) return 0; if (l.extra) return a.prog >= 1 && b.prog >= 1 ? 1 : 0; return a.prog >= 1 ? limita(b.prog / .5, 0, 1) : 0; }
  terra() {
    const P = this.passo = this.leve ? .4 : .3; this.x0 = -43; this.y0 = -51; const nx = this.nx = Math.round(86 / P) + 1, ny = this.ny = Math.round(51.6 / P) + 1; this.z = new Float32Array(nx * ny); this.ru = new Float32Array(nx * ny);
    const g = new THREE.BufferGeometry(), pos = new Float32Array(nx * ny * 3), nor = new Float32Array(nx * ny * 3), idx = new Uint32Array((nx - 1) * (ny - 1) * 6); let k = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * nx + i, x = this.x0 + i * P, y = this.y0 + j * P; this.ru[q] = (nuvem(x * .55 + 50, y * .55 + 50) - .5) * .62; pos[q * 3] = i === 0 ? -110 : i === nx - 1 ? 110 : x; pos[q * 3 + 1] = j === 0 ? -95 : j === ny - 1 ? .25 : y; if (i < nx - 1 && j < ny - 1) { idx.set([q, q + 1, q + nx, q + 1, q + nx + 1, q + nx], k); k += 6; } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); this.geo = g; this.refaz();
    const m = new THREE.MeshStandardMaterial({ roughness: .92 });
    m.onBeforeCompile = s => { s.uniforms.uNeve = U.uNeve;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uNeve;' + GLSL_RUIDO + `
        vec3 terraCor(vec3 w){ float y=w.y+(qf(w.xy*.16)-.5)*5.; vec3 a=vec3(.115,.06,.03),b=vec3(.235,.115,.05),c=vec3(.29,.125,.06),d=vec3(.19,.085,.075),e=vec3(.10,.065,.095);
          vec3 r=mix(a,b,smoothstep(-1.5,-5.,y)); r=mix(r,c,smoothstep(-11.,-17.,y)); r=mix(r,d,smoothstep(-22.,-28.,y)); return mix(r,e,smoothstep(-31.,-39.,y)); }`)
      .replace('#include <color_fragment>', `float n2=qf(vW.xy*1.1+vW.z*.8), n3=qn(vW.xy*6.+vW.z*5.); vec3 c=terraCor(vW)*(.72+.5*n2)*(.88+.24*n3);
        c*=.93+.14*smoothstep(.3,.7,qn(vec2(vW.x*.12,vW.y*1.5+qn(vW.xy*.3)*2.)));
        vec2 cp=vW.xy*1.15+vW.z*.4, ip=floor(cp), fp=fract(cp)-.5-.3*(vec2(qh(ip),qh(ip+9.))-.5); float pr=.08+.2*qh(ip+3.); float pd=smoothstep(pr,pr*.75,length(fp*vec2(1.,1.3))); c=mix(c,mix(vec3(.23,.2,.18),vec3(.38,.29,.2),qh(ip+5.))*(.8+.35*fp.y/pr*.5+.2*n3),pd*step(.8,qh(ip+1.)));
        float pf=clamp(-vW.z/5.2,0.,1.); vec3 dentro=c*1.75+vec3(.13,.075,.03); c=mix(c,dentro,smoothstep(.05,.3,pf)); c*=mix(1.,.45,smoothstep(.02,.2,pf)*(1.-smoothstep(.2,.8,pf)));
        c=mix(c,vec3(.93,.96,1.),uNeve*smoothstep(-.9-n2*.9,-.1,vW.y)*step(-.4,vW.z)); diffuseColor.rgb=c;`); };
    const o = this.malhaTerra = new THREE.Mesh(g, m); o.receiveShadow = true; o.castShadow = true; o.frustumCulled = false; this.cena.add(o);
  }
  refaz(area) {
    const { nx, ny, x0, y0, passo: P, z, ru, geo: g } = this, p = g.attributes.position.array, n = g.attributes.normal.array;
    const i0 = area ? limita(Math.floor((area[0] - x0) / P), 0, nx - 1) : 0, i1 = area ? limita(Math.ceil((area[1] - x0) / P), 0, nx - 1) : nx - 1, j0 = area ? limita(Math.floor((area[2] - y0) / P), 0, ny - 1) : 0, j1 = area ? limita(Math.ceil((area[3] - y0) / P), 0, ny - 1) : ny - 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = j * nx + i, x = x0 + i * P, y = y0 + j * P; z[q] = this.fundo(x, y, ru[q]); p[q * 3 + 2] = z[q] + (nuvem(x * .9, y * .9) - .5) * (z[q] > -.3 ? .5 : .3); }
    for (let j = Math.max(1, j0 - 1); j <= Math.min(ny - 2, j1 + 1); j++) for (let i = Math.max(1, i0 - 1); i <= Math.min(nx - 2, i1 + 1); i++) { const q = j * nx + i, a = (p[(q - 1) * 3 + 2] - p[(q + 1) * 3 + 2]) / (2 * P), b = (p[(q - nx) * 3 + 2] - p[(q + nx) * 3 + 2]) / (2 * P), l = 1 / Math.sqrt(a * a + b * b + 1); n[q * 3] = a * l; n[q * 3 + 1] = b * l; n[q * 3 + 2] = l; }
    if (!area) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (!i || !j || i === nx - 1 || j === ny - 1) n[(j * nx + i) * 3 + 2] = 1;
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
  areaDe(id) { const s = SALA[id]; let a = [s.x - s.rx - 2, s.x + s.rx + 2, s.y - s.ry - 2, s.y + s.ry + 3]; for (const l of LIGA) if (l.para === id || l.de === id) a = [Math.min(a[0], l.cx[0]), Math.max(a[1], l.cx[1]), Math.min(a[2], l.cx[2]), Math.max(a[3], l.cx[3])]; return a; }
  profundidade(x, y) { const i = (x - this.x0) / this.passo, j = (y - this.y0) / this.passo, a = Math.floor(i), b = Math.floor(j); if (a < 0 || b < 0 || a >= this.nx - 1) return 0; if (b >= this.ny - 1) return Math.abs(x - ENTRADA.x) < 1 ? -PROF_TUNEL : 0; const q = b * this.nx + a, f = i - a, h = j - b, z = this.z; return mistura(mistura(z[q], z[q + 1], f), mistura(z[q + this.nx], z[q + this.nx + 1], f), h); }
  // onde uma formiga pisa: no chão da sala, ou subindo a parede do fundo num túnel em pé
  pousa(x, y, zq, s) {
    const f = this.profundidade(x, y); let z = Math.max(zq, f + .75), yy = y, chao = false; for (let i = 0; i < 16; i++) { if (this.profundidade(x, yy) > z) { chao = true; break; } yy -= .12; }
    const alt = y - yy; if (chao && alt < 1.5) { s.p.set(x, yy + .1, z); s.c.set(0, 1, .06); } else { s.p.set(x, y, f + .16); s.c.set(0, .08, 1); } return s;
  }
  // caminho de uma sala (ou da entrada) até outra, pelos túneis abertos
  caminho(de, para) {
    if (de === para) return []; const fila = [[de]], visto = new Set([de]);
    while (fila.length) { const c = fila.shift(), u = c[c.length - 1]; for (const l of LIGA) { const v = l.de === u ? l.para : l.para === u ? l.de : null; if (!v || visto.has(v) || this.aberto(l) < 1) continue; if (v !== 'entrada' && this.sala(v)?.prog < 1 && v !== para) continue; const n = [...c, v]; if (v === para) { const r = []; for (let i = 0; i < n.length - 1; i++) { const t = LIGA.find(q => (q.de === n[i] && q.para === n[i + 1]) || (q.de === n[i + 1] && q.para === n[i] ) && this.aberto(q) >= 1), p = t.de === n[i] ? t.pts : [...t.pts].reverse(); r.push(...p.map(([x, y]) => ({ x, y }))); } return r; } visto.add(v); fila.push(n); } }
    return null;
  }
  tunelPara(id) { return LIGA.find(l => l.para === id && !l.extra); }
  salaEm(x, y) { return this.salas.find(s => { const q = SALA[s.id]; return s.prog >= 1 && Math.abs(x - q.x) < q.rx && y > q.piso - .6 && y < q.y + q.ry; }); }
  salaPerto(x, y) { let m, d = 1e9; for (const s of this.salas) if (s.prog >= 1) { const q = SALA[s.id], k = Math.hypot(x - q.x, (y - q.y) * 1.3); if (k < d) { d = k; m = s; } } return m; }

  superficie() {
    const g = new THREE.PlaneGeometry(230, 70, 96, 30); g.rotateX(-Math.PI / 2); g.translate(0, 0, -35); const p = g.attributes.position, t = new Float32Array(p.count * 3), y = (x, z) => .25 + (nuvem(x * .07, z * .07) - .42) * 5 * suave(-1, -14, z);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, y(x, z)); t[i * 3 + 1] = this.lugar === 'parquinho' ? suave(-8, -10, z) * suave(4, 7, x) : 0; t[i * 3 + 2] = suave(-2.5, 0, z) * .8; } g.setAttribute('aTipo', new THREE.BufferAttribute(t, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, materialChao()); o.receiveShadow = true; this.cena.add(o);
    const r = this.r, pts = []; for (let i = 0; i < (this.leve ? 1500 : 3600); i++) { const x = (r() - .5) * 120, z = -.15 - Math.pow(r(), 1.8) * 40; if (Math.abs(x - ENTRADA.x) < 2.2 && z > -4) continue; if (this.lugar === 'parquinho' && x > 5 && z < -9) continue; pts.push([x, y(x, z), z, 1 + r() * 2.2 + Math.min(2, -z * .1)]); } grama(this.cena, pts, r, .16);
    const m = new Molde(), f = new Molde(), l = new Molde();
    for (let i = 0; i < 22; i++) { const x = (r() - .5) * 76, z = -.8 - r() * 13; if (Math.abs(x - ENTRADA.x) > 3) flor(l, x, z, y(x, z), 1.8 + r() * 2.6, ['#ff7fa6', '#ffffff', '#ffc93f', '#b58cf0'][i % 4], '#e9a92a', .6 + r() * .4); }
    for (let i = 0; i < 20; i++) { const a = r() * Math.PI, d = 1.5 + r(); pedra(m, ENTRADA.x + Math.cos(a) * d * 1.1, -Math.sin(a) * d - .2, y(ENTRADA.x, -1), .22 + r() * .3, i); }
    if (this.lugar === 'floresta') { for (const [x, z, R, s] of [[-20, -16, 4.4, 1], [30, -24, 5.5, 2], [0, -40, 6, 3], [-44, -34, 6, 4], [54, -42, 6, 5]]) arvore(m, f, x, z, y(x, z), R, 40, s); for (const [x, z, t] of [[-9, -6, 3], [-6.5, -7.5, 2], [19, -7, 3.6]]) cogumelo(m, x, z, y(x, z), t); }
    if (this.lugar === 'casa') { const c = (p, e, k) => m.junta(formas.cubo(), { pos: p, esc: e, cor: k }); for (let i = 0; i < 10; i++) c([-10, 3 + i * 5.2, -52 - (i % 2) * .05], [120, 5, 3], mix('#f1d9a8', '#fff1d0', i / 9)); c([-24, 17, -50], [18, 34, 2], '#a2532f'); c([-24, 17, -49.6], [15, 31, 2], '#c76e42'); m.bola([-18.4, 16, -48], 1, '#f2c14b'); c([14, 22, -50], [24, 18, 2], '#ffffff'); c([14, 22, -49.4], [21, 15, 1.4], '#9ed3ea'); c([14, 22, -48.8], [1, 15, 1], '#ffffff'); c([14, 22, -48.8], [21, 1, 1], '#ffffff'); for (const x of [-4, 34]) { m.junta(formas.tubo(1, .75, 26), { pos: [x, 3.4, -26], esc: [4.2, 6.4, 4.2], cor: '#d9704a' }); for (let i = 0; i < 7; i++) flor(l, x + Math.sin(i * 2.3) * 2.4, -26 + Math.cos(i * 2.3) * 2.4, 6.4, 4 + r() * 4, ['#ff6f91', '#ffd04a', '#ffffff'][i % 3], '#a8622a', 1.6); } }
    if (this.lugar === 'parquinho') { const c = (p, e, k, q = [0, 0, 0]) => m.junta(formas.cubo(), { pos: p, esc: e, cor: k, rot: q }); for (const s of [-1, 1]) { m.cano([[-28 + s * 2.6, 23, -34], [-16 + s * 0, 22, -34 + s * 2.6], [-2, 5, -32 + s * 2.6], [4, 3, -32 + s * 2.6]], .5, .5, '#f5b52e', { seg: 16 }); m.cano([[-26, 0, -34 + s * 2.8], [-26, 30, -34 + s * 2.8]], .6, .6, '#3f9ed8', { seg: 2 }); } c([-9, 13, -33], [22, .5, 4.8], '#e8574a', [0, 0, -.87]); c([-22, 22, -34], [9, .8, 5.4], '#62b858'); m.junta(formas.tubo(1, .74, 30), { pos: [20, 3.4, -17], esc: [3.6, 6.4, 3.6], cor: '#e8574a' }); m.junta(formas.rosca(.09, 8, 30), { pos: [20, 6.6, -17], rot: [Math.PI / 2, 0, 0], esc: [3.7, 3.7, 5], cor: '#ffffff' }); m.junta(formas.bola(30, 22), { pos: [34, 6, -28], esc: 6, cor: (a, b, k) => ['#e8574a', '#ffffff', '#3f9ed8', '#ffffff', '#f5b52e', '#ffffff'][Math.floor((Math.atan2(a, k) / TAU + .5) * 5.999)] }); for (const [x, h] of [[11, 3.4], [14.5, 2.4]]) m.junta(formas.tubo(1.15, 1, 22), { pos: [x + 16, h / 2, -12], esc: [1.6, h, 1.6], cor: '#e8c88a' }); for (const q of [-1, 1]) { m.cano([[52 + q * 12, 34, -46], [52 + q * 14, 0, -40]], .8, .8, '#8a5fd0', { seg: 2 }); } m.cano([[38, 34, -46], [66, 34, -46]], .8, .8, '#8a5fd0', { seg: 2 }); }
    if (this.lugar !== 'floresta') for (let i = 0; i < 12; i++) { const x = -88 + i * 16, z = -62, R = 11 + r() * 5; for (let k = 0; k < 40; k++) { const b = r() * TAU, c = r() * 1.5; f.junta(formas.folha(.2, .3, 4, .48), { pos: [x + Math.sin(c) * Math.sin(b) * R, Math.cos(c) * R, z + Math.sin(c) * Math.cos(b) * R], rot: [c - .6, b, 0], esc: R * .55, cor: ['#ffffff', '#b9c9a0', '#dfe8c8'][k % 3] }); } }
    for (const [k, mt] of [[m, MAT.mundo], [f, MAT.folhagem], [l, MAT.dois]]) if (k.i.length) { const o = new THREE.Mesh(k.geometria(false), mt); o.castShadow = o.receiveShadow = true; this.cena.add(o); if (k === l) this.malhaFlores = o; }
  }
  recheio() { // raízes, pedras e tesouros esquecidos na terra
    const m = new Molde(), r = this.r, longe = (x, y, d) => PLANTA.every(s => Math.abs(x - s.x) > s.rx + d || Math.abs(y - s.y) > s.ry + d) && LIGA.every(l => l.pts.every(p => Math.hypot(p[0] - x, p[1] - y) > d + 1.2));
    for (let i = 0; i < 150; i++) { const x = (r() - .5) * 104, y = -1.5 - r() * 54, t = .25 + r() * r() * 1.3; if (longe(x, y, t)) m.junta(formas.pedra(i % 8 + 1), { pos: [x, y, .05], rot: [0, 0, i], esc: [t, t * .75, t * .55], cor: (a, b) => mix(['#7b7f88', '#9a8470', '#8a6f78'][i % 3], '#d9d2c5', b * .4 + .35) }); }
    for (let i = 0; i < 26; i++) { const x = -38 + i * 3.05 + r() * 1.5; if (Math.abs(x - ENTRADA.x) < 1.8) continue; const L = 1.5 + r() * 3.6; let p = [[x, .3, .1]], k = x; for (let j = 1; j <= 5; j++) { k += (r() - .5) * 1.1; p.push([k, .3 - L * j / 5, .22 + (r() - .5) * .15]); } m.cano(p, .13, .02, '#a07a52', { seg: 14, lados: 6 }); if (r() > .4) m.cano([p[2], [p[2][0] + .7, p[2][1] - .7, .2], [p[2][0] + .9, p[2][1] - 1.7, .2]], .06, .015, '#b08a60', { seg: 7, lados: 5 }); }
    const T = [[-30, -8], [31, -9], [7.4, -26.5], [-22, -30.4], [29.4, -37.4]]; // tampinha, osso, botão, chave, concha
    m.junta(formas.tubo(1, 1, 24), { pos: [T[0][0], T[0][1], .1], rot: [Math.PI / 2, 0, 0], esc: [1.5, .4, 1.5], cor: '#d8463c' }); m.junta(formas.rosca(.1, 6, 24), { pos: [T[0][0], T[0][1], .3], esc: 1.45, cor: '#e9e4da' });
    m.cano([[T[1][0] - 1.3, T[1][1] - .5, .15], [T[1][0] + 1.3, T[1][1] + .5, .15]], .26, .26, '#f3ead6', { seg: 3 }); for (const s of [-1, 1]) for (const q of [-1, 1]) m.bola([T[1][0] + s * 1.45 - q * .13, T[1][1] + s * .55 + q * .3, .15], .37, '#f3ead6');
    m.junta(formas.tubo(1, 1, 24), { pos: [T[3][0], T[3][1], .1], rot: [Math.PI / 2, 0, 0], esc: [1, .3, 1], cor: '#4f93c8' }); m.junta(formas.rosca(.13, 8, 24), { pos: [T[3][0], T[3][1], .25], esc: .95, cor: '#7fb8e0' }); for (const [a, b] of [[-.28, -.28], [.28, -.28], [-.28, .28], [.28, .28]]) m.bola([T[3][0] + a, T[3][1] + b, .28], .14, '#1d3b55', { a: 8, b: 6 });
    m.junta(formas.rosca(.2, 8, 24), { pos: [T[4][0] - 1, T[4][1], .15], esc: .7, cor: '#e0a92f' }); m.cano([[T[4][0] - .3, T[4][1], .15], [T[4][0] + 1.6, T[4][1], .15]], .15, .15, '#e0a92f', { seg: 2 }); for (const q of [1, 1.5]) m.cano([[T[4][0] + q, T[4][1], .15], [T[4][0] + q, T[4][1] - .5, .15]], .12, .12, '#e0a92f', { seg: 2 });
    const o = new THREE.Mesh(m.geometria(false), MAT.dentro); o.castShadow = o.receiveShadow = true; this.cena.add(o);
  }

  // coloca os enfeites de cada sala (muda quando a sala é construída ou melhorada)
  arruma(s) {
    const velho = this.enfeites[s.id]; if (velho) { this.cena.remove(velho); velho.traverse(o => o.userData.meu && o.geometry.dispose()); } if (s.prog < 1) return;
    const q = SALA[s.id], g = new THREE.Group(), m = new Molde(), b = new Molde(), d = new Molde(), r = sorteio(q.x * 7 + 99); g.position.set(q.x, q.piso + .12, 0); const n = s.nivel || 1;
    const brilha = (x, z, t, cor = '#8ff0d8', y = 0) => { b.bola([x, y + t * .95, z], [t * .5, t * .36, t * .5], cor); m.cano([[x, y - .1, z], [x + t * .08, y + t * .5, z], [x, y + t * .9, z]], t * .13, t * .1, '#e9dcc4', { seg: 5, lados: 8 }); };
    if (s.tipo === 'salao') { // trono de plantas
      for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; d.junta(formas.folha(.3, .3, 12, .48), { pos: [Math.sin(a) * .4, .55 + (i % 2) * .12, -3 + Math.cos(a) * .3], rot: [.12 - (i % 2) * .22, a, 0], esc: [2.3, 2, 2.5 - (i % 2) * .4], cor: (x, y, z) => (Math.abs(x) < .025 ? '#d9f5a0' : mix(i % 2 ? '#4f9d3e' : '#3b8339', '#a9de66', z)) }); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; d.junta(formas.folha(-.1, .3, 10, .45), { pos: [Math.sin(a) * .3, 1, -3 + Math.cos(a) * .25], rot: [-.12, a, 0], esc: [1.4, 1.2, 1.5], cor: (x, y, z) => mix('#7cc04a', '#d4f08a', z) }); }
      m.bola([0, .4, -3], [1.5, .75, 1.1], '#6d8f3a'); for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; d.junta(formas.folha(-.35, .25, 14, .4), { pos: [Math.sin(a) * 1.7, .6, -4.1], rot: [-1.75, 0, -a * .9], esc: [2, 2.2, 3.3 - Math.abs(i - 2) * .5], cor: (x, y, z) => mix('#3f8a3c', '#b8e874', z) }); }
      for (const [x, z, c] of [[-1.8, -2.2, '#ff8fb0'], [1.85, -2.3, '#ffffff'], [-2.3, -3.6, '#ffd04a'], [2.35, -3.5, '#c79bf5']]) flor(d, x, z, .1, .8, c, '#f0a92a', .55); brilha(-4.4, -2.6, 1.3, '#ffd27a'); brilha(-3.9, -1.8, .7, '#ffd27a'); brilha(4.3, -3, 1.2, '#ffd27a'); brilha(3.9, -2, .6, '#ffd27a');
      for (let i = 0; i < 6; i++) { const x = -4 + i * 1.6; d.cano([[x, 5.3 - Math.abs(x) * .25, -2.6], [x + .1, 4.6 - Math.abs(x) * .25, -2.5], [x - .1, 4 - Math.abs(x) * .22 - (i % 2) * .5, -2.5]], .05, .03, '#7a9a4a', { seg: 5, lados: 5 }); d.junta(formas.folha(.2, .3), { pos: [x - .1, 4 - Math.abs(x) * .22 - (i % 2) * .5, -2.5], rot: [1.2, i, 0], esc: .7, cor: '#8fcf5a' }); }
    } else if (s.tipo === 'bercario') {
      const N = n * 3; for (let i = 0; i < N; i++) { const p = lugarOvo(i); m.junta(formas.rosca(.4, 8, 18), { pos: [p[0], .12, p[1]], rot: [Math.PI / 2, 0, i], esc: [.42, .42, .55], cor: (x, y) => mix('#8a7a3a', '#c9b765', .5 + .5 * Math.sin(Math.atan2(x, y) * 9)) }); m.bola([p[0], .04, p[1]], [.4, .1, .4], '#e8dfa0'); } brilha(-3.4, -3.2, 1.2, '#ffa9c0'); brilha(-3.8, -2.3, .6, '#ffa9c0'); brilha(3.5, -3.2, 1, '#ffa9c0');
    } else if (s.tipo === 'despensa') {
      for (const [x, z] of [[-3.4, -3.2], [3.3, -3.1]]) { m.junta(formas.tubo(1, .8, 18), { pos: [x, .55, z], esc: [.75, 1.1, .75], cor: (a, y, c) => mix('#7a5432', '#b5854f', .5 + .5 * Math.sin(Math.atan2(a, c) * 10)) }); m.bola([x, 1.1, z], [.65, .25, .65], '#f2c14b'); } brilha(-2.4, -4, 1, '#ffe08a'); brilha(2.3, -4, .8, '#ffe08a'); for (let i = 1; i < n; i++) m.junta(formas.cubo(), { pos: [0, 1.5 + i * .75, -4.3], esc: [4.4 - i * .8, .15, 1], cor: '#8f6640' });
    } else if (s.tipo === 'dormitorio') {
      for (let i = 0; i < 4 + n; i++) { const x = -3.3 + (i % 5) * 1.65, z = i < 5 ? -3.6 : -1.6; d.junta(formas.folha(-.15, .55, 8, .5), { pos: [x, .16, z - .75], esc: [1.3, 1, 1.6], cor: (a, b, c) => mix('#6fae48', '#b9dd7c', c) }); m.bola([x, .3, z + .42], [.36, .15, .22], i % 2 ? '#fff4e0' : '#ffdfe8'); } brilha(-4, -2.4, .9, '#a9cdff'); brilha(4, -3, 1.1, '#a9cdff');
    } else if (s.tipo === 'jardim') {
      m.bola([0, .02, -2.6], [3.3, .3, 1.5], '#6a7a34'); for (let i = 0; i < 8 + n * 7; i++) { const a = r() * TAU, k = Math.sqrt(r()); brilha(Math.sin(a) * k * 3, -2.6 + Math.cos(a) * k * 1.3, .45 + r() * .8, ['#8ff0d8', '#c9f59a', '#a8d8ff'][i % 3], .1); } for (let i = 0; i < 8; i++) d.junta(formas.folha(.15, .3), { pos: [(r() - .5) * 5, .22, -1.4 - r() * 2.4], rot: [0, r() * TAU, 0], esc: .8, cor: '#7cb84a' });
    } else if (s.tipo === 'quartel') {
      for (const x of [-2.3, 2.3]) { m.cano([[x, 0, -3], [x, 1.5, -3]], .13, .11, '#8a6238', { seg: 2 }); m.junta(formas.tubo(1, 1, 24), { pos: [x, 1.6, -2.9], rot: [Math.PI / 2, 0, 0], esc: [.72, .14, .72], cor: '#f5ead0' }); m.junta(formas.tubo(1, 1, 24), { pos: [x, 1.6, -2.8], rot: [Math.PI / 2, 0, 0], esc: [.48, .1, .48], cor: '#e5574a' }); m.bola([x, 1.6, -2.7], .18, '#f5ead0'); } for (let i = 0; i < 1 + n; i++) { m.junta(formas.bola(18, 10), { pos: [-.9 + i * .75, .5, -4], rot: [.2, 0, 0], esc: [.34, .5, .12], cor: (x, y) => (Math.abs(x) < .2 ? '#f0d08a' : '#8a5f38') }); m.cano([[-.6 + i * .75, 0, -4.2], [-.55 + i * .75, 2, -4.4]], .07, .01, '#b3563a', { seg: 3 }); } brilha(-3.6, -3, 1, '#ffb27a'); brilha(3.6, -3, .8, '#ffb27a');
    } else { brilha(-q.rx * .62, -3, .7, '#bfe9c8'); for (let i = 0; i < 7; i++) m.junta(formas.pedra(i + 1), { pos: [(r() - .5) * q.rx, .1, -1 - r() * 3], esc: .12 + r() * .2, cor: '#a58a6c' }); }
    for (const [k, mt] of [[m, MAT.dentro], [b, MAT.luz], [d, MAT.dentroDois]]) if (k.i.length) { const o = new THREE.Mesh(k.geometria(false), mt); o.userData.meu = true; o.castShadow = mt !== MAT.luz; o.receiveShadow = true; g.add(o); }
    this.cena.add(g); this.enfeites[s.id] = g; if (s.tipo === 'despensa') { s.pilha = null; g.userData.pilha = []; for (let i = 0; i < 26; i++) { const c = novaCoisa(this.migalha || 'migalha'); const k = Math.sqrt((i + .5) / 26), a = i * 2.4; c.scale.setScalar(.75 + (i % 3) * .12); c.position.set(Math.sin(a) * k * 2.1, i < 14 ? 0 : i < 22 ? .55 : 1.05, -2.7 + Math.cos(a) * k * 1.1 * (i < 14 ? 1 : .6)); if (i >= 14) c.position.x *= .55; c.rotation.y = i; c.visible = false; g.add(c); g.userData.pilha.push(c); } }
  }
  mostraComida(frac) { for (const s of this.salas) { const p = this.enfeites[s.id]?.userData.pilha; if (p) p.forEach((c, i) => { c.visible = i / p.length < frac; }); } }
  segue(alvo, camera) { this.sol.target.position.set(alvo.x, alvo.y, -2); this.sol.position.set(alvo.x - 13, alvo.y + 24, 34); this.ceu.position.copy(camera.position); }
}
export function lugarOvo(i) { return [-2.4 + (i % 3) * 2.4 + (Math.floor(i / 3) % 2) * .7, -1.5 - Math.floor(i / 3) * 1.15]; }
