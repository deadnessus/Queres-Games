// O mundo lá fora, visto do tamanho de uma formiga: Casa, Floresta ou Parquinho.
import * as THREE from '../vendor/three/three.min.js';
import { MAT, MEDIO, Molde, U, formas, materialAgua } from './molde.js';
import { materialPoca } from './plantas.js';
import { galho, tanchagem, denteDeLeao, trevo, bolota, pinha, copias, moldeMusgo, moldeEspiga, Nevoa } from './natureza.js';
import { mix } from './modelos.js';
import { novoCeu, folhasSecas, grama, detalheGrama, materialChao, arvore, cogumelo, flor, samambaia, pedra, Caindo, UC } from './plantas.js';
import { arcoIris } from './clima.js';
import { nuvem, suave, sorteio, TAU, limita } from './util.js';

export const RAIO_MUNDO = 108;
// a toca fica bem longe daqui (z a partir de 500): quem está fora não vê dentro, e quem está dentro não vê fora
export const FOSSO = { x: 43, z0: 500, z1: 551 };
export const noFosso = (x, z, r = 0) => Math.abs(x) < FOSSO.x + r && z > FOSSO.z0 - r && z < FOSSO.z1 + r;
const POCAS = { casa: [[-70, 30, 9], [74, -12, 6]], floresta: [[-66, -62, 11], [72, -58, 7], [66, 66, 10], [-34, 46, 6]], parquinho: [[-70, 8, 9], [70, 40, 10]] };
const longeFosso = (x, z) => Math.hypot(Math.max(0, Math.abs(x) - FOSSO.x), Math.max(0, FOSSO.z0 - z, z - FOSSO.z1));
const caixa = (m, p, e, cor, o = {}) => m.junta(formas.cubo(), { pos: p, esc: e, cor, ...o });
const cil = (m, p, r, h, cor, o = {}) => m.junta(formas.tubo(1, o.r2 ?? 1, o.n || 28, o.aberto), { pos: p, esc: [r, h, r], cor, ...o });

export class Fora {
  constructor(lugar, leve) {
    this.lugar = lugar; this.leve = leve; this.cena = new THREE.Scene(); this.obst = []; this.arvores = []; this.r = sorteio({ casa: 11, floresta: 23, parquinho: 37 }[lugar]);
    this.cena.fog = new THREE.Fog('#dfe6e2', leve ? 34 : 48, leve ? 120 : 170); this.ceu = novoCeu(); this.cena.add(this.ceu);
    this.luz = new THREE.HemisphereLight('#dff1ff', '#8a7a4c', 1.1); this.cena.add(this.luz);
    const s = this.sol = new THREE.DirectionalLight('#fff0d0', 2.6); s.castShadow = true; s.shadow.mapSize.setScalar(leve ? 1024 : 2048); const c = s.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 1; c.far = 160; s.shadow.bias = -.0006; s.shadow.normalBias = .05; s.shadow.radius = leve ? 3 : 7; this.cena.add(s, s.target);
    this.pecas = { mundo: new Molde(), liso: new Molde(), dois: new Molde(), folhagem: new Molde(), flores: new Molde(), casca: new Molde(true), tronco: new Molde(true), copa: new Molde(), gotas: new Molde() };
    this[lugar](); this.longe(); this.ninho(); this.chao(); this.vegetacao(); this.flores(); this.solo(); this.mata();
    for (const k in this.pecas) if (this.pecas[k].i.length) { const o = this.fatia(this.pecas[k].geometria(false), k === 'flores' ? MAT.dois : k === 'gotas' ? materialAgua(.22) : MAT[k], k !== 'gotas'); this.cena.add(o); if (k === 'flores') this.malhaFlores = o; } this.pecas = null;
    if (leve) this.nevoa = new Nevoa(this.cena); this.caindo = new Caindo(this.cena, leve ? 420 : 1300); this.arco = arcoIris(); this.cena.add(this.arco); this.partes = this.cena.children.filter(o => !o.isLight && o !== s.target);
    this.brilho = new THREE.PointLight('#fff0c4', 0, 26, 1.4); this.cena.add(this.brilho); // a luz que entra pela saída da toca
  }
  // divide uma malha grande em quadrados: a placa de vídeo só desenha os que aparecem na tela
  fatia(g, mat, sombra) {
    const L = 24, I = g.index.array, P = g.attributes.position.array, q = new Map(), G = new THREE.Group(); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, k = Math.floor(limita(P[a], -168, 167) / L) * 100 + Math.floor(limita(P[a + 2], -168, 167) / L); let l = q.get(k); if (!l) q.set(k, l = []); l.push(I[i], I[i + 1], I[i + 2]); }
    const c = new THREE.Box3(), v = new THREE.Vector3(); for (const l of q.values()) { const o = new THREE.BufferGeometry(); for (const n in g.attributes) o.setAttribute(n, g.attributes[n]); o.setIndex(l); c.makeEmpty(); for (const i of l) c.expandByPoint(v.fromArray(P, i * 3)); o.boundingSphere = c.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(o, mat); m.castShadow = sombra; m.receiveShadow = true; G.add(m); } return G;
  }
  // o que fica jogado no chão: folhas secas, gravetos e pedrinhas
  solo() {
    const r = this.r, mata = this.lugar === 'floresta', l = [], n = (mata ? 820 : 210) * (this.leve ? .45 : 1), c = this.pecas.casca, m = this.pecas.mundo; const p = (a, b) => { const g = r() * TAU, d = Math.sqrt(a * a + r() * (b * b - a * a)); return [Math.sin(g) * d, Math.cos(g) * d]; };
    for (let i = 0; i < n; i++) { const [x, z] = p(6.5, 114), t = this.tipo(x, z); if (!mata && (t[0] > .3 || t[1] > .3) && r() > .25) continue; if (noFosso(x, z, 1) || (!this.livre(x, z, .8) && Math.hypot(x, z) < RAIO_MUNDO - 6)) continue; l.push([x, this.altura(x, z) + .03, z, 2 + r() * (mata ? 3.6 : 2.4)]); } folhasSecas(this.cena, l, r);
    for (let i = 0; i < (mata ? 210 : 90) * (this.leve ? .45 : 1); i++) { const [x, z] = p(6.5, 102), L = 1 + r() * r() * 5.5; if (this.tipo(x, z)[0] > .3 || noFosso(x, z, 3) || !this.livre(x, z, 1)) continue; galho(c, x, z, r() * TAU, L, .035 + L * .017 + r() * .035, r, (X, Z) => this.altura(X, Z)); }
    for (let i = 0; i < (this.leve ? 380 : 1100); i++) { const [x, z] = p(5, 102), t = .06 + r() * r() * .3; if (noFosso(x, z, .5)) continue; m.junta(formas.pedra(i % 9 + 1, t < .16 || this.leve ? 1 : 2), { pos: [x, this.altura(x, z) + t * .3, z], rot: [r(), r() * 6, 0], esc: [t, t * .75, t * .9], cor: ['#85705a', '#9a8264', '#6b5744', '#a8947a'][i % 4] }); }
  }
  // o que faz a mata parecer mata: galhos grandes, plantinhas rasteiras, musgo, capim com semente, pinhas e bolotas
  mata() {
    const r = this.r, mt = this.lugar === 'floresta', q = this.leve ? .5 : 1, H = (x, z) => this.altura(x, z), { folhagem: f, dois: d, casca: c, gotas: g, mundo: m } = this.pecas, acha = (n, a, b, R, faz) => { for (let i = 0, t = 0; i < n && t < n * 6; t++) { const an = r() * TAU, k = Math.sqrt(a * a + r() * (b * b - a * a)), x = Math.sin(an) * k, z = Math.cos(an) * k, T = this.tipo(x, z); if (T[0] > .2 || T[1] > .2 || (z > 3 && Math.abs(x) < 6 && k < 13) || !this.livre(x, z, R)) continue; faz(x, z, i); i++; } };
    acha(mt ? 17 : 8, 17, 98, 3, (x, z) => { const p = galho(c, x, z, r() * TAU, 8 + r() * 7, .32 + r() * .3, r, H); for (const e of p) this.bloqueia(e[0], e[2], .45); });
    acha((mt ? 62 : 48) * q, 9, 99, 1.2, (x, z) => tanchagem(f, x, z, H(x, z), 1.5 + r() * 1.5, r, H, g)); acha((mt ? 18 : 46) * q, 10, 98, 1, (x, z, i) => denteDeLeao(f, d, x, z, H(x, z), 1.5 + r() * 1.1, r, i % 3 === 0));
    acha((mt ? 48 : 38) * q, 8, 98, .8, (x, z) => { const n = 5 + r() * 9; for (let i = 0; i < n; i++) { const X = x + (r() - .5) * 3.6, Z = z + (r() - .5) * 3.6; if (this.livre(X, Z, .3)) trevo(f, X, Z, H(X, Z), .5 + r() * 1.1, r); } });
    acha((mt ? 30 : 11) * q, 9, 96, 1, (x, z) => { const n = 2 + r() * 4; for (let i = 0; i < n; i++) { const X = x + (r() - .5) * 2.4, Z = z + (r() - .5) * 2.4; cogumelo(m, X, Z, H(X, Z), .5 + r() * 1, ['#8d5a32', '#b08a5a', '#6e4a34', '#a8743c'][i % 4]); } });
    if (mt) { acha(30 * q, 8, 94, .8, (x, z) => bolota(m, [x, H(x, z) + .3, z], .62 + r() * .2, r)); acha(16 * q, 13, 96, 1.6, (x, z) => { pinha(m, [x, H(x, z) + .8, z], 1.7 + r() * .6, r); this.bloqueia(x, z, 1.1); }); }
    const mu = [], es = []; for (const a of this.arvores) for (let i = 0; i < 26 * q; i++) { const an = r() * TAU, k = a.R * (1.05 + r() * r() * 1.5), x = a.x + Math.sin(an) * k, z = a.z + Math.cos(an) * k; mu.push([x, H(x, z), z, .45 + r() * .7, r() * TAU]); } acha((mt ? 120 : 46) * q, 8, 100, .2, (x, z) => { const n = 3 + r() * 7; for (let i = 0; i < n; i++) { const g = r() * TAU, k = Math.sqrt(r()) * 1.7, X = x + Math.sin(g) * k, Z = z + Math.cos(g) * k; mu.push([X, H(X, Z), Z, .3 + r() * .65, r() * TAU]); } }); acha((mt ? 170 : 430) * q, 10, 101, .4, (x, z) => es.push([x, H(x, z), z, .7 + r() * .7, r() * TAU, (r() - .5) * .3])); copias(this.cena, moldeMusgo(), MAT.dois, mu); copias(this.cena, moldeEspiga(), MAT.folhagem, es, true);
  }
  // a parte nova do mapa, bem longe da toca: poças, pedras grandes, troncos, um círculo de cogumelos e mais árvores
  longe() {
    const { mundo: m, folhagem: f, casca: c } = this.pecas, r = this.r, mt = this.lugar === 'floresta', H = (x, z) => this.altura(x, z), vale = (x, z, R) => this.livre(x, z, R) && this.tipo(x, z)[0] < .2 && this.tipo(x, z)[1] < .2 && !(this.lugar === 'casa' && z < -58);
    this.pes2((mt ? [[-84, -46, 6.4], [-48, -84, 6], [2, -92, 7], [56, -78, 6], [88, -38, 6.6], [93, 14, 5.6], [82, 56, 6.4], [-92, 6, 6], [-84, 50, 6.8], [-36, 78, 5.6], [34, 82, 6]] : [[88, -22, 5.8], [84, 44, 6.2], [-88, -26, 6], [-86, 36, 5.6], [-46, 84, 5.4], [42, 82, 6]]));
    // poças: a água reflete o céu, e as gotas nascem por perto
    for (const [x, z, R] of this.pocas) { const o = new THREE.Mesh(new THREE.CircleGeometry(R, 56).rotateX(-Math.PI / 2), materialPoca()); o.position.set(x, .02, z); o.receiveShadow = true; this.cena.add(o); this.bloqueia(x, z, R * .86); for (let i = 0; i < R * 9; i++) { const a = r() * TAU, k = R * (.94 + r() * .22), t = .12 + r() * r() * .6, X = x + Math.sin(a) * k, Z = z + Math.cos(a) * k; m.junta(formas.pedra(i % 9 + 1), { pos: [X, H(X, Z) + t * .1, Z], rot: [r(), i, 0], esc: [t, t * .6, t * .9], cor: ['#6f6a60', '#867c6c', '#59544c'][i % 3] }); } for (let i = 0; i < 5; i++) { const a = r() * TAU, k = R * 1.25, X = x + Math.sin(a) * k, Z = z + Math.cos(a) * k; samambaia(f, X, Z, H(X, Z), 3 + r() * 3, r); } }
    { const [x, z] = this.lugar === 'casa' ? [64, 52] : [-58, 62]; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, X = x + Math.sin(a) * 9, Z = z + Math.cos(a) * 9; cogumelo(m, X, Z, H(X, Z), 2.4 + r() * 2.2, ['#96693c', '#6b3a26', '#a8743c'][i % 3]); this.bloqueia(X, Z, .9); } } // círculo de cogumelos
    for (let i = 0, t = 0; i < (this.leve ? 7 : 12) && t < 120; t++) { const a = r() * TAU, d = 74 + r() * 26, x = Math.sin(a) * d, z = Math.cos(a) * d, T = 3 + r() * 4.5; if (!vale(x, z, T + 1)) continue; pedra(m, x, z, H(x, z), T, i + 3); this.bloqueia(x, z, T * .93); i++; }
    for (let i = 0, t = 0; i < 3 && t < 60; t++) { const a = r() * TAU, d = 78 + r() * 18, x = Math.sin(a) * d, z = Math.cos(a) * d; if (!vale(x, z, 6)) continue; for (const e of galho(c, x, z, r() * TAU, 17 + r() * 8, 1.1 + r() * .7, r, H)) this.bloqueia(e[0], e[2], 1.3); i++; }
  }
  pes2(l) { for (const [x, z, R] of l) { arvore(this.pecas.casca, this.pecas.copa, x, z, this.altura(x, z), R, 60, Math.round(R * 11 + x), 46, (X, Z) => this.altura(X, Z)); this.bloqueia(x, z, R * 1.12); this.arvores.push({ x, z, R, alt: 60 }); } }
  get pocas() { return POCAS[this.lugar]; }
  // tipo de chão em cada lugar: [piso, areia, terra]
  tipo(x, z) {
    let piso = 0, areia = 0, terra = 1 - suave(5, 10, Math.hypot(x, z));
    if (this.lugar === 'casa') piso = suave(-25.6, -26.4, z);
    if (this.lugar === 'parquinho') areia = 1 - suave(20.5, 22, Math.hypot(x - 32, z + 22));
    if (this.lugar === 'floresta') terra = Math.max(terra, suave(.55, .75, nuvem(x * .06 + 3, z * .06)));
    return [piso, areia, terra];
  }
  altura(x, z) {
    const d = Math.hypot(x, z), plano = suave(6, 22, d), forca = this.lugar === 'floresta' ? 5 : 3; let h = (nuvem(x * .035 + 11, z * .035 + 5) - .5) * forca * plano + (nuvem(x * .13, z * .13) - .5) * .7 * plano;
    if (this.lugar === 'casa') h = h * suave(-24, -14, z) + .25 * suave(-25.4, -26.6, z);
    if (this.lugar === 'parquinho') { const a = Math.hypot(x - 32, z + 22), q = 1 - suave(20, 24, a); h = h * (1 - q) + q * ((nuvem(x * .12 + 40, z * .12) - .5) * 2.2 + Math.sin(x * .7 + z * .3) * .07); }
    for (const [X, Z, R] of this.pocas) { const a = Math.hypot(x - X, z - Z) / R; if (a < 1.9) h = h * suave(.95, 1.9, a) + .16 * suave(.9, 1.05, a) * (1 - suave(1.2, 1.9, a)) - .5 * (1 - suave(.55, 1.03, a)); }
    h = h * suave(0, 9, longeFosso(x, z)) + .16 * (1 - suave(1, 7, longeFosso(x, z)));
    h += .9 * Math.exp(-Math.pow((d - 3.1) / 1.05, 2)) - .55 * Math.exp(-d * d / 2.2); // montinho da entrada
    if (d > RAIO_MUNDO - 4 && !(this.lugar === 'casa' && z < -20)) h += Math.pow((d - RAIO_MUNDO + 4) * .16, 1.6);
    return h;
  }
  // liga ou desliga tudo o que só existe lá fora
  mostra(sim) { for (const o of this.partes) o.visible = sim; }
  bloqueia(x, z, r) { this.obst.push({ x, z, r }); }
  livre(x, z, r = 1) { if (Math.hypot(x, z) > RAIO_MUNDO - 6 || noFosso(x, z, r + .8)) return false; return !this.obst.some(o => Math.hypot(o.x - x, o.z - z) < o.r + r); }
  // caminho que dá a volta nos obstáculos: lista de pontos (vazia = dá para ir reto)
  reto(ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, n = Math.ceil(Math.sqrt(l) / 1.5); for (let i = 1; i < n; i++) if (noFosso(ax + dx * i / n, az + dz * i / n, .2)) return false; return !this.obst.some(o => { const t = limita(((o.x - ax) * dx + (o.z - az) * dz) / l, 0, 1), r = o.r + .5; return (ax + dx * t - o.x) ** 2 + (az + dz * t - o.z) ** 2 < r * r; }); }
  rota(ax, az, bx, bz) {
    if (this.reto(ax, az, bx, bz)) return []; const L = 1.5, N = 146, h = N / 2; if (!this.grade) { this.grade = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i - h + .5) * L, z = (j - h + .5) * L; this.grade[j * N + i] = Math.hypot(x, z) > RAIO_MUNDO - 3 || noFosso(x, z, .5) || this.obst.some(o => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + .55) ** 2) ? 1 : 0; } }
    const G = this.grade, cel = (x, z) => { const i = limita(Math.floor(x / L + h), 0, N - 1), j = limita(Math.floor(z / L + h), 0, N - 1); for (let r = 0; r < 7; r++) { let m = -1, d = 1e9; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= N || q >= N || G[q * N + p]) continue; const e = ((p - h + .5) * L - x) ** 2 + ((q - h + .5) * L - z) ** 2; if (e < d) { d = e; m = q * N + p; } } if (m >= 0) return m; } return -1; };
    const ini = cel(ax, az), fim = cel(bx, bz); if (ini < 0 || fim < 0) return []; const custo = new Float32Array(N * N).fill(1e9), de = new Int32Array(N * N).fill(-1), fi = fim % N, fj = Math.floor(fim / N), pilha = [[0, ini]]; custo[ini] = 0; // A*, com uma fila simples em forma de monte
    const poe = e => { let i = pilha.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (pilha[p][0] <= e[0]) break; pilha[i] = pilha[p]; i = p; } pilha[i] = e; }, tira = () => { const t = pilha[0], u = pilha.pop(); if (pilha.length) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= pilha.length) break; if (k + 1 < pilha.length && pilha[k + 1][0] < pilha[k][0]) k++; if (pilha[k][0] >= u[0]) break; pilha[i] = pilha[k]; i = k; } pilha[i] = u; } return t; };
    while (pilha.length) { const [, c] = tira(); if (c === fim) break; const i = c % N, j = Math.floor(c / N); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const p = i + a, q = j + b, k = q * N + p; if (p < 0 || q < 0 || p >= N || q >= N || G[k] || (a && b && (G[j * N + p] || G[q * N + i]))) continue; const n = custo[c] + (a && b ? 1.414 : 1); if (n < custo[k]) { custo[k] = n; de[k] = c; poe([n + Math.hypot(p - fi, q - fj), k]); } } }
    if (de[fim] < 0) return []; const l = []; for (let c = fim; c >= 0; c = de[c]) l.push([(c % N - h + .5) * L, (Math.floor(c / N) - h + .5) * L]); l.reverse(); const r = []; let x = ax, z = az, i = 0; while (i < l.length) { let k = i; while (k + 1 < l.length && this.reto(x, z, l[k + 1][0], l[k + 1][1])) k++; r.push(l[k]); [x, z] = l[k]; i = k + 1; } return r;
  }
  // empurra alguém para fora dos obstáculos e das bordas do mundo
  empurra(p, r = .5) {
    for (const o of this.obst) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), m = o.r + r; if (d < m && d > .001) { p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; } }
    if (noFosso(p.x, p.z, r)) { const a = FOSSO.x + r - Math.abs(p.x), b = p.z - FOSSO.z0 + r; if (b < a) p.z = FOSSO.z0 - r; else p.x = Math.sign(p.x) * (FOSSO.x + r); }
    const d = Math.hypot(p.x, p.z), M = RAIO_MUNDO - 3; if (d > M) { p.x *= M / d; p.z *= M / d; }
  }
  chao() {
    const N = this.leve ? 128 : 200, L = 340, g = new THREE.PlaneGeometry(L, L, N, N); g.rotateX(-Math.PI / 2); const p = g.attributes.position, t = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { // mais detalhe no meio
      let x = p.getX(i) / (L / 2), z = p.getZ(i) / (L / 2); x = Math.sign(x) * Math.pow(Math.abs(x), 1.55) * L / 2; z = Math.sign(z) * Math.pow(Math.abs(z), 1.55) * L / 2; p.setXYZ(i, x, this.altura(x, z), z); t.set(this.tipo(x, z), i * 3); }
    g.setAttribute('aTipo', new THREE.BufferAttribute(t, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, materialChao(this.lugar !== 'floresta')); o.receiveShadow = true; this.cena.add(o);
    const b = new THREE.Mesh(new THREE.CircleGeometry(1.25, 28).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', transparent: true, depthWrite: false, fragmentShader: 'varying vec2 v; void main(){ float d=length(v-.5)*2.; gl_FragColor=vec4(.012,.007,.004,1.-smoothstep(.3,1.,d));}' })); b.position.y = -.36; this.cena.add(b);
  }
  ninho() {
    const m = this.pecas.mundo; for (let i = 0; i < 46; i++) { const a = this.r() * TAU, d = 1.7 + this.r() * 2.6, x = Math.sin(a) * d, z = Math.cos(a) * d; m.junta(formas.pedra(i % 7 + 1), { pos: [x, this.altura(x, z) + .02, z], esc: .1 + this.r() * .17, cor: ['#7d6a50', '#94836a', '#5f4e3a'][i % 3] }); }
  }
  vegetacao() {
    const r = this.r, n = this.leve ? 11000 : MEDIO ? 26000 : 48000, G = 14, blocos = Array.from({ length: G * G }, () => []);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = 8.5 + Math.pow(r(), .68) * 128, x = Math.sin(a) * d, z = Math.cos(a) * d, t = this.tipo(x, z); if (t[0] > .3 || t[1] > .3 || noFosso(x, z, -1.1)) continue;
      const q = nuvem(x * .055 + 20, z * .055 + 9); if (q < .46 && r() > .22) continue; if (d < RAIO_MUNDO && this.obst.some(o => Math.hypot(o.x - x, o.z - z) < o.r + .1)) continue;
      const h = (.5 + (q - .38) * 7 * (.5 + r() * .7)) * suave(7, 17, d) * (this.lugar === 'floresta' ? .85 : 1) + .4; const k = limita(Math.floor((x + 140) / 280 * G), 0, G - 1) + G * limita(Math.floor((z + 140) / 280 * G), 0, G - 1); blocos[k].push([x, this.altura(x, z), z, Math.min(h, 3)]);
    }
    this.gramas = blocos.map(b => grama(this.cena, b, r)).filter(Boolean);
    for (let i = 0; i < 72; i++) { const x = (r() - .5) * 200, z = (r() - .5) * 200; if (Math.hypot(x, z) < 9 || !this.livre(x, z, 1.5) || this.tipo(x, z)[0] > .2) continue; const t = .5 + r() * r() * 2.6; pedra(this.pecas.mundo, x, z, this.altura(x, z), t, i); if (t > .8) this.bloqueia(x, z, t * .9); }
  }
  flores() {
    const r = this.r, cores = ['#b8708a', '#dedad0', '#d2a93a', '#8676a8', '#e2ddd2', '#7f93b8'];
    for (let i = 0; i < (this.leve ? 84 : 130); i++) { const a = r() * TAU, d = 11 + Math.sqrt(r()) * 90, x = Math.sin(a) * d, z = Math.cos(a) * d, t = this.tipo(x, z); if (t[0] > .2 || t[1] > .2 || (d < 13 && z > 3 && Math.abs(x) < 7) || !this.livre(x, z, .6)) continue; flor(this.pecas.flores, x, z, this.altura(x, z), 1.3 + r() * 2, cores[i % 6], i % 6 === 2 ? '#8a5220' : '#d9a62a', .55 + r() * .45); }
  }
  arbustosDeFundo(n = 34) { for (let i = 0; i < n; i++) { const a = i / n * TAU + this.r() * .2, d = 128 + this.r() * 24, x = Math.sin(a) * d, z = Math.cos(a) * d; if (this.lugar === 'casa' && z < -50) continue; const R = 9 + this.r() * 9; for (let k = 0; k < 46; k++) { const b = this.r() * TAU, c = this.r() * 1.5; this.pecas.folhagem.junta(formas.folha(.2, .3, 4, .48), { pos: [x + Math.sin(c) * Math.sin(b) * R, Math.cos(c) * R * .9, z + Math.sin(c) * Math.cos(b) * R], rot: [c - .6, b, 0], esc: R * .55, cor: ['#ffffff', '#b9c9a0', '#dfe8c8'][k % 3] }); } } }

  casa() {
    const { mundo: m, liso: l, dois: d } = this.pecas, r = this.r; this.arbustosDeFundo(); this.pes([[-34, 24, 4.6], [30, 34, 5.2], [-8, 52, 4.4]]);
    for (let i = 0; i < 13; i++) caixa(m, [0, 3 + i * 5.2, -77 - (i % 2) * .05], [210, 5, 4], mix('#f1d9a8', '#fff1d0', i / 12)); caixa(m, [0, 1, -74.4], [210, 4.4, 1], '#b7a58c');
    caixa(l, [-14, 27, -75], [27, 54, 2.4], '#a2532f'); caixa(l, [-14, 27, -74.5], [23, 50, 2.4], '#c76e42'); for (const [x, y] of [[-20, 15], [-8, 15], [-20, 38], [-8, 38]]) caixa(l, [x, y, -73.2], [8, 15, .6], '#a9552f'); l.bola([-4.6, 25, -72], 1.5, '#f2c14b');
    caixa(l, [36, 34, -74.8], [32, 26, 2], '#ffffff'); caixa(l, [36, 34, -74], [28, 22, 1.4], '#9ed3ea'); caixa(l, [36, 34, -73.2], [1.4, 22, .8], '#ffffff'); caixa(l, [36, 34, -73.2], [28, 1.4, .8], '#ffffff'); caixa(m, [36, 20, -72.4], [36, 1.6, 5], '#f5e6c8');
    caixa(m, [-14, 1, -69], [34, 2, 8], '#c9b79a'); for (let x = -30; x < 4; x += 5) this.bloqueia(x, -69, 4.5); for (let x = -70; x <= 70; x += 7) this.bloqueia(x, -78, 6);
    // vasos
    for (const [x, z, t, c] of [[24, -56, 6.5, '#d9704a'], [42, -48, 4.8, '#4f93a8'], [-48, -50, 7, '#d9704a']]) { cil(m, [x, t * .75, z], t, t * 1.5, c, { r2: .76, rot: [0, 0, 0] }); m.junta(formas.rosca(.12, 8, 32), { pos: [x, t * 1.5, z], rot: [Math.PI / 2, 0, 0], esc: [t, t, t * 1.6], cor: mix(c, '#ffffff', .15) }); cil(m, [x, t * 1.42, z], t * .93, t * .1, '#4a3524'); for (let i = 0; i < 9; i++) { const a = i * 2.3, q = t * .55 * Math.sqrt(i / 9); flor(this.pecas.flores, x + Math.sin(a) * q, z + Math.cos(a) * q, t * 1.45, 4 + r() * 5, ['#ff6f91', '#ffd04a', '#ffffff'][i % 3], '#a8622a', 2); } this.bloqueia(x, z, t * 1.02); }
    // potinho do cachorro
    cil(l, [-34, 1.7, -38], 6.4, 3, '#3f8fd0', { r2: 1.18, n: 36 }); m.junta(formas.rosca(.13, 10, 40), { pos: [-34, 3.2, -38], rot: [Math.PI / 2, 0, 0], esc: [5.3, 5.3, 6], cor: '#62abe6' }); for (let i = 0; i < 26; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 4.3; m.bola([-34 + Math.sin(a) * q, 3.1 + r() * .6, -38 + Math.cos(a) * q], [.85, .6, .85], mix('#8f5a30', '#c98d52', r()), { a: 10, b: 7 }); } this.bloqueia(-34, -38, 7.2);
    // prato com bolo e colher
    cil(l, [14, .55, -38], 9, .5, '#ffffff', { n: 44 }); l.junta(formas.rosca(.05, 8, 44), { pos: [14, .8, -38], rot: [Math.PI / 2, 0, 0], esc: [8.8, 8.8, 9], cor: '#6fb6d8' }); this.bolo(14, .8, -38); this.bloqueia(14, -38, 5.2);
    l.cano([[27, .8, -30], [34, 1.3, -31.5], [41, 1, -33]], .5, .7, '#cfd6dc', { seg: 10, lados: 10 }); l.bola([24.4, 1, -29.4], [3, .55, 2], '#dfe5ea'); this.bloqueia(24.4, -29.4, 2.2); for (let i = 0; i < 4; i++) this.bloqueia(29 + i * 3.6, -30.4 - i * .7, .7);
    // tênis
    const tx = 57, tz = -4, M = new THREE.Matrix4().compose(new THREE.Vector3(tx, this.altura(tx, tz) - .2, tz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -.8, 0)), new THREE.Vector3(1.25, 1.25, 1.25)), o = { matriz: M };
    for (const [z, w, k] of [[6, 4.1, 5.2], [0, 3.6, 5], [-6, 3.7, 4.6]]) m.junta(formas.tubo(1, 1, 28), { pos: [0, .8, z], esc: [w, 1.6, k], cor: '#ffffff', ...o }); m.bola([0, 2.3, 6.4], [3.8, 2.6, 4.8], '#f7f7f2', o); m.bola([0, 3.5, 0], [3.5, 3.8, 6], '#e5484d', o); m.bola([0, 4.8, -5.6], [3.5, 5.2, 4.4], '#c93a40', o); m.junta(formas.rosca(.24, 8, 24), { pos: [0, 9, -5], rot: [Math.PI / 2 + .2, 0, 0], esc: [2.6, 3.2, 3], cor: '#ffffff', ...o }); for (let i = 0; i < 4; i++) m.cano([[-2.3, 4.5 + i * .85, 4 - i * 1.7], [0, 5.9 + i * .9, 4.2 - i * 1.7], [2.3, 4.5 + i * .85, 4 - i * 1.7]], .3, .3, '#ffffff', { ...o, seg: 8, lados: 7 }); for (const [a, b] of [[0, 4], [-4.6, -.3], [4.6, 8]]) this.bloqueia(tx + a * .9, tz - a * .9, 5);
    // regador e mangueira
    const y1 = this.altura(-57, -4); cil(l, [-57, y1 + 5, -4], 6, 10, '#5fae9a', { r2: 1.08, n: 36 }); m.junta(formas.rosca(.09, 8, 30, Math.PI), { pos: [-57, y1 + 9.6, -4], esc: [5, 6, 6], cor: '#3f8a78' }); l.cano([[-51.5, y1 + 2.5, -4], [-45, y1 + 5.5, -4], [-41, y1 + 11, -4]], 1.3, .8, '#5fae9a'); l.junta(formas.tubo(1, .4, 20), { pos: [-40.4, y1 + 12, -4], rot: [0, 0, -.5], esc: [2.4, 1.8, 2.4], cor: '#f2b632' }); this.bloqueia(-57, -4, 6.6);
    for (let i = 0; i < 4; i++) l.junta(formas.rosca(.1, 8, 48), { pos: [-27, this.altura(-27, -14) + .6 + i * .95, -14], rot: [Math.PI / 2, 0, i], esc: [7.6 - i * .25, 7.6 - i * .25, 6], cor: '#3fa35a' }); this.bloqueia(-27, -14, 8.4);
    for (let i = 0; i < 6; i++) { const x = 14 + i * 5 + r() * 3, z = -12 - r() * 9; cogumelo(this.pecas.mundo, x, z, this.altura(x, z), 1.6 + r() * 2, '#b98a52'); this.bloqueia(x, z, .8); }
  }
  // árvores do quintal e do parquinho
  pes(l) { for (const [x, z, R] of l) { arvore(this.pecas.casca, this.pecas.copa, x, z, this.altura(x, z), R, 60, Math.round(R * 9 + x), 80, (X, Z) => this.altura(X, Z)); this.bloqueia(x, z, R * 1.12); this.arvores.push({ x, z, R, alt: 60 }); } }
  bolo(x, y, z) {
    const { mundo: m, liso: l } = this.pecas, f = (y0, h, cor, e = 1) => { const s = new THREE.Shape(); s.moveTo(-4.6 * e, 0); s.lineTo(3.6 * e, 2.7 * e); s.quadraticCurveTo(4.8 * e, 0, 3.6 * e, -2.7 * e); s.lineTo(-4.6 * e, 0); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .18, bevelThickness: .15, bevelSegments: 2, curveSegments: 10 }); g.rotateX(-Math.PI / 2); m.junta(g, { pos: [x, y + y0, z], cor }); };
    f(.2, 1.7, '#e5a95a'); f(2.1, .4, '#fff3dd'); f(2.7, 1.6, '#e5a95a'); f(4.5, .7, '#ff9fb8', 1.04); l.bola([x + 1.4, y + 6.3, z], [1.3, 1.3, 1.3], '#d8263a'); m.cano([[x + 1.4, y + 7.4, z], [x + 1.8, y + 8.6, z], [x + 2.8, y + 9.2, z]], .12, .1, '#5a8f3a');
  }
  floresta() {
    const { mundo: m, folhagem: f, dois: d } = this.pecas, r = this.r;
    [[-22, -26, 5], [27, -34, 6], [57, 6, 5.5], [-57, 4, 6], [-35, -51, 5], [24, -62, 6.2], [-6, -56, 6], [58, -22, 5], [-56, -34, 5.5], [62, 32, 6], [-61, 32, 6]].forEach(([x, z, R], i) => { arvore(this.pecas.casca, this.pecas.copa, x, z, this.altura(x, z), R, 60, i + 3, 70, (X, Z) => this.altura(X, Z)); this.bloqueia(x, z, R * 1.12); this.arvores.push({ x, z, R, alt: 60 }); });
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r() * .2, d = 126 + r() * 34; arvore(this.pecas.casca, this.pecas.copa, Math.sin(a) * d, Math.cos(a) * d, 2, 5 + r() * 3, 60, i + 40, 0); }
    // tronco caído
    const T = t => [14 + t * 34, 2.6, -45 - t * 5]; this.pecas.tronco.madeira([T(0), T(.33), T(.66), T(1)], 3.1, 2.5, '#ffffff', { seg: this.leve ? 24 : 60, lados: this.leve ? 30 : 72 }); for (let i = 0; i <= 8; i++) { const p = T(i / 8); this.bloqueia(p[0], p[2], 2.9); }
    for (let i = 0; i < 90; i++) { const p = T(r()), a = (r() - .5) * 1.7; m.bola([p[0], p[1] + Math.cos(a) * 2.75, p[2] + Math.sin(a) * 2.75], [.35 + r() * .35, .42, .35 + r() * .35], mix('#3f5a22', '#6f8638', r()), { a: 10, b: 7 }); }
    [[-14, -8, 5], [-17, -11, 3.4], [16, -12, 6], [19.5, -14.5, 3.6], [-34, -12, 7], [52, -8, 6], [-50, -16, 4], [-8, -36, 5.5], [6, -24, 3]].forEach(([x, z, t], i) => { cogumelo(m, x, z, this.altura(x, z), t, ['#6b3a26', '#96693c', '#6d4c38'][i % 3]); this.bloqueia(x, z, t * .24); });
    for (let i = 0; i < (this.leve ? 20 : 34); i++) { const a = r() * TAU, d = 20 + Math.sqrt(r()) * 78, x = Math.sin(a) * d, z = Math.cos(a) * d; if (this.livre(x, z, 2)) { samambaia(f, x, z, this.altura(x, z), 5 + r() * 4, r); this.bloqueia(x, z, .7); } }
    for (const [x, z, t] of [[-42, -30, 6], [38, -10, 5], [9, -42, 4.4]]) { pedra(m, x, z, this.altura(x, z), t, Math.round(t)); this.bloqueia(x, z, t * .93); }
  }
  parquinho() {
    const { mundo: m, liso: l } = this.pecas, r = this.r; this.arbustosDeFundo(38); this.pes([[-32, 22, 4.8], [24, 38, 5], [-10, 54, 4.4]]);
    const ar = [32, -22]; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, x = ar[0] + Math.sin(a) * 22, z = ar[1] + Math.cos(a) * 22; if (i % 8 === 5) continue; l.junta(formas.tubo(1, 1, 14), { pos: [x, .9, z], rot: [0, a, Math.PI / 2], esc: [1.35, 5.4, 1.35], cor: ['#e8574a', '#f5b52e', '#3f9ed8', '#62b858'][i % 4] }); this.bloqueia(x - Math.cos(a) * 1.3, z + Math.sin(a) * 1.3, 1.7); this.bloqueia(x + Math.cos(a) * 1.3, z - Math.sin(a) * 1.3, 1.7); }
    // balde, pazinha e castelo de areia
    cil(l, [38, 4.2, -26], 4.2, 7.6, '#e8574a', { r2: .74, rot: [0, 0, 0], n: 34 }); m.junta(formas.rosca(.09, 8, 34), { pos: [38, 7.9, -26], rot: [Math.PI / 2, 0, 0], esc: [4.3, 4.3, 6], cor: '#ffffff' }); m.junta(formas.rosca(.045, 6, 30, Math.PI), { pos: [38, 7.8, -26], rot: [0, .5, .15], esc: [4.3, 5.2, 5], cor: '#f5b52e' }); this.bloqueia(38, -26, 4.4);
    l.cano([[20, 1.4, -30], [23, 2, -27], [26, 2.4, -24]], .6, .6, '#3f9ed8'); l.bola([18, 1.3, -32], [2.6, .5, 3.2], '#3f9ed8', { rot: [0, .75, 0] }); this.bloqueia(18, -32, 2.6);
    for (const [x, z, h] of [[27, -12, 5], [32.4, -10, 3.6], [24, -8.6, 3.2]]) { cil(m, [x, h / 2, z], 2.3, h, '#e8c88a', { r2: 1.15 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; caixa(m, [x + Math.sin(a) * 1.9, h + .35, z + Math.cos(a) * 1.9], [.8, .8, .8], '#f2d79e'); } this.bloqueia(x, z, 2.7); } m.cano([[27, 5, -12], [27, 8.4, -12]], .1, .1, '#ffffff', { seg: 2 }); m.junta(formas.cone(4), { pos: [28, 7.7, -12], rot: [0, 0, -Math.PI / 2], esc: [.8, 2, .15], cor: '#e8574a' });
    // escorregador
    const X = -36, Z = -30; for (const s of [-1, 1]) { l.cano([[X + s * 4, 34, Z - 12], [X + s * 4, 30, Z - 6], [X + s * 4, 12, Z + 10], [X + s * 4, 2.6, Z + 24], [X + s * 4, 2, Z + 30]], .8, .8, '#f5b52e', { seg: 24, lados: 10 }); for (const z of [-24, -13]) { l.cano([[X + s * 4.5, 0, Z + z], [X + s * 4.5, 46, Z + z]], .8, .8, '#3f9ed8', { seg: 2, lados: 12 }); this.bloqueia(X + s * 4.5, Z + z, 1.4); } } { const pt = [[34, -13], [32.6, -9], [24, -1], [13, 9], [5, 19], [2, 25], [1.4, 30]]; for (let i = 0; i < pt.length - 1; i++) { const [y1, z1] = pt[i], [y2, z2] = pt[i + 1], L = Math.hypot(y2 - y1, z2 - z1); caixa(l, [X, (y1 + y2) / 2, Z + (z1 + z2) / 2], [7.6, .5, L + .3], i % 2 ? '#e8574a' : '#ee6a5c', { rot: [Math.atan2(y1 - y2, z2 - z1), 0, 0] }); } } caixa(l, [X, 34, Z - 18.5], [10, 1, 12], '#62b858'); for (let i = 0; i < 8; i++) caixa(l, [X, 3.5 + i * 4, Z - 24.4], [8.4, .8, 1], '#ffffff'); this.bloqueia(X - 2, Z + 22, 3); this.bloqueia(X + 2, Z + 22, 3); this.bloqueia(X - 2, Z + 27, 3.4); this.bloqueia(X + 2, Z + 27, 3.4);
    // balanço
    const Bx = 0, Bz = -63; for (const s of [-1, 1]) for (const q of [-1, 1]) { l.cano([[Bx + s * 24, 42, Bz], [Bx + s * 26, 0, Bz + q * 12]], .9, .9, '#8a5fd0', { seg: 2, lados: 12 }); this.bloqueia(Bx + s * 26, Bz + q * 12, 1.5); } l.cano([[Bx - 26, 42, Bz], [Bx + 26, 42, Bz]], 1, 1, '#8a5fd0', { seg: 2, lados: 12 }); for (const c of [-11, 11]) { for (const s of [-1, 1]) m.cano([[Bx + c + s * 4.4, 42, Bz], [Bx + c + s * 4.4, 11, Bz]], .22, .22, '#c9d0d6', { seg: 2, lados: 6 }); caixa(l, [Bx + c, 11, Bz], [10.5, .9, 4.6], c < 0 ? '#e8574a' : '#3f9ed8'); }
    // bola, pirulito, suquinho e saco de pipoca
    const fz = (x, z) => this.altura(x, z); l.junta(formas.bola(36, 26), { pos: [56, fz(56, 14) + 7.6, 14], rot: [.5, 0, .4], esc: 8, cor: (x, y, z) => (Math.abs(y) > .9 ? '#ffffff' : ['#e8574a', '#ffffff', '#3f9ed8', '#ffffff', '#f5b52e', '#ffffff'][Math.floor((Math.atan2(x, z) / TAU + .5) * 5.999)]) }); this.bloqueia(56, 14, 6.4);
    { const y = fz(-26, -7); l.junta(formas.tubo(1, 1, 40), { pos: [-26, y + 1.2, -7], rot: [.12, 0, .06], esc: [4.4, 1.6, 4.4], cor: '#ff7fa6' }); for (let k = 0; k < 2; k++) { const pt = []; for (let i = 0; i < 26; i++) { const a = i * .42 + k * Math.PI, q = .3 + i * .15; pt.push([-26 + Math.sin(a) * q, y + 2 - q * Math.cos(a) * .12 - q * Math.sin(a) * .0, -7 + Math.cos(a) * q]); } l.cano(pt, .3, .3, '#ffffff', { seg: 50, lados: 6 }); } l.cano([[-21.8, y + 1, -7], [-9, y + .7, -6]], .42, .42, '#ffffff', { seg: 3, lados: 10 }); this.bloqueia(-26, -7, 4.6); for (let i = 0; i < 5; i++) this.bloqueia(-20.5 + i * 2.7, -6.8 + i * .2, .5); }
    { const y = fz(6, -46); caixa(l, [6, y + 3, -46], [6.4, 10, 6.4], '#ff9a3f', { rot: [Math.PI / 2 - .05, 0, .5] }); caixa(l, [6, y + 3.1, -46], [6.6, 3.6, 6.6], '#fff3d6', { rot: [Math.PI / 2 - .05, 0, .5] }); l.cano([[9, y + 4, -40.6], [10.4, y + 4.6, -38], [12.4, y + 7, -36.4]], .4, .4, '#e8574a', { seg: 6, lados: 9 }); this.bloqueia(4.6, -48.2, 3.7); this.bloqueia(7.4, -43.6, 3.7); }
    { const y = fz(-14, -14); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; m.junta(formas.cubo(), { pos: [-14 + Math.sin(a) * 2.7, y + 2.7, -14 + Math.cos(a) * 2.7], rot: [.12, a, 0], esc: [1.5, 5.6, .18], cor: i % 2 ? '#ffffff' : '#e8574a' }); } for (let i = 0; i < 40; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 2.8; m.bola([-14 + Math.sin(a) * q, y + 5.2 + r() * 1.3, -14 + Math.cos(a) * q], .55 + r() * .3, i % 4 ? '#fffaf0' : '#ffe08a', { a: 9, b: 7 }); } this.bloqueia(-14, -14, 3.3); }
  }
  // o sol e as folhas que caem acompanham quem está sendo visto
  segue(alvo, camera, d = 26) {
    const c = this.sol.shadow.camera, L = Math.ceil(limita(d * 1.05, 14, 48) / 4) * 4; if (c.right !== L) { c.left = c.bottom = -L; c.right = c.top = L; c.updateProjectionMatrix(); }
    this.sol.target.position.set(alvo.x, 0, alvo.z); const s = UC.uSol.value; this.sol.position.set(alvo.x + s.x * 80, s.y * 80, alvo.z + s.z * 80); this.ceu.position.copy(camera.position);
    this.caindo.u.uCentro.value.set(alvo.x, 6, alvo.z); const D = 20 + d * .25; for (const o of this.gramas) { const c = o.boundingSphere.center; detalheGrama(o, d < 40 && Math.hypot(c.x - alvo.x, c.z - alvo.z) < D); }
  }
}
