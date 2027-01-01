// O coração do jogo: as formigas, os ovos, os bichos, a comida e as estações.
import * as THREE from '../vendor/three/three.min.js';
import { FORMIGAS, TIPOS, TALENTOS, NOMES, BICHOS, ITENS, SALAS, OBRAS, ESTACOES, DURACAO_ESTACAO, LUGARES, MISSOES, TITULOS, MELHORIAS, CHANCE, PRECO_OVO, NIVEL_MAX, NIVEL_ESCALAR, xpDoNivel, nivelDe, vidaDoBicho, forcaDoBicho } from './dados.js';
import { INICIAIS, SALA, ENTRADA, OZ, pontoNinho, rende } from './toca.js';
import { Crescer, ajeitaToca } from './crescer.js';
import { RAIO_MUNDO, noFosso } from './fora.js';
import { Clima } from './clima.js';
import { larguraTronco } from './plantas.js';
import { corpoDe, tem } from './unica.js';
import { Rivais } from './rivais.js';
import { Batalha } from './batalha.js';
import { Conforto } from './conforto.js';
import { novoBicho, novaCoisa, usaEspecie, especieAgora, limpaEspecies } from './modelos.js';
import { especieDe } from './especies.js';
import { Voo } from './voo.js';
import { acaso, escolhe, limita, amortece, sorteio, TAU, suave } from './util.js';
import { som } from './som.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _c = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = { p: V(), c: V() };
const CHAVE = 'reino-das-formigas-v1', VOLTA = CHAVE + '-volta', RECORDE = CHAVE + '-recorde';
export const guardado = () => { try { const j = JSON.parse(localStorage.getItem(VOLTA)); return conserta(j); } catch { return null; } };
export const recorde = t => { let m = 0; try { m = +localStorage.getItem(RECORDE) || 0; if (t > m) localStorage.setItem(RECORDE, m = Math.round(t)); } catch { /* tudo bem */ } return m; };
export const temJogo = () => { try { const j = JSON.parse(localStorage.getItem(CHAVE)); return conserta(j); } catch { return null; } };
// um reino guardado pela metade (ou de uma versão antiga) volta inteiro: o que falta ganha o valor de um reino novo
function conserta(j) {
  if (j?.v !== 1 || !Object.hasOwn(LUGARES, j.lugar) || !Array.isArray(j.salas) || !Array.isArray(j.formigas)) return null;
  const N = novoReino(j.lugar), certo = (a, b) => (Array.isArray(b) ? Array.isArray(a) : typeof a === typeof b && a !== null && (typeof a !== 'number' || Number.isFinite(a)));
  for (const k in N) if (!['segredos', 'moveis', 'dons', 'premios', 'saida', 'tSaida', 'rivais'].includes(k) && !certo(j[k], N[k])) j[k] = N[k];
  for (const g of ['marcas', 'itens']) for (const k in N[g]) if (!certo(j[g][k], N[g][k])) j[g][k] = 0;
  j.formigas = j.formigas.filter(f => f && Object.hasOwn(FORMIGAS, f.tipo)); for (const f of j.formigas) { for (const [k, v] of [['nivel', 1], ['xp', 0], ['vida', 1]]) if (!Number.isFinite(f[k])) f[k] = v; f.nome ||= 'Formiga'; f.missao ||= 'livre'; }
  j.estacao = limita(Math.floor(j.estacao), 0, ESTACOES.length - 1); j.prox = Math.max(j.prox, ...j.formigas.map(f => +f.id + 1 || 0)); return j.formigas.length || j.ovos.length ? j : null;
}

export function novoReino(lugar) {
  const r = sorteio(Math.random() * 1e9), J = { v: 1, lugar, tEst: 0, estacao: 0, ano: 1, clima: 'sol', tClima: 45, comida: 95, folhas: 12, itens: { semente: 1, casca: 3, pedrinha: 3, mel: 0, petala: 0, espinho: 0, pena: 0 }, formigas: [], ovos: [], missao: 0, prox: 1, obras: [], saida: false, tSaida: DURACAO_ESTACAO * 4, tAtaque: 600, mv: 3, nv: 1, xp: 0, agua: 40, melhora: {}, onda: 0, tempo: 0, vida: 100, escudo: 0, lanca: 0, quente: 0, sorte: 0,
    marcas: { ovos: 0, mandou: 0, saiu: 0, folhas: 0, itens: 0, venceu: 0, cavou: 0, construiu: 0, invernos: 0, escorpiao: 0, louva: 0, nasceu: 0, amigos: 0, subiu: 0, defendeu: 0, bases: 0, despensa: 0, voou: 0, colmeias: 0 }, conf: { musica: true, efeitos: true, fichas: true, tremer: true } };
  J.salas = INICIAIS.map(p => ({ id: p.id, tipo: p.inicio, nivel: 1, prog: 1, cavando: false, bicho: null })); ajeitaToca(J);
  for (const t of ['operaria', 'operaria', 'operaria', 'coletora', 'coletora', 'soldado', 'exploradora', 'baba']) criaFormiga(J, t, r() < .3);
  return J;
}
function criaFormiga(J, tipo, talentosa) {
  const usados = new Set(J.formigas.map(f => f.nome)), livres = NOMES.filter(n => !usados.has(n)), t = talentosa ? escolhe(Object.keys(TALENTOS)) : null;
  const f = { id: J.prox++, nome: livres.length ? escolhe(livres) : `${escolhe(NOMES)} ${escolhe(NOMES)}`, tipo, nivel: 1, xp: 0, talento: t, vida: 1, missao: 'livre', tonta: false }; J.formigas.push(f); return f;
}
export const nota = (f, h) => FORMIGAS[f.tipo][h] + (f.talento === h ? 1 : 0);
export const vidaMax = f => Math.round(FORMIGAS[f.tipo].vida * (1 + (f.nivel - 1) * .12) * (tem(f, 'dura') ? 1.2 : 1));

export class Reino {
  constructor(J, toca, fora, fala, espelho = false) {
    this.espelho = espelho; // no aparelho de quem visita, o reino só mostra o que chega de quem criou a sala
    this.J = J; if (!J.raro) { J.raro = true; J.tAtaque = Math.max(J.tAtaque || 0, 600); } this.toca = toca; this.fora = fora; this.fala = fala; this.lug = 'toca'; this.nos = []; this.achados = []; this.bichos = []; { const f = new Faiscas(fora.cena); this.faiscas = { toca: f, fora: f }; } this.invasores = []; J.vida ??= 100; if (J.saida === undefined) { J.saida = true; J.tAtaque = 240; J.onda = 0; J.tempo = 0; } for (const k of ['defendeu', 'bases', 'despensa', 'amigos', 'subiu', 'voou', 'colmeias']) J.marcas[k] ??= 0; J.melhora ??= {}; J.agua ??= 50; if (!J.nv) { const m = J.marcas; J.xp = 0; J.nv = limita(1 + Math.floor((m.venceu + m.nasceu + (m.construiu + m.cavou) * 2) / 14), 1, 9); } if (J.mv !== 3) { J.mv = 3; J.missao = 0; while (MISSOES[J.missao]?.feito(J)) J.missao++; if (!J.saida) J.tAtaque = Math.max(J.tAtaque, 200); } this.tNo = 0; this.tBicho = 0; this.tSalva = 0; this.golpe = 0; this.dash = 0; this.migalha = LUGARES[J.lugar].migalha; this.ultimoAviso = {};
    // a rainha vive sozinha; quem joga olha tudo de cima e dá as ordens. "esp" é só o ponto para onde a câmera olha
    usaEspecie(this.especie); this.rainha = { x: 0, y: SALA.salao.y, p: V(0, -1.5, OZ - SALA.salao.y - .1), frente: V(0, 0, 1), cima: V(0, 1, 0), o: novoBicho('rainha', 1.28), trono: true, t: 30, _rota: [], _sala: 'salao', quer: null }; fora.cena.add(this.rainha.o);
    this.esp = { p: V(0, 0, OZ - SALA.salao.y), alvo: null }; this.anel = novoAnel(); fora.cena.add(this.anel); J.obras ||= []; for (const o of J.obras) this.corpoObra(o); for (const m of J.moveis) this.corpoMovel(m); this.toca.cavaBuracos(J.segredos.filter(g => g.dentro !== 'tesouro'));
    for (const f of J.formigas) this.corpo(f); for (const o of J.ovos) this.corpoOvo(o); for (const s of J.salas) if (s.bicho) this.corpoBicho(s.bicho, 'toca', s);
    if (!espelho) { for (let i = 0; i < 40; i++) this.nasceNo(true); for (let i = 0; i < 8; i++) this.nasceBicho(true); for (let i = 0; i < 4; i++) this.nasceAchado(true); this.preparaRivais(); this.preparaAltos(); } else this.espelhaAltos(); this.toca.migalha = this.migalha; const d = toca.salas.find(s => s.tipo === 'despensa'); if (d) toca.arruma(d);
  }
  get luz() { return this.esp.p; } // para onde quem joga está olhando
  get olho() { return { x: this.esp.p.x, y: OZ - this.esp.p.z }; } // o mesmo, nas contas da toca
  altura(x, z) { return z > OZ - 60 ? this.toca.profundidade(x, OZ - z) : this.fora.altura(x, z); }
  get est() { return ESTACOES[this.J.estacao]; }
  quantas(t) { let n = 0; for (const f of this.J.formigas) if (f.tipo === t) n++; return n; }
  get capComida() { return 80 + this.quantas('potedemel') * 30 + this.J.salas.reduce((s, q) => s + (q.tipo === 'despensa' ? q.nivel * 120 * rende(q.id) : 0), 0) + this.valeObra('celeiro') * 80 + this.valeObra('castelo') * 150; }
  get capFormigas() { return 6 + this.J.salas.reduce((s, q) => s + (q.tipo === 'dormitorio' ? Math.round(q.nivel * 10 * rende(q.id)) : q.tipo === 'salao' ? (q.nivel - 1) * 6 : 0), 0) + this.J.nv - 1 + this.valeObra('abrigo') * 5 + this.valeObra('acampamento') * 6 + this.valeObra('castelo') * 12 + Math.floor(this.soma('real') * 5); }
  get capAgua() { return 60 + this.J.salas.reduce((s, q) => s + (q.tipo === 'fonte' ? q.nivel * 60 * rende(q.id) : 0), 0) + this.valeObra('orvalho') * 30 + this.soma('lago') * 120; }
  melhor(k) { return this.J.melhora[k] || 0; }
  get capOvos() { return this.J.salas.reduce((s, q) => s + (q.tipo === 'bercario' ? q.nivel * 3 : 0), 0); }
  get treino() { return 1 + this.J.salas.reduce((s, q) => s + (q.tipo === 'quartel' ? q.nivel * .2 * rende(q.id) : 0), 0); }
  get titulo() { let t = ''; for (const [n, k] of TITULOS) if (this.J.formigas.length >= n) t = k; return t; }
  // ---------- criar ----------
  // os bichos ficam mais fortes com o tempo de jogo (a cada 14 minutos), não com o ano, que passa depressa
  get fase() { return 1 + Math.floor((this.J.tempo || 0) / 840); }
  // ---------- a espécie: muda a cada dois níveis, para o reino inteiro ----------
  get especie() { return especieDe(this.J.nv); }
  trocaEspecie(dt) {
    const E = this.especie; if (especieAgora() !== E) { usaEspecie(E); this._troca = [this.rainha, ...this.J.formigas.filter(f => !FORMIGAS[f.tipo].amigo)]; this._tTroca = .5; } if (!this._troca || (this._tTroca -= dt) > 0) return; this._tTroca = .09;
    const f = this._troca.shift(); if (!f) { this._troca = null; limpaEspecies(); return; } if (f === this._bebe) { this._troca.push(f); return; } const R = f === this.rainha; if (!R && !this.J.formigas.includes(f)) return;
    const a = R ? f.o : f._o, o = R ? novoBicho('rainha', 1.28) : corpoDe(f); o.position.copy(a.position); o.quaternion.copy(a.quaternion); o.userData.u.uT.value = a.userData.u.uT.value; if (R) f.o = o; else { f._o = o; f._leva = f._levaTipo = null; f._adulta = { s: o.scale.x, x: o.userData.u.uCorpo.value.x, y: o.userData.u.uCorpo.value.y }; if (f.cria) this.tamanho(f, 0); if (f._ar || f._voa) { o.userData.asas && (o.userData.asas.userData.voando = false); this.asas(f, true); } }
    a.parent?.add(o); a.removeFromParent(); a.material.dispose(); this.faiscas.fora.solta(_a.copy(R ? f.p : f._p).setY((R ? f.p : f._p).y + .5), 'estrela', R ? 16 : 5, R ? 1.4 : .6); if (R) som('nasce');
  }
  // recém-nascida é pequena, cabeçuda e mais clarinha; depois de uma estação fica adulta
  filhote(f) { return f.cria > (this.J.tempo || 0); }
  tamanho(f, dt) {
    if (!f.cria) return; const J = this.J, falta = limita((f.cria - (J.tempo || 0)) / DURACAO_ESTACAO, 0, 1); if (falta <= 0) f._cres = (f._cres || 0) + dt / 2.5; const c = Math.min(1, f._cres || 0), k = falta > 0 ? (1 - falta) * .2 : .2 + .8 * c * c * (3 - 2 * c), o = f._o, D = f._adulta, T = o.userData.tom, u = o.userData.u;
    o.scale.setScalar(D.s * (.5 + .5 * k)); u.uCorpo.value.set(D.x - .2 * (1 - k), D.y + .2 * (1 - k)); if (T) { const q = 1 + .5 * (1 - k); o.material.color.setRGB(T[0] * q, T[1] * q, T[2] * q); }
    if (c >= 1) { delete f.cria; if (!this.espelho) { this.faiscas[f._lug].solta(f._p, 'estrela', 8); this.fala('cresceu', f); } }
  }
  // ninguém pisa nos ovos nem na formiguinha que está nascendo
  desvia(f, dt) {
    if (f === this._bebe) return; const sai = (x, y, r) => { const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy); if (d < r) { const k = Math.min(r - d, dt * 9) / (d || 1); f.x += (d ? dx : 1) * k; f.y += dy * k; } };
    for (const o of this.J.ovos) if (!o.espera) sai(o._o.position.x, OZ - o._o.position.z, o._n ? 1.6 : 1.15); if (this._berco) sai(this._berco.x, this._berco.y, 2.1); if (this._bebe) sai(this._bebe.x, this._bebe.y, 1.35);
  }
  coloca(f) { this.toca.pousa(f.x, f.y, _s); f._p.copy(_s.p); f._ci.copy(_s.c); }
  corpo(f) { const o = f._o = corpoDe(f); f._adulta = { s: o.scale.x, x: o.userData.u.uCorpo.value.x, y: o.userData.u.uCorpo.value.y }; f._cres = 0; f._lug = 'toca'; const s = escolhe(this.J.salas.filter(q => q.tipo && !q.bicho)), q = SALA[s.id]; f.x = q.x + acaso(-2.5, 2.5); f.y = q.y + acaso(-1.5, 1.5); f._sala = s.id; f._rota = []; f._t = acaso(0, 3); f._p = V(); f._fr = V(acaso(-1, 1), 0, 1).normalize(); f._ci = V(0, 1, 0); f._v = 0; f._cd = 0; f._sobe = null; if (['atacar', 'construir'].includes(f.missao)) f.missao = 'livre'; f._fazer = null; this.fora.cena.add(o); this.toca.pousa(f.x, f.y, _s); f._p.copy(_s.p); return f; }
  corpoOvo(o) { const b = this.J.salas.filter(s => s.tipo === 'bercario'); let i = o.lugar, s = b[0]; for (const q of b) { if (i < q.nivel * 3) { s = q; break; } i -= q.nivel * 3; } o._sala = s.id; o._o = novaCoisa('ovo-' + o.tipo); o._o.position.copy(pontoNinho(s.id, i, this.toca)); o._o.rotation.y = (i % 3 === 2 ? -1.15 : 1.15) + Math.sin(o.id * 7.3) * .14; o._o.visible = !o.espera; o._o.scale.setScalar(.01); this.fora.cena.add(o._o); }
  corpoBicho(b, lug, s) { const o = b._o = novoBicho(b.tipo, .92 + Math.min(.45, b.nivel * .045)); b._lug = lug; b._p = V(); b._fr = V(0, 0, 1); b._ci = V(0, 1, 0); b._cd = 1.5; b._t = 0; b._est = 'passeia'; b._em = []; b._sala = s?.id; if (s) { const q = SALA[s.id]; b.x = q.x + acaso(-1.5, 1.5); b.y = q.y; b._casa = V(b.x, this.toca.chaoDe(s.id), OZ - q.y); b._p.copy(b._casa); this.fora.cena.add(o); } else this.fora.cena.add(o); this.bichos.push(b); }
  nasceBicho(inicio) {
    const J = this.J, n = this.bichos.filter(b => b._lug === 'fora' && !b._inv && !b.alto && b.tipo !== 'ninho').length, max = this.est.neve ? 8 : 15; if (n >= max) return; const temL = this.bichos.some(b => b.tipo === 'louva');
    if (!temL && (inicio || J.ano > J.marcas.louva + 1) && !J.marcas['louva' + J.ano]) { const p = this.ponto(74, 96, 3); if (p) { const nv = 7 + this.fase; const b = { id: 'b' + J.prox++, tipo: 'louva', nivel: nv, vida: vidaDoBicho('louva', nv) }; this.corpoBicho(b, 'fora'); b._casa = V(p[0], 0, p[1]); b._p.copy(b._casa); return; } }
    const d0 = n < 2 ? 13 : 15, p = this.ponto(d0, n < 2 ? 24 : 98, 2); if (!p) return; if (!inicio && _a.set(p[0], 0, p[1]).distanceTo(this.esp.p) < 22) return; const d = Math.hypot(p[0], p[1]); let nv = Math.round(.4 + Math.max(0, d - 14) / 14 + LUGARES[J.lugar].nivel * suave(20, 55, d) + (this.fase - 1) * .8 + J.formigas.length / 22 + acaso(-.4, .5)); nv = limita(nv, 1, 12); if (n < 2) nv = 1 + Math.floor((J.ano - 1) * .5);
    const tipos = [['pulgao', 1, 3], ['tatuzinho', 1, 5], ['caracol', 1, 6], ['gafanhoto', 2, 8], ['besouro', 3, 12], ['centopeia', 4, 12], ['vespa', 4, 12], ['aranha', 5, 12]].filter(([t, a, b]) => nv >= a && nv <= b && !(this.est.neve && t === 'vespa')).map(t => t[0]);
    if (this.J.rivais?.some(r => !r.vencido && Math.hypot(r.x - p[0], r.z - p[1]) < 9)) return; const t = escolhe(tipos), b = { id: 'b' + J.prox++, tipo: t, nivel: nv, vida: vidaDoBicho(t, nv) }; this.corpoBicho(b, 'fora'); b._casa = V(p[0], 0, p[1]); b._p.copy(b._casa);
  }
  ponto(a, b, r = 1) { for (let i = 0; i < 24; i++) { const g = acaso(TAU), d = Math.sqrt(acaso(a * a, b * b)), x = Math.sin(g) * d, z = Math.cos(g) * d; if (this.fora.livre(x, z, r)) return [x, z]; } return null; }
  nasceNo(inicio, tipo, p) {
    const L = LUGARES[this.J.lugar], e = this.est, conta = k => this.nos.filter(n => n.classe === k).length, meta = { comida: Math.round(16 * L.comida * e.comida * (this.clima.acha || 1)), folha: Math.round(14 * [1, 1, 1.7, .3][this.J.estacao] * (this.J.lugar === 'floresta' ? 1.4 : 1)), item: Math.round((this.J.lugar === 'parquinho' ? 13 : 10) * (e.neve ? .6 : 1)) + this.valeObra('lanterna') * 2 };
    let k = tipo ? (tipo === this.migalha ? 'comida' : 'item') : ['comida', 'folha', 'item'].find(q => conta(q) < meta[q]); if (!k) { const sobra = this.nos.find(n => conta(n.classe) > meta[n.classe] + 1 && !n._res && n.p.distanceTo(this.esp.p) > 14); if (sobra && !inicio) this.tiraNo(sobra); return; }
    if (!p) p = this.ponto(k === 'comida' && conta(k) < 2 ? 9 : 12, k === 'comida' ? 78 : 98, .8); if (!p) return; const t = tipo || (k === 'comida' ? (this.nos.filter(n => n.tipo === 'gota').length < 2 && Math.random() < .3 ? 'gota' : this.migalha) : k === 'folha' ? 'folha' : escolhe(['semente', 'semente', 'casca', 'casca', 'casca', 'pedrinha', 'pedrinha', 'pedrinha', 'mel', 'petala', 'espinho', 'pena']));
    const n = { classe: k, tipo: t, p: V(p[0], this.fora.altura(p[0], p[1]), p[1]), qtd: k === 'item' ? 1 : k === 'folha' ? 14 : 16 + Math.floor(acaso(14)), _res: 0 }; n.max = n.qtd; n.o = novaCoisa(t); n.tam = k === 'item' ? .95 : k === 'folha' ? 1.25 : 1 + n.qtd / 40; n.o.position.copy(n.p); n.o.rotation.y = acaso(TAU); n.t = inicio ? 1 : 0; this.fora.cena.add(n.o); this.nos.push(n); return n;
  }
  tiraNo(n) { n.fim = true; this.fora.cena.remove(n.o); const l = n.toca ? this.achados : this.nos; l.splice(l.indexOf(n), 1); }
  // o que aparece debaixo da terra: raízes doces, cogumelos, folhinhas e coisas para guardar. Quanto maior a toca, mais aparece
  nasceAchado(inicio) {
    const J = this.J, l = J.salas.filter(s => s.prog >= 1 && !s.bicho && !['bercario', 'salao'].includes(s.tipo)); if (!l.length || this.achados.length >= 3 + Math.floor(l.length * .7)) return; const s = escolhe(l), q = SALA[s.id], a = acaso(TAU), k = acaso(.3, .66), x = q.x + Math.sin(a) * q.rx * k, y = q.y + Math.cos(a) * q.ry * k; if (this.achados.some(n => Math.hypot(n.x - x, n.y - y) < 1.6)) return;
    const c = t => this.achados.filter(n => n.classe === t).length, classe = c('comida') < 2 ? 'comida' : c('item') < 1 ? 'item' : escolhe(['comida', 'comida', 'item', 'folha']), t = classe === 'comida' ? (!this.achados.some(n => n.tipo === 'gota') && Math.random() < (J.agua < this.capAgua * .6 ? .8 : .25) ? 'gota' : escolhe(['raiz', 'fungo'])) : classe === 'folha' ? 'folha' : escolhe(['casca', 'casca', 'casca', 'pedrinha', 'pedrinha', 'pedrinha', 'semente', 'mel', 'espinho', 'petala', 'pena']);
    const n = { toca: true, classe, tipo: t, sala: s.id, x, y, p: V(x, this.toca.profundidade(x, y) + .02, OZ - y), qtd: classe === 'item' ? 1 : classe === 'folha' ? 8 : 12 + Math.floor(acaso(9)), _res: 0, tam: classe === 'item' ? .75 : classe === 'folha' ? .8 : 1, t: inicio ? 1 : 0 }; n.max = n.qtd; n.o = novaCoisa(t); n.o.position.copy(n.p); n.o.rotation.y = acaso(TAU); this.fora.cena.add(n.o); this.achados.push(n); if (!inicio) this.faiscas.toca.solta(n.p, 'terra', 8, .5);
  }
  // o melhor achado da toca para esta formiga
  achado(f) {
    if (f._no?.toca && !f._no.fim) return f._no; let m = 1e9, r = null; const quer = f.missao === 'explorar' ? ['item'] : ['comida', 'folha']; for (const n of this.achados) if (quer.includes(n.classe) && n._res < (n.classe === 'item' ? 1 : 2)) { const d = Math.hypot(n.x - f.x, n.y - f.y) + n._res * 8 + (n.classe === 'folha' ? 6 : 0) + this.sede(n); if (d < m) { m = d; r = n; } } return (f._no = r);
  }
  // com pouca água, as gotas ficam mais importantes; com muita, menos
  sede(n) { if (n.tipo !== 'gota') return 0; const k = this.J.agua / this.capAgua; return k < .4 ? -14 : k > .9 ? 40 : 0; }
  carga(f) { return Math.round((3 + nota(f, 'carga') * 1.7) * (tem(f, 'forte') ? 1.2 : 1) * (1 + (f.nivel - 1) * .06) * (1 + this.melhor('bolsa') * .15) * this.dom('carga', .06)); }
  pegaAchado(f, n, dt) {
    n._res++; (this._lib ||= []).push(n); if (f._sala !== n.sala || Math.hypot(n.x - f.x, n.y - f.y) > 1.25) { if (!this.vaiPara(f, n.sala, 'pegar')) { f._no = null; return; } f._rota[f._rota.length - 1] = { x: n.x + acaso(-.6, .6), y: n.y + acaso(-.5, .5) }; return; }
    f._fr.lerp(_a.copy(n.p).sub(f._p).setY(0).normalize(), .12); f._pega = (f._pega || 0) + dt; if (f._cd < 0) { f._cd = .55; f._bote = 1; this.faiscas.toca.solta(_a.copy(n.p).setY(n.p.y + .4), n.classe === 'folha' ? 'folha' : 'migalha', 2); } if (f._pega < 1.7) return; f._pega = 0; f._no = null;
    if (n.classe === 'item') { f._carga = { tipo: n.tipo, qtd: 1, item: true }; this.tiraNo(n); return; } const q = Math.min(n.qtd, this.carga(f)); n.qtd -= q; f._carga = { tipo: n.tipo, qtd: q }; som2(this, 'come'); if (n.qtd <= 0) this.tiraNo(n);
  }

  // ---------- contas de força ----------
  forcaDe(f) { return nota(f, 'forca') * (tem(f, 'valente') ? 1.15 : 1) * (this.tGrito > 0 ? 1.35 : 1) * (f._lug === 'fora' && this.J.obras.some(o => o.tipo === 'posto' && o.prog >= 1 && Math.hypot(o.x - f._p.x, o.z - f._p.z) < OBRAS.posto.alcance) ? 1.5 : 1) * (1 + (f.nivel - 1) * .1) * this.treino * (1 + this.melhor('mandibula') * .12) * (this.J.lanca > 0 ? 1.5 : 1) * this.dom('forca', .06) * (1 + Math.min(.5, this.soma('festa') * .05)); }
  // compara um grupo com um bicho: quanto tempo cada lado aguenta
  avalia(b, grupo) {
    const dps = grupo.reduce((s, f) => s + this.forcaDe(f), 0) * .85, vida = grupo.reduce((s, f) => s + f.vida * vidaMax(f), 0), r = (vida * (this.J.escudo > 0 ? 2 : 1) / (forcaDoBicho(b.tipo, b.nivel) / 1.5)) / (b.vida / Math.max(.1, dps));
    return r > 2 ? { cor: 'bom', texto: 'Bom de atacar', r } : r > .95 ? { cor: 'medio', texto: 'Cuidado', r } : { cor: 'ruim', texto: 'Perigoso', r };
  }
  // com amigos na sala, cada formiga que segue alguém sabe quem ela segue (0: quem criou a sala)
  meu(f) { return (f._dono || 0) === (this._quem ?? this.eu ?? 0); }
  guia(f) { return (f._dono && this.amigos?.get(f._dono)) || { lug: this.lug, p: this.esp.p }; }
  grupoAtual() { const s = this.J.formigas.filter(f => f.missao === 'seguir' && !f.tonta && this.meu(f)); return s.length ? s : this.J.formigas.filter(f => !f.tonta); }
  // formigas paradas dão espaço umas para as outras
  separa(dt) { const l = this.J.formigas.filter(f => f._lug === 'toca' && !f._rota?.length && !f._cava && f.missao !== 'atacar' && SALA[f._sala]); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (a._sala !== b._sala) continue; let dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy); if (d > 1.7) continue; if (d < .02) { dx = Math.sin(i * 3 + j); dy = Math.cos(i * 3 + j); d = 1; } const k = (1.7 - Math.min(d, 1.7)) * dt * .9 / d; a.x += dx * k; a.y += dy * k; b.x -= dx * k; b.y -= dy * k; } for (const f of l) { const q = SALA[f._sala], e = Math.hypot((f.x - q.x) / q.rx, (f.y - q.y) / q.ry); if (e > .74) { f.x = q.x + (f.x - q.x) * .74 / e; f.y = q.y + (f.y - q.y) * .74 / e; } } }
  get poupa() { return (1 - this.melhor('fome') * .1) * (1 - Math.min(.35, this.soma('cozinha') * .07)) * (1 - (this.J.dons.fome || 0) * .04) / (this.especie.b.fome || 1); }
  gastoComida() { return Math.round((.05 + this.J.formigas.length * .022) * 60 * this.poupa); }
  gastoAgua() { return Math.round((.02 + this.J.formigas.length * .008) * 60 * this.poupa); }
  prontas(t) { return this.J.formigas.filter(f => (!t || f.tipo === t) && !f.tonta); }

  // ---------- construções lá fora ----------
  prontasObras(t) { return this.J.obras.filter(o => o.tipo === t && o.prog >= 1).length; }
  precoObra(t) { const n = this.J.obras.filter(o => o.tipo === t).length, p = {}; for (const k in OBRAS[t].preco) p[k] = Math.ceil(OBRAS[t].preco[k] * (1 + n * .5)); return p; }
  tem(k) { return k === 'folhas' ? Math.floor(this.J.folhas) : this.J.itens[k]; }
  podePagar(p) { return Object.keys(p).every(k => this.tem(k) >= p[k]); }
  cabeObra(t, x, z) { const R = OBRAS[t].raio, d = Math.hypot(x, z); return d > 6.5 + R && d < RAIO_MUNDO - 8 && this.fora.livre(x, z, R + .5) && !this.nos.some(n => n.classe !== 'item' && Math.hypot(n.p.x - x, n.p.z - z) < R + 1); }
  corpoObra(o) {
    const D = OBRAS[o.tipo]; o._p = V(o.x, this.fora.altura(o.x, o.z), o.z); o._o = novaCoisa(o.tipo); o._o.position.copy(o._p); o._o.rotation.y = o.ang || 0; o._t = 0; this.fora.cena.add(o._o); this.cresceObra(o); this.fora.obst.push(o._ob = { x: o.x, z: o.z, r: D.raio, baixo: true }); this.fora.grade = null;
  }
  cresceObra(o) { const k = Math.min(1, o.prog), n = 1 + ((o.nv || 1) - 1) * .13; o._o.scale.set((.86 + .14 * k) * n, (.12 + .88 * k) * n, (.86 + .14 * k) * n); }
  erguer(t, x, z, ang = 0) {
    const J = this.J, p = this.precoObra(t); if (!this.podePagar(p) || !this.cabeObra(t, x, z)) return null; for (const k in p) if (k === 'folhas') J.folhas -= p[k]; else J.itens[k] -= p[k];
    const o = { id: J.prox++, tipo: t, x, z, ang, prog: 0 }; J.obras.push(o); this.corpoObra(o); this.faiscas.fora.solta(o._p, 'terra', 16, 1.6); som('cava'); this.chamaObra(o); this.salva(); return o;
  }
  chamaObra(o) { // as mais jeitosas para cavar e carregar vão ajudar; depois voltam para o que faziam
    const l = this.J.formigas.filter(f => !f.tonta && !f._carga && ['livre', 'coletar', 'seguir', 'explorar'].includes(f.missao)).sort((a, b) => (b.missao === 'livre') - (a.missao === 'livre') || nota(b, 'cavar') + nota(b, 'carga') - nota(a, 'cavar') - nota(a, 'carga')).slice(0, 4);
    for (const f of l) { const v = f.missao; this.mandar('construir', [f], o); f._volta = v; } this.J.marcas.mandou -= l.length ? l.length : 0; return l.length;
  }
  desmonta(o) { if (o._fim) return; this.ganha(OBRAS[o.tipo].preco); this.derruba(o); }
  derruba(o) { const J = this.J; J.obras.splice(J.obras.indexOf(o), 1); o._fim = true; this.fora.cena.remove(o._o); this.fora.obst.splice(this.fora.obst.indexOf(o._ob), 1); this.fora.grade = null; this.faiscas.fora.solta(o._p, 'terra', 20, 1.8); som('cava'); this.salva(); }
  vidaObras(dt) {
    const J = this.J; for (const o of J.obras) {
      if (o.prog < 1) { const g = o._ajuda || 0; o._ajuda = 0; if (g) { const a = o.prog; o.prog = Math.min(1, a + g * this.animo * this.dom('cavar', .08) * dt / (OBRAS[o.tipo].trabalho * 4)); this.cresceObra(o); if (o.prog >= 1) { this.faiscas.fora.solta(_a.copy(o._p).setY(o._p.y + 1.2), 'folha', 22, 1.8); som('vence'); this.ganhaXp(16); this.fala('obraPronta', o); this.salva(); } } else if (((o._sem = (o._sem || 0) + dt) > 4)) { o._sem = 0; if (!J.formigas.some(f => f.missao === 'construir' && f._alvo === o)) this.chamaObra(o); } continue; }
      o._t += dt; if (o.tipo === 'curral' && o._t > 10) { o._t = 0; if (J.comida < this.capComida) { const q = 5 * (o.nv || 1); this.ganha({ comida: q }); this.fala('mais', _a.copy(o._p).setY(o._p.y + 1.5), '+' + q); } }
      if (o.tipo === 'orvalho' && o._t > 10) { o._t = 0; if (J.agua < this.capAgua) { const q = 2 * (o.nv || 1); this.ganha({ agua: q }); this.fala('mais', _a.copy(o._p).setY(o._p.y + 1.5), '+' + q); } }
      if (o.tipo === 'colmeia' && o._t > 10) { o._t = 0; if (J.comida < this.capComida) { const q = 6 * (o.nv || 1); this.ganha({ comida: q }); this.fala('mais', _a.copy(o._p).setY(o._p.y + 2.5), '+' + q); } if ((o._mel = (o._mel || 0) + 1) >= 6) { o._mel = 0; if (J.itens.mel < 6) { J.itens.mel++; this.fala('achou', 'mel'); } } }
      if ((o.tipo === 'canteiro' && o._t > 16) || (o.tipo === 'pomar' && o._t > 11)) { o._t = 0; const po = o.tipo === 'pomar'; if ((po || this.est.neve < .5) && this.nos.filter(n => n._de === o).length < (po ? 3 : 2) + (o.nv || 1) - 1) for (let i = 0; i < 8; i++) { const a = acaso(TAU), x = o.x + Math.sin(a) * 4.2, z = o.z + Math.cos(a) * 4.2; if (this.fora.livre(x, z, .8)) { const n = this.nasceNo(false, this.migalha, [x, z]); if (n) n._de = o; break; } } }
    }
  }

  // ---------- ordens de quem joga ----------
  mandar(missao, formigas, alvo) {
    if (missao === 'voar' || alvo?.alto) { formigas = formigas.filter(f => this.podeVoar(f)); if (!formigas.length) { this.fala('semVoo'); return; } }
    for (const f of formigas) { f.missao = missao; f._alvo = alvo || null; f._no = null; f._fazer = null; f._rota = []; f._t = 0; f._volta = null; f._anda = null; f._dono = this._quem ?? this.eu ?? 0; } if (missao !== 'livre') this.J.marcas.mandou++; som('manda');
  }
  chamar() { let l = this.J.formigas.filter(f => f._lug === 'fora' && !f.tonta && !f._carga && f._p.distanceTo(this.esp.p) < 26); if (!l.length) l = this.J.formigas.filter(f => f.missao === 'livre' && !f.tonta).slice(0, 6); if (l.length) this.mandar('seguir', l); som('chama'); return l.length; }
  mandaRainha(sala) { this.rainha.quer = sala; som('manda'); }
  // com o reino quase vazio, a rainha bota ovo de graça: sempre dá para recomeçar
  get custoOvo() { return this.J.formigas.length + this.J.ovos.length < 4 ? 0 : PRECO_OVO; }
  // quem pode nascer agora e com que chance; tipos que faltam no reino aparecem um pouco mais
  podeNascer() { const J = this.J, l = Object.keys(CHANCE).filter(t => nivelDe(FORMIGAS[t]) <= J.nv).map(t => ({ t, c: CHANCE[t] * (this.quantas(t) ? 1 : 1.7) * (t === J.ultimoOvo ? .35 : 1) * (J.sorte > 0 && CHANCE[t] < 10 ? 2.5 : 1) })), s = l.reduce((a, q) => a + q.c, 0); for (const q of l) q.c /= s; return l; }
  sorteiaOvo() { const l = this.podeNascer(); let r = Math.random(); for (const q of l) if ((r -= q.c) < 0) return q.t; return 'operaria'; }
  ninhos() { const l = []; let i = 0; for (const s of this.J.salas) if (s.tipo === 'bercario') for (let k = 0; k < s.nivel * 3; k++, i++) { l.push({ i, sala: s.id, p: pontoNinho(s.id, k, this.toca), livre: !this.J.ovos.some(o => o.lugar === i) }); } return l; }
  botaOvo(lugar, tipo = this.sorteiaOvo()) {
    const J = this.J; if (J.ovos.length >= this.capOvos) return 'O berçário está cheio. Espere um ovo nascer ou melhore o berçário.'; if (J.formigas.length + J.ovos.length >= this.capFormigas) return 'Não cabe mais ninguém. Construa ou melhore um dormitório.'; if (J.comida < this.custoOvo) return 'Falta comida para a rainha botar um ovo.';
    J.comida -= this.custoOvo; J.ultimoOvo = tipo; const usados = new Set(J.ovos.map(o => o.lugar)); let i = lugar ?? 0; if (usados.has(i)) i = 0; while (usados.has(i)) i++; const o = { id: J.prox++, tipo, t: 0, lugar: i, sorte: J.sorte > 0, espera: true }; if (J.sorte > 0) J.sorte--; J.ovos.push(o); this.corpoOvo(o); J.marcas.ovos++; som('ovo'); return o;
  }
  tempoOvo() { const b = this.J.formigas.filter(f => f._lug === 'toca' && f.missao === 'livre' && !f.tonta).reduce((s, f) => s + Math.max(0, nota(f, 'cuidar') - 1) + (tem(f, 'mansa') ? 1.5 : 0), 0); return 46 / (this.est.choca * (1 + b * .055) * (this.J.quente > 0 ? 2 : 1) * (1 + this.melhor('ninhos') * .15) * (1 + this.soma('chocadeira') * .18) * this.dom('choca', .06)); }
  usa(item) {
    const J = this.J; if (!(J.itens[item] > 0) || !ITENS[item].usa) return false; J.itens[item]--; const c = this.faiscas[this.lug], p = this.luz;
    if (item === 'semente') { J.comida = Math.min(this.capComida, J.comida + 25); som('come'); } if (item === 'casca') J.escudo = 90; if (item === 'espinho') J.lanca = 90; if (item === 'pena') J.quente = 60; if (item === 'petala') J.sorte++; if (item === 'mel') { for (const f of J.formigas) { f.vida = 1; f.tonta = false; } } if (item !== 'semente') som('missao'); c.solta(p, item === 'mel' ? 'coracao' : 'estrela', 14); return true;
  }
  podeCavar(s) { const p = SALA[s.id]; return s.prog < 1 && this.toca.sala(p.pai)?.prog >= 1; }
  cavar(id) { const s = this.toca.sala(id); if (!s || !this.podeCavar(s)) return false; s.cavando = true; som('manda'); this.chamaCava(); return true; }
  precoSala(tipo, nivel = 1) { const s = SALAS[tipo]; return { casca: Math.ceil(s.casca * (.4 + nivel * .6)), pedrinha: Math.ceil(s.pedrinha * (.4 + nivel * .6)) }; }
  temPreco(p) { return this.J.itens.casca >= p.casca && this.J.itens.pedrinha >= p.pedrinha; }
  constroi(id, tipo) { const s = this.toca.sala(id); if (!s || s.prog < 1 || s.bicho || s.tunel || (s.tipo && s.tipo !== tipo)) return false; const n = s.tipo ? s.nivel + 1 : 1, p = this.precoSala(tipo, n); if (!this.temPreco(p) || n > SALAS[tipo].max || nivelDe(SALAS[tipo]) > this.J.nv) return false; this.ganhaXp(14 + n * 6); this.barulho(id); this.J.itens.casca -= p.casca; this.J.itens.pedrinha -= p.pedrinha; s.tipo = tipo; s.nivel = n; this.J.marcas.construiu++; this.toca.arruma(s); if (n > 1) this.toca.refaz(this.toca.areaDe(id)); som('vence'); const q = SALA[id]; this.faiscas.toca.solta(_a.set(q.x, -1.5, OZ - q.y), 'estrela', 20, 3); return true; }
  ganha(o) { const J = this.J; for (const k in o) { if (k === 'comida') J.comida = Math.min(this.capComida, J.comida + o[k]); else if (k === 'folhas') J.folhas = Math.min(99, J.folhas + o[k]); else if (k === 'agua') J.agua = Math.min(this.capAgua, J.agua + o[k]); else { J.itens[k] += o[k]; } } }

  // ---------- nível do reino, melhorias e amigos ----------
  // tudo o que se faz conta um pouco; cada nível pede mais que o anterior
  ganhaXp(n) {
    const J = this.J; if (J.nv >= NIVEL_MAX) return; n *= 1 + Math.min(1, this.soma('cristais') * .12 + this.valeObra('estatua') * .1 + this.quantas('dourada') * .1); n *= this.clima.xp || 1; J.xp += n; if (n >= 3) this.fala('xp', n); while (J.nv < NIVEL_MAX && J.xp >= xpDoNivel(J.nv)) { J.xp -= xpDoNivel(J.nv); J.nv++; J.premios++; J.vida = 100; const nova = especieDe(J.nv) !== especieDe(J.nv - 1); this.ganha({ comida: 20 + J.nv * 5, agua: 20 }); som('vence'); this.faiscas[this.lug].solta(_a.copy(this.luz).setY(this.luz.y + 1.5), 'estrela', 30, 3); this.fala('nivel', J.nv); if (nova) this.fala('especie', J.nv); this.salva(); }
  }
  tem1(k) { return k === 'comida' ? Math.floor(this.J.comida) : k === 'agua' ? Math.floor(this.J.agua) : this.tem(k); }
  gasta(p) { if (!Object.keys(p).every(k => this.tem1(k) >= p[k])) return false; for (const k in p) if (['comida', 'folhas', 'agua'].includes(k)) this.J[k] -= p[k]; else this.J.itens[k] -= p[k]; return true; }
  precoMelhoria(k) { const n = this.melhor(k), p = {}; for (const q in MELHORIAS[k].preco) p[q] = Math.ceil(MELHORIAS[k].preco[q] * (1 + n * .8)); return p; }
  nivelMelhoria(k) { return MELHORIAS[k].nv + this.melhor(k) * 3; }
  melhora(k) { if (this.melhor(k) >= 3 || this.nivelMelhoria(k) > this.J.nv || !this.gasta(this.precoMelhoria(k))) return false; this.J.melhora[k] = this.melhor(k) + 1; this.ganhaXp(20); som('vence'); this.salva(); return true; }
  // treinar uma formiga: ela sobe um nível na hora
  tetoTreino() { return Math.min(10, this.J.nv + 2); }
  precoTreino(f) { return { comida: 8 + f.nivel * 7 }; }
  treina(f) { if (f._fim || f.nivel >= this.tetoTreino() || !this.gasta(this.precoTreino(f))) return false; f.nivel++; f.xp = 0; f.vida = 1; this.ganhaXp(4); this.faiscas[f._lug].solta(f._p, 'estrela', 10); som('missao'); this.salva(); return true; }
  precoAmigo(t) { const F = FORMIGAS[t], n = this.J.formigas.filter(f => f.tipo === t).length; return { comida: Math.round(F.comida * (1 + n * .3)), [F.item[0]]: F.item[1] }; }
  // um inseto amigo ouve o chamado, cava até a toca e passa a morar com vocês
  chamaAmigo(t) {
    const J = this.J; if (nivelDe(FORMIGAS[t]) > J.nv || J.formigas.length + J.ovos.length >= this.capFormigas || J.formigas.filter(f => f.tipo === t).length >= 4 || !this.gasta(this.precoAmigo(t))) return null;
    const f = criaFormiga(J, t, Math.random() < .3), q = SALA.salao; this.corpo(f); f.x = q.x + acaso(-3, 3); f.y = q.y - 1.6; f._sala = 'salao'; this.toca.pousa(f.x, f.y, _s); f._p.copy(_s.p); f._fr.set(0, 0, 1); f._t = 3; J.marcas.amigos++; this.faiscas.toca.solta(f._p, 'terra', 24, .9); this.faiscas.toca.solta(f._p, 'coracao', 6); som('nasce'); this.ganhaXp(12); this.salva(); return f;
  }
  // ---------- a cada quadro ----------
  passo(dt, ctrl, camAng) {
    const J = this.J; this.dt = dt; this.tempo(dt); this.andaOlhar(dt, ctrl, camAng); this.vidaRainha(dt); this.cumprimentos(dt);
    for (const b of this.bichos) b._em.length = 0; for (const f of J.formigas) f._lug === 'toca' ? this.formigaToca(f, dt) : this.formigaFora(f, dt); for (let i = this.bichos.length - 1; i >= 0; i--) this.vidaBicho(this.bichos[i], dt); this.cuidaOvos(dt); this.escava(dt); this.separa(dt); this.vidaObras(dt); this.vidaCrescer(dt); this.vidaConforto(dt); this.vidaRivais(dt); this.vidaBatalha(dt); this.vidaVoo(dt); this.trocaEspecie(dt); this.toca.vive(dt); this.toca.mostraItens(J);
    for (const n of [...this.nos, ...this.achados]) { n.t = Math.min(1, n.t + dt * 1.5); n.o.scale.setScalar(n.tam * n.t * (.45 + .55 * n.qtd / n.max)); if (n.classe === 'item') { n.o.position.y = n.p.y + .03; } } this.faiscas.toca.passo(dt);
    const m = MISSOES[J.missao]; if (m && m.feito(J)) { this.ganha(m.premio); this.ganhaXp(16); J.missao++; som('missao'); this.fala('missao', m); } if ((this.tSalva += dt) > 12) this.salva();
  }
  salva() { this.tSalva = 0; if (this.espelho) return; try { localStorage.setItem(CHAVE, JSON.stringify(this.J, (k, v) => (k[0] === '_' ? undefined : v))); } catch { /* sem espaço: segue o jogo */ } }
  guardaVolta() { if (this.espelho) return; try { localStorage.setItem(VOLTA, JSON.stringify(this.J, (k, v) => (k[0] === '_' ? undefined : v))); } catch { /* sem espaço */ } }
  avisoRaro(k, texto, s = 40) { const t = performance.now(); if (t - (this.ultimoAviso[k] || -1e9) < s * 1000) return; this.ultimoAviso[k] = t; if (Array.isArray(texto)) this.fala(k, ...texto); else this.fala('aviso', texto); }
  tempo(dt) {
    const J = this.J; J.tEst += dt; for (const k of ['escudo', 'lanca', 'quente']) J[k] = Math.max(0, J[k] - dt);
    if (J.tEst > DURACAO_ESTACAO) { J.tEst = 0; this.ganhaXp(25); if (J.estacao === 3) { J.marcas.invernos++; { J.ano++; this.voltaRival(); } } J.estacao = (J.estacao + 1) % 4; som('estacao'); this.fala('estacao', this.est); this.novoSegredo(); this.novoSegredo(); this.salva(); this.guardaVolta(); }
    this.vidaClima(dt); const cl = this.clima;
    J.comida = Math.max(0, J.comida - dt * (.05 + J.formigas.length * .022) * (cl.come || 1) * this.poupa * (this.est.neve ? Math.max(.4, 1 - .2 * this.prontasObras('abrigo')) : 1)); if (J.comida <= 0) this.avisoRaro('fome', 'A comida acabou! As formigas ficam devagar e a rainha perde energia.', 30); else if (J.comida < 20) this.avisoRaro('pouca', 'Tem pouca comida na despensa.', 60);
    // água: todo mundo bebe um pouco; pinga sempre um tiquinho da terra
    J.agua = limita(J.agua + dt * (.06 - (.02 + J.formigas.length * .008) * (cl.sede || 1) * this.poupa), 0, this.capAgua); if (J.agua <= 0) this.avisoRaro('sede', 'A água acabou! As formigas ficam devagar. Busque gotas ou faça uma Fonte de água.', 40);
    for (const s of J.salas) if (!s.bicho && s.prog >= 1) { if (s.tipo === 'fonte') this.ganha({ agua: dt * s.nivel * .2 * rende(s.id) }); else if (s.tipo === 'raizal' && J.agua > 0) { this.ganha({ comida: dt * s.nivel * rende(s.id) * 14 / 60 }); J.agua = Math.max(0, J.agua - dt * s.nivel * .05); } }
    for (const s of J.salas) if (s.tipo === 'jardim' && !s.bicho) { s._t = (s._t || 0) + dt * s.nivel * rende(s.id); if (s._t > 7) { s._t = 0; if (J.folhas >= 1 && J.comida < this.capComida) { J.folhas--; this.ganha({ comida: 3 }); } } }
    if ((this.tNo += dt) > 3.2 / Math.pow(this.est.comida, 1.4)) { this.tNo = 0; this.nasceNo(); } if ((this.tAch = (this.tAch || 0) + dt) > 8 / Math.pow(this.est.comida, .8)) { this.tAch = 0; this.nasceAchado(); } if ((this.tBicho += dt) > 11) { this.tBicho = 0; this.nasceBicho(); }
    const f = Math.min(1, J.comida / this.capComida); if (Math.abs(f - (this._f ?? -1)) > .02) { this._f = f; this.toca.mostraComida(f); }
  }
  orienta(o, p, fr, ci, k, dt) { _c.copy(ci).normalize(); _a.copy(fr).addScaledVector(_c, -fr.dot(_c)); if (_a.lengthSq() < 1e-5) _a.set(_c.y, -_c.x, .1); _a.normalize(); _b.crossVectors(_c, _a); _m.makeBasis(_b, _c, _a); _q.setFromRotationMatrix(_m); o.quaternion.slerp(_q, 1 - Math.exp(-k * dt)); o.position.copy(p); }

  // move o ponto para onde a câmera olha; só dá para trocar de lugar clicando na saída ou na entrada
  andaOlhar(dt, ctrl, cam) {
    const E = this.esp, P = E.p, [mx, my] = ctrl.mov, n = Math.hypot(mx, my); this.dash = Math.max(0, this.dash - dt); const vel = (this.dash > 0 ? 40 : 15) * n * (ctrl.zoom || 1); if (n > .1) { E.alvo = null; const a = Math.atan2(mx, my) + cam; P.x += Math.sin(a) * vel * dt; P.z += Math.cos(a) * vel * dt; }
    if (E.alvo) { _a.copy(E.alvo).sub(P).setY(0); if (_a.length() < .15) E.alvo = null; else P.addScaledVector(_a, 1 - Math.exp(-5 * dt)); } this.prende(P);
    P.y = amortece(P.y, this.lug === 'toca' ? -1.4 : this.fora.altura(P.x, P.z), 6, dt);
  }
  prende(P) { if (this.lug === 'toca') { P.x = limita(P.x, -41, 41); P.z = limita(P.z, OZ + 2, OZ + 50); return; } const q = Math.hypot(P.x, P.z), m = RAIO_MUNDO - 5; if (q > m) { P.x *= m / q; P.z *= m / q; } }
  // argola discreta no chão, em volta do que está escolhido
  marca(a) { const o = this.anel, p = a && !['sala', 'cavar', 'saida', 'ninho', 'segredo', 'alto'].includes(a.tipo) && !a.o.alto && a.p; o.visible = !!p; if (!p) return; const r = a.tipo === 'bicho' ? BICHOS[a.o.tipo].raio * 1.5 : a.tipo === 'obra' ? OBRAS[a.o.tipo].raio * 1.25 : a.tipo === 'entrada' ? 2.4 : a.tipo === 'item' ? 1 : a.tipo === 'rainha' ? 2.3 : a.tipo === 'arvore' ? a.o.R * 1.5 : 1.7; o.position.set(p.x, this.altura(p.x, p.z) + .22, p.z); o.scale.setScalar(r); }
  // ovo pedido vem antes de tudo: ela larga o que estiver fazendo e vai direto ao ninho, pelo caminho mais curto
  vaiBotar(o) {
    const R = this.rainha, N = o._sala; if (R.trono) { R.trono = false; R.x = SALA.salao.x; R.y = SALA.salao.y; R._sala = 'salao'; R._rota = []; }
    if (R._rota.length ? R._ovo === o.id : R._sala === N) return; R._ovo = o.id;
    const volta = R._rota.length ? R._foi.slice(0, R._foi.length - R._rota.length).reverse() : [], r = this.toca.caminho(R._sala, N); R._fazer = null; R._dest = N; if (!r) { R._rota = []; R._sala = N; R.x = o._o.position.x; R.y = OZ - o._o.position.z + .9; return; }
    // no meio de um túnel, continua de onde está em vez de voltar para o começo
    const c = [...volta, ...r]; let i = 0; for (let k = 0; k + 1 < c.length; k++) { const a = c[k], dx = c[k + 1].x - a.x, dy = c[k + 1].y - a.y, t = limita(((R.x - a.x) * dx + (R.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(a.x + dx * t - R.x, a.y + dy * t - R.y) < .8) i = k + 1; }
    R._foi = c; R._rota = c.slice(i); if (!R._rota.length) R._sala = N;
  }
  // a rainha fica no trono, passeia, visita os ovos e obedece quando quem joga pede
  vidaRainha(dt) {
    const R = this.rainha; let vel = 0; R.t -= dt; const ovo = this.J.ovos.find(o => o.espera); if (ovo) this.vaiBotar(ovo); if (R.quer && !R._rota.length && (R.trono || R._sala !== R.quer)) R.t = -1;
    if (R.trono) { const q = SALA.salao; _a.set(q.x, this.toca.chaoDe('salao') + 1.45, OZ - q.y - .1); R.p.lerp(_a, 1 - Math.exp(-5 * dt)); R.frente.lerp(_b.set(Math.sin(performance.now() * .0004) * .5, 0, 1), 1 - Math.exp(-4 * dt)); R.cima.lerp(_b.set(0, 1, 0), 1 - Math.exp(-6 * dt)); if (R.quer === 'salao') R.quer = null; if (this.invasores.length) R.t = Math.max(R.t, 5); if (R.t < 0) { R.t = acaso(35, 60); const s = R.quer || (this.J.ovos.length ? this.J.ovos[0]._sala : escolhe(this.J.salas.filter(q => q.tipo && q.tipo !== 'salao' && !q.bicho)).id); R.quer = null; R.x = q.x; R.y = q.y; R._sala = 'salao'; if (this.vaiPara(R, s, 'passear')) R.trono = false; } }
    else {
      const ox = R.p.x, oz = R.p.z; if (R._rota.length) { vel = ovo ? 7 : 3.6; this.andaToca(R, vel, dt); if (!R._rota.length) { R._sala = R._dest; R.t = acaso(7, 12); if (R._sala === R.quer) R.quer = null; if (R._sala === 'salao') { R.trono = true; R.t = acaso(35, 60); } } }
      else if (R.t < 0 && !ovo) { const s = R.quer || 'salao'; R.quer = null; this.vaiPara(R, s, 'passear'); if (!R._rota.length) R.trono = true; } else if (R.botando) { vel = 5; R.botando = 0; }
      if (!R.trono) { this.toca.pousa(R.x, R.y, _s); R.p.lerp(_s.p, 1 - Math.exp(-9 * dt)); R.cima.lerp(_s.c, 1 - Math.exp(-7 * dt)); _a.set(R.p.x - ox, 0, R.p.z - oz); if (vel && _a.lengthSq() > 1e-6) R.frente.lerp(_a.normalize(), 1 - Math.exp(-7 * dt)); }
    }
    this.orienta(R.o, R.p, R.frente, R.cima, 10, dt); const u = R.o.userData.u; u.uT.value += dt * (3 + vel * 2.6); u.uAnda.value = amortece(u.uAnda.value, vel > .4 ? 1 : 0, 9, dt); u.uPisca.value = Math.max(0, u.uPisca.value - dt * 3);
  }
  pisa(p, cima, dt) { const h = this.fora.altura(p.x, p.z), e = .5, dx = this.fora.altura(p.x + e, p.z) - this.fora.altura(p.x - e, p.z), dz = this.fora.altura(p.x, p.z + e) - this.fora.altura(p.x, p.z - e); p.y = amortece(p.y, h, 16, dt); cima.lerp(_a.set(-dx, 2 * e, -dz).normalize(), 1 - Math.exp(-8 * dt)); }
  corre() { if (this.dash > 0 || this._cdDash > performance.now()) return; this.dash = .28; this._cdDash = performance.now() + 900; som('corre'); }
  muda(para) { if (para === 'fora' && !this.J.saida) { this.fala('fechada'); return false; } if (para === this.lug) return true; this.lug = para; this.esp.alvo = null; this.esp.p.copy(para === 'fora' ? V(0, this.fora.altura(0, -6), -6) : V(0, -1.4, OZ + 5)); if (para === 'fora') this.J.marcas.saiu++; som('porta'); this.fala('mudou', para); return true; }
  sai(f, junto) { f._lug = 'fora'; this.fora.cena.add(f._o); const a = acaso(TAU); f._p.set(Math.sin(a) * (junto ? 3 : 1.6), .6, Math.cos(a) * (junto ? 3 : 1.6)); f._fr.set(Math.sin(a), 0, Math.cos(a)); f._fazer = null; f._rota = []; f._anda = null; f._t = 0; }
  entra(f) { f._lug = 'toca'; this.fora.cena.add(f._o); f.x = ENTRADA.x + acaso(-.3, .3); f.y = -.4; f._sala = 'entrada'; f._cam = null; this.toca.pousa(f.x, f.y, _s); f._p.copy(_s.p); f._fazer = null; f._rota = []; f._no = null; }

  // ---------- formigas dentro da toca ----------
  vaiPara(f, sala, fazer) { if (sala === 'entrada' && !this.J.saida) return false; const r = f._sala === sala ? [] : this.toca.caminho(f._sala, sala); if (!r) return false; if (fazer === 'sair' && f._sala === 'entrada') { this.sai(f); return true; } f._rota = r; f._fazer = fazer; f._dest = sala; if (sala !== 'entrada') { const q = SALA[sala]; f._rota.push({ x: q.x + acaso(-q.rx, q.rx) * .62, y: q.y + acaso(-q.ry, q.ry) * .55 }); } if (f === this.rainha) f._foi = f._rota.slice(); return true; }
  vel(f) { return (2 + nota(f, 'veloz') * .72) * (tem(f, 'ligeira') ? 1.12 : 1) * (1 + this.melhor('patas') * .1) * this.ritmo * this.animo * this.dom('veloz') * (f._lug === 'fora' ? (this.clima.anda || 1) * (this.perto('trilha', f._p) ? 1.25 : 1) : 1) * Math.min(this.vontade(f), this.J.comida <= 0 ? .55 : this.J.agua <= 0 ? .72 : 1); }
  formigaToca(f, dt) {
    const J = this.J; f._cd -= dt; let anda = 0; const ox = f._p.x, oy = f._p.y, oz = f._p.z;
    if (f._rota.length && this.hesita(f, dt)) { /* paradinha */ } else if (f._rota.length) { anda = 1; this.andaToca(f, this.vel(f), dt); if (!f._rota.length) { f._sala = f._dest; if (f._fazer === 'sair' && f._sala === 'entrada') return this.sai(f); } }
    else this.decideToca(f, dt); if (f._lug !== 'toca') return;
    this.desvia(f, dt); this.toca.pousa(f.x, f.y, _s); f._p.lerp(_s.p, 1 - Math.exp(-11 * dt)); f._ci.lerp(_s.c, 1 - Math.exp(-8 * dt)); if (anda) { _a.set(f._p.x - ox, 0, f._p.z - oz); if (_a.lengthSq() > 1e-6) f._fr.lerp(_a.normalize(), 1 - Math.exp(-9 * dt)); } this.mostra(f, dt, anda ? this.vel(f) : 0);
  }
  // formiga de verdade anda aos pouquinhos: para, mexe as antenas, olha em volta e cumprimenta quem encontra
  hesita(f, dt) {
    if (f._parou > 0) { f._parou -= dt; if (f._oi && !f._oi._fim) f._fr.lerp(_a.copy(f._oi._p).sub(f._p).setY(0).normalize(), 1 - Math.exp(-9 * dt)); else f._fr.applyAxisAngle(_c.set(0, 1, 0), Math.sin(f._parou * 9 + f.id) * dt * .9); if (f._parou <= 0) f._oi = null; return true; }
    if (['atacar', 'seguir'].includes(f.missao) || f.tonta || this.invasores.length) return false;
    if ((f._ate = (f._ate ?? acaso(2, 9)) - dt) < 0) { f._ate = acaso(5, 13); f._parou = acaso(.3, .8); } return false;
  }
  cumprimentos(dt) {
    if ((this._tOi = (this._tOi || 0) - dt) > 0) return; this._tOi = .25; const t = this.J.tempo, l = this.J.formigas.filter(f => !f.tonta && !f._sobe && !(f._parou > 0) && f.missao !== 'atacar' && f.missao !== 'seguir' && (f._rota.length || f._lug === 'fora') && !(t - f._tOi < 14));
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (a._lug !== b._lug || a._parou > 0 || b._parou > 0 || a._p.distanceToSquared(b._p) > 2.6 || a._fr.dot(b._fr) > .2) continue; a._tOi = b._tOi = t; a._parou = b._parou = acaso(.5, .9); a._oi = b; b._oi = a; }
  }
  mostra(f, dt, v) {
    this.tamanho(f, dt);
    const u = f._o.userData.u; f._bote = Math.max(0, (f._bote || 0) - dt * 3.4); (this._pf ||= V()).copy(f._p).addScaledVector(f._fr, Math.sin(f._bote * Math.PI) * .6); this.mostraEmp(f, this._pf, dt); if (f._salto?.t > 0) this._pf.y += Math.sin(Math.min(1, f._salto.t / .5) * Math.PI) * 2.1; { const V0 = FORMIGAS[f.tipo].voa; if (V0 && !f.tonta && !f._sobe) this._pf.y += V0 * (.35 + .65 * u.uAnda.value) + Math.sin(performance.now() * .005 + f.id) * .09; } if (f.tonta) this._pf.y += Math.abs(Math.sin(performance.now() * .004 + f.id)) * .04; this.orienta(f._o, this._pf, f._fr, f._ci, 13, dt); u.uT.value += dt * (1 + v * 5.2); u.uAnda.value = amortece(u.uAnda.value, v > .2 ? 1 : 0, 11, dt); const li = v > .2 || f.tonta ? 0 : Math.max(0, Math.sin(performance.now() * .00042 + f.id * 2.3) - .55) * 1.1; u.uMord.value = Math.max(Math.sin(f._bote * Math.PI), li * (.6 + .4 * Math.sin(performance.now() * .009 + f.id))); u.uPisca.value = Math.max(0, u.uPisca.value - dt * 4);
    const c = f._carga ? f._carga.tipo : null; if (c !== f._levaTipo) { if (f._leva) f._o.remove(f._leva); f._levaTipo = c; if (c) { const o = f._leva = novaCoisa(c, false); o.scale.setScalar(c === 'folha' ? .62 : .5); o.position.set(0, f.tipo === 'coletora' ? 1.05 : .95, c === 'folha' ? .35 : .15); if (c === 'folha') o.rotation.set(-.35, 0, .15); f._o.add(o); } }
  }
  get cura() { if (this._tCura > performance.now()) return this._cura; this._tCura = performance.now() + 900; return (this._cura = (1 + this.J.salas.reduce((s, q) => s + (q.tipo === 'enfermaria' ? q.nivel * rende(q.id) : 0), 0)) * (this.J.formigas.some(f => f.tipo === 'curandeira' && f._lug === 'toca' && !f.tonta) ? 1.6 : 1)); }
  // guarda na despensa o que a formiga trouxe
  recebe(f) { const J = this.J, c = f._carga; f._carga = null; if (c.item) { J.itens[c.tipo]++; J.marcas.itens++; this.ganhaXp(3); this.fala('achou', c.tipo, f); } else { this.ganha(c.tipo === 'folha' ? { folhas: c.qtd * (f.tipo === 'cortadeira' ? 2 : 1) } : c.tipo === 'gota' ? { agua: c.qtd } : { comida: c.qtd }); this.ganhaXp(.4); } this.xp(f, 2); }
  decideToca(f, dt) {
    const J = this.J; f._t -= dt;
    if (f.tonta) { const d = this.salaDe('enfermaria', f) || this.salaDe('dormitorio', f); if (d && f._sala !== d) { this.vaiPara(f, d, 'dormir'); return; } f.vida += dt / 26 * this.cura; if (f.vida >= 1) { f.vida = 1; f.tonta = false; f._t = 0; this.faiscas.toca.solta(f._p, 'coracao', 4); } return; } f.vida = Math.min(1, f.vida + dt / 45 * this.cura);
    if (f._carga) { const d = this.salaDe('despensa', f); if (f._sala !== d) { this.vaiPara(f, d, 'guardar'); return; } this.recebe(f); this.faiscas.toca.solta(f._p, 'estrela', 3); return; }
    const b = f._alvo; if (f.missao === 'atacar') { if (!b || b._est === 'foge' || b._fim) { f.missao = f._volta || 'livre'; f._alvo = null; return; } if (b._lug === 'fora') { if (!this.vaiPara(f, 'entrada', 'sair')) { f.missao = f._volta || 'livre'; f._alvo = null; } return; } if (Math.hypot(b.x - f.x, b.y - f.y) > 7 || (f._sala !== b._sala && !b._inv)) { const s = b._rota?.length && b._dest !== 'entrada' ? b._dest : b._sala; if (f._sala !== s && s !== 'entrada') { if (!this.vaiPara(f, s, 'lutar')) { f.missao = f._volta || 'livre'; f._alvo = null; } return; } } this.luta(f, b, dt); return; }
    if (['coletar', 'explorar'].includes(f.missao) && !(f._no && !f._no.fim && !f._no.toca)) { const n = this.achado(f); if (n) return this.pegaAchado(f, n, dt); }
    if (f.missao === 'construir' && this.acabouObra(f)) return; if (['coletar', 'explorar', 'construir', 'guardar', 'subir', 'voar'].includes(f.missao) && J.saida) { this.vaiPara(f, 'entrada', 'sair'); return; }
    if (f.missao === 'seguir') { const E = this.guia(f); if (E.lug === 'fora') { this.vaiPara(f, 'entrada', 'sair'); return; } const s = this.toca.salaPerto(E.p.x, OZ - E.p.z); if (s && f._sala !== s.id) { this.vaiPara(f, s.id, 'seguir'); return; } if (f._t < 0) { f._t = acaso(1.5, 4); const q = SALA[s.id]; f._rota = [{ x: q.x + acaso(-q.rx, q.rx) * .6, y: q.y + acaso(-q.ry, q.ry) * .55 }]; f._dest = s.id; } return; }
    // livres: cavam, cuidam dos ovos ou passeiam
    const alvo = J.salas.find(s => s.cavando && s.prog < 1 && this.podeCavar(s)); if (alvo && (!f._cava || f._cava === alvo.id) && (nota(f, 'cavar') >= 3 || !J.formigas.some(q => nota(q, 'cavar') >= 3 && !q.tonta))) { const pai = SALA[alvo.id].pai; if (f._cava !== alvo.id) { if (f._sala !== pai) { this.vaiPara(f, pai, 'cavar'); return; } f._cava = alvo.id; } const pt = this.pontaDoTunel(alvo, f.id % 3); const d = Math.hypot(pt.x - f.x, pt.y - f.y); if (d > .5) { const v = Math.min(d, this.vel(f) * dt); f.x += (pt.x - f.x) / d * v; f.y += (pt.y - f.y) / d * v; f._fr.lerp(_a.set(pt.x - f.x, 0, f.y - pt.y).normalize(), .15); } if (d < 2.5) { this._cavam = (this._cavam || 0) + this.vontade(f) * nota(f, 'cavar') * (tem(f, 'cavadora') ? 1.25 : 1) * (1 + (f.nivel - 1) * .08); if (f._cd < 0) { f._cd = acaso(.5, .9); f._bote = 1; this.faiscas.toca.solta(f._p, 'terra', 3); som2(this, 'cava'); this.xp(f, .15); } } return; }
    if (f._cava) { const s = this.toca.sala(f._cava), l = this.toca.tunelPara(f._cava); if (!s || !l) { f._sala = f._dest || 'salao'; f._cava = null; return; } if (s.prog < 1) { f._rota = [{ x: l.pts[0][0], y: l.pts[0][1] }]; f._dest = SALA[f._cava].pai; f._sala = f._dest; } else f._sala = f._cava; f._cava = null; f._t = .3; return; }
    if (f._t < 0) { f._t = acaso(2.5, 7); let s; if (nota(f, 'cuidar') >= 4 && J.ovos.length) s = J.ovos[f.id % J.ovos.length]._sala; else if (f.tipo === 'soldado' && Math.random() < .4) s = this.salaDe('quartel', f) || 'salao'; else s = Math.random() < .45 ? f._sala : escolhe(J.salas.filter(q => q.prog >= 1 && !q.bicho)).id; if (s === 'entrada') s = 'salao'; if (!this.vaiPara(f, s, 'passear')) this.vaiPara(f, 'salao', 'passear'); if (nota(f, 'cuidar') >= 4 && J.ovos.length) this.faiscas.toca.solta(f._p, 'coracao', 1); }
  }
  salaDe(tipo, f) { const l = this.J.salas.filter(s => s.tipo === tipo && s.prog >= 1); if (!l.length) return null; const q = SALA[f._sala] || ENTRADA; return l.reduce((a, b) => (Math.hypot(SALA[a.id].x - q.x, SALA[a.id].y - q.y) <= Math.hypot(SALA[b.id].x - q.x, SALA[b.id].y - q.y) ? a : b)).id; }
  pontaDoTunel(s, k = 0) { const t = this.toca.tunelPara(s.id).pts, q = SALA[s.id]; if (s.prog < .5) { const i = limita(s.prog / .5 * (t.length - 1) - .8 - k * 1.1, 0, t.length - 1), a = Math.floor(i), b = Math.min(a + 1, t.length - 1), f = i - a; return { x: t[a][0] + (t[b][0] - t[a][0]) * f, y: t[a][1] + (t[b][1] - t[a][1]) * f }; } const e = t[t.length - 1], m = limita((s.prog - .55) * 2, 0, 1); return { x: e[0] + (q.x + (k - 1) * 1.6 - e[0]) * m, y: e[1] + (q.y + (k - 1) * .8 - e[1]) * m }; }
  escava(dt) {
    const s = this.J.salas.find(q => q.cavando && this.podeCavar(q)); let v = this._cavam || 0; this._cavam = 0; if (!s) return; if (this.luzCava === s.id) v += 9; if (this.luzAmigo?.id === s.id && performance.now() < this.luzAmigo.ate) v += 9; this.luzCava = null; if (!v) return; const antes = s.prog; s.prog = Math.min(1, s.prog + v * this.animo * this.dom('cavar', .08) * dt / this.trabalhoCava(s)); this._tRef = (this._tRef || 0) + dt;
    if (this._tRef > .14 || s.prog >= 1) { this._tRef = 0; this.toca.refaz(this.toca.areaDe(s.id)); } if (s.prog >= 1 && antes < 1) this.abriu(s);
  }
  abriu(s) {
    s.cavando = false; const q = SALA[s.id], J = this.J; J.marcas.cavou++; this.ganhaXp(18); this.barulho(s.id); this.toca.arruma(s); this.toca.refaz(this.toca.areaDe(s.id)); this.faiscas.toca.solta(_a.set(q.x, -1.5, OZ - q.y), 'terra', 26, 3);
    const fundo = -q.y, G = this.acheiSegredo(s); if (G) s.dentro = G.d; let t = null; if (s.dentro === 'escorpiao') t = ['escorpiao', 6 + this.fase]; else if (s.dentro === 'bicho') { const nv = Math.max(1, Math.round((fundo - 14) / 5.5 + (this.fase - 1) * .7)), cedo = J.tempo < 300; t = [escolhe(fundo < 22 || cedo ? ['larva', 'tatuzinho', 'minhoca'] : fundo < 30 ? ['minhoca', 'larva', 'centopeia', 'besouro'] : ['centopeia', 'besouro', 'aranha']), cedo ? Math.min(2, nv) : nv]; }
    if (t) { s.bicho = { id: 'b' + J.prox++, tipo: t[0], nivel: t[1], vida: vidaDoBicho(t[0], t[1]) }; this.corpoBicho(s.bicho, 'toca', s); som('nao'); this.fala('acheiBicho', s); } else if (s.dentro === 'tesouro') { const n = G?.n || 1, g = { casca: 1 + Math.floor(acaso(2)) + n, pedrinha: 1 + Math.floor(acaso(3)) + n }; g[escolhe(['semente', 'mel', 'petala', 'espinho', 'pena'])] = n; if (n > 1) g.folhas = 8 * n; this.ganha(g); J.marcas.itens += 2; som('vence'); this.fala('tesouro', s, g, !!G); } else { const g = { [escolhe(['casca', 'pedrinha'])]: 1 + (s.tunel ? 0 : 1) }; this.ganha(g); som('missao'); this.fala('abriuSala', s, g); } s.dentro = null; this.salva();
  }

  // ---------- formigas lá fora ----------
  acabouObra(f) { const o = f._alvo; if (o && !o._fim && o.prog < 1) return false; f.missao = f._volta && f._volta !== 'construir' ? f._volta : 'livre'; f._volta = null; f._alvo = null; f._t = 0; return true; }
  guarda(f) { this.recebe(f); this.faiscas.fora.solta(_a.copy(f._p).setY(f._p.y + .8), 'migalha', 5); }
  anda(f, x, z, dt, perto = .4, veloz = 0) {
    if (f.missao && this.hesita(f, dt)) { f._v = 0; return false; }
    const D = Math.hypot(x - f._p.x, z - f._p.z); if (D < perto) { f._cam = null; return true; } let c = f._cam; if (!c || Math.hypot(c.x - x, c.z - z) > 1.5 || (c.t -= dt) < 0) c = f._cam = { x, z, t: acaso(2.5, 4), p: D > 2 ? this.fora.rota(f._p.x, f._p.z, x, z) : [] };
    while (c.p.length && Math.hypot(c.p[0][0] - f._p.x, c.p[0][1] - f._p.z) < .7) c.p.shift(); const tx = c.p.length ? c.p[0][0] : x, tz = c.p.length ? c.p[0][1] : z, d = Math.hypot(tx - f._p.x, tz - f._p.z) || 1, ax = (tx - f._p.x) / d, az = (tz - f._p.z) / d;
    const v = Math.min((veloz || this.vel(f)) * (this.est.neve ? .85 : 1), d / dt); f._p.x += ax * v * dt; f._p.z += az * v * dt; f._fr.lerp(_a.set(ax, 0, az), 1 - Math.exp(-7 * dt)); f._v = v; return false; }
  // sobe pelo tronco, pega frutas, mel e folhas lá em cima e desce
  escala(f, dt) {
    const S = f._sobe, A = S.a, topo = 15 + f.id % 4 * 1.6, vel = this.vel(f) * .62; let v = vel; S.g += dt * .12 * (f.id % 2 ? 1 : -1); if (f.tonta) S.fase = 'desce';
    if (S.fase === 'sobe') { S.h += vel * dt; if (S.h >= topo) { S.h = topo; S.fase = 'pega'; S.t = 2.4; } } else if (S.fase === 'pega') { v = 0; S.t -= dt; if (f._cd < 0) { f._cd = .5; f._bote = 1; this.faiscas.fora.solta(f._p, 'folha', 3, .5); } if (S.t <= 0) { const r = Math.random(); f._carga = !f._carga && !f.tonta ? (A.fruta ?? 5) >= 1 && r < .62 ? (A.fruta = (A.fruta ?? 5) - 1, { tipo: 'fruto', qtd: Math.round(this.carga(f) * 1.8) }) : r < .8 && this.J.folhas < 99 ? { tipo: 'folha', qtd: this.carga(f) } : { tipo: escolhe(['mel', 'petala', 'pena', 'semente', 'casca']), qtd: 1, item: true } : f._carga; S.fase = 'desce'; this.J.marcas.subiu++; this.ganhaXp(2); } } else { S.h -= vel * 1.25 * dt; if (S.h <= .1) { f._sobe = null; f._ci.set(0, 1, 0); f._t = 0; return; } }
    const sx = Math.sin(S.g), sz = Math.cos(S.g), R = larguraTronco(A.R, A.alt, S.h) + .06 + (A.R * .1) * Math.max(0, 1 - S.h / 2); f._p.lerp(_a.set(A.x + sx * R, this.fora.altura(A.x + sx * R, A.z + sz * R) * Math.max(0, 1 - S.h / 3) + this.fora.altura(A.x, A.z) * Math.min(1, S.h / 3) + S.h, A.z + sz * R), 1 - Math.exp(-14 * dt)); f._ci.lerp(_b.set(sx, .08, sz).normalize(), 1 - Math.exp(-6 * dt)); f._fr.lerp(_c.set(0, S.fase === 'desce' ? -1 : 1, 0), 1 - Math.exp(-6 * dt)); this.mostra(f, dt, v);
  }
  arvorePerto(p) { return this.fora.arvores.reduce((a, b) => (!a || Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a), null); }
  formigaFora(f, dt) {
    if (f._sobe) { f._cd -= dt; return this.escala(f, dt); } if (this.formigaAr(f, dt)) return;
    f._v = 0; f._cd -= dt; f._t -= dt; const casa = () => { let m = null, d = Math.hypot(f._p.x, f._p.z); if (f._carga && !f.tonta) for (const o of this.J.obras) if (o.tipo === 'deposito' && o.prog >= 1) { const q = Math.hypot(o.x - f._p.x, o.z - f._p.z); if (q < d) { d = q; m = o; } } if (m) { if (this.anda(f, m.x, m.z, dt, OBRAS.deposito.raio + 1.1)) this.guarda(f); } else if (this.anda(f, 0, 0, dt, 1.5)) this.entra(f); };
    if (f.tonta || f._carga || f.missao === 'livre' || (f.missao === 'seguir' && this.guia(f).lug === 'toca')) casa();
    else if (f.missao === 'atacar') { const b = f._alvo; if (!b || b._fim || b._est === 'foge') { f.missao = f._volta || 'livre'; f._alvo = null; } else if (b._lug === 'toca') casa(); else this.luta(f, b, dt); }
    else if (f.missao === 'guardar') { const a = f.id * 2.4 + Math.floor(performance.now() / 9000 + f.id) * .6, d = 5.4 + (f.id % 3) * 1.3; let x = Math.sin(a) * d, z = -Math.abs(Math.cos(a)) * d; if (this.anda(f, x, z, dt, .8)) f._fr.lerp(_a.set(x, 0, z).normalize(), 1 - Math.exp(-2 * dt)); }
    else if (f.missao === 'subir') { const A = f._alvo?.R ? f._alvo : (f._alvo = this.arvorePerto({ x: Math.sin(f.id * 2.4) * 30, z: Math.cos(f.id * 2.4) * 30 })), g = Math.atan2(-A.x, -A.z) + (f.id % 5 - 2) * .45, k = A.R * 1.12 + .75; if (this.anda(f, A.x + Math.sin(g) * k, A.z + Math.cos(g) * k, dt, .9)) f._sobe = { a: A, g, h: .2, fase: 'sobe' }; }
    else if (f.missao === 'construir') { if (!this.acabouObra(f)) { const o = f._alvo, k = OBRAS[o.tipo].raio, a = f.id * 2.4, x = o.x + Math.sin(a) * (k + .7), z = o.z + Math.cos(a) * (k + .7); if (this.anda(f, x, z, dt, .6) || Math.hypot(f._p.x - o.x, f._p.z - o.z) < k + 1) { f._fr.lerp(_a.set(o.x - f._p.x, 0, o.z - f._p.z).normalize(), 1 - Math.exp(-6 * dt)); o._ajuda = (o._ajuda || 0) + this.vontade(f) * (1 + (nota(f, 'cavar') + nota(f, 'carga')) * .25) * (f.tipo === 'costureira' ? 2.2 : 1); o._sem = 0; if (f._cd < 0) { f._cd = acaso(.5, .9); f._bote = 1; this.faiscas.fora.solta(_a.copy(f._p).addScaledVector(f._fr, .8), 'terra', 3, .3); som2(this, 'cava', 'fora'); this.xp(f, .15); } } } }
    else if (f.missao === 'seguir') { { const g = this.J.formigas.filter(q => q.missao === 'seguir' && q._lug === 'fora' && (q._dono || 0) === (f._dono || 0)), i = g.indexOf(f), E = this.guia(f), a = i * 2.4, d = .8 + Math.sqrt(i) * 1.35, x = E.p.x + Math.sin(a) * d, z = E.p.z + Math.cos(a) * d, q = Math.hypot(x - f._p.x, z - f._p.z); if (q > 1.1 || f._indo) { f._indo = q > .5; this.anda(f, x, z, dt, .4); if (q > 5) { f._p.x += f._fr.x * dt * 3.5; f._p.z += f._fr.z * dt * 3.5; } } } }
    else { // coletar ou explorar
      const quer = f.missao === 'explorar' ? ['item'] : (this.J.folhas < 30 && f.id % 3 === 0) ? ['folha', 'comida'] : ['comida', 'folha'];
      if (!f._no || f._no.fim || f._no.toca) { f._no = null; let m = 1e9; for (const c of quer) { for (const n of this.nos) if (n.classe === c && n._res < (c === 'item' ? 1 : 4) && !(c === 'folha' && this.J.folhas >= 99)) { const d = n.p.distanceTo(f._p) + n._res * 6 + this.sede(n); if (d < m) { m = d; f._no = n; } } if (f._no) break; } }
      const n = f._no; if (n) { n._res++; (this._lib ||= []).push(n); if (this.anda(f, n.p.x, n.p.z, dt, n.classe === 'item' ? .9 : 1.5)) { f._pega = (f._pega || 0) + dt; if (f._cd < 0) { f._cd = .55; f._bote = 1; this.faiscas.fora.solta(_a.copy(n.p).setY(n.p.y + .5), n.classe === 'folha' ? 'folha' : 'migalha', 2); } if (f._pega > 1.7) { f._pega = 0; if (n.classe === 'item') { f._carga = { tipo: n.tipo, qtd: 1, item: true }; this.tiraNo(n); } else { const q = Math.min(n.qtd, this.carga(f)); n.qtd -= q; f._carga = { tipo: n.tipo, qtd: q }; if (n.classe === 'folha') { f.vida = 1; this.J.marcas.folhas++; this.faiscas.fora.solta(f._p, 'coracao', 2); som2(this, 'come', 'fora'); } if (n.qtd <= 0) this.tiraNo(n); } f._no = null; } } else f._pega = 0; }
      else { if (!f._anda || this.anda(f, f._anda[0], f._anda[1], dt, 1)) { if (f._anda && f.missao === 'explorar' && Math.random() < (this.est.neve ? .16 : .3)) { const p = [f._p.x + 1.2, f._p.z + 1.2]; if (this.fora.livre(p[0], p[1], .5)) { this.nasceNo(false, escolhe(['semente', 'casca', 'pedrinha', 'casca', 'pedrinha', 'mel', 'petala', 'espinho', 'pena']), p); this.faiscas.fora.solta(f._p, 'estrela', 6); } } f._anda = this.ponto(12, 94, 1); } }
    }
    if (f._lug !== 'fora') return; f.vida = Math.min(1, f.vida + dt / 120); this.fora.empurra(f._p, .45); for (const g of this.J.formigas) if (g !== f && g._lug === 'fora') { const dx = f._p.x - g._p.x, dz = f._p.z - g._p.z, d = dx * dx + dz * dz; if (d < .8 && d > 1e-4) { const k = (.9 - Math.sqrt(d)) * dt * 3; f._p.x += dx * k; f._p.z += dz * k; } } this.pisa(f._p, f._ci, dt); this.mostra(f, dt, f._v);
  }
  luta(f, b, dt) {
    const cospe = f.tipo === 'cuspideira', raio = BICHOS[b.tipo].raio * b._o.scale.x + (cospe ? 3.6 : .75), i = b._em.length, a = (f._gira ??= acaso(TAU)) + i * .15; b._em.push(f); if (this.salta(f, b, dt) || this.afasta(f, b, dt)) return; if (b._lug === 'fora') { const x = b._p.x + Math.sin(a) * raio, z = b._p.z + Math.cos(a) * raio, d = Math.hypot(f._p.x - b._p.x, f._p.z - b._p.z); if (d > raio + .7) { this.anda(f, x, z, dt, .3); return; } if (d > raio) this.anda(f, x, z, dt, .3); }
    else { f._sala = b._sala === 'entrada' ? f._sala : b._sala; const x = b.x + Math.sin(a) * raio * .9, y = b.y + Math.cos(a) * raio * .9, d = Math.hypot(x - f.x, y - f.y); if (d > .2) { const v = Math.min(d, this.vel(f) * dt); f.x += (x - f.x) / d * v; f.y += (y - f.y) / d * v; } if (Math.hypot(b.x - f.x, b.y - f.y) > raio + 1) { f._fr.lerp(_a.set(x - f.x, 0, f.y - y).normalize(), 1 - Math.exp(-8 * dt)); return; } }
    f._fr.lerp(_a.copy(b._p).sub(f._p).setY(0).normalize(), 1 - Math.exp(-8 * dt)); if (f._cd < 0) { f._cd = acaso(1, 1.3); if (cospe) return this.cospe(f, b); if (f.tipo === 'saltadora' && !(f._pulou > this.J.tempo - 7)) { f._pulou = this.J.tempo; f._salto = { t: 0 }; return; } f._bote = 1; f._gira += acaso(-.5, .5); this.fere(b, this.forcaDe(f) * acaso(.85, 1.15), f); }
  }
  fere(b, d, quem, forte) { if (b._est === 'foge') return; const cr = !forte && Math.random() < .13; if (cr) d *= 1.9; b.vida -= d; this.dano(b._p, (cr ? 'Mordidona! ' : '') + Math.max(1, Math.round(d)), cr || forte ? 'forte' : ''); if (quem?._p && !b.alto && b.tipo !== 'ninho') this.empurra1(b, quem._p, cr || forte ? .38 : .14); if (cr || forte) this.faiscas[b._lug].solta(_a.copy(b._p).setY(b._p.y + 1), 'estrela', 7, .8); b._o.userData.u.uPisca.value = .8; b._bravo = 6; b._bate = quem; this.faiscas[b._lug].solta(_a.copy(b._p).setY(b._p.y + 1), 'puf', 3); som2(this, 'bate', b._lug); if (b.vida <= 0) this.vence(b); }
  vence(b) {
    const J = this.J, D = BICHOS[b.tipo], m = 1 + (b.nivel - 1) * .3, g = { comida: Math.round(D.premio.comida * m) }; b._est = 'foge'; b._t = 0; b.vida = 0; this.larga(b); if (D.premio.folhas) g.folhas = D.premio.folhas; this.ganhaXp(5 + b.nivel * 4); if (Math.random() < (b._povo ? .15 : .75)) g[D.item] = 1; if (b.rival) { g.casca = 5; g.pedrinha = 5; g.petala = 1; } if (b.alto) { g[D.item] = 2 + (b.nivel >> 2); this.venceuAlto(b); } if (b.nivel >= 4) { const k = escolhe(['casca', 'pedrinha', 'semente']); g[k] = (g[k] || 0) + 2; } this.ganha(g); J.marcas.venceu++; if (b.tipo === 'escorpiao') J.marcas.escorpiao++; if (b.tipo === 'louva') { J.marcas.louva++; J.marcas['louva' + J.ano] = 1; }
    for (const f of J.formigas) if (f._alvo === b) { this.xp(f, 8 + b.nivel * 5); f.missao = f._volta || (this.lug === b._lug && this.lug === 'fora' ? 'seguir' : 'livre'); f._alvo = null; } this.faiscas[b._lug].solta(_a.copy(b._p).setY(b._p.y + 1), 'estrela', 22, 1.6); som(b._povo ? 'missao' : 'vence'); if (!b._povo && !b.rival) this.fala('venceu', b, g); for (const s of J.salas) if (s.bicho === b) s.bicho = null; if (b._inv) { J.comida = Math.min(this.capComida, J.comida + b._inv.leva); if (b._povo && !this.bichos.some(q => q._inv && q._povo && q !== b && q._est !== 'foge')) { J.marcas.defendeu++; this.ganhaXp(35); this.fala('defendeu'); } } if (b.rival) { b.rival.vencido = true; J.marcas.bases++; for (const q of this.bichos) if (q._inv && q._povo === b.rival && q._est !== 'foge') { q._est = 'foge'; q._t = 0; } this.fala('baseVencida', b.rival); }
  }
  xp(f, n) { f.xp += n * (tem(f, 'aluna') ? 1.35 : 1); const p = 14 + f.nivel * 12; if (f.xp >= p && f.nivel < 10) { f.xp -= p; f.nivel++; this.faiscas[f._lug].solta(f._p, 'estrela', 8); this.fala('subiu', f); } }
  machuca(f, d, quem, forte) { if (f._fim || f.tonta) return; d *= (this.J.escudo > 0 ? .5 : 1) * (f.tipo === 'porteira' ? .6 : 1) * (this.tGrito > 0 ? .75 : 1) / (1 + this.melhor('casca') * .15) / this.dom('casca', .06); f.vida -= d / vidaMax(f); f._o.userData.u.uPisca.value = .8; this.dano(f._p, '-' + Math.max(1, Math.round(d)), 'ruim'); if (quem) this.empurra1(f, quem._p, forte ? 1.3 : .4); if (f.vida <= 0) this.cai(f, quem); }
  // quem passa perto de um inimigo é atacado, mesmo que só esteja carregando comida; se puder, a formiga se defende
  repara(b, dt) {
    if (!((b._inv && !(b._atraso > 0)) || b._solto || b._caca || (b._lug === 'fora' && FEROZES.includes(b.tipo)))) { b._pega = null; return; }
    const D = BICHOS[b.tipo].raio + (b._inv || b._caca ? 2.6 : this.clima.calmo ? .6 : 1.7), perto = f => f._lug === b._lug && !f.tonta && !f._sobe && f._p.distanceTo(b._p) < D;
    if (b._pega && !perto(b._pega)) b._pega = null;
    if (!b._pega && (b._tVe = (b._tVe || 0) - dt) < 0) {
      b._tVe = .3; let m = 1e9; for (const f of this.J.formigas) if (perto(f)) { const d = f._p.distanceTo(b._p); if (d < m) { m = d; b._pega = f; } } const f = b._pega;
      if (f && f.missao !== 'atacar') { if (!f._carga) { f._volta = f.missao; f.missao = 'atacar'; f._alvo = b; f._rota = []; f._fazer = null; f._no = null; f._cam = null; if (f._cava) { f._sala = SALA[f._cava].pai; f._cava = null; } } this.avisoRaro('pegou', [b, f], 14); }
    }
    if (b._pega && !b._em.includes(b._pega)) b._em.push(b._pega);
  }
  vidaBicho(b, dt) {
    const o = b._o, D = BICHOS[b.tipo], fora = b._lug === 'fora', u = o.userData.u; b._t += dt; let v = 0; if (b.alto) return this.vidaAlto(b, dt);
    if (b._est === 'foge') { this.larga(b); // o bicho vencido vai embora
      const k = b._t; b._p.addScaledVector(b._fr, fora ? -dt * 5 : 0); if (fora) b._p.y = this.fora.altura(b._p.x, b._p.z) + Math.abs(Math.sin(k * 11)) * .7; else b._p.y += Math.abs(Math.sin(k * 11)) * .02; o.scale.multiplyScalar(1 - dt * suave(1, 2, k) * 4); u.uT.value += dt * 22; u.uAnda.value = 1; this.orienta(o, b._p, _b.copy(b._fr).multiplyScalar(fora ? -1 : 1).clone(), b._ci, 8, dt); if (Math.random() < dt * 9) this.faiscas[b._lug].solta(_a.copy(b._p).setY(b._p.y + 1.4), 'tonta', 1); if (k > 2.3) { b._fim = true; this.fora.cena.remove(o); o.material.dispose(); this.bichos.splice(this.bichos.indexOf(b), 1); } return;
    }
    b._bravo = Math.max(0, (b._bravo || 0) - dt); if (b.rival && b._em.length && (b._cria = (b._cria ?? 2) - dt) < 0 && this.bichos.filter(q => q._povo === b.rival).length < 4 + J0(this)) { b._cria = 6; const q = { id: 'b' + this.J.prox++, tipo: 'rival', nivel: Math.max(1, Math.round(b.nivel * .6)) }; q.vida = vidaDoBicho('rival', q.nivel); this.corpoBicho(q, 'fora'); const a = acaso(TAU); q._casa = V(b._p.x + Math.sin(a) * 3.4, 0, b._p.z + Math.cos(a) * 3.4); q._p.copy(q._casa); q._povo = b.rival; q._o.material.color.set(b.rival.cor); q._caca = true; } if (b._caca && !b._em.length) { const f = this.J.formigas.filter(f => f._lug === 'fora' && !f.tonta && f._p.distanceTo(b._p) < 14)[0]; if (f) { if (f.missao !== 'atacar') { f._volta = f.missao; f.missao = 'atacar'; } f._alvo = b; } } this.repara(b, dt); const alvos = b._em.filter(f => f._p.distanceTo(b._p) < D.raio + 3.4);
    if ((alvos.length || b._arma) && this.golpao(b, alvos, dt)) { /* preparando o golpe forte */ }
    else if (alvos.length) { const a = alvos.includes(b._quem) ? b._quem : (b._quem = escolhe(alvos)); b._fr.lerp(_a.copy(a._p || a.p).sub(b._p).setY(0).normalize(), 1 - Math.exp(-5 * dt)); b._cd -= dt; u.uMord.value = b._cd < .45 ? suave(.45, .1, b._cd) : amortece(u.uMord.value, 0, 7, dt); if (b._cd < 0) { b._cd = 1.5; b._bote = 1; const q = b._quem; b._quem = null; if ((q._p || q.p).distanceTo(b._p) < D.raio + 3.4) this.machuca(q, forcaDoBicho(b.tipo, b.nivel) * acaso(.85, 1.15), b); } }
    else { u.uMord.value = amortece(u.uMord.value, 0, 5, dt); if (!b._bravo && !b._inv) b.vida = Math.min(vidaDoBicho(b.tipo, b.nivel), b.vida + dt * 3); if (b._inv) v = this.passoInvasor(b, dt); else if (b.tipo === 'ninho') v = 0; else if (fora) { let x, z, vv = D.veloz * .5; { if (!b._ir || b._esp > 0) { b._esp = (b._esp || 0) - dt; if (b._esp <= 0) { const a = acaso(TAU), d = acaso(1, 6); b._ir = [b._casa.x + Math.sin(a) * d, b._casa.z + Math.cos(a) * d]; b._esp = 0; } } if (b._ir) [x, z] = b._ir; const g = this.J.obras.find(o => o.tipo === 'posto' && o.prog >= 1 && Math.hypot(o.x - b._casa.x, o.z - b._casa.z) < 12); if (g) { const e = Math.hypot(b._casa.x - g.x, b._casa.z - g.z) || 1; b._casa.x += (b._casa.x - g.x) / e * dt; b._casa.z += (b._casa.z - g.z) / e * dt; const q = Math.hypot(b._casa.x, b._casa.z); if (q > RAIO_MUNDO - 8) { b._casa.x *= (RAIO_MUNDO - 8) / q; b._casa.z *= (RAIO_MUNDO - 8) / q; } } }
        if (x !== undefined) { const dx = x - b._p.x, dz = z - b._p.z, d = Math.hypot(dx, dz); if (d > .5) { v = vv * (this.est.neve ? .7 : 1); b._p.x += dx / d * v * dt; b._p.z += dz / d * v * dt; b._fr.lerp(_a.set(dx / d, 0, dz / d), 1 - Math.exp(-4 * dt)); b._preso = (b._preso || 0) + dt; if (b._preso > 6) { b._ir = null; b._esp = .5; b._preso = 0; } } else { b._ir = null; b._esp = acaso(1.5, 5); b._preso = 0; } } } else { b._fr.lerp(_a.set(Math.sin(b._t * .4), 0, 1).normalize(), 1 - Math.exp(-2 * dt)); b.x = b._casa.x + Math.sin(b._t * .5) * 1.1; b._fr.set(Math.cos(b._t * .5) * .8, 0, .6).normalize(); v = .6; } }
    if (b._est === 'foge') return; if (b._lug === 'toca') { const ox = b._p.x, oz = b._p.z; this.toca.pousa(b.x, b.y, _s); b._p.lerp(_s.p, 1 - Math.exp(-10 * dt)); b._ci.lerp(_s.c, 1 - Math.exp(-7 * dt)); if (b._rota?.length) { _a.set(b._p.x - ox, 0, b._p.z - oz); if (_a.lengthSq() > 1e-6) b._fr.lerp(_a.normalize(), 1 - Math.exp(-8 * dt)); } }
    if (b.tipo === 'ninho') { b._p.y = this.fora.altura(b._p.x, b._p.z); b._o.position.copy(b._p); b._o.userData.u.uPisca.value = Math.max(0, b._o.userData.u.uPisca.value - dt * 4); return; } if (b._lug === 'fora') { this.fora.empurra(b._p, D.raio * .8); this.pisa(b._p, b._ci, dt); } this.mostraBicho(b, dt, v);
  }
  mostraBicho(b, dt, v) {
    const o = b._o, u = o.userData.u; b._bote = Math.max(0, (b._bote || 0) - dt * 3); (this._pb ||= V()).copy(b._p).addScaledVector(b._fr, Math.sin(b._bote * Math.PI) * .7); this.mostraEmp(b, this._pb, dt); if (b.tipo === 'vespa') this._pb.y += .35 + Math.sin(b._t * 3) * .22; if (b.tipo === 'gafanhoto' && v > .3) this._pb.y += Math.abs(Math.sin(b._t * 4)) * .8; this.orienta(o, this._pb, b._fr, b._ci, 9, dt); if (b._ergue > 0) { o.rotateX(-.42 * b._ergue); o.position.y += .35 * b._ergue; } u.uT.value += dt * (1.5 + v * 3.2); u.uAnda.value = amortece(u.uAnda.value, v > .2 ? 1 : .08, 6, dt); u.uPisca.value = Math.max(0, u.uPisca.value - dt * 4);
  }
  cuidaOvos(dt) {
    const J = this.J, k = dt / this.tempoOvo(); const R = this.rainha; for (const o of J.ovos) { if (o._nasce) continue; if (o.espera) { if (!R.trono && R._sala === o._sala && !R._rota.length) { const x = o._o.position.x, y = OZ - o._o.position.z + .9, d = Math.hypot(x - R.x, y - R.y); R.t = Math.max(R.t, 3); if (d > .3 && J.ovos.find(q => q.espera && q._sala === R._sala) === o) { const v = Math.min(d, 6 * dt); R.x += (x - R.x) / d * v; R.y += (y - R.y) / d * v; R.botando = 1; } else if (d <= .3) { o.espera = false; o._o.visible = true; o._e = 0; som('ovo'); this.faiscas.toca.solta(o._o.position, 'coracao', 6); } } continue; } o.t = Math.min(1, o.t + k * (J.comida > 0 ? 1 : .4)); const s = Math.min(1, (o._e = (o._e || 0) + dt * 2)) * (.72 + o.t * .5), m = o.t > .82 ? Math.sin(performance.now() * .02) * .12 * (o.t - .8) * 5 : 0; o._o.scale.setScalar(s); o._o.rotation.z = m; o._o.userData.mat.userData.u.uVivo.value = o.t; if (o.t >= 1) { o._nasce = true; this.fala('vaiNascer', o); } }
  }
  // as que estão livres vêm ver o bebê nascer
  chamaParteiras(o) { const p = o._o.position, l = this.J.formigas.filter(f => f._lug === 'toca' && f.missao === 'livre' && !f.tonta && !f._rota.length).sort((a, b) => (b.tipo === 'baba') - (a.tipo === 'baba') || a._p.distanceTo(p) - b._p.distanceTo(p)).slice(0, 3); l.forEach((f, i) => { const x = p.x - Math.sign(Math.sin(o._o.rotation.y)) * (1.3 + i * .5), y = OZ - p.z + [1.9, -1.5, 2.6][i]; if (f._sala !== o._sala) { if (f._p.distanceTo(p) > 22 || !this.vaiPara(f, o._sala, 'ver')) return; f._rota.push({ x, y }); } else { f._rota = [{ x, y }]; f._dest = o._sala; } f._t = 7; }); }
  nasce(o, cena) { const J = this.J, p = o._o.position.clone(); if (!cena) this.fora.cena.remove(o._o); J.ovos.splice(J.ovos.indexOf(o), 1); const f = criaFormiga(J, o.tipo, o.sorte || Math.random() < .28); f.cria = (J.tempo || 0) + DURACAO_ESTACAO; this.corpo(f); this.tamanho(f, 0); f.x = p.x; f.y = OZ - p.z; f._sala = o._sala; f._p.copy(p); if (!cena) f._fr.set(0, 0, 1); f._t = cena ? 8 : 2.5; J.marcas.nasceu++; this.ganhaXp(6); if (!cena) { this.faiscas.toca.solta(p, 'casca', 12, .5); this.faiscas.toca.solta(p, 'coracao', 6); } som('nasce'); this.salva(); return f; }

  // ---------- o que dá para fazer aqui ----------
  alvo() {
    const P = this.luz, l = [], poe = (tipo, o, p, alc, extra = 0) => { const d = Math.hypot(p.x - P.x, p.z - P.z); if (d < alc) l.push({ tipo, o, p, d, n: d + extra }); }; for (const b of this.bichos) if (b._lug === this.lug && b._est !== 'foge') poe('bicho', b, b._p, 5 + (b.rival ? 2 : 0), b._lug === 'toca' ? -4 : -1.5);
    if (this.lug === 'fora') { for (const n of this.nos) poe(n.classe, n, n.p, 4); for (const o of this.J.obras) poe('obra', o, o._p, 3.6, .5); for (const A of this.J.altos) if (A._o) poe('alto', A, A._p, 4.4, -1); for (const A of this.fora.arvores) poe('arvore', A, _p.set(A.x, this.fora.altura(A.x, A.z), A.z).clone(), A.R + 3.4, A.R); poe('entrada', {}, V(0, .6, 0), 3.4); }
    else { if (this.J.saida) poe('saida', {}, this.toca.pontoSaida, 4.6, -2); for (const n of this.achados) poe(n.classe, n, n.p, 2.2); poe('rainha', this.rainha, this.rainha.p, 4, -2); for (const m of this.J.moveis) poe('movel', m, m._p, 1.5, .3); for (const g of this.J.segredos) if (g.dentro !== 'tesouro') poe('segredo', g, V(g.x, 0, OZ - g.y), 3); for (const s of this.J.salas) if (this.podeCavar(s)) { const q = SALA[s.id]; poe('cavar', s, V(q.x, 0, OZ - q.y), 4.6); if (s.prog > 0) { const t = this.pontaDoTunel(s); poe('cavar', s, V(t.x, 0, OZ - t.y), 3.4); } } const L = this.olho, s = this.toca.salaEm(L.x, L.y); if (s && !s.bicho && !s.tunel) l.push({ tipo: 'sala', o: s, p: V(SALA[s.id].x, -1, OZ - SALA[s.id].y), n: 3, d: 0 }); }
    return l.sort((a, b) => a.n - b.n)[0] || null;
  }
  agir(a, continua) { // botão principal; "continua" = segurando
    const c = this.faiscas[this.lug]; this.golpe -= this.dt || 0;
    if (a?.tipo === 'cavar') { if (!a.o.cavando) { if (continua) return; this.cavar(a.o.id); this.fala('aviso', 'As formigas foram cavar! Segure o botão para ajudar.'); } this.luzCava = a.o.id; if (this.golpe <= 0) { this.golpe = .35; c.solta(a.p, 'terra', 6); som('cava'); } return; }
    if (continua) return; if (!a) return 'nada';
    if (['comida', 'folha', 'item'].includes(a.tipo)) { const n = this.mandarAlvo(a); this.fala('aviso', n ? `${n} ${n > 1 ? 'formigas vão' : 'formiga vai'} buscar!` : 'Todas as formigas estão ocupadas. Bote mais ovos ou mude alguém de trabalho.'); if (n) c.solta(_a.copy(a.p).setY(a.p.y + .8), 'estrela', 8); return; }
    return a.tipo; // o resto quem resolve é a tela
  }
  // manda as formigas certas para um alvo: primeiro as que vão com você, depois as que estão livres
  mandarAlvo(a) {
    if (!a) return 0; const hab = a.tipo === 'item' ? 'veloz' : 'carga', livre = this.J.formigas.filter(f => !f.tonta && !f._carga), segue = livre.filter(f => f.missao === 'seguir' && this.meu(f));
    if (a.tipo === 'bicho') { if (a.o.alto && segue.length && !segue.some(f => this.podeVoar(f))) return 0; if (segue.length) { this.mandar('atacar', segue, a.o); for (const f of segue) f._volta = 'seguir'; } return segue.length; } if (!['comida', 'folha', 'item'].includes(a.tipo)) return 0;
    const g = segue.length ? segue : livre.filter(f => f.missao === 'livre'), l = g.sort((x, y) => nota(y, hab) - nota(x, hab)).slice(0, a.tipo === 'item' ? 1 : 3); if (l.length) this.mandar(a.tipo === 'item' ? 'explorar' : 'coletar', l); for (const f of l) f._no = a.o; return l.length;
  }
  fimQuadro() { if (this._lib) { for (const n of this._lib) n._res = 0; this._lib.length = 0; } }
}
function novoAnel() { const o = new THREE.Mesh(new THREE.RingGeometry(.965, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff3d6', transparent: true, opacity: .55, depthWrite: false, toneMapped: false })); o.visible = false; o.renderOrder = 3; return o; }
const _p = V(), FEROZES = ['besouro', 'centopeia', 'vespa', 'aranha', 'louva', 'escorpiao'];
const J0 = R => Math.min(3, Math.floor(R.fase / 2)); // quantas a mais defendem o formigueiro rival
for (const M of [Rivais, Crescer, Batalha, Conforto, Clima, Voo]) Object.defineProperties(Reino.prototype, Object.getOwnPropertyDescriptors(M));
let ultSom = 0; function som2(r, n, lug = 'toca') { if (r.vista !== lug) return; const t = performance.now(); if (t - ultSom < 90) return; ultSom = t; som(n); }

// ---------- faíscas: estrelinhas, terra, corações ----------
const TF = { terra: ['#8a5a34', .13, 0], migalha: ['#f3cf86', .1, 0], folha: ['#8fcf4a', .14, 0], casca: ['#fff3dc', .05, 0], puf: ['#c9b89a', .13, 0], estrela: ['#e9c46a', .13, 1], tonta: ['#ffe98a', .26, 1], coracao: ['#e08a96', .2, 2] };
class Faiscas {
  constructor(cena) {
    const est = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? .45 : 1; est[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const cor = new THREE.Shape(); cor.moveTo(0, -.95); cor.bezierCurveTo(-1.5, .05, -.9, 1.15, 0, .45); cor.bezierCurveTo(.9, 1.15, 1.5, .05, 0, -.95);
    this.n = 90; this.g = [new THREE.IcosahedronGeometry(1, 1), new THREE.ShapeGeometry(est), new THREE.ShapeGeometry(cor)].map((g, i) => { const m = new THREE.InstancedMesh(g, i ? new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }) : new THREE.MeshStandardMaterial({ roughness: .9 }), this.n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let k = 0; k < this.n; k++) { m.setColorAt(k, new THREE.Color('#fff')); m.setMatrixAt(k, new THREE.Matrix4().makeScale(0, 0, 0)); } cena.add(m); return { m, l: [], i: 0 }; });
  }
  solta(p, tipo, n = 5, raio = .4) { const [c, t, k] = TF[tipo], G = this.g[k]; for (let i = 0; i < n; i++) { const j = G.i++ % this.n, sobe = k === 2 || tipo === 'tonta'; G.l[j] = { p: p.clone().add(_b.set(acaso(-1, 1) * raio, acaso(0, .6), acaso(-1, 1) * raio)), v: V(acaso(-1.8, 1.8), sobe ? acaso(.8, 1.7) : acaso(1.8, 4.2), acaso(-1.2, 1.8)), t: 0, d: sobe ? 1.5 : acaso(.5, 1), s: t * acaso(.7, 1.3), g: sobe ? 0 : 9, r: acaso(TAU) }; if (sobe) G.l[j].v.multiplyScalar(.6); G.m.setColorAt(j, new THREE.Color(c)); G.m.instanceColor.needsUpdate = true; } }
  passo(dt) { for (const G of this.g) { let m = false; G.l.forEach((f, j) => { if (!f) return; m = true; f.t += dt; f.v.y -= f.g * dt; f.p.addScaledVector(f.v, dt); const s = f.t > f.d ? 0 : f.s * Math.min(1, (f.d - f.t) * 4); _q.copy(this.cam || _q.identity()); if (G === this.g[1]) _q.multiply(new THREE.Quaternion().setFromAxisAngle(_c.set(0, 0, 1), f.r + f.t * 3)); G.m.setMatrixAt(j, _m.compose(f.p, _q, _a.setScalar(s))); if (!s) G.l[j] = null; }); if (m) G.m.instanceMatrix.needsUpdate = true; } }
}
export { TIPOS };
