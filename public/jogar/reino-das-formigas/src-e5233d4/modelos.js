// Os modelos 3D das formigas, dos bichos, dos itens e das comidas. Tudo é feito por código.
// Todos olham para +Z, com os pés no chão (y = 0). Uma formiga tem mais ou menos 1,8 de comprimento.
import * as THREE from '../vendor/three/three.min.js';
import { Molde, formas, PERNA, ANTENA, PINCA, ASA, ONDA, RABO, materialBicho, MAT } from './molde.js';
import { TAU, sorteio } from './util.js';

const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mix = (a, b, t) => '#' + _c1.set(a).lerp(_c2.set(b), t < 0 ? 0 : t > 1 ? 1 : t).getHexString();
const claroEmCima = (cor, claro) => (x, y) => mix(cor, claro, y * .5 + .35);
const listras = (a, b, n = 3, fino = .3) => (x, y, z) => (Math.abs(((z * .5 + .5) * n) % 1 - .5) < fino / 2 + .001 ? b : mix(a, '#ffffff', Math.max(0, y) * .12));

// olho de inseto: escuro e brilhante (o brilho vem do reflexo do céu)
function olho(m, x, y, z, r) { m.bola([x * .98, y, z - r * .15], [r * .62, r * .74, r * .7], '#0b0908', { a: 14, b: 10 }); }
function perna(m, lado, z, y, { alto = .62, longe = .95, abre = 0, gros = .055, cor = '#3a1f14', pe = 0, x = .16, fase = 0, tipo = PERNA } = {}) {
  const s = lado, p0 = [s * x, y, z], p1 = [s * (x + longe * .42), alto, z + abre * .45], p2 = [s * (x + longe * .82), alto * .3, z + abre * .85], p3 = [s * (x + longe), .02 + pe, z + abre * 1.02 + .06];
  m.cano([p0, p1, p2, p3], 0, 0, cor, { seg: 9, lados: 6, anim: tipo, pivo: p0, fase, meio: t => gros * (1.25 - .85 * t + .25 * Math.max(0, 1 - Math.abs(t - .35) * 8)) });
}

// ---------- formigas ----------
// Cada tipo tem o corpo de uma formiga de verdade: cintura fina, antena em cotovelo, seis pernas no peito.
const VISUAL = {
  operaria: { cor: '#5b2814', claro: '#8a4524', aneis: '#a8683a', perna: '#4a2010', cab: 1, abd: 1, per: 1, ant: 1, pin: 1 },
  coletora: { cor: '#8f4a1c', claro: '#bf7430', aneis: '#dba055', perna: '#6e3815', cab: 1.02, abd: 1.02, per: 1.08, ant: 1.05, pin: 1.1 },
  soldado: { cor: '#3a120c', claro: '#7a2a18', aneis: '#6a3220', perna: '#2c0f0a', cab: 1.62, abd: .98, per: 1.05, ant: .85, pin: 2 },
  exploradora: { cor: '#17171b', claro: '#34363e', aneis: '#5a5c62', perna: '#121215', cab: .88, abd: .86, per: 1.42, ant: 1.5, pin: .85 },
  escavadora: { cor: '#45331f', claro: '#6f5434', aneis: '#8d7350', perna: '#35271a', cab: 1.22, abd: .96, per: .94, ant: .82, pin: 1.55, terra: true },
  baba: { cor: '#b5803e', claro: '#dcb270', aneis: '#efd6a2', perna: '#94632d', cab: .94, abd: 1.12, per: .92, ant: 1, pin: .75 },
  cortadeira: { cor: '#7a2f14', claro: '#b3562a', aneis: '#e0a070', perna: '#5e2410', cab: 1.32, abd: .92, per: 1.3, ant: 1.1, pin: 2.3 },
  curandeira: { cor: '#6d7f3a', claro: '#a9b868', aneis: '#e8efc0', perna: '#55632c', cab: .95, abd: 1.2, per: .95, ant: 1.2, pin: .7 },
  gigante: { cor: '#1f1512', claro: '#5a3626', aneis: '#c98a4a', perna: '#1a100d', cab: 1.75, abd: 1.35, per: 1.25, ant: .95, pin: 2.2 },
  rival: { cor: '#7c5a48', claro: '#b08a72', aneis: '#d8b89c', perna: '#6a4a3a', cab: 1.2, abd: .98, per: 1.05, ant: .95, pin: 1.5 },
  rainha: { cor: '#46190c', claro: '#7d3417', aneis: '#d09a4e', perna: '#3a140a', cab: 1.08, abd: 1.95, per: 1.12, ant: 1.05, pin: .9, rainha: true },
};
const pelo = (m, p, n, t, cor, o) => m.junta(formas.cone(3), { pos: [p[0] + n[0] * t * .5, p[1] + n[1] * t * .5, p[2] + n[2] * t * .5], rot: [Math.atan2(n[2], n[1]), 0, -Math.asin(Math.max(-1, Math.min(1, n[0])))], esc: [.006, t, .006], cor, ...o });
function pernaF(m, s, z, y, v, abre, k, fase) { // quadril, coxa grossa, canela fina e pé comprido
  const L = v.per, p0 = [s * .1, y - .04, z], alto = (.62 + (L > 1.3 ? .16 : 0)) * (k === 2 ? 1.06 : 1), D = .84 * L * (k === 2 ? 1.18 : 1), a = abre, o = { anim: PERNA, pivo: p0, fase };
  const joelho = [s * (.1 + D * .4), alto, z + a * D * .42], torno = [s * (.1 + D * .82), .14, z + a * D * .86], pe = [s * (.1 + D * 1.08), .015, z + a * D * 1.12 + .03];
  m.bola([s * .11, y - .05, z], [.065, .08, .07], v.cor, { a: 10, b: 8, ...o });
  m.cano([p0, [s * (.1 + D * .19), (y + alto) * .5 + .03, z + a * D * .2], joelho], 0, 0, v.perna, { seg: 8, lados: 7, ...o, meio: t => .026 + .026 * Math.sin(Math.PI * Math.min(1, t * .92 + .1)) });
  m.bola(joelho, .029, v.claro, { a: 7, b: 6, ...o });
  m.cano([joelho, [(joelho[0] + torno[0]) / 2 + s * .02, (joelho[1] + torno[1]) / 2 + .03, (joelho[2] + torno[2]) / 2], torno], 0, 0, (x, yy) => mix(v.claro, v.perna, .5 + yy), { seg: 7, lados: 6, ...o, meio: t => .021 + .01 * Math.sin(Math.PI * t) - .004 * t });
  m.cano([torno, [(torno[0] + pe[0]) / 2, .055, (torno[2] + pe[2]) / 2], pe], .015, .008, v.claro, { seg: 7, lados: 5, ...o, meio: t => .0145 - .006 * t + .003 * Math.sin(t * 25) });
  if (k === 0 || L > 1) for (let i = 1; i < 5; i++) { const t = i / 5; pelo(m, [joelho[0] + (torno[0] - joelho[0]) * t, joelho[1] + (torno[1] - joelho[1]) * t, joelho[2] + (torno[2] - joelho[2]) * t], [s * .75, .25, .6], .06, v.aneis, o); }
}
function formiga(tipo) {
  const v = VISUAL[tipo], m = new Molde(), y = .47 * (v.per > 1.3 ? 1.3 : 1), cc = (x, yy) => mix(v.cor, v.claro, yy * .45 + .4), r = sorteio(tipo.length * 7 + 3), Q = v.rainha ? 1.32 : 1;
  // peito em três partes
  m.bola([0, y + .075 * Q, .19], [.155 * Q, .16 * Q, .19 * Q], cc, { a: 20, b: 16 }); m.bola([0, y + .045 * Q, -.01], [.125 * Q, .135 * Q, .16], cc, { a: 18, b: 14 }); m.bola([0, y + .01, -.17], [.125 * Q, .13 * Q, .17], cc, { a: 18, b: 14 }); m.bola([0, y + .02, .345], [.075, .08, .09], v.cor);
  // cintura: dois nozinhos
  m.cano([[0, y - .03, -.28], [0, y - .035, -.52]], .042, .042, v.cor, { seg: 3, lados: 9 }); m.bola([0, y + .035, -.38], [.075, .115, .05], cc); m.bola([0, y + .005, -.475], [.075, .085, .05], cc);
  // abdômen: placas que se encaixam, com a pele clara aparecendo entre elas
  const a = v.abd, z0 = -.5, C = .78 * a, R = .255 * Math.pow(a, .62), yb = y + .03 + (a - 1) * .1, o = { anim: RABO, pivo: [0, y, -.47] }, N = v.rainha ? 5 : 4, forma = t => R * Math.pow(Math.sin(Math.PI * (.05 + .95 * Math.pow(t, .8))), .62), dentes = t => { const q = (t * N * .97) % 1; return q > .84 ? -.018 * a : .016 * a * q; };
  m.cano([[0, yb, z0], [0, yb + .05 * a, z0 - C * .4], [0, yb - .02, z0 - C]], 0, 0, (x, yy, z) => { const t = (z0 - z) / C, q = (t * N * .97) % 1; return q > .82 && t < .97 ? mix(v.aneis, v.claro, (q - .82) * 2) : mix(v.cor, v.claro, .15 + .6 * Math.max(0, (yy - yb) / R) - q * .12); }, { seg: 44, lados: 24, ...o, meio: t => Math.max(.002, forma(t) + dentes(t)) });
  m.cano([[0, y - .01, -.44], [0, (y + yb) / 2, z0 - .03 * a], [0, yb, z0 - .1 * a]], .05, .07 + .06 * a, cc, { seg: 6, lados: 12, ...o });
  for (let i = 0; i < (v.rainha ? 150 : 90); i++) { const t = .12 + r() * .85, b = (r() - .5) * 4, n = [Math.sin(b), Math.cos(b), -.55], k = forma(t); pelo(m, [n[0] * k, yb + .04 * a * Math.sin(Math.PI * t) + n[1] * k, z0 - C * t], n.map(q => q / 1.14), .055 + r() * .045, v.aneis, o); }
  // cabeça em forma de coração, com testa, mandíbulas dentadas e antenas em cotovelo
  const c = v.cab, zc = .42 + .2 * c, yc = y + .06 + (c - 1) * .06, hc = (x, yy, z) => mix(v.cor, v.claro, .3 + yy * .3 + z * .28);
  m.bola([0, yc, zc], [.215 * c, .175 * c, .235 * c], hc, { a: 24, b: 18 }); for (const s of [-1, 1]) m.bola([s * .095 * c, yc + .015, zc - .1 * c], [.13 * c, .15 * c, .15 * c], hc, { a: 18, b: 14 }); m.bola([0, yc - .035 * c, zc + .16 * c], [.13 * c, .1 * c, .1 * c], hc, { a: 16, b: 12 });
  for (const s of [-1, 1]) {
    m.bola([s * .188 * c, yc + .05 * c, zc + .045 * c], [.036 * Math.sqrt(c), .055 * Math.sqrt(c), .064 * Math.sqrt(c)], '#080706', { a: 14, b: 10 });
    const L = v.ant, pb = [s * .075 * c, yc + .07 * c, zc + .17 * c], cot = [s * (.2 * c + .16 * L), yc + .1 * c + .25 * L, zc + .17 * c + .17 * L], q = { anim: ANTENA, fase: s, pivo: pb }; m.bola(pb, .034 * c, v.claro, { a: 8, b: 6, ...q });
    m.cano([pb, [(pb[0] + cot[0]) / 2 + s * .03, (pb[1] + cot[1]) / 2 + .03, (pb[2] + cot[2]) / 2], cot], .019, .022, v.perna, { seg: 7, lados: 6, ...q }); m.cano([cot, [cot[0] + s * .05 * L, cot[1] - .03 * L, cot[2] + .2 * L], [cot[0] + s * .02 * L, cot[1] - .17 * L, cot[2] + .43 * L]], 0, 0, v.claro, { seg: 20, lados: 6, ...q, meio: t => .017 + .011 * t + .0045 * Math.sin(t * 58) });
    const p = v.pin, pp = [s * .1 * c, yc - .075 * c, zc + .2 * c], w = { anim: PINCA, fase: -s, pivo: pp }, ponta = [s * .012, yc - .1 * c, zc + .24 * c + .2 * p]; m.cano([pp, [s * (.11 * c + .045 * p), yc - .085 * c, zc + .23 * c + .09 * p], ponta], 0, 0, mix(v.cor, '#0c0503', .45), { seg: 9, lados: 8, ...w, meio: t => (.044 * (1 - t) + .008) * Math.sqrt(p) });
    for (let i = 1; i < 4; i++) { const t = .35 + i * .17; m.junta(formas.cone(4), { pos: [s * (.11 * c + .045 * p) * (1 - t) * 1.1, yc - .09 * c, zc + .22 * c + .2 * p * t], rot: [Math.PI / 2, 0, s * 1.1], esc: [.012 * p, .045 * p, .012 * p], cor: '#120805', ...w }); }
    [[.2, .85], [.02, .06], [-.15, -.95]].forEach(([z, ab], k) => pernaF(m, s, z, y, v, ab, k, (k % 2 ? Math.PI : 0) + (s > 0 ? Math.PI : 0)));
    if (v.rainha) { for (const z of [.12, -.04]) m.bola([s * .15, y + .16, z], [.03, .04, .055], '#1d0a05', { a: 8, b: 6 }); } // marcas de onde ficavam as asas
    if (v.terra) for (let i = 0; i < 5; i++) m.junta(formas.pedra(i + 2), { pos: [s * r() * .17 * c, yc + .1 * c - r() * .05, zc - .05 + r() * .22], esc: .018 + r() * .022, cor: ['#8a6f4c', '#6d5436'][i % 2] });
  }
  for (let i = 0; i < 30; i++) { const b = (r() - .5) * 2.4, n = [Math.sin(b), Math.cos(b), .1], z = -.28 + r() * .6; pelo(m, [n[0] * .13 * Q, y + .05 + n[1] * .14 * Q, z], n, .04 + r() * .035, v.aneis); }
  if (!v.rainha) for (const s of [-1, 1]) m.junta(formas.cone(6), { pos: [s * .06, y + .13, -.3], rot: [-1.05, 0, -s * .3], esc: [.02, .11, .02], cor: v.cor });
  for (let i = 0; i < 34; i++) { const b = (r() - .5) * 2.2, z = zc - .12 * c + r() * .26 * c, n = [Math.sin(b), Math.cos(b), .25]; pelo(m, [n[0] * .19 * c, yc + n[1] * .16 * c, z], n, .05, v.aneis); }
  return m.geometria();
}
function florzinha(m, p, r, petala, miolo, n = 6, opc = {}) {
  for (let i = 0; i < n; i++) { const t = i / n * TAU; m.bola([p[0] + Math.sin(t) * r * .85, p[1], p[2] + Math.cos(t) * r * .85], [r * .55, r * .22, r * .55], petala, { a: 8, b: 6, ...opc }); }
  m.bola([p[0], p[1] + r * .15, p[2]], [r * .42, r * .3, r * .42], miolo, { a: 8, b: 6, ...opc });
}

// ---------- bichos ----------
const seis = (m, y, o, zs = [.45, .05, -.35]) => { for (const s of [-1, 1]) zs.forEach((z, k) => perna(m, s, z, y, { abre: [.5, 0, -.55][k] * (o.ab || 1), fase: (k % 2 ? Math.PI : 0) + (s > 0 ? Math.PI : 0), ...o })); };
const FEITO = {
  joaninha(m) {
    m.bola([0, .52, -.1], [.62, .56, .74], (x, y, z) => { if (Math.abs(x) < .035 && y > 0) return '#1a0d0a'; for (const [a, b] of [[.45, .35], [.52, -.25], [.3, -.68], [.2, .72]]) if (Math.hypot(Math.abs(x) - a, z - b) < .17) return '#17100e'; return mix('#a3150f', '#f0402a', y * .6 + .3); }, { a: 40, b: 28 }); m.bola([0, .5, .62], [.4, .34, .26], (x, y, z) => (Math.abs(Math.abs(x) - .6) < .22 && z > 0 ? '#f4ead8' : '#1b1310'), { a: 24, b: 16 }); m.bola([0, .44, .86], [.24, .2, .18], '#1b1310');
    for (const s of [-1, 1]) { olho(m, s * .17, .5, .96, .09); m.cano([[s * .08, .56, .95], [s * .2, .74, 1.1], [s * .3, .7, 1.24]], .022, .03, '#2a1c16', { anim: ANTENA, fase: s }); } seis(m, .32, { cor: '#1c1411', longe: .5, alto: .4, gros: .05, x: .38 });
  },
  tatubola(m) {
    for (let i = 0; i < 10; i++) { const t = i / 9, r = .34 + .36 * Math.sin(Math.PI * (t * .85 + .1)); m.bola([0, .34, .8 - t * 1.6], [r * 1.05, r * 1.05, .19], (x, y) => mix('#7a5230', i % 2 ? '#e0b070' : '#cf9a58', y * .7 + .2), { a: 24, b: 12 }); } m.bola([0, .36, .94], [.34, .3, .22], '#a87444');
    for (const s of [-1, 1]) { olho(m, s * .2, .46, 1.08, .12); m.cano([[s * .12, .42, 1.1], [s * .4, .58, 1.35], [s * .55, .34, 1.6]], .035, .02, '#6b4526', { anim: ANTENA, fase: s }); for (let k = 0; k < 6; k++) perna(m, s, .6 - k * .24, .25, { alto: .25, longe: .34, x: .45, gros: .04, cor: '#7c5533', fase: k * 1.1 + (s > 0 ? Math.PI : 0) }); }
  },
  grilo(m) {
    m.bola([0, .62, -.45], [.3, .3, .95], (x, y, z) => (Math.abs(((z + 1) * 4) % 1 - .5) < .12 ? '#2c1c10' : mix('#4a2f18', '#9a6c3a', y * .5 + .4)), { a: 22, b: 30 }); m.bola([0, .7, .5], [.34, .34, .32], (x, y) => mix('#3f2814', '#8a5e32', y * .5 + .4)); m.bola([0, .74, .88], [.29, .3, .24], (x, y) => mix('#4a2f18', '#a87a44', y * .5 + .4));
    for (const s of [-1, 1]) { olho(m, s * .22, .86, .96, .13); m.cano([[s * .08, .95, 1], [s * .4, 1.5, 1.2], [s * .7, 1.5, .2], [s * .8, 1.2, -.9]], .022, .008, '#6b4726', { anim: ANTENA, fase: s, seg: 14 }); m.junta(formas.bola(14, 10), { pos: [s * .15, .84, -.4], rot: [-.05, 0, s * .4], esc: [.06, .22, .95], cor: '#7a5430' });
      m.cano([[s * .3, .6, .05], [s * .55, 1.15, -.6], [s * .6, 1.45, -1.15]], .17, .06, '#8a5e32', { anim: PERNA, fase: s, pivo: [s * .3, .6, .05] }); m.cano([[s * .6, 1.45, -1.15], [s * .7, .7, -1.05], [s * .74, .04, -.8]], .05, .03, '#5a3a1e', { anim: PERNA, fase: s, pivo: [s * .3, .6, .05] }); perna(m, s, .7, .58, { alto: .55, longe: .55, abre: .4, cor: '#6b4726', x: .22, fase: s }); perna(m, s, .35, .58, { alto: .55, longe: .65, cor: '#6b4726', x: .22, fase: -s }); m.cano([[s * .12, .6, -1.3], [s * .22, .6, -1.75]], .03, .008, '#5a3a1e'); }
  },
  besourao(m) {
    m.bola([0, .74, -.42], [.76, .66, 1], (x, y, z) => (Math.abs(x) < .03 && y > 0 ? '#1c0a04' : mix('#3a1608', '#a8541e', y * .6 + z * .12 + .15)), { a: 36, b: 24 }); m.bola([0, .72, .6], [.6, .52, .42], (x, y) => mix('#2a0f06', '#7a3512', y * .5 + .35)); m.bola([0, .56, 1.02], [.33, .29, .3], '#2a120a');
    m.cano([[0, .7, 1.18], [0, .95, 1.7], [0, 1.5, 1.95], [0, 1.85, 1.8]], .16, .04, '#1c0c06', { seg: 12, lados: 10 }); for (const s of [-1, 1]) { m.cano([[s * .3, 1, .8], [s * .42, 1.3, 1.1], [s * .34, 1.5, 1.4]], .1, .02, '#1c0c06'); olho(m, s * .28, .66, 1.14, .11); m.cano([[s * .15, .5, 1.27], [s * .4, .6, 1.52], [s * .52, .75, 1.62]], .04, .06, '#c9742f', { anim: ANTENA, fase: s }); } seis(m, .5, { cor: '#241008', longe: .78, alto: .68, gros: .095, x: .52, ab: 1.3 });
  },
  abelha(m) {
    const Y = .62, r = sorteio(9); m.bola([0, Y, .15], [.36, .36, .38], (x, y) => mix('#8a5a1c', '#e8b04a', y * .5 + .5)); m.bola([0, Y - .06, -.6], [.38, .37, .6], listras('#f0ae2a', '#241a12', 3.4, .46), { a: 24, b: 30, anim: RABO, pivo: [0, Y, -.2] }); m.bola([0, Y, .62], [.29, .28, .22], '#3a2818');
    for (let i = 0; i < 110; i++) { const a = r() * TAU, b = r() * 1.5, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; pelo(m, [n[0] * .35, Y + n[1] * .35, .15 + n[2] * .37], n, .1 + r() * .06, '#f2cf86'); }
    for (const s of [-1, 1]) { olho(m, s * .2, Y + .05, .7, .16); m.cano([[s * .08, Y + .2, .75], [s * .2, Y + .42, .92], [s * .34, Y + .36, 1.12]], .03, .024, '#241a12', { anim: ANTENA, fase: s }); const pv = [s * .16, Y + .3, .15]; for (const [q, t] of [[1, 1.35], [.5, .95]]) m.junta(formas.folha(0, .04, 8, .34), { pos: pv, rot: [.12, Math.PI - s * q, 0], esc: [.95, 1, t], cor: '#e6f4fb', anim: ASA, fase: s, pivo: pv }); } seis(m, .42, { cor: '#2c1e12', longe: .42, alto: .4, gros: .05, x: .24 });
  },
  aranhinha(m) {
    const r = sorteio(15); m.bola([0, .52, -.55], [.46, .42, .55], (x, y, z) => (y > .3 && Math.abs(Math.abs(x) - .28 - z * .1) < .1 ? '#e8d8b8' : mix('#3a3a44', '#7c7c8a', y * .5 + .4)), { a: 26, b: 20 }); m.bola([0, .54, .25], [.46, .4, .46], (x, y) => mix('#33333c', '#8a8a98', y * .5 + .35), { a: 24, b: 18 });
    for (let i = 0; i < 130; i++) { const a = r() * TAU, b = r() * 1.5, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)], t = i % 2; pelo(m, t ? [n[0] * .45, .52 + n[1] * .41, -.55 + n[2] * .54] : [n[0] * .45, .54 + n[1] * .39, .25 + n[2] * .45], n, .09 + r() * .05, '#c9c4bc'); }
    for (const s of [-1, 1]) { olho(m, s * .15, .62, .68, .22); olho(m, s * .36, .68, .52, .12); m.bola([s * .13, .36, .68], [.1, .14, .09], '#4fc9a8', { a: 12, b: 10 }); [[.42, 1], [.2, .3], [-.02, -.4], [-.18, -1]].forEach(([z, ab], k) => perna(m, s, z, .48, { alto: .72, longe: .78, abre: ab, gros: .085, cor: k % 2 ? '#5c5c68' : '#44444e', x: .3, fase: (k % 2 ? Math.PI : 0) + (s > 0 ? Math.PI : 0) })); }
  },
  vagalume(m) {
    m.bola([0, .5, -.25], [.36, .3, .72], (x, y) => (Math.abs(x) < .04 && y > 0 ? '#120d0a' : mix('#2a1c14', '#6b4a30', y * .5 + .35)), { a: 26, b: 20 }); m.bola([0, .44, -.85], [.29, .25, .34], '#f6ff8a', { a: 20, b: 14 }); m.bola([0, .52, .48], [.36, .26, .26], (x, y, z) => (Math.abs(x) < .4 ? '#d9582a' : '#e8c07a')); m.bola([0, .46, .74], [.2, .18, .16], '#1c1410');
    for (const s of [-1, 1]) { olho(m, s * .15, .52, .82, .11); m.cano([[s * .07, .56, .84], [s * .25, .8, 1.05], [s * .42, .74, 1.3]], .026, .018, '#241a14', { anim: ANTENA, fase: s }); const pv = [s * .16, .76, .1]; m.junta(formas.folha(0, .04, 8, .32), { pos: pv, rot: [.12, Math.PI - s * .95, 0], esc: [.9, 1, 1.4], cor: '#dfeef2', anim: ASA, fase: s, pivo: pv }); } seis(m, .36, { cor: '#241a14', longe: .42, alto: .38, gros: .042, x: .24 });
  },
  ninho(m) { // monte de terra peneirada, com galhinhos e a boca no alto
    const r = sorteio(41); m.bola([0, .1, 0], [2.75, 1.32, 2.75], (x, y, z) => mix('#6e5238', '#a5835a', y * .5 + .4 + Math.sin(x * 9 + z * 7) * .14), { a: 40, b: 20 });
    for (let i = 0; i < 420; i++) { const a = r() * TAU, d = Math.pow(r(), .6) * 2.9, t = .05 + r() * .13; m.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(a) * d, Math.max(.03, .1 + 1.32 * Math.sqrt(Math.max(0, 1 - d * d / 7.6))), Math.cos(a) * d], esc: t, cor: ['#a5825a', '#87674a', '#c7a377', '#6d533c'][i % 4] }); }
    m.bola([0, 1.38, .1], [.52, .16, .46], '#120a06'); for (let i = 0; i < 12; i++) { const a = r() * TAU, d = .9 + r() * 1.6, h = 1.45 - d * .5; m.cano([[Math.sin(a) * d, h, Math.cos(a) * d], [Math.sin(a + .5) * (d + .3), h + .06, Math.cos(a + .5) * (d + .3)]], .05, .03, '#6b4c30', { seg: 3, lados: 5 }); }
  },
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
    m.bola([0, .95, -.75], [.82, .76, .92], (x, y, z) => (Math.abs(x) < .2 && y > .3 && Math.abs(((z + 1) * 2.4) % 1 - .5) < .22 ? '#b99a68' : mix('#3a2a1c', '#7a5c3c', y * .5 + .3)), { a: 30, b: 24, anim: RABO, pivo: [0, .8, .1] }); m.bola([0, .8, .4], [.5, .44, .52], (x, y) => mix('#35261a', '#6e5236', y * .5 + .3));
    for (const s of [-1, 1]) { olho(m, s * .2, 1, .8, .19); olho(m, s * .42, .98, .62, .1); olho(m, s * .12, 1.24, .66, .08); m.cano([[s * .13, .62, .85], [s * .2, .5, 1.1], [s * .08, .34, 1.12]], .09, .025, '#1b120b', { anim: PINCA, fase: -s });
      [[.55, 1.15], [.3, .4], [.05, -.35], [-.15, -1.15]].forEach(([z, ab], k) => perna(m, s, z, .75, { alto: 1.35, longe: 1.65, abre: ab, gros: .085, cor: k % 2 ? '#4b3826' : '#33261a', x: .35, fase: (k % 2 ? Math.PI : 0) + (s > 0 ? Math.PI : 0) })); }
    const r = sorteio(4); for (let i = 0; i < 46; i++) { const a = r() * TAU, b = r() * 1.3, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; m.junta(formas.cone(4), { pos: [n[0] * .85, .95 + n[1] * .78, -.75 + n[2] * .95], rot: [n[2] * 1.2, 0, -n[0] * 1.2], esc: [.025, .2, .025], cor: '#9a8468', anim: RABO, pivo: [0, .8, .1] }); }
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
  gota(m) { m.bola([0, .4, 0], [.46, .4, .46], (x, y) => mix('#1f86c4', '#9fdcf8', y * .5 + .4), { a: 28, b: 20 }); m.bola([.5, .16, .24], [.18, .15, .18], '#58b2e0', { a: 14, b: 10 }); m.bola([-.38, .1, .42], [.12, .1, .12], '#6fc0e8', { a: 12, b: 8 }); m.bola([.15, .62, .2], [.09, .06, .06], '#ffffff', { a: 8, b: 6 }); },
  fruto(m) { m.bola([0, .42, 0], [.42, .42, .42], (x, y, z) => mix('#8a1f14', '#e8823a', y * .4 + .5 + Math.sin(Math.atan2(x, z) * 5) * .08), { a: 24, b: 18 }); m.cano([[0, .78, 0], [.05, .95, 0], [.16, 1.1, .02]], .035, .03, '#5a3d22'); m.junta(formas.folha(.2, .3), { pos: [.05, .92, 0], rot: [0, .9, 0], esc: .55, cor: '#6d9a3c' }); },
  raiz(m) { m.cano([[-.75, .2, .1], [-.3, .36, 0], [.25, .34, .06], [.8, .16, -.1]], .1, .05, (x, y) => mix('#a4562a', '#e0a060', y * 2), { seg: 18, lados: 14, meio: t => .06 + .3 * Math.sin(Math.PI * Math.min(1, t * 1.05)) }); const r = sorteio(6); for (let i = 0; i < 9; i++) { const x = -.6 + i * .16, s = i % 2 ? 1 : -1; m.cano([[x, .25, s * .2], [x + .1, .16, s * .5], [x + (r() - .5) * .4, .03, s * (.65 + r() * .3)]], .03, .008, '#d8b48a', { seg: 5, lados: 5 }); } },
  fungo(m) { const r = sorteio(8); for (let i = 0; i < 7; i++) { const a = i * 2.4, d = i ? .3 + r() * .28 : 0, x = Math.sin(a) * d, z = Math.cos(a) * d, h = .75 - d * .6 + r() * .2, t = .26 - d * .12; m.cano([[x * .7, 0, z * .7], [x, h * .6, z], [x, h, z]], .08, .06, '#f0e4cc', { seg: 5, lados: 8 }); m.bola([x, h, z], [t, t * .62, t], (p, y) => mix('#e9d3ac', '#b9743c', y * .6 + .45), { a: 14, b: 10 }); } },
  semente(m) { m.junta(formas.bola(20, 16), { pos: [0, .42, 0], rot: [.25, 0, .2], esc: [.36, .3, .55], cor: (x, y, z) => (Math.abs((x * 3.2) % 1) < .22 ? '#f5ead0' : '#3b3431') }); },
  casca(m) { for (let i = 0; i < 3; i++) m.junta(formas.tubo(1, 1, 14, true), { pos: [0, .28 - i * .03, 0], rot: [0, .2 * i, Math.PI / 2], esc: [.5 - i * .06, 1.2 - i * .1, .5 - i * .06], cor: (x, y, z) => mix(i ? '#c08a55' : '#5f3d25', i ? '#e0b27a' : '#8d6340', .5 + .5 * Math.sin(Math.atan2(x, z) * 9 + y * 5)) }); },
  pedrinha(m) { m.junta(formas.pedra(2), { pos: [0, .34, 0], esc: [.5, .38, .44], cor: pedraCor('#7d8794', '#c9d2da') }); m.junta(formas.pedra(5), { pos: [.42, .18, .2], esc: .22, cor: pedraCor('#938a7e', '#d6cdbf') }); },
  mel(m) { m.bola([0, .4, 0], [.4, .4, .4], (x, y) => mix('#e08a12', '#ffd65c', y * .5 + .5)); m.junta(formas.cone(16), { pos: [0, .84, 0], esc: [.3, .55, .3], cor: '#ffc93f' }); m.bola([.14, .55, .28], .09, '#fff6d0'); },
  petala(m) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; m.junta(formas.folha(-.25, .35, 8, .5), { pos: [Math.sin(a) * .06, .3, Math.cos(a) * .06], rot: [-.35, a, 0], esc: [.75, .9, .72], cor: (x, y, z) => mix('#fff0f6', '#ff7fae', z * 1.1) }); } m.bola([0, .36, 0], .13, '#ffd34d'); },
  espinho(m) { m.cano([[0, .1, -.65], [0, .32, -.1], [0, .75, .6]], .2, .01, '#a34a2c', { seg: 12, lados: 10 }); m.bola([0, .1, -.66], [.26, .2, .16], '#6f8a3c'); },
  pena(m) { m.junta(formas.folha(-.3, .3, 12, .3), { pos: [0, .15, -.65], esc: [1.15, 1, 1.4], cor: (x, y, z) => mix('#ffffff', Math.floor(z * 9) % 2 ? '#8fc7e8' : '#b8def2', Math.abs(x) * 3) }); m.cano([[0, .16, -1], [0, .2, -.4], [0, .47, .6]], .035, .012, '#fff7e6'); },
  folha(m) { m.junta(formas.folha(.12, .3, 14, .46), { pos: [0, .16, -.9], rot: [-.08, 0, 0], esc: [1.7, 1.2, 1.9], cor: (x, y, z) => (Math.abs(x) < .018 || Math.abs(((z * 7 + Math.abs(x) * 5) % 1) - .5) < .05 ? '#a9bf74' : mix('#3f7a2a', '#6f9e3c', z)) }); m.cano([[0, .16, -.88], [.03, .2, -1.15], [.1, .1, -1.4]], .04, .03, '#93b954'); },
  migalha(m) { const r = sorteio(3); for (let i = 0; i < 5; i++) m.junta(formas.pedra(i + 1), { pos: [i ? (r() - .5) * 1.1 : 0, i ? .16 : .36, i ? (r() - .5) * 1.1 : 0], esc: i ? .13 + r() * .12 : [.52, .4, .46], cor: (x, y) => (y < -.2 ? '#b9742f' : mix('#e9b768', '#fff0c9', y * .5 + .5)) }); },
  frutinha(m) { for (const [x, z, r] of [[-.24, 0, .33], [.26, .1, .3], [0, -.32, .28]]) { m.bola([x, r, z], r, (a, y) => mix('#6a0c1c', '#c2303a', y * .5 + .4)); m.bola([x + .08, r * 1.6, z + r * .5], r * .16, '#ffd9d9', { a: 6, b: 5 }); m.cano([[x, r * 1.9, z], [x * .4, .95, z * .4], [0, 1.1, 0]], .03, .025, '#5c7f2f'); } m.junta(formas.folha(.2, .3), { pos: [0, 1.05, 0], rot: [0, .6, 0], esc: .6, cor: '#76b843' }); },
  pipoca(m) { const r = sorteio(9); for (let i = 0; i < 9; i++) m.bola([(r() - .5) * .66, .3 + r() * .36, (r() - .5) * .66], .17 + r() * .12, i % 4 === 1 ? '#ffe08a' : '#fffaf0', { a: 10, b: 8 }); m.bola([0, .16, 0], [.24, .14, .24], '#c97a22'); },
  ovo(m) { m.bola([0, .42, 0], [.33, .42, .33], (x, y) => mix('#f3ddc0', '#fffdf6', y * .5 + .5), { a: 22, b: 18 }); m.bola([.12, .62, .22], [.07, .1, .05], '#ffffff', { a: 8, b: 6 }); },
};

// ---------- construções lá fora ----------
const graveto = (m, a, b, r, cor = '#6b4a2e') => m.cano([a, [(a[0] + b[0]) / 2 + r, (a[1] + b[1]) / 2 + r * .6, (a[2] + b[2]) / 2 - r], b], r, r * .55, cor, { seg: 6, lados: 7 });
const monte = (m, R, h, cor, n = 26) => { m.bola([0, -.12, 0], [R, h, R], (x, y, z) => mix(cor, '#a88a62', y * .4 + Math.sin(x * 9 + z * 7) * .12), { a: n, b: 12 }); const r = sorteio(R * 10 | 0); for (let i = 0; i < 40; i++) { const a = r() * TAU, d = R * (.55 + r() * .55), y = d < R ? h * Math.sqrt(1 - d * d / R / R) - .12 : 0; m.junta(formas.pedra(i % 7 + 1), { pos: [Math.sin(a) * d, y, Math.cos(a) * d], esc: .06 + r() * .1, cor: ['#7a5f40', '#94795a', '#5e4830'][i % 3] }); } };
const pedrinhas = (m, R, n, t, y = 0) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; m.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(a) * R, y + t * .4, Math.cos(a) * R], rot: [0, i * 2, 0], esc: [t * (.9 + i % 3 * .14), t * .72, t], cor: ['#8b8780', '#a39a8c', '#77716a'][i % 3] }); } };
// bolinhas de terra mascada, uma por uma, como as formigas fazem
const bolinhas = (m, R, n, sem = 7, alto = .3) => { const r = sorteio(sem); for (let i = 0; i < n; i++) { const a = r() * TAU, k = r(), d = R * (.78 + k * .34); m.junta(formas.bola(7, 5), { pos: [Math.sin(a) * d, .04 + (1 - k) * alto * r(), Math.cos(a) * d], rot: [r(), a, 0], esc: [.07 + r() * .08, .06 + r() * .06, .07 + r() * .07], cor: ['#8a6a48', '#6e5238', '#a5845c', '#5c4430'][i % 4] }); } };
Object.assign(COISAS, {
  deposito(m) { bolinhas(m, 2, 130, 14); monte(m, 2, .55, '#6b5034'); pedrinhas(m, 1.45, 12, .34, .2); const r = sorteio(8); for (let i = 0; i < 34; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 1.05; m.junta(formas.bola(10, 8), { pos: [Math.sin(a) * d, .5 + (1.1 - d) * .42 * r(), Math.cos(a) * d], rot: [r(), a, r()], esc: [.13, .1, .2], cor: ['#c9a566', '#8c6535', '#dcc38c', '#6a4a26'][i % 4] }); } for (const s of [-1, 1]) graveto(m, [s * 1.3, .1, -1], [s * .9, 1.8, -.6], .07); m.junta(formas.folha(.3, .3, 14, .5), { pos: [0, 1.75, -1.9], rot: [.16, 0, 0], esc: [2.9, 1.6, 2.6], cor: (x, y, z) => (Math.abs(x) < .02 ? '#c6b27a' : mix('#6f7a34', '#a08a45', z)) }); },
  curral(m) { bolinhas(m, 2.1, 130, 12); graveto(m, [0, -.1, 0], [.3, 3.3, .2], .13, '#7d9150'); for (let i = 0; i < 7; i++) { const a = i * 2.4, y = .5 + i * .4; m.junta(formas.folha(.4, .28, 12, .46), { pos: [.1 + i * .02, y, .05], rot: [-.35, a, 0], esc: [1.5, 1.3, 1.9 - i * .12], cor: (x, yy, z) => (Math.abs(x) < .02 ? '#c4d68a' : mix('#4c7a2c', '#83ab4a', z)) }); const q = [Math.sin(a), Math.cos(a)]; for (let k = 0; k < 2; k++) { const d = .55 + k * .5, py = y + .32 - d * d * .06; m.bola([.1 + q[0] * d, py, .05 + q[1] * d], [.12, .11, .17], '#9cc05c', { a: 10, b: 8 }); m.bola([.1 + q[0] * (d + .16), py - .01, .05 + q[1] * (d + .16)], .065, '#7da044', { a: 8, b: 6 }); } } for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; graveto(m, [Math.sin(a) * 1.9, -.1, Math.cos(a) * 1.9], [Math.sin(a + .1) * 1.95, .75 + i % 3 * .14, Math.cos(a + .1) * 1.95], .06); } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, b = a + .95; graveto(m, [Math.sin(a) * 1.95, .42, Math.cos(a) * 1.95], [Math.sin(b) * 1.95, .5, Math.cos(b) * 1.95], .04, '#8a6640'); } },
  canteiro(m) { bolinhas(m, 2.4, 130, 14); const r = sorteio(12); for (let l = -1; l <= 1; l++) { m.bola([l * 1.15, -.02, 0], [.46, .3, 1.9], (x, y, z) => mix('#4a3320', '#6e5034', y * .5 + Math.sin(z * 19) * .15), { a: 18, b: 24 }); for (let i = 0; i < 6; i++) { const z = -1.5 + i * .6, x = l * 1.15 + (r() - .5) * .16, h = .45 + r() * .45; m.cano([[x, .2, z], [x + .03, .2 + h, z]], .035, .025, '#8aa85a', { seg: 3, lados: 5 }); for (const s of [0, 1, 2]) m.junta(formas.folha(.2, .3, 6, .5), { pos: [x + .03, .2 + h, z], rot: [-.2, s * 2.1 + i, 0], esc: .42 + r() * .2, cor: '#6d9a3c' }); if (i % 2) m.bola([x + .12, .24 + h * .7, z + .1], .09, '#a8302a', { a: 10, b: 8 }); } } pedrinhas(m, 2.35, 18, .22); },
  orvalho(m) { bolinhas(m, 1.9, 110, 5); pedrinhas(m, 1.6, 12, .28, .05); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; m.junta(formas.folha(-.55, .5, 12, .5), { pos: [Math.sin(a) * .25, .5, Math.cos(a) * .25], rot: [-.5, a, 0], esc: [1.5, 1.6, 1.9], cor: (x, y, z) => (Math.abs(x) < .02 ? '#c4d68a' : mix('#3f6f2a', '#86b04c', z)) }); } m.bola([0, .72, 0], [.95, .16, .95], (x, y) => mix('#4f9cc4', '#d2f0fb', y), { a: 30, b: 12 }); const r = sorteio(3); for (let i = 0; i < 16; i++) { const a = r() * TAU, d = 1.1 + r() * .7; m.bola([Math.sin(a) * d, .85 + d * .3, Math.cos(a) * d], .06 + r() * .07, '#cfeefa', { a: 10, b: 8 }); } },
  espinheira(m) { bolinhas(m, 1.8, 120, 8); m.bola([0, -.05, 0], [1.9, .4, .9], '#5f4730', { a: 24, b: 12 }); for (let i = 0; i < 15; i++) { const x = -1.8 + i * .257, s = i % 2 ? 1 : -1; m.cano([[x, .1, -s * .45], [x + .05, .75, s * .1], [x + .1, 1.75 + i % 3 * .2, s * .75]], .12, .006, i % 3 ? '#7a452a' : '#965f38', { seg: 7, lados: 7 }); } graveto(m, [-2, .7, 0], [2, .8, .05], .09); graveto(m, [-1.9, .42, .15], [1.9, .36, -.1], .07); },
  pomar(m) { bolinhas(m, 2.2, 120, 9); graveto(m, [0, -.1, 0], [.1, 2, 0], .2, '#6b5030'); const r = sorteio(21); for (let i = 0; i < 46; i++) { const a = r() * TAU, b = r() * 1.7, x = Math.sin(b) * Math.sin(a) * 1.7, y = 1.5 + Math.cos(b) * 1.2, z = Math.sin(b) * Math.cos(a) * 1.7; m.junta(formas.folha(.15, .3, 6, .48), { pos: [x * .7, y * .85, z * .7], rot: [b - .8, a, 0], esc: .85 + r() * .4, cor: ['#4c7a2c', '#6d9a3c', '#3f6a28'][i % 3] }); if (i % 2) m.bola([x * 1.02, y * .92, z * 1.02], .15 + r() * .05, (p, q) => mix('#8a1220', '#e0404a', q * .5 + .4), { a: 12, b: 9 }); } for (let i = 0; i < 5; i++) { const a = i * 1.3; graveto(m, [0, .9, 0], [Math.sin(a) * 1.1, 1.8, Math.cos(a) * 1.1], .09, '#6b5030'); } },
  colmeia(m) { bolinhas(m, 1.8, 110, 11); for (const a of [0, 2.1, 4.2]) graveto(m, [Math.sin(a) * 1.5, -.1, Math.cos(a) * 1.5], [Math.sin(a) * .3, 1.1, Math.cos(a) * .3], .13); for (let i = 0; i < 8; i++) { const t = i / 7, R = 1.15 * Math.sin(.5 + t * 2.35); m.bola([0, .95 + t * 1.9, 0], [R, .26, R], (x, y) => mix('#a86a20', '#f0bc58', y * .5 + .5), { a: 30, b: 12 }); } m.bola([0, 1.35, 1.02], [.3, .28, .14], '#2a160a', { a: 16, b: 12 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; m.cano([[Math.sin(a) * 1.05, 1.6, Math.cos(a) * 1.05], [Math.sin(a) * 1.14, 1.2, Math.cos(a) * 1.14], [Math.sin(a) * 1.12, .95 - i % 3 * .1, Math.cos(a) * 1.12]], .08, .05, '#ffc23a', { seg: 6, lados: 8 }); } },
  posto(m) { bolinhas(m, 2, 130, 11); monte(m, 1.7, 1.1, '#6a5138'); pedrinhas(m, 1.25, 9, .46, .45); pedrinhas(m, .75, 6, .42, .95); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, s = Math.sin(a), c = Math.cos(a); m.cano([[s * 1.2, .35, c * 1.2], [s * 1.75, .85, c * 1.75], [s * 2.25, 1.55, c * 2.25]], .13, .008, '#7a4a2c', { seg: 6, lados: 7 }); } graveto(m, [0, 1, 0], [.1, 3, 0], .1); m.junta(formas.folha(.1, .3, 10, .4), { pos: [.1, 2.85, 0], rot: [-.1, 1.2, 0], esc: [1.1, 1, 1.4], cor: '#9a6a34' }); },
  abrigo(m) { bolinhas(m, 2.2, 130, 12); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, s = Math.sin(a), c = Math.cos(a); if (i === 0) continue; graveto(m, [s * 1.95, -.1, c * 1.95], [s * .12, 2.2, c * .12], .07); m.junta(formas.folha(.12, .34, 12, .52), { pos: [s * .1, 2.35, c * .1], rot: [.83, a, 0], esc: [2.1, 1.4, 2.95], cor: (x, y, z) => (Math.abs(x) < .02 ? '#c0a468' : mix(['#6a4a26', '#7d6430', '#5e6a30'][i % 3], ['#8f6a3a', '#a08848', '#838f48'][i % 3], z)) }); } m.bola([0, .02, 0], [1.6, .14, 1.6], '#8f9a4c'); pedrinhas(m, 2.15, 13, .26); },
});
// tira a cor de brinquedo: menos viva e mais escura, como na natureza
const natural = (m, viva, claro) => { for (let i = 0; i < m.c.length; i += 3) { const [r, g, b] = [m.c[i], m.c[i + 1], m.c[i + 2]], l = r * .3 + g * .59 + b * .11; m.c[i] = (l + (r - l) * viva) * claro; m.c[i + 1] = (l + (g - l) * viva) * claro; m.c[i + 2] = (l + (b - l) * viva) * claro; } };
const geos = {}, moldeDe = {};
export function geo(nome) {
  if (!geos[nome]) {
    if (VISUAL[nome]) geos[nome] = formiga(nome);
    else { const m = new Molde(); (FEITO[nome] || COISAS[nome])(m); if (FEITO[nome] || !['mel', 'ovo', 'gota'].includes(nome)) natural(m, FEITO[nome] ? .72 : .85, FEITO[nome] ? .6 : .74); geos[nome] = m.geometria(); moldeDe[nome] = m; }
  }
  geos[nome].userData.fixo = true; return geos[nome];
}
// ---------- ovos: cada tipo de formiga tem o seu, com tamanho, cor e desenho próprios ----------
const OVO = {
  operaria: { r: .31, h: .44, a: '#a87b45', b: '#f0d29a', f: (x, y) => .5 + .5 * Math.sin(y * 16) * .5 },
  coletora: { r: .33, h: .43, a: '#a34f0c', b: '#f0a02e', f: (x, y, z) => .55 + .45 * Math.sin(x * 9 + y * 4) * Math.sin(z * 9 - y * 5) },
  soldado: { r: .41, h: .54, a: '#4a130c', b: '#b9503a', f: (x, y) => (Math.sin(y * 13 + Math.sin(x * 4) * .5) > .1 ? .95 : .1) },
  exploradora: { r: .23, h: .58, a: '#2b3440', b: '#a9bcc8', f: (x, y, z, r) => (r() < .3 ? .05 : .85) },
  escavadora: { r: .39, h: .4, a: '#4e3822', b: '#a88455', f: (x, y, z, r) => .2 + r() * .8, terra: true },
  cortadeira: { r: .3, h: .52, a: '#6d2c12', b: '#d98a4a', f: (x, y) => (Math.abs(Math.sin(y * 9 + Math.abs(x) * 6)) > .72 ? .1 : .85) },
  curandeira: { r: .34, h: .42, a: '#5f7434', b: '#dfe8a8', f: (x, y, z) => .5 + .5 * Math.sin(Math.atan2(x, z) * 8 + y * 3) },
  gigante: { r: .47, h: .62, a: '#1a110e', b: '#a8683a', f: (x, y, z, r) => (Math.sin(y * 8) > .6 ? 1 : .15 + r() * .15) },
  baba: { r: .32, h: .39, a: '#b8505e', b: '#f7b9b6', f: (x, y, z) => .45 + y * .35 + .25 * Math.sin(Math.atan2(x, z) * 6) },
};
const dente = a => .16 + .1 * Math.sin(a * 5) + .09 * Math.sin(a * 11 + 1) + .05 * Math.sin(a * 19);
let matOvo, matLarva, matRacha; const geoOvo = {};
function cascaOvo(t, cima) { // metade de cima ou de baixo, com a beirada quebrada igual nas duas
  const v = OVO[t], r = sorteio(cima ? 5 : 6), A = 40, B = 14, p = [], n = [], c = [], q = [], k = new THREE.Color();
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * TAU, borda = Math.acos(dente(i === A ? 0 : a)), th = cima ? borda * j / B : borda + (Math.PI - borda) * j / B, x = Math.sin(th) * Math.sin(a), y = Math.cos(th), z = Math.sin(th) * Math.cos(a), w = 1 - y * .12; p.push(x * v.r * w, v.h + y * v.h, z * v.r * w); const l = 1 / Math.hypot(x / v.r, y / v.h, z / v.r); n.push(x / v.r * l, y / v.h * l, z / v.r * l); k.set(mix(v.a, v.b, v.f(x, y, z, r))); c.push(k.r, k.g, k.b); if (i < A && j < B) { const o = j * (A + 1) + i; q.push(o, o + A + 1, o + 1, o + 1, o + A + 1, o + A + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(q); g.userData.fixo = true; return g;
}
export function novoOvo(t) {
  matOvo ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .34, clearcoat: .7, clearcoatRoughness: .25, side: THREE.DoubleSide, transparent: true, opacity: .9 }); matLarva ||= new THREE.MeshStandardMaterial({ color: '#7a5236', roughness: .6 }); matRacha ||= new THREE.MeshBasicMaterial({ color: '#2a170d' });
  const v = OVO[t], G = geoOvo[t] ||= (() => { const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, y = dente(i === 90 ? 0 : a), s = Math.sqrt(1 - y * y) * (1 - y * .12) * 1.012; pts.push(new THREE.Vector3(s * Math.sin(a) * v.r, v.h + y * v.h, s * Math.cos(a) * v.r)); } const rac = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 150, .011, 4), m = new Molde(); m.cano([[0, v.h * .5, v.r * .4], [0, v.h * .7, -v.r * .45], [0, v.h * 1.4, -v.r * .3], [0, v.h * 1.5, v.r * .3]], 0, 0, '#ffffff', { seg: 12, lados: 9, meio: t => v.r * (.2 + .22 * Math.sin(Math.PI * Math.min(1, t * 1.1))) }); const lar = m.geometria(false); for (const g of [rac, lar]) g.userData.fixo = true; return { cima: cascaOvo(t, true), baixo: cascaOvo(t, false), rac, lar }; })();
  const o = new THREE.Group(), faz = (g, mt) => { const q = new THREE.Mesh(g, mt); q.castShadow = q.receiveShadow = true; o.add(q); return q; }, u = o.userData; u.larva = faz(G.lar, matLarva); u.baixo = faz(G.baixo, matOvo); u.cima = faz(G.cima, matOvo); u.racha = faz(G.rac.clone(), matRacha); u.racha.geometry.userData = {}; u.racha.castShadow = false; u.racha.visible = false;
  if (v.terra) { const r = sorteio(4), m = new Molde(); for (let i = 0; i < 16; i++) { const a = r() * TAU, y = -.7 + r() * .8, s = Math.sqrt(1 - y * y); m.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(a) * s * v.r, v.h + y * v.h, Math.cos(a) * s * v.r], esc: .03 + r() * .035, cor: ['#6d5436', '#8f7048'][i % 2] }); } u.baixo.add(new THREE.Mesh(m.geometria(false), MAT.coisa)); }
  return o;
}
export const ehBicho = n => !!(VISUAL[n] || FEITO[n]);
const matPorCoisa = {};
export function novaCoisa(nome, sombra = true) {
  if (nome.startsWith('ovo-')) return novoOvo(nome.slice(4));
  if (nome === 'mel') matPorCoisa.mel ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .12, emissive: '#7a4300', emissiveIntensity: .35 });
  if (nome === 'ovo') matPorCoisa.ovo ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, emissive: '#7a5a3a', emissiveIntensity: .3 });
  if (nome === 'gota') matPorCoisa.gota ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .05, clearcoat: 1, transparent: true, opacity: .82, envMapIntensity: 1.6 });
  const o = new THREE.Mesh(geo(nome), matPorCoisa[nome] || MAT.coisa); o.castShadow = sombra; o.receiveShadow = true; return o;
}
// um bicho pronto para andar: malha + os números que mexem as pernas
export function novoBicho(nome, tam = 1) {
  const mat = materialBicho(['besouro', 'escorpiao', 'soldado', 'rainha', 'exploradora', 'joaninha', 'besourao', 'gigante', 'vagalume'].includes(nome) ? .26 : ['aranha', 'escavadora'].includes(nome) ? .7 : .4);
  const o = new THREE.Mesh(geo(nome), mat); if (['vespa', 'louva', 'abelha', 'vagalume'].includes(nome)) mat.side = THREE.DoubleSide;
  o.castShadow = o.receiveShadow = true; o.scale.setScalar(tam); o.userData.u = mat.userData.u; o.frustumCulled = true; return o;
}
export { mix, florzinha };
