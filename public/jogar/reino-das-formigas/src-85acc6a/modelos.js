// Os modelos 3D das formigas, dos bichos, dos itens e das comidas. Tudo é feito por código.
// Todos olham para +Z, com os pés no chão (y = 0). Uma formiga tem mais ou menos 1,8 de comprimento.
import * as THREE from '../vendor/three/three.min.js';
import { Molde, formas, PERNA, ANTENA, PINCA, ASA, ONDA, RABO, materialBicho, MAT } from './molde.js';
import { TAU, sorteio } from './util.js';

const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mix = (a, b, t) => '#' + _c1.set(a).lerp(_c2.set(b), t < 0 ? 0 : t > 1 ? 1 : t).getHexString();
const claroEmCima = (cor, claro) => (x, y) => mix(cor, claro, y * .5 + .35);
const listras = (a, b, n = 3, fino = .3) => (x, y, z) => (Math.abs(((z * .5 + .5) * n) % 1 - .5) < fino / 2 + .001 ? b : mix(a, '#ffffff', Math.max(0, y) * .12));

function olho(m, x, y, z, r, iris = '#1a1210') {
  m.bola([x, y, z], r, iris, { a: 14, b: 10 });
  const s = Math.sign(x) || 1;
  m.bola([x + s * r * .32, y + r * .5, z + r * .62], r * .36, '#ffffff', { a: 8, b: 6 });
  m.bola([x + s * r * .62, y - r * .15, z + r * .66], r * .16, '#ffffff', { a: 6, b: 5 });
}
function perna(m, lado, z, y, { alto = .62, longe = .95, abre = 0, gros = .055, cor = '#3a1f14', pe = 0, x = .16, fase = 0, tipo = PERNA } = {}) {
  const s = lado, p0 = [s * x, y, z], p1 = [s * (x + longe * .42), alto, z + abre * .45], p2 = [s * (x + longe * .82), alto * .3, z + abre * .85], p3 = [s * (x + longe), .02 + pe, z + abre * 1.02 + .06];
  m.cano([p0, p1, p2, p3], 0, 0, cor, { seg: 9, lados: 6, anim: tipo, pivo: p0, fase, meio: t => gros * (1.25 - .85 * t + .25 * Math.max(0, 1 - Math.abs(t - .35) * 8)) });
}

// ---------- formigas ----------
const VISUAL = {
  operaria: { cor: '#a4522a', claro: '#d98a4e', perna: '#5e2c17', cab: 1, abd: 1, per: 1, ant: 1, pin: 1 },
  coletora: { cor: '#c5702a', claro: '#f0ab54', perna: '#6f3a15', cab: .95, abd: 1.02, per: 1.05, ant: 1, pin: .85, cesta: true },
  soldado: { cor: '#7c2424', claro: '#c5504a', perna: '#471313', cab: 1.5, abd: 1, per: 1.05, ant: .85, pin: 2.1, capacete: true },
  exploradora: { cor: '#2f5f74', claro: '#6cb0c4', perna: '#1c3b49', cab: .9, abd: .82, per: 1.42, ant: 1.6, pin: .8, lenco: true },
  escavadora: { cor: '#6b5a45', claro: '#a9926f', perna: '#3f3324', cab: 1.15, abd: 1, per: .92, ant: .8, pin: 1.4, pas: true },
  baba: { cor: '#e0b48c', claro: '#fbe6cd', perna: '#a5714a', cab: 1.02, abd: 1.12, per: .95, ant: 1, pin: .7, flor: true },
  rainha: { cor: '#8a3518', claro: '#e08a43', perna: '#54200f', cab: 1.12, abd: 1.75, per: 1.15, ant: 1.15, pin: .9, coroa: true },
};
function formiga(tipo) {
  const v = VISUAL[tipo], m = new Molde(), y = .5 * (v.per > 1.3 ? 1.22 : 1), cc = claroEmCima(v.cor, v.claro);
  m.bola([0, y, .1], [.2, .21, .3], cc); m.bola([0, y + .05, -.1], [.17, .17, .2], cc);
  m.bola([0, y - .02, -.33], [.085, .1, .1], v.cor); m.bola([0, y, -.45], [.095, .13, .08], v.cor);
  // abdômen listradinho
  const a = v.abd, za = -.5 - .4 * a, faixa = tipo === 'rainha' ? '#ffcf5a' : v.claro;
  m.bola([0, y + .05 + (a - 1) * .1, za], [.34 * Math.sqrt(a), .32 * Math.sqrt(a), .47 * a], listras(v.cor, faixa, tipo === 'rainha' ? 5 : 3.5, .2), { a: 24, b: 28, anim: RABO, pivo: [0, y, -.45] });
  // cabeça
  const c = v.cab, zc = .4 + .26 * c, yc = y + .1 + (c - 1) * .1;
  m.bola([0, yc, zc], [.3 * c, .27 * c, .3 * c], cc, { a: 24, b: 18 });
  for (const s of [-1, 1]) {
    const ro = tipo === 'soldado' ? .115 : .125;
    olho(m, s * .2 * c, yc + .07 * c, zc + .17 * c, ro);
    m.bola([s * .19 * c, yc - .08 * c, zc + .225 * c], [.05, .035, .03], '#f2917a', { a: 8, b: 6 });
    const pb = [s * .1 * c, yc + .2 * c, zc + .12 * c], L = v.ant;
    m.cano([pb, [s * .2 * c, yc + .2 * c + .3 * L, zc + .15 * c + .1 * L], [s * .32 * c, yc + .2 * c + .3 * L, zc + .15 * c + .45 * L], [s * .36 * c, yc + .12 * c + .24 * L, zc + .15 * c + .72 * L]], .03, .026, v.perna, { anim: ANTENA, fase: s, seg: 9, lados: 6 });
    m.bola([s * .36 * c, yc + .12 * c + .24 * L, zc + .15 * c + .73 * L], .05, v.claro, { a: 8, b: 6, anim: ANTENA, fase: s, pivo: pb });
    const q = v.pin, pp = [s * .1 * c, yc - .13 * c, zc + .24 * c];
    m.cano([pp, [s * (.12 * c + .07 * q), yc - .15 * c, zc + .24 * c + .13 * q], [s * .02, yc - .16 * c, zc + .24 * c + .23 * q]], .05 * Math.sqrt(q), .014, tipo === 'soldado' ? '#2a0d0d' : v.perna, { anim: PINCA, fase: -s, seg: 6, lados: 6 });
    [[.2, .75, 0], [.02, .05, Math.PI], [-.14, -.8, 0]].forEach(([z, ab], k) =>
      perna(m, s, z, y - .05, { alto: .6 * v.per + (v.per > 1.3 ? .06 : 0), longe: .82 * v.per, abre: ab * .8 * v.per, cor: v.perna, fase: (k % 2 ? Math.PI : 0) + (s > 0 ? Math.PI : 0), gros: v.pas && !k ? .08 : .052 }));
  }
  // sorriso
  m.cano([[-.07 * c, yc - .09 * c, zc + .285 * c], [0, yc - .115 * c, zc + .3 * c], [.07 * c, yc - .09 * c, zc + .285 * c]], .013, .013, '#3a1510', { seg: 5, lados: 5 });
  if (v.cesta) {
    m.junta(formas.tubo(.27, .2, 16, true), { pos: [0, y + .32, .02], esc: [1, .28, 1], cor: (px, py, pz) => (Math.sin(Math.atan2(px, pz) * 8) * py > 0 ? '#d9b36a' : '#b98d45') });
    m.junta(formas.rosca(.14, 6, 20), { pos: [0, y + .46, .02], rot: [Math.PI / 2, 0, 0], esc: .27, cor: '#a77a35' });
    m.bola([0, y + .3, .02], [.24, .1, .24], '#7fb54a'); m.bola([.08, y + .43, .05], .1, '#e8533f'); m.bola([-.09, y + .42, -.03], .09, '#f4c04b');
  }
  if (v.capacete) {
    m.junta(formas.bola(20, 12), { pos: [0, yc + .1, zc - .04], esc: [.41, .4, .4], cor: (x, yy, z) => (yy < .1 ? '#8a6a3f' : Math.abs(x) < .12 ? '#e9c987' : '#b08a55') });
    m.junta(formas.cone(8), { pos: [0, yc + .56, zc - .08], esc: [.07, .22, .07], cor: '#f3ead2' });
  }
  if (v.lenco) { m.junta(formas.rosca(.3, 8, 18), { pos: [0, y + .06, .33], rot: [.25, 0, 0], esc: [.17, .17, .2], cor: '#f2b632' }); m.junta(formas.cone(6), { pos: [.13, y + .12, .2], rot: [-1.2, .5, 0], esc: [.07, .24, .04], cor: '#e79a1c' }); }
  if (v.pas) for (const s of [-1, 1]) { const p0 = [s * .16, y - .05, .2]; m.bola([s * .98, .12, .86], [.13, .05, .2], '#d9c7a0', { anim: PERNA, pivo: p0, fase: s > 0 ? Math.PI : 0 }); }
  if (v.flor) florzinha(m, [.17, yc + .27, zc - .02], .1, '#ff8fb0', '#ffd34d');
  if (v.coroa) {
    m.junta(formas.tubo(.2, .17, 20, true), { pos: [0, yc + .33, zc - .06], esc: [1, .13, 1], cor: '#f5b921' });
    m.junta(formas.tubo(.17, .15, 20), { pos: [0, yc + .3, zc - .06], esc: [1, .08, 1], cor: '#c93d4e' });
    for (let i = 0; i < 7; i++) { const t = i / 7 * TAU; m.junta(formas.cone(6), { pos: [Math.sin(t) * .19, yc + .45, zc - .06 + Math.cos(t) * .19], esc: [.055, .16, .055], cor: '#ffd048' }); m.bola([Math.sin(t) * .195, yc + .54, zc - .06 + Math.cos(t) * .195], .034, i % 2 ? '#ff6f7d' : '#7fe0d0', { a: 8, b: 6 }); }
    // capinha de folha
    for (const s of [-1, 0, 1]) m.junta(formas.folha(.12, .2), { pos: [s * .1, y + .27, .12], rot: [.1, Math.PI + s * .5, 0], esc: [.62, .8, .78], cor: (x, yy, z) => mix('#4f9a3a', '#a7dc68', Math.abs(x) * 2) });
  }
  return m.geometria();
}
function florzinha(m, p, r, petala, miolo, n = 6, opc = {}) {
  for (let i = 0; i < n; i++) { const t = i / n * TAU; m.bola([p[0] + Math.sin(t) * r * .85, p[1], p[2] + Math.cos(t) * r * .85], [r * .55, r * .22, r * .55], petala, { a: 8, b: 6, ...opc }); }
  m.bola([p[0], p[1] + r * .15, p[2]], [r * .42, r * .3, r * .42], miolo, { a: 8, b: 6, ...opc });
}

// ---------- bichos ----------
const seis = (m, y, o, zs = [.45, .05, -.35]) => { for (const s of [-1, 1]) zs.forEach((z, k) => perna(m, s, z, y, { abre: [.5, 0, -.55][k] * (o.ab || 1), fase: (k % 2 ? Math.PI : 0) + (s > 0 ? Math.PI : 0), ...o })); };
const FEITO = {
  pulgao(m) {
    m.bola([0, .55, -.25], [.52, .5, .72], (x, y, z) => mix('#6fbf4a', '#c9ef8e', y * .5 + .4), { a: 24, b: 18 }); m.bola([0, .5, .5], [.3, .29, .28], '#8fd460');
    for (const s of [-1, 1]) { olho(m, s * .19, .58, .66, .13, '#33203f'); m.cano([[s * .1, .72, .6], [s * .3, 1.02, .7], [s * .42, .95, 1.1]], .03, .02, '#3f7a30', { anim: ANTENA, fase: s }); m.cano([[s * .28, .85, -.6], [s * .36, 1.05, -.78], [s * .38, 1.16, -.95]], .05, .035, '#3f7a30'); }
    m.bola([0, .78, -.7], [.1, .06, .1], '#e6ffb8'); seis(m, .42, { cor: '#4f8f3a', longe: .55, alto: .45, gros: .045, x: .28 });
  },
  larva(m) {
    for (let i = 0; i < 8; i++) { const t = i / 7, r = .46 * Math.sin(.6 + t * 2.1) + .08; m.bola([0, r * .95, .95 - t * 2], [r, r, r * .72], (x, y) => mix('#e9d9b0', '#fff8e2', y * .5 + .5), { anim: ONDA, pivo: [0, r, .95 - t * 2], a: 18, b: 12 }); }
    m.bola([0, .5, 1.22], [.32, .32, .27], '#d98b45'); for (const s of [-1, 1]) { olho(m, s * .16, .58, 1.4, .1); m.cano([[s * .1, .38, 1.4], [s * .17, .34, 1.58], [s * .03, .33, 1.66]], .05, .02, '#6b3514', { anim: PINCA, fase: -s }); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) perna(m, s, .8 - k * .28, .3, { alto: .3, longe: .3, gros: .045, cor: '#c98a4d', fase: k * 2 + s, x: .3 });
  },
  tatuzinho(m) {
    for (let i = 0; i < 9; i++) { const t = i / 8, r = .35 + .33 * Math.sin(Math.PI * (t * .85 + .1)); m.bola([0, .32, .78 - t * 1.55], [r * 1.05, r * 1.02, .19], (x, y) => mix('#56657a', '#a9bccd', y * .7 + .2), { a: 20, b: 10 }); }
    m.bola([0, .36, .92], [.34, .3, .22], '#77889c'); for (const s of [-1, 1]) { olho(m, s * .2, .44, 1.05, .1); m.cano([[s * .12, .4, 1.1], [s * .4, .55, 1.35], [s * .55, .3, 1.6]], .035, .02, '#3d4a5a', { anim: ANTENA, fase: s }); for (let k = 0; k < 6; k++) perna(m, s, .6 - k * .24, .25, { alto: .25, longe: .34, x: .45, gros: .04, cor: '#46525f', fase: k * 1.1 + (s > 0 ? Math.PI : 0) }); }
  },
  minhoca(m) {
    for (let i = 0; i < 16; i++) { const t = i / 15, z = 1.6 - t * 3.4, r = .34 * (t < .12 ? .65 + t * 3 : 1 - Math.max(0, t - .7) * 2.2); m.bola([0, r + .02, z], [r, r, .2], i > 3 && i < 7 ? '#f7a59a' : (x, y) => mix('#c9685f', '#f2a497', y * .5 + .4), { anim: ONDA, pivo: [0, r, z], a: 16, b: 10 }); }
    for (const s of [-1, 1]) m.bola([s * .15, .36, 1.7], .09, '#1a1210', { anim: ONDA, pivo: [0, .3, 1.6] });
    for (const s of [-1, 1]) m.bola([s * .17, .41, 1.76], .035, '#ffffff', { anim: ONDA, pivo: [0, .3, 1.6], a: 6, b: 5 });
  },
  caracol(m) {
    m.bola([0, .2, .05], [.42, .22, 1.5], (x, y) => mix('#b3966a', '#ead4a4', y * .5 + .4)); m.bola([0, .5, 1.12], [.3, .42, .34], '#dcc08c');
    for (const s of [-1, 1]) { m.cano([[s * .14, .8, 1.2], [s * .24, 1.15, 1.32], [s * .28, 1.38, 1.4]], .06, .045, '#dcc08c', { anim: ANTENA, fase: s }); m.bola([s * .28, 1.45, 1.42], .12, '#fff', { anim: ANTENA, fase: s, pivo: [s * .14, .8, 1.2] }); m.bola([s * .29, 1.46, 1.51], .065, '#1a1210', { anim: ANTENA, fase: s, pivo: [s * .14, .8, 1.2] }); }
    const pts = [], N = 40; for (let i = 0; i <= N; i++) { const t = i / N, a = -.9 + t * 13, r = .86 * Math.pow(1 - t, .85); pts.push([.0 + t * .46, 1.02 + Math.sin(a) * r, -.35 + Math.cos(a) * r]); }
    for (const s of [-1, 1]) m.junta(formas.cano(pts, .42, .05, 70, 12), { esc: [s, 1, 1], cor: (x, y, z) => mix('#b5502f', '#f7c06a', .5 + .5 * Math.sin(Math.atan2(y - 1.02, z + .35) * 7)) });
  },
  gafanhoto(m) {
    m.bola([0, .75, -.6], [.27, .3, 1.15], (x, y) => mix('#5f9a35', '#b7e069', y * .5 + .4)); m.bola([0, .85, .45], [.33, .36, .42], '#79b843'); m.bola([0, .98, .98], [.26, .36, .27], '#9ad257');
    for (const s of [-1, 1]) {
      olho(m, s * .22, 1.12, 1.05, .15, '#5a2b1a'); m.cano([[s * .08, 1.3, 1.1], [s * .25, 1.8, 1.3], [s * .4, 1.9, 1.95]], .03, .015, '#4a7528', { anim: ANTENA, fase: s });
      m.junta(formas.bola(12, 10), { pos: [s * .17, .98, -.6], rot: [-.08, 0, s * .4], esc: [.06, .22, 1.25], cor: '#4f8a2e' });
      m.cano([[s * .3, .75, .05], [s * .55, 1.35, -.7], [s * .62, 1.75, -1.35]], .16, .07, '#8fc94f', { anim: PERNA, fase: s, pivo: [s * .3, .75, .05] }); m.cano([[s * .62, 1.75, -1.35], [s * .72, .8, -1.15], [s * .75, .05, -.9]], .06, .04, '#c9693a', { anim: PERNA, fase: s, pivo: [s * .3, .75, .05] });
      perna(m, s, .7, .7, { alto: .65, longe: .6, abre: .4, cor: '#6aa33a', x: .24, fase: s }); perna(m, s, .35, .7, { alto: .65, longe: .7, abre: 0, cor: '#6aa33a', x: .24, fase: -s });
    }
  },
  besouro(m) {
    m.bola([0, .72, -.4], [.72, .62, .98], (x, y, z) => (Math.abs(x) < .035 && y > 0 ? '#0d2b33' : mix('#0f5a63', '#46d3b4', y * .6 + z * .15 + .15)), { a: 32, b: 22 }); m.bola([0, .7, .58], [.56, .48, .4], (x, y) => mix('#123f58', '#3aa0b5', y * .5 + .3)); m.bola([0, .55, 1], [.32, .28, .3], '#16394a');
    m.cano([[0, .72, 1.15], [0, 1.05, 1.6], [0, 1.6, 1.72]], .15, .04, '#20303a'); m.cano([[0, 1.05, .8], [0, 1.4, 1.02], [0, 1.6, 1.25]], .11, .03, '#20303a');
    for (const s of [-1, 1]) { olho(m, s * .27, .64, 1.12, .11); m.cano([[s * .15, .5, 1.25], [s * .4, .6, 1.5], [s * .52, .75, 1.6]], .04, .06, '#c9742f', { anim: ANTENA, fase: s }); }
    seis(m, .5, { cor: '#142b33', longe: .75, alto: .66, gros: .085, x: .5, ab: 1.3 });
  },
  centopeia(m) {
    for (let i = 0; i < 13; i++) { const z = 1.55 - i * .27, r = .33 - Math.max(0, i - 8) * .03, pv = [0, .4, z], f = i * .7;
      m.bola([0, .42, z], [r, r * .72, .2], (x, y) => mix(i % 2 ? '#b8451f' : '#d9652c', '#ffb066', y * .5 + .2), { anim: ONDA, pivo: pv, a: 16, b: 10 });
      for (const s of [-1, 1]) perna(m, s, z, .36, { alto: .42, longe: .5, x: .25, gros: .04, cor: '#f4b942', fase: f + (s > 0 ? Math.PI : 0), abre: -.12 }); }
    m.bola([0, .46, 1.85], [.36, .29, .32], '#8f2f18'); for (const s of [-1, 1]) { olho(m, s * .22, .58, 2, .115); m.cano([[s * .14, .62, 2.05], [s * .5, .9, 2.4], [s * .8, .8, 2.9]], .04, .02, '#7a2712', { anim: ANTENA, fase: s }); m.cano([[s * .2, .36, 2.05], [s * .3, .3, 2.3], [s * .05, .28, 2.42]], .07, .02, '#3f1208', { anim: PINCA, fase: -s }); m.cano([[s * .1, .4, -1.75], [s * .3, .45, -2.2], [s * .45, .3, -2.6]], .04, .02, '#7a2712'); }
  },
  vespa(m) {
    const Y = 1.15; m.bola([0, Y, .15], [.34, .34, .42], (x, y) => mix('#2b2118', '#6b4a1e', y)); m.bola([0, Y - .12, -.85], [.36, .36, .72], listras('#ffca2e', '#2b2118', 4, .42), { a: 22, b: 30, anim: RABO, pivo: [0, Y, -.25] }); m.bola([0, Y - .02, -.26], .1, '#2b2118'); m.junta(formas.cone(8), { pos: [0, Y - .16, -1.68], rot: [-Math.PI / 2, 0, 0], esc: [.06, .3, .06], cor: '#2b2118', anim: RABO, pivo: [0, Y, -.25] });
    m.bola([0, Y + .02, .75], [.31, .3, .26], '#ffd34d');
    for (const s of [-1, 1]) { olho(m, s * .22, Y + .08, .86, .15, '#241018'); m.cano([[s * .08, Y + .26, .9], [s * .22, Y + .55, 1.05], [s * .4, Y + .5, 1.35]], .035, .025, '#2b2118', { anim: ANTENA, fase: s });
      const pv = [s * .16, Y + .28, .1]; m.junta(formas.folha(0, .04, 8, .3), { pos: pv, rot: [.12, Math.PI - s * 1.0, 0], esc: [1.1, 1, 1.75], cor: '#dff4ff', anim: ASA, fase: s, pivo: pv }); m.junta(formas.folha(0, .04, 8, .3), { pos: pv, rot: [.05, Math.PI - s * .55, 0], esc: [.9, 1, 1.25], cor: '#c6e8fa', anim: ASA, fase: s, pivo: pv });
      [.35, .1, -.12].forEach((z, k) => m.cano([[s * .2, Y - .22, z], [s * .5, Y - .3, z + .1 - k * .15], [s * .42, Y - .85, z - .1 - k * .15]], .045, .025, '#e9a92a', { anim: ANTENA, fase: k + s })); }
  },
  aranha(m) {
    m.bola([0, .95, -.75], [.82, .76, .92], (x, y, z) => (Math.abs(x) < .2 && y > .3 && Math.abs(((z + 1) * 2.4) % 1 - .5) < .22 ? '#ffcf6b' : mix('#4a3366', '#9a78c4', y * .5 + .3)), { a: 30, b: 24, anim: RABO, pivo: [0, .8, .1] }); m.bola([0, .8, .4], [.5, .44, .52], (x, y) => mix('#54397a', '#a484cc', y * .5 + .3));
    for (const s of [-1, 1]) { olho(m, s * .2, 1, .8, .19); olho(m, s * .42, .98, .62, .1); olho(m, s * .12, 1.24, .66, .08); m.cano([[s * .13, .62, .85], [s * .2, .5, 1.1], [s * .08, .34, 1.12]], .09, .025, '#2a1b3d', { anim: PINCA, fase: -s });
      [[.55, 1.15], [.3, .4], [.05, -.35], [-.15, -1.15]].forEach(([z, ab], k) => perna(m, s, z, .75, { alto: 1.35, longe: 1.65, abre: ab, gros: .085, cor: k % 2 ? '#4a3366' : '#3a2852', x: .35, fase: (k % 2 ? Math.PI : 0) + (s > 0 ? Math.PI : 0) })); }
    const r = sorteio(4); for (let i = 0; i < 46; i++) { const a = r() * TAU, b = r() * 1.3, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; m.junta(formas.cone(4), { pos: [n[0] * .85, .95 + n[1] * .78, -.75 + n[2] * .95], rot: [n[2] * 1.2, 0, -n[0] * 1.2], esc: [.025, .2, .025], cor: '#c6a8ea', anim: RABO, pivo: [0, .8, .1] }); }
  },
  escorpiao(m) {
    const A = '#8a5a1f', B = '#e0a24a', cc = (x, y) => mix(A, B, y * .5 + .35);
    for (let i = 0; i < 6; i++) m.bola([0, .55, .5 - i * .3], [.52 - i * .03, .32, .23], cc, { a: 20, b: 12 }); m.bola([0, .56, .85], [.46, .3, .4], cc);
    const cauda = []; for (let i = 0; i < 7; i++) { const a = i / 6 * 2.75; cauda.push([0, .62 + (1 - Math.cos(a)) * 1.02, -1.35 - Math.sin(a) * .8 + i * .05]); } cauda.forEach((p, i) => m.bola(p, .23 - i * .012, cc, { anim: RABO, pivo: [0, .6, -1.2], a: 14, b: 10 })); const u = cauda[6]; m.bola([0, u[1] + .02, u[2] + .22], [.2, .2, .24], '#c96a2a', { anim: RABO, pivo: [0, .6, -1.2] }); m.cano([[0, u[1], u[2] + .4], [0, u[1] - .12, u[2] + .62], [0, u[1] - .36, u[2] + .7]], .1, .02, '#5a2410', { anim: RABO, pivo: [0, .6, -1.2] });
    for (const s of [-1, 1]) { olho(m, s * .16, .84, 1.08, .12); const pv = [s * .38, .55, .95]; m.cano([pv, [s * .95, .6, 1.25], [s * .95, .55, 1.85]], .12, .14, A, { anim: PINCA, fase: -s * .4 }); m.bola([s * .92, .55, 2.1], [.27, .2, .36], cc, { anim: PINCA, fase: -s * .4, pivo: pv });
      for (const k of [-1, 1]) m.cano([[s * .92 + k * .12, .55, 2.35], [s * .92 + k * .22, .55, 2.62], [s * .92 + k * .03, .55, 2.85]], .1, .03, '#6b3a12', { anim: PINCA, fase: -s * .4, pivo: pv });
      [.6, .25, -.1, -.45].forEach((z, k) => perna(m, s, z, .5, { alto: .8, longe: .95, abre: .7 - k * .5, gros: .065, cor: A, x: .4, fase: (k % 2 ? Math.PI : 0) + (s > 0 ? Math.PI : 0) })); }
  },
  louva(m) {
    const cc = (x, y) => mix('#4f9440', '#c4ec84', y * .5 + .4);
    m.bola([0, 1.05, -1.1], [.4, .36, 1.35], cc, { a: 22, b: 18 }); m.cano([[0, 1.15, -.1], [0, 1.75, .5], [0, 2.5, .8]], .24, .17, '#7fc254'); m.junta(formas.bola(20, 14), { pos: [0, 2.72, .95], rot: [.3, 0, 0], esc: [.36, .3, .3], cor: '#9ad768' }); m.junta(formas.cone(10), { pos: [0, 2.52, 1.12], rot: [2.6, 0, 0], esc: [.2, .4, .16], cor: '#9ad768' });
    for (const s of [-1, 1]) { olho(m, s * .33, 2.86, 1.05, .2, '#4a1f3f'); m.cano([[s * .1, 2.98, 1.05], [s * .35, 3.5, 1.25], [s * .6, 3.6, 1.8]], .035, .015, '#3f7a30', { anim: ANTENA, fase: s });
      const pv = [s * .2, 2.1, .75]; m.cano([pv, [s * .5, 1.75, 1.2], [s * .52, 1.35, 1.6]], .11, .13, '#6fb347', { anim: PINCA, fase: -s * .8 }); m.cano([[s * .52, 1.35, 1.6], [s * .5, 2.05, 2.05], [s * .45, 2.4, 2.1]], .13, .09, '#8fd05a', { anim: PINCA, fase: -s * .8, pivo: pv }); m.cano([[s * .45, 2.4, 2.1], [s * .45, 2.1, 2.45], [s * .42, 1.6, 2.4]], .08, .02, '#e8f5b0', { anim: PINCA, fase: -s * .8, pivo: pv });
      m.junta(formas.folha(.05, .2), { pos: [s * .12, 1.42, -.1], rot: [-.1, Math.PI - s * .1, s * .25], esc: [1, .6, 2.3], cor: '#5fae48' }); perna(m, s, -.2, 1, { alto: 1.2, longe: 1.25, abre: .8, gros: .07, cor: '#5fa544', x: .2, fase: s }); perna(m, s, -.6, 1, { alto: 1.25, longe: 1.3, abre: -.9, gros: .07, cor: '#5fa544', x: .2, fase: -s }); }
  },
};

// ---------- itens e comidas ----------
const pedraCor = (a, b) => (x, y) => mix(a, b, y * .5 + .5);
const COISAS = {
  semente(m) { m.junta(formas.bola(20, 16), { pos: [0, .42, 0], rot: [.25, 0, .2], esc: [.36, .3, .55], cor: (x, y, z) => (Math.abs((x * 3.2) % 1) < .22 ? '#f5ead0' : '#3b3431') }); },
  casca(m) { for (let i = 0; i < 3; i++) m.junta(formas.tubo(1, 1, 14, true), { pos: [0, .28 - i * .03, 0], rot: [0, .2 * i, Math.PI / 2], esc: [.5 - i * .06, 1.2 - i * .1, .5 - i * .06], cor: (x, y, z) => mix(i ? '#c08a55' : '#5f3d25', i ? '#e0b27a' : '#8d6340', .5 + .5 * Math.sin(Math.atan2(x, z) * 9 + y * 5)) }); },
  pedrinha(m) { m.junta(formas.pedra(2), { pos: [0, .34, 0], esc: [.5, .38, .44], cor: pedraCor('#7d8794', '#c9d2da') }); m.junta(formas.pedra(5), { pos: [.42, .18, .2], esc: .22, cor: pedraCor('#938a7e', '#d6cdbf') }); },
  mel(m) { m.bola([0, .4, 0], [.4, .4, .4], (x, y) => mix('#e08a12', '#ffd65c', y * .5 + .5)); m.junta(formas.cone(16), { pos: [0, .84, 0], esc: [.3, .55, .3], cor: '#ffc93f' }); m.bola([.14, .55, .28], .09, '#fff6d0'); },
  petala(m) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; m.junta(formas.folha(-.25, .35, 8, .5), { pos: [Math.sin(a) * .06, .3, Math.cos(a) * .06], rot: [-.35, a, 0], esc: [.75, .9, .72], cor: (x, y, z) => mix('#fff0f6', '#ff7fae', z * 1.1) }); } m.bola([0, .36, 0], .13, '#ffd34d'); },
  espinho(m) { m.cano([[0, .1, -.65], [0, .32, -.1], [0, .75, .6]], .2, .01, '#a34a2c', { seg: 12, lados: 10 }); m.bola([0, .1, -.66], [.26, .2, .16], '#6f8a3c'); },
  pena(m) { m.junta(formas.folha(-.3, .3, 12, .3), { pos: [0, .15, -.65], esc: [1.15, 1, 1.4], cor: (x, y, z) => mix('#ffffff', Math.floor(z * 9) % 2 ? '#8fc7e8' : '#b8def2', Math.abs(x) * 3) }); m.cano([[0, .16, -1], [0, .2, -.4], [0, .47, .6]], .035, .012, '#fff7e6'); },
  folha(m) { m.junta(formas.folha(.12, .3, 14, .46), { pos: [0, .16, -.9], rot: [-.08, 0, 0], esc: [1.7, 1.2, 1.9], cor: (x, y, z) => (Math.abs(x) < .018 || Math.abs(((z * 7 + Math.abs(x) * 5) % 1) - .5) < .05 ? '#d3f29a' : mix('#4d9a34', '#8acb4c', z)) }); m.cano([[0, .16, -.88], [.03, .2, -1.15], [.1, .1, -1.4]], .04, .03, '#93b954'); },
  migalha(m) { const r = sorteio(3); for (let i = 0; i < 5; i++) m.junta(formas.pedra(i + 1), { pos: [i ? (r() - .5) * 1.1 : 0, i ? .16 : .36, i ? (r() - .5) * 1.1 : 0], esc: i ? .13 + r() * .12 : [.52, .4, .46], cor: (x, y) => (y < -.2 ? '#b9742f' : mix('#e9b768', '#fff0c9', y * .5 + .5)) }); },
  frutinha(m) { for (const [x, z, r] of [[-.24, 0, .33], [.26, .1, .3], [0, -.32, .28]]) { m.bola([x, r, z], r, (a, y) => mix('#a3152f', '#ff5d63', y * .5 + .4)); m.bola([x + .08, r * 1.6, z + r * .5], r * .16, '#ffd9d9', { a: 6, b: 5 }); m.cano([[x, r * 1.9, z], [x * .4, .95, z * .4], [0, 1.1, 0]], .03, .025, '#5c7f2f'); } m.junta(formas.folha(.2, .3), { pos: [0, 1.05, 0], rot: [0, .6, 0], esc: .6, cor: '#76b843' }); },
  pipoca(m) { const r = sorteio(9); for (let i = 0; i < 9; i++) m.bola([(r() - .5) * .66, .3 + r() * .36, (r() - .5) * .66], .17 + r() * .12, i % 4 === 1 ? '#ffe08a' : '#fffaf0', { a: 10, b: 8 }); m.bola([0, .16, 0], [.24, .14, .24], '#c97a22'); },
  ovo(m) { m.bola([0, .42, 0], [.33, .42, .33], (x, y) => mix('#f3ddc0', '#fffdf6', y * .5 + .5), { a: 22, b: 18 }); m.bola([.12, .62, .22], [.07, .1, .05], '#ffffff', { a: 8, b: 6 }); },
};

const geos = {}, moldeDe = {};
export function geo(nome) {
  if (!geos[nome]) {
    if (VISUAL[nome]) geos[nome] = formiga(nome);
    else { const m = new Molde(); (FEITO[nome] || COISAS[nome])(m); geos[nome] = m.geometria(); moldeDe[nome] = m; }
  }
  geos[nome].userData.fixo = true; return geos[nome];
}
export const ehBicho = n => !!(VISUAL[n] || FEITO[n]);
let matCoisa; const matPorCoisa = {};
export function novaCoisa(nome, sombra = true) {
  matCoisa ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: THREE.DoubleSide });
  if (nome === 'mel') matPorCoisa.mel ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .12, emissive: '#7a4300', emissiveIntensity: .35 });
  if (nome === 'ovo') matPorCoisa.ovo ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, emissive: '#7a5a3a', emissiveIntensity: .3 });
  const o = new THREE.Mesh(geo(nome), matPorCoisa[nome] || matCoisa); o.castShadow = sombra; o.receiveShadow = true; return o;
}
// um bicho pronto para andar: malha + os números que mexem as pernas
export function novoBicho(nome, tam = 1) {
  const mat = materialBicho(['besouro', 'escorpiao', 'soldado', 'rainha'].includes(nome) ? .22 : nome === 'aranha' ? .7 : .38);
  const o = new THREE.Mesh(geo(nome), mat); if (nome === 'vespa' || nome === 'louva') mat.side = THREE.DoubleSide;
  o.castShadow = o.receiveShadow = true; o.scale.setScalar(tam); o.userData.u = mat.userData.u; o.frustumCulled = true; return o;
}
export { mix, florzinha };
