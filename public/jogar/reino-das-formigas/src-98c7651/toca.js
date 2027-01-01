// A toca aberta, vista de cima. A terra é um relevo: onde tem sala ou túnel, ela afunda.
// As contas da toca usam (x, y), com y negativo para o fundo; no mundo 3D isso vira (x, altura, OZ - y).
import * as THREE from '../vendor/three/three.min.js';
import { GLSL_FOTO, LEVE, MAT, Molde, TX, U, formas } from './molde.js';
import { mix, novaCoisa } from './modelos.js';
import { flor, cogumelo } from './plantas.js';
import { torno } from './natureza.js';
import { nuvem, suave, sorteio, TAU, limita, mistura, GLSL_RUIDO } from './util.js';
import { SALAS, TERRAS, TERRA_NOVA } from './dados.js';

// as quatro salas do começo e, abaixo delas, as salas marcadas dos reinos antigos (hoje dá para cavar em qualquer lugar)
const PLANTA = [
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
export const cresce = s => { const n = (s.nivel || 1) - 1; return 1 + Math.min(n, 2) * .1 + Math.max(0, n - 2) * .04; };
export const INICIAIS = PLANTA.filter(p => p.inicio);
export const FIXA = Object.fromEntries(PLANTA.map(p => [p.id, p]));
// tamanhos que dá para escolher na hora de cavar
export const TAMANHOS = {
  tunel: { nome: 'Só um túnel', rx: 1.75, ry: 1.55, nv: 1, resumo: 'Rápido. Serve para chegar longe e achar segredos.' },
  pequena: { nome: 'Sala pequena', rx: 3.5, ry: 2.4, nv: 1, resumo: 'Fica pronta depressa.' },
  media: { nome: 'Sala média', rx: 4.6, ry: 2.9, nv: 1, resumo: 'O tamanho mais comum.' },
  grande: { nome: 'Sala grande', rx: 6, ry: 3.8, nv: 4, resumo: 'O que você construir nela rende 30% mais.' },
  gigante: { nome: 'Sala gigante', rx: 7.8, ry: 4.8, nv: 8, resumo: 'Demora, mas rende 60% mais.' },
};
export const LIMITE_SALAS = 48;
export const SALA = {}; // onde fica cada sala que existe agora
export const ENTRADA = { x: 0, y: -.2 }, OZ = 500;
const PROF_SALA = 3.1, PROF_TUNEL = 2.3, RAIO_TUNEL = 1.15;

function curva(a, b, c, d, n = 14) { const l = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; l.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } return l; }
function tunelEntre(A, B) { // sai da beirada de uma sala e entra na beirada da outra, fazendo uma curva
  const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, borda = (S, s) => { const k = .74 / Math.hypot(ux / S.rx, uy / S.ry); return [S.x + ux * k * s, S.y + uy * k * s]; }, a = borda(A, 1), d = borda(B, -1), w = Math.sin(A.x * 3 + B.y) * Math.min(2.4, l * .16);
  return curva(a, [a[0] + ux * l * .2 - uy * w, a[1] + uy * l * .2 + ux * w], [d[0] - ux * l * .2 + uy * w, d[1] - uy * l * .2 - ux * w], d);
}
export const LIGA = []; // túneis: de, para, pontos
const caixa = l => { l.cx = [Math.min(...l.pts.map(p => p[0])) - 3, Math.max(...l.pts.map(p => p[0])) + 3, Math.min(...l.pts.map(p => p[1])) - 3, Math.max(...l.pts.map(p => p[1])) + 3]; LIGA.push(l); };
export function poeSala(s) { const q = s.x === undefined ? FIXA[s.id] : s; SALA[s.id] = { id: s.id, x: q.x, y: q.y, rx: q.rx, ry: q.ry, pai: q.pai, par: q.par, k: s.x === undefined ? 1 : limita(Math.min(q.rx / 4.6, q.ry / 2.9), .74, 1.4), tunel: !!s.tunel }; }
export function ligaSala(s) { const q = SALA[s.id]; for (const [k, extra] of [['pai'], ['par', true]]) if (SALA[q[k]]) caixa({ de: q[k], para: s.id, pts: tunelEntre(SALA[q[k]], q), extra }); }
export function montaPlanta(salas) {
  for (const k in SALA) delete SALA[k]; LIGA.length = 0; for (const s of salas) poeSala(s);
  const S = SALA.salao; caixa({ de: 'salao', para: 'entrada', pts: curva([S.x, S.y + S.ry * .7], [-.5, -4.5], [.5, -2], [ENTRADA.x, .7]) }); for (const s of salas) ligaSala(s);
}
// quanto a sala rende por ser grande
export const rende = id => { const q = SALA[id]; return !q ? 1 : q.rx > 7.5 ? 1.6 : q.rx > 5.9 && id !== 'salao' ? 1.3 : 1; };
const dSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = limita(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };

// cogumelinho simples (poucos pontos: são muitos), com chapéu torto, risquinhos e a beirada mais clara
const cogumelinho = (m, x, y, z, t, luz, g) => { const f = a => 1 + .09 * Math.sin(a * 2 + g) + .04 * Math.sin(a * 5 + g * 2), o = { pos: [x, y, z], rot: [.16 * Math.sin(g), g, .16 * Math.cos(g * 1.7)], esc: t }, A = mix(luz, '#5a3a20', .62), B = mix(luz, '#d8c4a0', .5);
  m.junta(torno([[.17, -.2], [.15, .3], [.115, .8], [.13, 1.2]], 8, () => 1), { ...o, cor: (a, b) => mix('#7a6246', '#d3c4a6', b * .8) }); m.junta(torno([[.1, 1.16], [.45, 1.13], [.7, 1.16], [.74, 1.22], [.66, 1.38], [.48, 1.54], [.25, 1.64], [.001, 1.67]], LEVE ? 16 : 26, f), { ...o, cor: (a, b, c) => { const d = Math.hypot(a, c); return b < 1.18 ? mix('#8a7252', '#c9b48e', .5 + .5 * Math.sin(Math.atan2(a, c) * 13)) : mix(mix(mix(A, '#2c1a10', .3), A, d * 1.5), B, Math.max(0, d - .42) * 1.6 + .14 * Math.sin(Math.atan2(a, c) * 13 + g)); } }); };
// o que tem dentro das salas novas. m: coisas duras, d: folhas, b: brilho fraco, L: luz forte
const folha = (d, x, y, z, rot, esc, cor, larg = .48, curva = .1) => d.junta(formas.folha(curva, .32, 10, larg), { pos: [x, y, z], rot, esc, cor: typeof cor === 'string' ? cor : (a, b, c) => mix(cor[0], cor[1], c) });
const pedras = (m, x, z, R, n, t, cor = ['#8a8378', '#9d9588', '#746d64']) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; m.junta(formas.pedra(i % 8 + 1), { pos: [x + Math.sin(a) * R, t * .4, z + Math.cos(a) * R * .8], rot: [0, i * 2, 0], esc: [t * (1 + i % 3 * .15), t * .75, t], cor: cor[i % 3] }); } };
const cristal = (L, m, x, z, h, cor, tomba = 0) => { L.junta(formas.tubo(.62, 1, 6), { pos: [x + tomba * h * .3, h * .42, z], rot: [0, x * 3, -tomba], esc: [h * .16, h * .84, h * .16], cor: (a, y) => mix(cor, '#ffffff', y * .35 + .1) }); L.junta(formas.cone(6), { pos: [x + tomba * h * .66, h * .95, z], rot: [0, x * 3, -tomba], esc: [h * .105, h * .26, h * .105], cor: mix(cor, '#ffffff', .45) }); m.junta(formas.pedra(3), { pos: [x, .06, z], esc: [h * .3, .14, h * .3], cor: '#5d5560' }); };
const NOVAS = {
  cozinha({ m, d, n, r }) { pedras(m, -1.6, -2.7, .95, 9, .24, ['#6b625a', '#857a70', '#584f48']); m.bola([-1.6, .22, -2.7], [.72, .34, .6], (x, y) => mix('#3a2418', '#8a5a34', y + .2), { a: 20, b: 12 }); m.bola([-1.6, .5, -2.7], [.5, .1, .42], '#c98a3a', { a: 20, b: 8 }); m.junta(formas.pedra(4), { pos: [1.5, .24, -2.8], esc: [1.15, .3, .72], cor: '#a59a8a' }); for (let i = 0; i < 6 + n * 2; i++) { const x = .8 + r() * 1.5, z = -3.1 + r() * .7; if (i % 2) m.bola([x, .6, z], [.13, .12, .13], ['#c2402a', '#e0a040', '#a4562a'][i % 3], { a: 10, b: 8 }); else folha(d, x, .56, z, [0, r() * 6, 0], .5, '#6d9a3c'); } for (let i = 0; i < 4 + n; i++) { const x = -3 + i * .72; m.cano([[x, 2, -4.6], [x + .04, 1.5, -4.4], [x, 1.1, -4.3]], .1, .03, i % 2 ? '#b8683a' : '#d8a45a', { seg: 5, lados: 7 }); } },
  oficina({ m, d, n, r }) { m.junta(formas.pedra(6), { pos: [-1.7, .4, -2.9], esc: [1, .5, .8], cor: '#8d857a' }); for (let i = 0; i < 7; i++) m.junta(formas.pedra(i + 1), { pos: [-2.6 + r() * 1.8, .1, -1.9 + r() * .5], esc: .12 + r() * .1, cor: '#c3bcb0' }); for (let i = 0; i < 5 + n; i++) m.cano([[.6 + i % 5 * .5, .12 + Math.floor(i / 5) * .28, -3.8], [.62 + i % 5 * .5, .14 + Math.floor(i / 5) * .28, -1.9]], .15, .13, ['#6b4528', '#7f5634', '#5b3a22'][i % 3], { seg: 5, lados: 8 }); m.cano([[-1.9, .85, -2.9], [-1.5, 1.25, -2.4], [-1, 1.5, -2]], .06, .05, '#a87a4a', { seg: 5, lados: 6 }); m.junta(formas.pedra(2), { pos: [-1.95, .95, -2.95], esc: [.28, .2, .2], cor: '#5f6468' }); },
  chocadeira({ m, d, L, n, r }) { m.bola([0, .05, -2.7], [2.3, .34, 1.3], (x, y) => mix('#5a6a2c', '#a3b45a', y * .6 + Math.sin(x * 20) * .15 + .3), { a: 40, b: 12 }); for (let i = 0; i < 5 + n * 2; i++) { const a = i / (5 + n * 2) * TAU; cogumelinho(m, Math.sin(a) * 1.5, .22, -2.7 + Math.cos(a) * .8, .2 + (i % 3) * .05, '#e08a4a', a * 3); } for (let i = 0; i < 26; i++) { const a = r() * TAU, k = 1.9 + r() * .5; m.cano([[Math.sin(a) * k, .1, -2.7 + Math.cos(a) * k * .56], [Math.sin(a + .3) * k, .34, -2.7 + Math.cos(a + .3) * k * .56], [Math.sin(a + .6) * k * 1.04, .16, -2.7 + Math.cos(a + .6) * k * .58]], .04, .02, ['#a89a5c', '#c2ad78', '#8a7a48'][i % 3], { seg: 5, lados: 4 }); } },
  melaria({ m, L, n, r }) { for (let i = 0; i < 4 + n * 2; i++) { const x = -3 + (i % 7), z = -4.2 + Math.floor(i / 7) * 1.3 + (i % 2) * .4, t = .34 + r() * .12; const barro = (a, y) => mix('#7a4a26', '#b98350', y * .5 + .5 + Math.sin(y * 15) * .1); m.bola([x, t * .72, z], [t * 1.12, t * .78, t * 1.12], barro, { a: 20, b: 14 }); for (let k = 0; k < 11; k++) { const g = k / 11 * 6.283; m.bola([x + Math.sin(g) * t * .72, t * 1.38, z + Math.cos(g) * t * .72], t * .2, k % 2 ? '#a87440' : '#8a5a30', { a: 7, b: 5 }); } L.bola([x, t * 1.36, z], [t * .68, t * .15, t * .68], '#ffab1f', { a: 16, b: 8 }); } for (let i = 0; i < 5; i++) L.bola([-2 + i, .12, -1.6 + (i % 2) * .3], [.16, .1, .16], '#ffb937', { a: 10, b: 7 }); },
  pista({ m, d, n }) { for (let k = 0; k < 2; k++) for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, R = k ? 1.75 : 3.05; m.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(a) * R, .09, -2.6 + Math.cos(a) * R * .56], esc: .15, cor: i % 2 ? '#e8e0d0' : '#b8553a' }); } for (let i = 0; i < 1 + n; i++) { const a = i * 1.3 + .4; m.cano([[Math.sin(a) * 2.05, 0, -2.6 + Math.cos(a) * 1.15], [Math.sin(a) * 2.4, .4, -2.6 + Math.cos(a) * 1.35], [Math.sin(a) * 2.8, 0, -2.6 + Math.cos(a) * 1.55]], .06, .06, '#8a6238', { seg: 8, lados: 6 }); } m.cano([[0, 0, -2.6], [0, .8, -2.6], [.03, 1.5, -2.6]], .06, .05, '#7a5632', { seg: 4, lados: 6 }); folha(d, .03, 1.42, -2.6, [0, 1.4, .1], [.9, 1, 1.1], '#e0a030', .4); },
  escola({ m, d, n, r }) { m.junta(formas.pedra(5), { pos: [0, .6, -4.1], rot: [-.75, 0, 0], esc: [1.6, 1.15, .22], cor: '#4d5450' }); for (let i = 0; i < 5; i++) m.junta(formas.bola(7, 5), { pos: [-.8 + i * .4, .86 + (i % 2) * .16, -3.94 - (i % 2) * .16], esc: [.07, .14, .04], cor: '#f3ead6' }); for (let i = 0; i < 5 + n; i++) { const x = -2.4 + (i % 5) * 1.2, z = -2.7 + Math.floor(i / 5) * 1.1; m.cano([[x, 0, z], [x, .22, z]], .1, .12, '#e4d6ba', { seg: 2, lados: 8 }); m.bola([x, .3, z], [.36, .17, .36], (a, y) => mix('#e9d3ac', '#b9743c', y * .6 + .45), { a: 14, b: 9 }); } },
  armadilhas({ m, n, r }) { for (let i = 0; i < 9 + n * 4; i++) { const x = -3 + (i * .71) % 6, z = -4 + r() * 2.6; m.cano([[x, -.05, z], [x + .04, .45, z + .05], [x + .1, .95 + r() * .4, z + .16]], .12, .008, i % 2 ? '#8a3a26' : '#a85a34', { seg: 5, lados: 7 }); m.bola([x, .02, z], [.24, .08, .24], '#4a3222', { a: 10, b: 6 }); } for (let i = 0; i < 4; i++) m.junta(formas.pedra(i + 2), { pos: [-2.7 + i * 1.8, .2, -1.2], esc: [.34, .3, .3], cor: '#7d756b' }); },
  composteira({ m, d, n, r }) { for (let l = 0; l < 3; l++) { const z = -4 + l * 1.15; m.bola([0, .02, z], [2.9, .22, .42], (x, y) => mix('#3f2c1b', '#66492e', y * .5 + Math.sin(x * 14) * .2), { a: 24, b: 10 }); for (let i = 0; i < 4 + n; i++) { const x = -2.4 + i * (4.8 / (3 + n)); for (let k = 0; k < 5; k++) folha(d, x, .2, z, [-.95 + r() * .3, k * 1.26 + i, 0], .62 + r() * .3, ['#3f7a2c', '#9ccf5a']); } } },
  pulgoes({ m, d, n, r }) { for (let i = 0; i < 2 + n; i++) { const x = -2.7 + i * (5.4 / (1 + n)); m.cano([[x, 0, -3.6], [x + .1, .9, -3.4], [x - .05, 1.7, -3]], .1, .05, '#7d9150', { seg: 6, lados: 7 }); for (let k = 0; k < 3; k++) folha(d, x, .5 + k * .5, -3.4 + k * .15, [-.2, k * 2.2 + i, 0], 1.1 - k * .15, ['#4c7a2c', '#93b954']); } for (let i = 0; i < 6 + n * 3; i++) { const x = (r() - .5) * 5.4, z = -1.4 - r() * 1.9, t = .17 + r() * .07; m.bola([x, t * .8, z], [t, t * .85, t * 1.3], (a, y) => mix('#7fae4a', '#cfe88e', y * .5 + .5), { a: 14, b: 10 }); m.bola([x, t * .75, z + t * 1.35], t * .5, '#8dba58', { a: 8, b: 6 }); for (const s of [-1, 1]) m.cano([[x + s * t * .2, t, z + t * 1.6], [x + s * t * .7, t * 1.5, z + t * 2.2]], .014, .008, '#5f7a34', { seg: 2, lados: 4 }); } for (let i = 0; i < 13; i++) m.cano([[-3.2 + i * .53, 0, -.9], [-3.2 + i * .53, .45 + (i % 3) * .08, -.86]], .05, .035, '#8a6640', { seg: 2, lados: 6 }); m.cano([[-3.2, .3, -.86], [0, .34, -.8], [3.2, .3, -.86]], .035, .035, '#6b4a2e', { seg: 10, lados: 5 }); },
  tesouro({ m, L, n, r }) { m.bola([0, 0, -2.9], [2, .8, 1.25], (x, y) => mix('#8a5a1c', '#e8b23a', y * .6 + .3), { a: 30, b: 14 }); for (let i = 0; i < 34 + n * 10; i++) { const a = r() * TAU, k = Math.sqrt(r()), x = Math.sin(a) * k * 2.1, z = -2.9 + Math.cos(a) * k * 1.3, y = Math.sqrt(Math.max(0, 1 - k * k)) * .8; m.junta(formas.bola(10, 7), { pos: [x, y + .04, z], rot: [r(), a, r()], esc: [.15, .05, .15], cor: ['#f4c64a', '#d99a24', '#ffe08a'][i % 3] }); } for (let i = 0; i < 5 + n; i++) { const a = i * 2.4, k = .5 + r(); L.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(a) * k, .78 - k * .3, -2.9 + Math.cos(a) * k * .6], esc: .13 + r() * .06, cor: ['#4fd0ff', '#ff6a8a', '#8cff9a', '#c79bff'][i % 4] }); } },
  cristais({ m, L, n, r }) { const C = ['#7a4dff', '#4fa8ff', '#c45cff', '#5ce0ff']; for (let i = 0; i < 7 + n * 3; i++) { const a = -1.5 + i / (6 + n * 3) * 3, k = .82 + r() * .16; cristal(L, m, Math.sin(a) * 3.3 * k, -2.5 - Math.cos(a) * 1.9 * k, .7 + r() * 1.5, C[i % 4], (r() - .5) * .7); } cristal(L, m, 0, -2.9, 2.4, '#9a6bff', .05); cristal(L, m, .45, -2.7, 1.5, '#5cc8ff', .35); cristal(L, m, -.42, -2.65, 1.3, '#d07aff', -.35); },
  festa({ m, d, L, n, r }) { m.junta(formas.tubo(1, 1.05, 34), { pos: [0, .07, -2.7], esc: [2, .16, 1.3], cor: '#8a5a34' }); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; folha(d, Math.sin(a) * .2, .2 + (i % 2) * .02, -2.7 + Math.cos(a) * .13, [0, a, 0], [1, 1, 1.55 * (1 - .3 * Math.abs(Math.cos(a)))], ['#ff8fc0', '#ffd34d', '#8fdcff'][i % 3], .3, 0); } for (const x of [-2.8, 2.8]) { m.junta(formas.tubo(1, .85, 18), { pos: [x, .4, -3.3], esc: [.5, .78, .5], cor: (a, y) => (Math.abs(y) > .35 ? '#e0b05a' : '#8a3a2a') }); m.junta(formas.tubo(1, 1, 18), { pos: [x, .81, -3.3], esc: [.46, .05, .46], cor: '#f4e6c8' }); } for (let i = 0; i < 9 + n * 2; i++) { const t = i / (8 + n * 2), x = -3.4 + t * 6.8; L.bola([x, 2 - Math.sin(t * Math.PI * 2 % Math.PI) * .5, -4.5], .13, ['#ff7ab0', '#ffd34d', '#7ad8ff', '#a8ff8a'][i % 4], { a: 10, b: 8 }); } },
  lago({ m, d, g, n, r }) { m.bola([0, 0, -2.6], [3.4, .12, 1.8], '#33413f', { a: 36, b: 10 }); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, t = .16 + r() * .26; m.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(a) * 3.35, .12, -2.6 + Math.cos(a) * 1.75], rot: [r(), i, 0], esc: [t, t * .7, t], cor: ['#6f7a7e', '#8a9494', '#566064'][i % 3] }); } const ag = new THREE.Mesh(POCA, AGUA); ag.position.set(0, .1, -2.6); ag.scale.set(3.2, .14, 1.62); ag.receiveShadow = true; g.add(ag); for (let i = 0; i < 4 + n; i++) { const x = (r() - .5) * 4.4, z = -2.6 + (r() - .5) * 1.8, t = .3 + r() * .2; m.junta(formas.tubo(1, 1, 18, false), { pos: [x, .25, z], esc: [t, .03, t], cor: '#4f8a3a' }); if (i % 2) for (let k = 0; k < 6; k++) folha(d, x, .28, z, [-.7, k * 1.05, 0], .34, ['#ffd0e4', '#ffffff'], .5); } },
  real({ m, d, L, n, r }) { m.bola([0, .2, -3], [1.7, .42, 1.15], (x, y) => mix('#8a2f3f', '#e07a86', y * .5 + .5), { a: 30, b: 14 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; folha(d, Math.sin(a) * 1.1, .3, -3 + Math.cos(a) * .75, [.1, a, 0], [1.1, 1, 1.1], ['#c4506a', '#ffb0c0'], .5, .2); } for (const x of [-2.6, 2.6]) { m.cano([[x, 0, -3.9], [x * .98, 1.2, -4], [x * .8, 2.1, -4.1]], .1, .06, '#7a5632', { seg: 6, lados: 7 }); L.bola([x * .8, 2.2, -4.1], .2, '#ffd98a', { a: 12, b: 9 }); } for (let i = 0; i < 6 + n; i++) L.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(i / (6 + n) * TAU) * 2.1, .12, -2.9 + Math.cos(i / (6 + n) * TAU) * 1.4], esc: .1, cor: i % 2 ? '#ffd34d' : '#ff8aa8' }); },
};
const POCA = new THREE.SphereGeometry(1, 36, 14); POCA.userData.fixo = true;
const AGUA = new THREE.MeshPhysicalMaterial({ color: '#3f8fb4', roughness: .06, clearcoat: 1, transparent: true, opacity: .85, envMapIntensity: 1.8 });
export class Toca {
  constructor(lugar, salas, leve, cena, saida = true) {
    this.abre = saida ? 1 : 0; this.lugar = lugar; this.salas = salas; this.leve = leve; this.cena = cena; this.enfeites = {}; this.r = sorteio(77); this.rec = []; montaPlanta(salas); this.terra(); this.envolta(); this.recheio(); this.porta(); for (const q of salas) this.arruma(q);
  }
  sala(id) { return this.salas.find(s => s.id === id); }
  // a cor da luz de cada sala
  corLuz(s) { const k = s.bicho ? '#b0452a' : SALAS[s.tipo]?.luz || '#c98a4a'; return (this._cl ||= {})[k] ||= new THREE.Color(k); }
  // buracos de bicho: a terra afunda de verdade e fica escura lá no fundo
  cavaBuracos(l) { const d = [...(this.buracos || []), ...l]; this.buracos = l.map(g => ({ x: g.x, y: g.y, r: g.dentro === 'escorpiao' ? 1.75 : 1.05 })); for (const g of d) this.refaz([g.x - 4, g.x + 4, g.y - 4, g.y + 4]); }
  // quão fundo é a terra no ponto (x, y): 0 na frente, negativo dentro das salas
  fundo(x, y, ru) {
    let dS = 9, dT = 9; const L = this.lz; L[0] = L[1] = L[2] = 0;
    for (const s of this.salas) {
      const q = SALA[s.id], k = s.id === 'salao' ? 1 : suave(.4, 1, s.prog); if (k <= .02 || Math.abs(x - q.x) > q.rx * 1.6 + 1.5 || Math.abs(y - q.y) > q.ry * 1.6 + 1.5) continue;
      const G = cresce(s), rx = q.rx * k * G, ry = q.ry * k * G, e = Math.hypot((x - q.x) / rx, (y - q.y) / ry), d = (e - 1) * Math.min(rx, ry); if (d < dS) dS = d; if (s.prog >= 1 && !q.tunel && e < 1.4) { const c = this.corLuz(s), f = suave(1.4, .1, e); L[0] += c.r * f; L[1] += c.g * f; L[2] += c.b * f; }
    }
    for (const l of LIGA) {
      if (x < l.cx[0] || x > l.cx[1] || y < l.cx[2] || y > l.cx[3]) continue; const a = this.aberto(l); if (a <= 0) continue; const n = (l.pts.length - 1) * a;
      for (let i = 0; i < n; i++) { let A = l.pts[i], B = l.pts[i + 1]; if (i + 1 > n) B = [mistura(A[0], B[0], n - i), mistura(A[1], B[1], n - i)]; const d = dSeg(x, y, A, B) - RAIO_TUNEL; if (d < dT) dT = d; }
    }
    if (this.abre > 0 && y > -6 && Math.abs(x) < 7) { const d = (Math.hypot(x / 3.9, (y + 2.3) / 3) - 1) * 3 + (1 - this.abre) * 3; if (d < dT) dT = d; } // a boca da saída é mais larga
    if (dT < 1) { const f = suave(1, -.8, dT) * .2; L[0] += f; L[1] += f * .56; L[2] += f * .22; }
    for (const b of this.buracos || []) { const d = Math.hypot(x - b.x, (y - b.y) * 1.12) / b.r + ru * .25; if (d < 2.6 && dS > .6 && dT > .6) { const f = suave(1.05, .45, d); if (f > .02) L[0] = L[1] = L[2] = -f; return -2.5 * b.r * suave(1.08, .3, d) + .42 * b.r * Math.exp(-(((d - 1.42) / .36) ** 2)); } }
    return Math.min(-PROF_SALA * suave(.45, -.7, dS + ru), -PROF_TUNEL * suave(.35, -.6, dT + ru * .8));
  }
  aberto(l) { if (l.para === 'entrada') return this.abre; const a = this.sala(l.de), b = this.sala(l.para); if (!a || !b) return 0; if (l.extra) return a.prog >= 1 && b.prog >= 1 ? 1 : 0; return a.prog >= 1 ? limita(b.prog / .5, 0, 1) : 0; }
  // pinta a terra com uma das cores de TERRAS (dá para trocar no meio do jogo)
  pinta(nome) { const T = TERRAS[nome] || TERRAS[TERRA_NOVA]; [...T.camadas, ...T.piso].forEach((c, i) => this.tinta[i].set(...c)); (this.matGrao ||= new THREE.MeshStandardMaterial({ roughness: .95, envMapIntensity: .7 })).color.set(T.grao); }
  terra() { this.tinta = Array.from({ length: 6 }, () => new THREE.Vector3()); this.pinta();
    const P = this.passo = this.leve ? .4 : .3; this.x0 = -43; this.y0 = -51; const nx = this.nx = Math.round(86 / P) + 1, ny = this.ny = Math.round(51.6 / P) + 1; this.z = new Float32Array(nx * ny); this.ru = new Float32Array(nx * ny);
    this.lz = [0, 0, 0]; const g = new THREE.BufferGeometry(), pos = new Float32Array(nx * ny * 3), nor = new Float32Array(nx * ny * 3), luz = new Float32Array(nx * ny * 3), idx = new Uint32Array((nx - 1) * (ny - 1) * 6); let k = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * nx + i, x = this.x0 + i * P, y = this.y0 + j * P; this.ru[q] = (nuvem(x * .55 + 50, y * .55 + 50) - .5) * .62; pos[q * 3] = x; pos[q * 3 + 2] = OZ - y; if (i < nx - 1 && j < ny - 1) { idx.set([q, q + 1, q + nx, q + 1, q + nx + 1, q + nx], k); k += 6; } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aLuz', new THREE.BufferAttribute(luz, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); this.geo = g; this.refaz();
    const m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .5 });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { uNeve: U.uNeve, uMolha: U.uMolha, tT: TX.chao, tTn: TX.chaoR, tR: TX.trilha, tRn: TX.trilhaR, uT: { value: this.tinta } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLuz; varying vec3 vW; varying vec3 vNo; varying vec3 vLu; varying vec3 vMu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMu=(modelMatrix*vec4(position,1.)).xyz; vW=position; vNo=normal; vLu=aLuz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vNo; varying vec3 vLu; varying vec3 vMu; uniform vec3 uT[6]; uniform float uNeve,uMolha; uniform sampler2D tT,tTn,tR,tRn;' + GLSL_RUIDO + GLSL_FOTO)
      .replace('#include <color_fragment>', `vec3 nb=normalize(vNo), pw=pesos(nb); float n1=qf(vW.xz*.09+3.), n2=qf(vW.xz*.7), pf=clamp(-vW.y/3.1,0.,1.);
        float dp=vW.z-${OZ}.+(qf(vW.xz*vec2(.07,.16)+20.)-.5)*13.+sin(vW.x*.21)*.8, c1=smoothstep(3.,7.,dp), c2=smoothstep(17.,21.5,dp), c3=smoothstep(33.,38.,dp), fx=smoothstep(.62,.7,qn(vec2(vW.x*.05+n1*2.,dp*.9)));
        float kp=smoothstep(.5-.12*c3,.75-.12*c3,qf(vW.xz*.13+9.))*(1.-pf*.7); vec3 fT,nT,fG,nG; float vT,aT,vG,aG; float mg=smoothstep(.35,.65,qf(vW.xz*.23+4.)); vec3 pp=vW;
        grao(tT,tTn,pp,pw,.165,mg,fT,nT,vT,aT); grao(tT,tTn,pp.zyx+7.,pw.zyx,.043,0.,fG,nG,vG,aG); nG=nG.zyx; vec3 md=vec3(.196,.131,.077); fT=mix(vec3(lum(fT)/.146),fT/md,.7); fG=mix(vec3(lum(fG)/.146),fG/md,.5); vec3 fo=mix(fT,fG,.32)*mix(.3,1.12,vT)*mix(.5,1.08,vG); float claro=smoothstep(1.5,3.2,lum(fT));
        vec3 fora=mix(uT[0],uT[1],c1); fora=mix(fora,uT[2],c2); fora=mix(fora,uT[3],c3); fora*=(.78+.5*n1)*(1.-.24*fx);
        vec3 parede=mix(fora*1.25+vec3(.05,.02,.0),fora*.62,smoothstep(.3,.7,qn(vec2(vW.y*2.6+n2*1.5,n1*3.)))), chao=mix(uT[4],uT[5],n1)*mix(vec3(1.),fora/max(.05,lum(fora))*.58,.32);
        // terra cortada de verdade: foto de trilha com pedrinhas encravadas, em faixas
        vec2 tq=vW.xz; vec3 pR=mix(texture2D(tR,tq/13.).rgb,texture2D(tR,vec2(tq.y,-tq.x)/10.+.2).rgb,mg); float lR=lum(pR)/.235, kR=smoothstep(.34,.6,qf(tq*vec2(.1,.17)+40.)*.9+(lR-1.)*.12+.1*c2)*(1.-smoothstep(.04,.2,pf));
        vec3 tom=mix(fora,parede,smoothstep(.03,.2,pf)); tom=mix(tom,chao,smoothstep(.55,.85,pf)*step(-.01,vLu.x)); vec3 c=tom*fo*.8*(.72+.45*n2); c=mix(c,fora*mix(vec3(lR),pR/vec3(.299,.224,.152),.75)*mix(.55,1.1,vT)*.86,kR*.85); float buraco=smoothstep(0.,-.5,vLu.x); c*=1.-.9*buraco;
        c*=1.-.42*smoothstep(.12,.4,pf)*(1.-smoothstep(.62,.95,pf)); float nv=uNeve*smoothstep(.3,.55,qf(vW.xz*.4)+.12)*(1.-smoothstep(.02,.12,pf)); c=mix(c,vec3(.66,.7,.76),nv); diffuseColor.rgb=c;
        vec2 gc=floor(vW.xz*2.3), gf=fract(vW.xz*2.3)-.5-(vec2(qh(gc),qh(gc+7.))-.5)*.7; float gema=step(.988-.012*c3,qh(gc+31.))*(1.-smoothstep(.02,.09,abs(gf.x)+abs(gf.y)))*(1.-smoothstep(.02,.2,pf));`)
      .replace('#include <normal_fragment_maps>', `vec2 rn=(texture2D(tRn,tq/13.).xy*2.-1.)*(1.-mg); normal=normalize(normal+(viewMatrix*vec4(mix(nT*1.15+nG*.8,nT*.5+vec3(rn.x,0.,rn.y)*1.6,kR*.85),0.)).xyz*(1.-.7*nv));`)
      .replace('#include <roughnessmap_fragment>', 'float um=uMolha*smoothstep(26.,2.,dp); diffuseColor.rgb*=1.-.3*um; float roughnessFactor=mix(1.,.5,claro)*(1.-.45*um);')
      .replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*max(vLu,0.)*(.35+1.25*smoothstep(.0,.9,pf))*(.55+.45*clamp(dot(normal,normalize(vViewPosition))*1.2,0.,1.)); outgoingLight+=gema*mix(vec3(.5,.9,1.2),vec3(1.3,.7,1.2),qh(gc+3.))*(.35+.5*c3);
        #include <opaque_fragment>`); };
    this.matTerra = m; const o = this.malhaTerra = new THREE.Mesh(g, m); o.receiveShadow = true; o.castShadow = true; o.frustumCulled = false; this.cena.add(o);
  }
  refaz(area) {
    const { nx, ny, x0, y0, passo: P, z, ru, geo: g } = this, p = g.attributes.position.array, n = g.attributes.normal.array, lu = g.attributes.aLuz.array;
    const i0 = area ? limita(Math.floor((area[0] - x0) / P), 0, nx - 1) : 0, i1 = area ? limita(Math.ceil((area[1] - x0) / P), 0, nx - 1) : nx - 1, j0 = area ? limita(Math.floor((area[2] - y0) / P), 0, ny - 1) : 0, j1 = area ? limita(Math.ceil((area[3] - y0) / P), 0, ny - 1) : ny - 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = j * nx + i, x = x0 + i * P, y = y0 + j * P; z[q] = this.fundo(x, y, ru[q]); lu[q * 3] = this.lz[0]; lu[q * 3 + 1] = this.lz[1]; lu[q * 3 + 2] = this.lz[2]; p[q * 3 + 1] = z[q] + (nuvem(x * .9, y * .9) - .5) * (z[q] > -.3 ? .34 : .12) * (Math.abs(x) > 41 || y > -1.5 || y < -49 ? 0 : 1); }
    for (let j = Math.max(1, j0 - 1); j <= Math.min(ny - 2, j1 + 1); j++) for (let i = Math.max(1, i0 - 1); i <= Math.min(nx - 2, i1 + 1); i++) { const q = j * nx + i, a = (p[(q - 1) * 3 + 1] - p[(q + 1) * 3 + 1]) / (2 * P), b = (p[(q - nx) * 3 + 1] - p[(q + nx) * 3 + 1]) / (2 * P), l = 1 / Math.sqrt(a * a + b * b + 1); n[q * 3] = a * l; n[q * 3 + 1] = l; n[q * 3 + 2] = -b * l; }
    if (!area) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (!i || !j || i === nx - 1 || j === ny - 1) n[(j * nx + i) * 3 + 1] = 1;
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.aLuz.needsUpdate = true; this.some(area); this.assenta(area);
  }
  // onde a luz da saída fica no mundo
  get pontoSaida() { return new THREE.Vector3(ENTRADA.x, -.5, OZ + .5); }
  areaDe(id) { const s = SALA[id]; let a = [s.x - s.rx * 1.4 - 2, s.x + s.rx * 1.4 + 2, s.y - s.ry * 1.4 - 2, s.y + s.ry * 1.4 + 3]; for (const l of LIGA) if (l.para === id || l.de === id) a = [Math.min(a[0], l.cx[0]), Math.max(a[1], l.cx[1]), Math.min(a[2], l.cx[2]), Math.max(a[3], l.cx[3])]; return a; }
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

  // terra dos quatro lados: daqui de dentro só se vê terra
  envolta() {
    const X = 43, A = OZ - .6, B = OZ + 51, F = 90;
    for (const [x0, x1, z0, z1] of [[-X - F, X + F, A - F, A], [-X - F, X + F, B - .4, B + F], [-X - F, -X, A, B], [X, X + F, A, B]]) {
      const nx = Math.ceil((x1 - x0) / 2), nz = Math.ceil((z1 - z0) / 2), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(Math.max(0, Math.abs(x) - X), Math.max(0, A - z, z - B)); p.setY(i, suave(0, 6, d) * (nuvem(x * .16 + 9, z * .16) * 2.6 - .4) + suave(4, 40, d) * 9 - .012); } g.computeVertexNormals(); g.setAttribute('aLuz', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3));
      const o = new THREE.Mesh(g, this.matTerra); o.receiveShadow = o.castShadow = true; this.cena.add(o);
    }
  }
  // a saída: um buraco sem porta, com a paisagem lá de fora e a luz do sol entrando
  porta() {
    const G = this.portal = new THREE.Group(), m = new Molde(), c = new Molde(true), r = sorteio(12); G.position.set(ENTRADA.x, -2.3, OZ + 2); G.rotation.x = -.75;
    this.uSaida = { t: { value: null }, f: { value: 0 }, r: { value: 0 } };
    const v = this.vista = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 5.2), new THREE.ShaderMaterial({ transparent: true, uniforms: this.uSaida, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform sampler2D t; uniform float f,r; varying vec2 v; ${GLSL_RUIDO}
        void main(){ vec2 p=(v-vec2(.5,.46))*vec2(2.,2.); float a=atan(p.y,p.x), d=length(p)+.09*sin(a*3.+1.)+.05*sin(a*7.)+.03*sin(a*13.); if(d>.97) discard; vec3 c=texture2D(t,v).rgb*.85; float b=smoothstep(.35,.95,d);
        c+=vec3(1.,.82,.5)*(.07+.03*sin(r*1.6))*(1.-b*.5); c=mix(c,vec3(1.5,1.12,.62),b*b*.55); c*=1.-.85*smoothstep(.86,.97,d); gl_FragColor=vec4(c,f*smoothstep(.97,.93,d));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` })); v.position.y = 2.35; G.add(v);
    for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, k = 1 + (r() - .5) * .16, t = .3 + r() * .42; m.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(a) * 3.15 * k, 2.2 + Math.cos(a) * 2.6 * k, .02 + r() * .2], rot: [r() * 3, i, r()], esc: [t, t * .8, t * .8], cor: ['#8a6f52', '#756050', '#9a8468', '#5f4a38'][i % 4] }); }
    for (let i = 0; i < 90; i++) { const a = r() * TAU, k = 1.02 + r() * .3; m.junta(formas.bola(7, 5), { pos: [Math.sin(a) * 3.15 * k, 2.2 + Math.cos(a) * 2.6 * k, r() * .4], esc: .1 + r() * .15, cor: ['#8a6a48', '#6e5238', '#a5845c'][i % 3] }); }
    for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3, x = Math.sin(a) * 2.9, y = 2.2 + Math.cos(a) * 2.5, L = .6 + r() * 1.1; c.cano([[x * 1.1, y + .3, .1], [x, y - L * .4, .4], [x + (r() - .5) * .5, y - L, .35]], .07 + r() * .04, .015, '#e8cfae', { seg: 7, lados: 5 }); }
    for (const [k, mt] of [[m, MAT.dentro], [c, MAT.raiz]]) { const o = new THREE.Mesh(k.geometria(false), mt); o.castShadow = o.receiveShadow = true; G.add(o); }
    // raios de luz caindo no túnel
    const R = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: this.uSaida, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float f,r; varying vec2 v; void main(){ float x=abs(v.x-.5)*2., l=smoothstep(1.,.2,x)*pow(v.y,1.6)*smoothstep(1.,.72,v.y), q=.65+.35*sin(v.x*23.+sin(r*.5)*2.)*sin(v.x*9.-r*.3); gl_FragColor=vec4(vec3(1.,.83,.52)*l*q*f*.34,1.); }' });
    const raio = this.raio = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 8.5).rotateX(-Math.PI / 2 + .12), R); raio.position.set(ENTRADA.x, -.3, OZ + 5.4); raio.renderOrder = 4; this.cena.add(raio, G); this.uSaida.f.value = this.abre; this.luzSaida();
  }
  luzSaida() { const f = this.uSaida.f.value; this.portal.visible = this.raio.visible = f > .01; this.portal.scale.setScalar(.4 + .6 * f); }
  // um quadro da toca: abre o túnel da saída aos poucos e faz a luz pulsar
  vive(dt) {
    this.uSaida.r.value += dt; if (this.abrindo) { this.abre = Math.min(1, this.abre + dt / 3); if ((this._tA = (this._tA || 0) + dt) > .1 || this.abre >= 1) { this._tA = 0; this.refaz([-7, 7, LIGA[0].cx[2], .6]); } if (this.abre >= 1) this.abrindo = false; }
    if (this.abre >= 1 && this.uSaida.f.value < 1) { this.uSaida.f.value = Math.min(1, this.uSaida.f.value + dt / 1.6); this.luzSaida(); }
  }
  recheio() { this.graos(); // só pedras em cima da terra que ainda não foi cavada: galho, planta e névoa ficam do lado de fora
    const m = new Molde(), r = this.r, longe = (x, y, d) => Math.abs(x) < 41 - d && y < -1.5 - d && y > -49 + d && Math.hypot(x / (5.5 + d), (y + 2) / (4 + d)) > 1 && [[0, 0], [d + .5, 0], [-d - .5, 0], [0, d + .5], [0, -d - .5]].every(q => this.profundidade(x + q[0], y + q[1]) > -.12);
    const anota = (k, a, pts) => this.rec.push({ k, a, b: k.p.length / 3, pts, some: false }); // guarda onde está cada coisa, para sumir quando alguém cavar ali
    this.moldes = [m];
    for (let i = 0; i < 560; i++) { const x = (r() - .5) * 84, y = -1.5 - r() * 48, t = .1 + r() * r() * r() * 1.5; if (longe(x, y, t)) { const a = m.p.length / 3; m.junta(formas.pedra(i % 8 + 1, t < .22 ? 1 : undefined), { pos: [x, t * .18, OZ - y], rot: [r(), i, 0], esc: [t, t * .7, t * .85], cor: ['#8d8270', '#9a8a72', '#75695a'][i % 3] }); anota(m, a, [[x, y]]); } }
    for (let i = 0; i < 150; i++) { const a = r() * 4 | 0, x = a < 2 ? (a ? 1 : -1) * (44 + r() * 26) : (r() - .5) * 130, z = a < 2 ? OZ - 20 + r() * 90 : a === 2 ? OZ - 2 - r() * 26 : OZ + 52 + r() * 24, t = .2 + r() * r() * 2.2; m.junta(formas.pedra(i % 8 + 1), { pos: [x, .3 + t * .2, z], rot: [r(), i, 0], esc: [t, t * .7, t * .85], cor: ['#8d8270', '#9a8a72', '#75695a'][i % 3] }); }
    { const o = new THREE.Mesh(m.geometria(false), MAT.mundo); o.castShadow = o.receiveShadow = true; this.cena.add(o); m.malha = o; m.zera(); }
  }
  // torrõezinhos e pedrinhas soltas: milhares de cópias pequenas que assentam no relevo e descem quando alguém cava
  graos() {
    const N = LEVE ? 1500 : 6500, B = 8, r = sorteio(77), gr = Array.from({ length: B }, () => []); for (let i = 0; i < N; i++) { const x = (r() - .5) * 86, y = -1 - r() * 49; gr[Math.min(B - 1, ((x + 43) / 86 * 4 | 0) * 2 + (y < -25 ? 1 : 0))].push([x, y, .03 + r() ** 4 * .1, r() * 6, r() * 6, i]); }
    this.soltos = gr.filter(l => l.length).map((l, k) => { const o = new THREE.InstancedMesh(formas.pedra(k + 1, 1), this.matGrao ||= new THREE.MeshStandardMaterial({ roughness: .95, envMapIntensity: .7 }), l.length), c = new THREE.Color(), C = ['#8a6b4c', '#97775a', '#7c5f43', '#a88c6c', '#b7a68a', '#6e543c']; l.forEach((g, i) => o.setColorAt(i, c.set(C[g[5] % 6]).multiplyScalar(.75 + r() * .4))); o.receiveShadow = true; o.castShadow = !LEVE; o.userData.l = l; this.cena.add(o); return o; }); this.assenta();
  }
  assenta(a) { if (!this.soltos) return; const M = this._mG ||= new THREE.Matrix4(), q = this._qG ||= new THREE.Quaternion(), e = this._eG ||= new THREE.Euler(), p = this._pG ||= new THREE.Vector3(), s = this._sG ||= new THREE.Vector3(); for (const o of this.soltos) { let mudou = false; o.userData.l.forEach((g, i) => { if (a && (g[0] < a[0] || g[0] > a[1] || g[1] < a[2] || g[1] > a[3])) return; const h = this.profundidade(g[0], g[1]), t = g[2] * (h < -.4 ? .8 : 1); o.setMatrixAt(i, M.compose(p.set(g[0], h + t * .25, OZ - g[1]), q.setFromEuler(e.set(g[3], g[4], 0)), s.set(t, t * .75, t * .9))); mudou = true; }); if (mudou) { o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere(); } } }
  // o que estava no caminho some quando a terra é cavada
  some(area) { for (const q of this.rec) { if (q.some || !q.k.malha) continue; if (!q.pts.some(([x, y]) => (!area || (x > area[0] && x < area[1] && y > area[2] && y < area[3])) && (this.profundidade(x, y) < -.3 || this.buracos?.some(b => Math.hypot(x - b.x, y - b.y) < b.r * 1.5)))) continue; q.some = true; const p = q.k.malha.geometry.attributes.position; for (let i = q.a; i < q.b; i++) p.setXYZ(i, q.pts[0][0], -30, OZ - q.pts[0][1]); p.needsUpdate = true; } }

  // coloca os enfeites de cada sala (muda quando a sala é construída ou melhorada)
  arruma(s) {
    const velho = this.enfeites[s.id]; if (velho) { this.cena.remove(velho); velho.traverse(o => o.userData.meu && o.geometry.dispose()); } if (s.prog < 1) return;
    const q = SALA[s.id], g = new THREE.Group(), m = new Molde(), b = new Molde(), d = new Molde(), L = new Molde(), r = sorteio(q.x * 7 + 99), K = q.k; g.scale.setScalar(K); g.position.set(q.x, this.chaoDe(s.id) + .03, OZ - q.y + 2.6 * K); const n = s.nivel || 1, luz = '#' + this.corLuz(s).getHexString(), G0 = cresce(s);
    const brilha = (x, z, t, cor = '#8ff0d8', y = 0) => cogumelo(m, x, z, y, t * 1.05, mix('#7d5530', cor, .16));
    if (s.tipo === 'salao') { // trono de plantas
      for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; d.junta(formas.folha(.3, .3, 12, .48), { pos: [Math.sin(a) * .4, .55 + (i % 2) * .12, -3 + Math.cos(a) * .3], rot: [.12 - (i % 2) * .22, a, 0], esc: [2.3, 2, 2.5 - (i % 2) * .4], cor: (x, y, z) => (Math.abs(x) < .025 ? '#a8b878' : mix(i % 2 ? '#3c6428' : '#2e5424', '#6d9440', z)) }); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; d.junta(formas.folha(-.1, .3, 10, .45), { pos: [Math.sin(a) * .3, 1, -3 + Math.cos(a) * .25], rot: [-.12, a, 0], esc: [1.4, 1.2, 1.5], cor: (x, y, z) => mix('#547e32', '#8aa854', z) }); }
      m.bola([0, .4, -3], [1.5, .75, 1.1], '#4c5e2a'); for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; d.junta(formas.folha(-.35, .25, 14, .4), { pos: [Math.sin(a) * 1.7, .6, -4.1], rot: [-1.75, 0, -a * .9], esc: [2, 2.2, 3.3 - Math.abs(i - 2) * .5], cor: (x, y, z) => mix('#305826', '#7a9c48', z) }); }
      for (const [x, z, c] of [[-1.8, -2.2, '#ff8fb0'], [1.85, -2.3, '#ffffff'], [-2.3, -3.6, '#ffd04a'], [2.35, -3.5, '#c79bf5']]) flor(d, x, z, .1, .8, c, '#f0a92a', .55);
    } else if (s.tipo === 'bercario') {
      const N = n * 3; for (let i = 0; i < N; i++) { const p = lugarOvo(i); for (let k = 0; k < 46; k++) { const a = r() * TAU, y = r(), d = .46 + (r() - .5) * .16 + (1 - y) * .08; m.junta(formas.bola(7, 5), { pos: [p[0] + Math.sin(a) * d, .03 + y * .2, p[1] + Math.cos(a) * d], esc: [.06 + r() * .05, .055, .06 + r() * .05], cor: ['#7a5c3e', '#95754e', '#5f462f'][k % 3] }); } for (let k = 0; k < 16; k++) { const a = r() * TAU, d = .42 + r() * .14, h = .1 + r() * .14; m.cano([0, .5, 1].map(u => [p[0] + Math.sin(a + u) * d, h + Math.sin(u * 3) * .04, p[1] + Math.cos(a + u) * d]), .018, .01, ['#a89a5c', '#7f7a3e', '#c2ad78'][k % 3], { seg: 4, lados: 4 }); } m.bola([p[0], .04, p[1]], [.4, .1, .4], '#5a4128'); }
    } else if (s.tipo === 'despensa') {
      for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; m.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(a) * 2.05 - .9, .1, -2.7 + Math.cos(a) * 1.5], esc: [.26, .2, .24], cor: ['#8b8578', '#a0978a'][i % 2] }); }
    } else if (s.tipo === 'dormitorio') {
      for (let i = 0; i < 4 + n; i++) { const x = -3.3 + (i % 5) * 1.65, z = i < 5 ? -3.6 : -1.6; d.junta(formas.folha(-.15, .55, 8, .5), { pos: [x, .16, z - .75], esc: [1.3, 1, 1.6], cor: (a, b, c) => mix('#5a6e34', '#8f8f50', c) }); m.bola([x, .12, z], [.7, .14, .8], '#7f7a45'); }
    } else if (s.tipo === 'jardim') {
      m.bola([0, .02, -2.6], [3.3, .3, 1.5], '#6a7a34'); for (let i = 0; i < 8 + n * 7; i++) { const a = r() * TAU, k = Math.sqrt(r()); brilha(Math.sin(a) * k * 3, -2.6 + Math.cos(a) * k * 1.3, .45 + r() * .8, ['#8ff0d8', '#c9f59a', '#a8d8ff'][i % 3], .1); } for (let i = 0; i < 8; i++) d.junta(formas.folha(.15, .3), { pos: [(r() - .5) * 5, .22, -1.4 - r() * 2.4], rot: [0, r() * TAU, 0], esc: .8, cor: '#5a7a34' });
    } else if (s.tipo === 'fonte') { // poça de água com pedrinhas molhadas e raízes pingando
      m.bola([0, .02, -2.7], [2.5, .12, 1.35], '#4a3a2c', { a: 30, b: 10 }); const N = 26; for (let i = 0; i < N; i++) { const a = i / N * TAU, t = .2 + r() * .22; m.junta(formas.pedra(i % 8 + 1), { pos: [Math.sin(a) * 2.45, .12, -2.7 + Math.cos(a) * 1.35], rot: [r(), i, 0], esc: [t, t * .7, t], cor: ['#6f767a', '#858c8c', '#5a6062'][i % 3] }); }
      const ag = new THREE.Mesh(POCA, AGUA); ag.position.set(0, .1, -2.7); ag.scale.set(2.3, .13, 1.22); ag.receiveShadow = true; g.add(ag); for (let i = 0; i < 3 + Math.min(n, 3) * 3; i++) { const o = novaCoisa('gota', false); o.scale.setScalar(.35 + r() * .3); o.position.set((r() - .5) * 5.4, .06, -.9 - r() * 3.4); g.add(o); } for (let i = 0; i < 5; i++) d.junta(formas.folha(-.1, .4, 8, .5), { pos: [-2.4 + i * 1.2, .15, -4], rot: [-.5, (r() - .5), 0], esc: 1, cor: '#4f7a3c' });
    } else if (s.tipo === 'raizal') { // canteirinhos com raízes doces saindo da terra
      for (let l = 0; l < Math.min(4, 1 + n); l++) { const z = -3.9 + l * 1.05; m.bola([0, .02, z], [2.9, .24, .4], (x, y) => mix('#4a3320', '#6e5034', y * .5 + Math.sin(x * 14) * .2), { a: 24, b: 10 }); for (let i = 0; i < 6; i++) { const x = -2.3 + i * .92 + (r() - .5) * .2; m.bola([x, .24, z], [.2, .24, .2], (a, y) => mix('#a4562a', '#e8a868', y * .5 + .5), { a: 14, b: 10 }); for (let k = 0; k < 4; k++) d.junta(formas.folha(-.1, .5, 6, .42), { pos: [x, .44, z], rot: [-.9, k * 1.57 + i, 0], esc: .5, cor: mix('#5f8a38', '#93b25c', r()) }); } }
    } else if (s.tipo === 'enfermaria') { // caminhas de musgo e flores
      for (let i = 0; i < Math.min(5, 2 + n); i++) { const x = -2.8 + i * 1.45; m.bola([x, .1, -3.2], [.62, .2, .9], (a, y) => mix('#5a7a34', '#a3bc62', y * .5 + .5), { a: 18, b: 12 }); { const k = '#d8506a'; for (const s of [-1, 1]) m.bola([x + s * .13, .27, -3.36], [.19, .07, .19], k, { a: 14, b: 8, rot: [0, s * .5, 0] }); m.junta(formas.cone(18), { pos: [x, .27, -3.06], rot: [Math.PI / 2, 0, 0], esc: [.29, .42, .065], cor: k }); } } for (const [x, z, c] of [[-3.3, -2, '#ffffff'], [3.2, -2.1, '#ff9ab0'], [0, -4.4, '#ffe08a']]) flor(d, x, z, .05, .7, c, '#f0a92a', .42);
    } else if (s.tipo === 'quartel') { // pedras para empurrar e espinhos guardados
      for (const x of [-2.4, 2.4]) { m.junta(formas.pedra(x > 0 ? 4 : 7), { pos: [x, .55, -2.9], esc: [.85, .7, .8], cor: '#9a9287' }); m.junta(formas.pedra(2), { pos: [x + .7, .25, -2.1], esc: .35, cor: '#857d72' }); }
      for (let i = 0; i < 4 + n * 3; i++) { const x = -1.3 + i * (2.6 / (3 + n * 3)); m.cano([[x, 0, -3.6], [x + .05, .9, -4], [x + .02, 1.9 + (i % 3) * .3, -4.5]], .12, .01, i % 2 ? '#7a452a' : '#8f5c36', { seg: 6, lados: 7 }); }
    } else if (NOVAS[s.tipo]) NOVAS[s.tipo]({ m, b, d, L, n: Math.min(n, 5), r, g });
    else if (q.tunel) { /* só passagem */ } else { for (let i = 0; i < 7; i++) m.junta(formas.pedra(i + 1), { pos: [(r() - .5) * q.rx / K, .1, -1 - r() * 3], esc: .12 + r() * .2, cor: '#a58a6c' }); }
    { const G = cresce(s), ch = this.chaoDe(s.id); for (let i = 0; i < 80; i++) { const a = r() * TAU, e = .66 + r() * .22, x = Math.sin(a) * q.rx * G * e / K, y = Math.cos(a) * q.ry * G * e / K, h = (this.profundidade(q.x + x * K, q.y + y * K) - ch) / K; if (h > .9) continue; m.junta(formas.bola(7, 5), { pos: [x, h + .02, -2.6 - y], esc: [.07 + r() * .1, .06 + r() * .06, .07 + r() * .1], cor: ['#8a6a48', '#6e5238', '#a5845c'][i % 3] }); } } // terra que elas tiraram ao cavar
    for (const [k, mt] of [[m, MAT.dentro], [b, MAT.luz], [d, MAT.dentroDois], [L, MAT.lampada]]) if (k.i.length) { const o = new THREE.Mesh(k.geometria(false), mt); o.userData.meu = true; o.castShadow = mt !== MAT.luz && mt !== MAT.lampada; o.receiveShadow = mt !== MAT.lampada; g.add(o); }
    this.cena.add(g); this.enfeites[s.id] = g; if (s.tipo === 'despensa') { s.pilha = null; g.userData.pilha = []; for (let i = 0; i < 26; i++) { const c = novaCoisa(this.migalha || 'migalha'); const k = Math.sqrt((i + .5) / 26), a = i * 2.4; c.scale.setScalar(.75 + (i % 3) * .12); c.position.set(Math.sin(a) * k * 1.7 - .9, i < 14 ? 0 : i < 22 ? .55 : 1.05, -2.7 + Math.cos(a) * k * 1.1 * (i < 14 ? 1 : .6)); if (i >= 14) c.position.x = (c.position.x + .9) * .55 - .9; c.rotation.y = i; c.visible = false; g.add(c); g.userData.pilha.push(c); } g.userData.itens = new THREE.Group(); g.add(g.userData.itens); this._sig = null; }
  }
  // põe na despensa as folhas e os itens que o reino guardou
  mostraItens(J) { const sig = Object.values(J.itens).map(n => Math.min(n, 5)).join() + Math.min(6, Math.ceil(J.folhas / 8)); if (sig === this._sig) return; this._sig = sig; const d = this.salas.find(s => s.tipo === 'despensa'), G = d && this.enfeites[d.id]?.userData.itens; if (!G) return; G.clear(); let i = 0; const poe = (t, n, e) => { if (!n) return; const c = i++, x = 1.75 + (c % 3) * .95, z = -4.1 + Math.floor(c / 3) * 1.15; for (let k = 0; k < n; k++) { const o = novaCoisa(t); o.scale.setScalar(e); o.position.set(x + Math.sin(k * 2.4) * .22 * (k > 0), k * .14, z + Math.cos(k * 2.4) * .22 * (k > 0)); o.rotation.y = k * 1.7; G.add(o); } }; for (const t in J.itens) poe(t, Math.min(5, J.itens[t]), .42); poe('folha', Math.min(6, Math.ceil(J.folhas / 8)), .42); }
  mostraComida(frac) { for (const s of this.salas) { const p = this.enfeites[s.id]?.userData.pilha; if (p) p.forEach((c, i) => { c.visible = i / p.length < frac; }); } }
}
// o mesmo ninho, já no mundo
export function pontoNinho(id, i, toca) { const [x, z] = lugarOvo(i), q = SALA[id]; return new THREE.Vector3(q.x + x * q.k, toca.chaoDe(id) + .1, OZ - q.y + (2.6 + z) * q.k); }
export function lugarOvo(i) { return [-2.4 + (i % 3) * 2.4 + (Math.floor(i / 3) % 2) * .7, -2.6 - Math.floor(i / 3) * 1.05]; }
