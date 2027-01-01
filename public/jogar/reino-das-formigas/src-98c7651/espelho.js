// As duas pontas do reino dividido. De um lado, o que quem criou a sala manda (o estado, em pedaços, e "fotos" de onde
// cada bichinho está) e as ordens que ele aceita. Do outro, o reino "espelho" dos amigos, que só mostra o que chega.
import * as THREE from '../vendor/three/three.min.js';
import { palavra, dePalavra, escreve, le, MANDOS, SONS } from './rede.js';
import { BICHOS, ITENS, SALAS, OBRAS, MOVEIS, MELHORIAS, FORMIGAS, MISSOES, NIVEL_OBRA, nivelDe } from './dados.js';
import { SALA, LIGA, OZ, TAMANHOS, poeSala, ligaSala } from './toca.js';
import { novoBicho, novaCoisa } from './modelos.js';
import { amortece, limita } from './util.js';
import { som } from './som.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _s = { p: V(), c: V() };
const n2 = v => Math.round(v * 100) / 100, num = v => typeof v === 'number' && Number.isFinite(v);
const LISTAS = ['formigas', 'salas', 'obras', 'moveis', 'segredos', 'ovos', 'rivais'], FORA = new Set(['conf', 'longe', 'v', ...LISTAS]);
const idN = id => (id[1] === 'r' ? -Number('1' + id.slice(2)) : Number(id.slice(1))), nId = n => (n < 0 ? 'br' + String(-n).slice(1) : 'b' + n);
const daSala = s => ({ ...s, bicho: s.bicho ? s.bicho.id : null });

// ---------- o que quem criou manda ----------
// divide o estado em mensagens. Só vai o que mudou desde a última vez ("visto" guarda o que os amigos já sabem)
export function partes(tipo, ver, J, visto, R, tudo = false) {
  const o = {}; for (const k in J) if (k[0] !== '_' && !FORA.has(k)) { const t = JSON.stringify(J[k], (q, v) => (typeof v === 'number' ? n2(v) : v)); if (tudo || visto[k] !== t) { visto[k] = t; o[k] = J[k]; } }
  const c = J.premios > 0 ? R.cartas().map(q => ({ tipo: q.tipo, k: q.k, g: q.g })) : null, tc = JSON.stringify(c); if (tudo || visto.cartas !== tc) { visto.cartas = tc; o.cartas = { nv: J.nv - J.premios, l: c }; }
  for (const k of LISTAS) { const l = J[k] || [], V0 = visto['#' + k] ||= new Map(), m = [], ids = l.map(x => x.id); for (const x of l) { const q = k === 'salas' ? daSala(x) : x, t = JSON.stringify(q, (n, v) => (n[0] === '_' || n === 'vida' && k === 'formigas' ? undefined : typeof v === 'number' ? n2(v) : v)); if (tudo || V0.get(x.id) !== t) { V0.set(x.id, t); m.push(q); } } const ti = ids.join(); if (m.length || visto['$' + k] !== ti || tudo) { visto['$' + k] = ti; o[k] = { l: ids, m }; } for (const id of V0.keys()) if (!ids.includes(id)) V0.delete(id); }
  if (!Object.keys(o).length) return []; const s = escreve(o), r = [], N = 5500, total = Math.ceil(s.length / N); for (let i = 0; i < total; i++) r.push([tipo, i, total, ver, ...s.slice(i * N, i * N + N)]); return r;
}
// junta os pedaços de uma mensagem grande; devolve o conteúdo quando chega o último
export function junta(g, d, ver) { const [t, i, total, v, ...r] = d; if (t === 1 && v !== ver) throw new Error('versão'); if (total > 40) throw new Error('longo'); if (i === 0) g[t] = []; const l = g[t]; if (!l || l.n !== undefined && l.n !== i || !l.n && i) return null; l.n = i + 1; for (const q of r) l.push(q); if (i + 1 < total) return null; g[t] = null; const o = le(l); if (t !== 1) return o; for (const k of LISTAS) o[k] = o[k]?.m || []; return o; }

// a "foto": onde está cada um neste instante
export function foto(R, Q, gente) {
  const F = [], B = [], N = [], A = [], bs = R.bichos.slice(0, 120), ix = new Map(bs.map((b, i) => [b, i]));
  for (const f of R.J.formigas) { const s = f._sobe; F.push(f.id, (f._lug === 'fora' ? 1 : 0) + (f.tonta ? 2 : 0) + (s ? 4 : 0) + (f._bote > .3 ? 8 : 0) + (f._salto?.t > 0 ? 16 : 0) + (f._ar ? 32 : 0), n2(f._p.x), n2(f._p.z), s || f._ar ? n2(f._p.y) : 0, n2(f._fr.x), n2(f._fr.y), n2(f._fr.z), f._o.userData.u.uAnda.value > .5 ? n2(R.vel(f)) : 0, MANDOS.indexOf(f.missao), ix.get(f._alvo) ?? -1, f._carga ? palavra(f._carga.tipo) : -1, Math.round(f.vida * 100), f._dono || 0); }
  for (const b of bs) { const r = R.J.rivais.indexOf(b.rival || b._povo) + 1; B.push(idN(b.id), palavra(b.tipo), b.nivel, n2(b.vida), (b._lug === 'fora' ? 1 : 0) + (b._est === 'foge' ? 2 : 0) + (b._inv ? 4 : 0) + (b._solto ? 8 : 0) + (b._caca ? 16 : 0) + (b._bote > .3 ? 32 : 0) + (b._atraso > 0 ? 64 : 0), n2(b._p.x), n2(b._p.z), n2(b._fr.x), n2(b._fr.z), b._o.userData.u.uAnda.value > .5 ? 1 : 0, n2(b._o.scale.x), b.rival ? -r : r, b._arma ? n2(b._arma.t) : -1, b._arma ? n2(b._arma.R) : 0); }
  for (const n of [...R.nos, ...R.achados]) N.push(n._i ||= (R._ni = (R._ni || 0) + 1), palavra(n.tipo), ['comida', 'folha', 'item'].indexOf(n.classe) + (n.toca ? 4 : 0), n2(n.p.x), n2(n.p.z), n2(n.qtd), n.max, n2(n.tam), n2(n.o.rotation.y));
  const q = R.rainha; for (const p of gente.values()) { const L = p.dono ? { lug: R.lug, p: R.esp.p } : { lug: p.lug, p: p.p }; A.push(p.id, L.lug === 'fora' ? 1 : 0, n2(L.p.x), n2(L.p.z)); }
  const E = R.esperas || {}; return [3, F, B, N, [n2(q.p.x), n2(q.p.y), n2(q.p.z), n2(q.frente.x), n2(q.frente.z), q.trono ? 1 : 0], [n2(E.investida || 0), n2(E.recuar || 0), n2(E.grito || 0), n2(R.tGrito || 0)], A, Q.faiscas.map(n2), [...Q.sons], Q.danos.map(n2)];
}

// as ordens que os amigos podem dar. Tudo é conferido aqui: o que não vale é jogado fora
const gente = (R, l) => (Array.isArray(l) ? R.J.formigas.filter(f => l.includes(f.id)) : []), bichoDe = (R, id) => R.bichos.find(b => b.id === id && b._est !== 'foge'), tem = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), de = (l, id) => l.find(x => x.id === id);
const naLuta = (R, id, f) => { const b = bichoDe(R, id), g = R.batalha; if (!b) return false; R.batalha = { b, g: R.lutando(b) }; try { return f(); } finally { R.batalha = g; } };
export const ORDENS = {
  mandar(R, [m, l, a]) { if (!MANDOS.includes(m) || m === 'construir') return false; l = gente(R, l).filter(f => !f.tonta); let o = null; if (m === 'atacar') { o = bichoDe(R, a); if (!o || (o._lug === 'fora' && !R.J.saida)) return false; } else if (m === 'subir') { if (!Array.isArray(a) || !num(a[0]) || !num(a[1]) || !R.J.saida) return false; o = R.arvorePerto({ x: a[0], z: a[1] }); } else if (m === 'voar') { if (!R.J.saida) return false; o = R.J.altos.find(A => A.id === a && A._o) || null; } if (l.length) R.mandar(m, l, o); return true; },
  mandarAlvo(R, [t, id]) { const o = t === 'bicho' ? bichoDe(R, id) : ['comida', 'folha', 'item'].includes(t) ? [...R.nos, ...R.achados].find(n => n._i === id && n.classe === t) : null; if (!o) return false; R.mandarAlvo({ tipo: t, o }); return true; },
  mandaRainha(R, [s]) { if (!(R.toca.sala(s)?.prog >= 1)) return false; R.mandaRainha(s); return true; },
  botaOvo(R, [i]) { return num(i) && i >= 0 && i < R.capOvos ? typeof R.botaOvo(Math.floor(i)) !== 'string' : false; },
  usa: (R, [k]) => tem(ITENS, k) && R.usa(k), cavar: (R, [id]) => R.cavar(id), desisteCava(R, [id]) { R.desisteCava(id); return true; },
  cavaAqui: (R, [x, y, t]) => num(x) && num(y) && tem(TAMANHOS, t) && nivelDe(TAMANHOS[t]) <= R.J.nv && !!R.cavaAqui(x, y, t),
  constroi: (R, [id, t]) => tem(SALAS, t) && t !== 'salao' | R.toca.sala(id)?.tipo === 'salao' ? R.constroi(id, t) : false,
  erguer: (R, [t, x, z, a]) => tem(OBRAS, t) && nivelDe(OBRAS[t]) <= R.J.nv && R.J.saida && [x, z, a].every(num) && !!R.erguer(t, x, z, a),
  desmonta(R, [id]) { const o = de(R.J.obras, id); if (!o) return false; R.desmonta(o); return true; }, sobeObra(R, [id]) { const o = de(R.J.obras, id); return !!o && R.sobeObra(o); },
  poeMovel: (R, [t, x, y, a]) => tem(MOVEIS, t) && [x, y, a].every(num) && !!R.poeMovel(t, x, y, a), tiraMovel(R, [id]) { const m = de(R.J.moveis, id); if (!m) return false; R.tiraMovel(m); return true; },
  melhora: (R, [k]) => tem(MELHORIAS, k) && R.melhora(k), treina(R, [id]) { const f = de(R.J.formigas, id); return !!f && R.treina(f); }, chamaAmigo: (R, [t]) => tem(FORMIGAS, t) && !!FORMIGAS[t].amigo && !!R.chamaAmigo(t),
  pegaPremio: (R, [i, nv]) => num(i) && nv === R.J.nv - R.J.premios && !!R.pegaPremio(i),
  investida: (R, [b]) => naLuta(R, b, () => R.investida()), recuar: (R, [b]) => naLuta(R, b, () => R.recuar()), gritar: (R, [b]) => naLuta(R, b, () => R.gritar()),
  luz(R, [id]) { if (!R.toca.sala(id)?.cavando) return true; R.luzAmigo = { id, ate: performance.now() + 450 }; return true; },
};

// ---------- o reino no aparelho de quem visita ----------
const nada = () => {};
export const Espelho = {
  missaoDe(i) { return MISSOES[i]; },
  pede(op, ...a) { this.sala?.ordem(op, a); },
  // ordens: confere aqui para responder na hora e pede para quem criou a sala fazer
  mandar(m, l, a) { if (!l.length) return; for (const f of l) { f.missao = m; f._alvo = a?._p ? a : null; f._dono = this.eu; } som('manda'); this.pede('mandar', m, l.map(f => f.id), !a ? null : a.id !== undefined ? a.id : [a.x, a.z]); },
  mandarAlvo(a) { if (!a || !['bicho', 'comida', 'folha', 'item'].includes(a.tipo)) return 0; const livre = this.J.formigas.filter(f => !f.tonta && !f._carga), s = livre.filter(f => f.missao === 'seguir' && this.meu(f)), n = a.tipo === 'bicho' ? s.length : Math.min(a.tipo === 'item' ? 1 : 3, (s.length ? s : livre.filter(f => f.missao === 'livre')).length); if (n) { som('manda'); this.pede('mandarAlvo', a.tipo, a.tipo === 'bicho' ? a.o.id : a.o._i); } return n; },
  mandaRainha(s) { som('manda'); this.pede('mandaRainha', s); },
  botaOvo(i) { const J = this.J; if (J.ovos.length >= this.capOvos) return 'O berçário está cheio. Espere um ovo nascer ou melhore o berçário.'; if (J.formigas.length + J.ovos.length >= this.capFormigas) return 'Não cabe mais ninguém. Construa ou melhore um dormitório.'; if (J.comida < this.custoOvo) return 'Falta comida para a rainha botar um ovo.'; this.pede('botaOvo', i ?? 0); return {}; },
  usa(k) { if (!(this.J.itens[k] > 0) || !ITENS[k].usa) return false; this.J.itens[k]--; som('missao'); this.pede('usa', k); return true; },
  cavar(id) { const s = this.toca.sala(id); if (!s || !this.podeCavar(s)) return false; s.cavando = true; som('manda'); this.pede('cavar', id); return true; },
  cavaAqui(x, y, t) { if (!this.ondeCavar(x, y, t).ok) return null; som('manda'); this.pede('cavaAqui', x, y, t); return { x, y }; }, desisteCava(id) { this.pede('desisteCava', id); },
  constroi(id, t) { const s = this.toca.sala(id); if (!s) return false; const n = s.tipo ? s.nivel + 1 : 1; if (!this.temPreco(this.precoSala(t, n)) || n > SALAS[t].max || nivelDe(SALAS[t]) > this.J.nv) return false; this.pede('constroi', id, t); s.nivel = n; som('vence'); return true; },
  erguer(t, x, z, a = 0) { if (!this.podePagar(this.precoObra(t)) || !this.cabeObra(t, x, z)) return null; som('cava'); this.pede('erguer', t, x, z, a); return { tipo: t }; }, desmonta(o) { this.pede('desmonta', o.id); },
  sobeObra(o) { if (o._fim || o.prog < 1 || (o.nv || 1) >= NIVEL_OBRA || this.nivelSobeObra(o) > this.J.nv || !Object.entries(this.precoSobeObra(o)).every(([k, q]) => this.tem1(k) >= q)) return false; this.pede('sobeObra', o.id); o.nv = (o.nv || 1) + 1; som('vence'); return true; },
  poeMovel(t, x, y, a = 0) { if (!this.cabeMovel(x, y)) return null; som('missao'); this.pede('poeMovel', t, x, y, a); return { tipo: t }; }, tiraMovel(m) { som('cava'); this.pede('tiraMovel', m.id); },
  melhora(k) { if (this.melhor(k) >= 3 || this.nivelMelhoria(k) > this.J.nv || !Object.entries(this.precoMelhoria(k)).every(([q, n]) => this.tem1(q) >= n)) return false; this.J.melhora[k] = this.melhor(k) + 1; som('vence'); this.pede('melhora', k); return true; },
  treina(f) { if (f._fim || f.nivel >= this.tetoTreino() || this.J.comida < this.precoTreino(f).comida) return false; this.J.comida -= this.precoTreino(f).comida; f.nivel++; som('missao'); this.pede('treina', f.id); return true; },
  chamaAmigo(t) { som('manda'); this.pede('chamaAmigo', t); return null; },
  cartas() { const c = this.J.cartas; return (c?.l || []).map(q => this.vesteCarta(q)); }, pegaPremio(i) { const c = this.cartas()[i]; if (!c || this.J.premios < 1) return null; this.pede('pegaPremio', i, this.J.cartas.nv); this.J.premios--; this.J.cartas = null; som('vence'); return c; },
  investida() { return this.naLuta('investida'); }, recuar() { return this.naLuta('recuar'); }, gritar() { return this.naLuta('gritar'); },
  naLuta(op) { const B = this.batalha, k = op === 'gritar' ? 'grito' : op; if (!B || this.esperas[k] > 0) return false; this.esperas[k] = 1; this.pede(op, B.b.id); return true; },
  ganha: nada, ganhaXp: nada, xp: nada, novoSegredo: nada,

  // ---------- o que chega ----------
  // tira e põe o que mudou numa lista, mantendo os mesmos objetos (as janelas abertas apontam para eles)
  lista(k, o, novo, mudou, saiu) {
    const l = this.J[k]; if (!Array.isArray(o?.l) || !Array.isArray(o.m)) return; for (let i = l.length - 1; i >= 0; i--) if (!o.l.includes(l[i].id)) { const x = l[i]; l.splice(i, 1); saiu?.(x); }
    for (const q of o.m) { const a = l.find(x => x.id === q.id); if (a) { const v = { ...a }; for (const c in q) a[c] = q[c]; mudou?.(a, v); } else { l.push(q); novo?.(q); } } l.sort((a, b) => o.l.indexOf(a.id) - o.l.indexOf(b.id));
  },
  recebeEstado(o) {
    const J = this.J, T = this.toca, tinha = J.saida, altos = J.altos; for (const k in o) if (!LISTAS.includes(k)) J[k] = o[k]; if (J.saida && !tinha) T.abrindo = true; if (o.altos) this.espelhaAltos(altos);
    if (o.salas) this.lista('salas', o.salas, s => { const id = s.bicho; s.bicho = null; this.casa(s, id); poeSala(s); ligaSala(s); T.arruma(s); T.refaz(T.areaDe(s.id)); }, (s, v) => { const id = s.bicho; s.bicho = v.bicho; this.casa(s, id); if (s.tipo !== v.tipo || s.nivel !== v.nivel || (s.prog >= 1) !== (v.prog >= 1) || v._nivelVisto !== s.nivel) { s._nivelVisto = s.nivel; T.arruma(s); this._f = -1; T._sig = ''; } if (s.prog !== v.prog || s.nivel !== v.nivel || s.tipo !== v.tipo) T.refaz(T.areaDe(s.id)); }, s => { const a = T.areaDe(s.id); for (let i = LIGA.length - 1; i >= 0; i--) if (LIGA[i].para === s.id) LIGA.splice(i, 1); delete SALA[s.id]; T.refaz(a); });
    if (o.obras) this.lista('obras', o.obras, q => this.corpoObra(q), q => this.cresceObra(q), q => { q._fim = true; this.fora.cena.remove(q._o); this.fora.obst.splice(this.fora.obst.indexOf(q._ob), 1); this.fora.grade = null; this.faiscas.fora.solta(q._p, 'terra', 16, 1.6); });
    if (o.moveis) this.lista('moveis', o.moveis, m => this.corpoMovel(m), null, m => m._o.removeFromParent()); if (o.segredos) this.lista('segredos', o.segredos, () => this.corpoSegredo(), null, () => this.corpoSegredo()); if (o.rivais) this.lista('rivais', o.rivais);
    if (o.ovos) this.lista('ovos', o.ovos, q => this.corpoOvo(q), (q, v) => { if (v.espera && !q.espera) { q._e = 0; this.faiscas.toca.solta(q._o.position, 'coracao', 6); } }, q => { this.fora.cena.remove(q._o); this.faiscas.toca.solta(q._o.position, 'casca', 10, .5); });
    if (o.formigas) this.lista('formigas', o.formigas, f => { f.vida ??= 1; const m = f.missao; this.corpo(f); f.missao = m; f._novo = true; if (this._cheio) this.fala('nasceu', f); }, null, f => { this.tomba(f); if (this._cheio) this.fala('morreu', f, f._ultimo); }); this._cheio = true;
  },
  casa(s, id) { if (!id) s.bicho = null; else if (s.bicho?.id !== id) { s._quer = id; s.bicho = this.bichos.find(b => b.id === id) || null; } },
  recebeFoto([, F, B, N, Q, E, A, fa, so, da], sala) {
    const J = this.J, t = performance.now(), T = limita((t - (this._tF || t - 200)) / 1000, .12, .5) * 1.08; this._tF = t; const vel = (q, x, z) => { const dx = x - q._p.x, dz = z - q._p.z; if (q._novo || Math.hypot(dx, dz) > 7) { q._p.x = x; q._p.z = z; q._vai = null; q._novo = false; } else q._vai = { x: dx / T, z: dz / T, t: T }; };
    // bichos primeiro: as formigas apontam para eles
    const vistos = new Set(), ordem = []; for (let i = 0; i + 13 < B.length; i += 14) {
      const [n, tp, nv, vida, fl, x, z, fx, fz, anda, esc, r, at, aR] = B.slice(i, i + 14), id = nId(n), tipo = dePalavra(tp); if (!Object.hasOwn(BICHOS, tipo)) continue; let b = this.bichos.find(q => q.id === id); const riv = J.rivais[Math.abs(r) - 1];
      if (!b) { b = { id, tipo, nivel: nv, vida, _o: novoBicho(tipo, esc), _p: V(x, 0, z), _fr: V(fx, 0, fz), _ci: V(0, 1, 0), _t: 0, _em: [], _est: 'passeia', _novo: true, _lug: fl & 1 ? 'fora' : 'toca' }; if (BICHOS[tipo].alto) { b.alto = J.altos?.find(A => 'b' + A.id === id); if (!b.alto) continue; } if (r < 0) b.rival = riv; if (r > 0) b._povo = riv; this.fora.cena.add(b._o); this.bichos.push(b); if (b.alto) this.prendeAlto(b); if (riv) { b._o.material.color.set(riv.cor); if (r < 0) b._o.material.color.lerp(new THREE.Color('#fff'), .55); } for (const s of J.salas) if (s._quer === id) { s.bicho = b; s._quer = null; } }
      if (b.vida - vida > .8) b._o.userData.u.uPisca.value = .8; const lug = fl & 1 ? 'fora' : 'toca'; if (b._lug !== lug) { b._lug = lug; b._novo = true; } b.nivel = nv; b.vida = vida; if (fl & 2 && b._est !== 'foge') { b._est = 'foge'; b._t = 0; } b._inv = fl & 4 ? b._inv || {} : null; b._solto = !!(fl & 8); b._caca = !!(fl & 16); b._atraso = fl & 64 ? 1 : 0; if (fl & 32 && !(b._bote > .1)) b._bote = 1; b._alFr = [fx, fz]; b._anda = anda; if (b._est !== 'foge') b._o.scale.setScalar(esc); vel(b, x, z); vistos.add(b); ordem.push(b);
      if (at >= 0 && !b._golpe) { b._golpe = { t: at, R: aR, m: this.mira() }; b._golpe.m.scale.setScalar(aR); this.fora.cena.add(b._golpe.m); if (lug === this.lug) { som('nao'); this.fala('golpe', b); } } else if (at < 0 && b._golpe) { const fez = b._golpe.t > 1; this.semGolpe(b); if (fez && lug === this.lug) { this.fala('tremor', b._p, .55); b._bote = 1; } }
    }
    for (const b of [...this.bichos]) if (!vistos.has(b)) this.someBicho(b); this.invasores = this.bichos.filter(b => b._inv && b._est !== 'foge'); for (const b of this.bichos) b._em.length = 0;
    const porId = new Map(J.formigas.map(f => [f.id, f])); for (let i = 0; i + 13 < F.length; i += 14) {
      const [id, fl, x, z, y, fx, fy, fz, v, m, al, c, vida, dono] = F.slice(i, i + 14), f = porId.get(id); if (!f) continue; const lug = fl & 1 ? 'fora' : 'toca'; if (f._lug !== lug) { f._lug = lug; f._novo = true; } f.tonta = !!(fl & 2); f._alto = fl & 4 ? y : null; if (!!(fl & 32) !== !!f._voa) { f._voa = !!(fl & 32); this.asas(f, f._voa); } f._yv = y; if (fl & 8 && !(f._bote > .1)) f._bote = 1; if (fl & 16 && !f._salto) f._salto = { t: .01 };
      f._alFr = [fx, fy, fz]; f._vv = v; f.missao = MANDOS[m] || 'livre'; f._alvo = ordem[al] || null; if (f._alvo) f._ultimo = f._alvo; if (f._alvo && f.missao === 'atacar' && !f.tonta && f._p.distanceTo(f._alvo._p) < 9) f._alvo._em.push(f); if (c < 0) f._carga = null; else if (f._carga?.tipo !== dePalavra(c)) f._carga = { tipo: dePalavra(c), qtd: 1 }; if (f.vida - vida / 100 > .02) f._o.userData.u.uPisca.value = .8; f.vida = vida / 100; f._dono = dono; vel(f, x, z);
    }
    const nos = this._nos ||= new Map(), vN = new Set(); for (let i = 0; i + 8 < N.length; i += 9) { const [k, tp, cl, x, z, q, mx, tam, rot] = N.slice(i, i + 9); vN.add(k); let n = nos.get(k); if (!n) { const tipo = dePalavra(tp), toca = cl > 3; if (!Object.hasOwn(ITENS, tipo) && !['gota', 'raiz', 'fungo', 'folha', this.migalha, 'fruto'].includes(tipo)) continue; n = { _i: k, tipo, toca, classe: ['comida', 'folha', 'item'][cl % 4], p: V(x, this.altura(x, z) + (toca ? .02 : 0), z), x, y: OZ - z, qtd: q, max: mx || 1, tam, _res: 0, t: 0, o: novaCoisa(tipo) }; n.o.position.copy(n.p); n.o.rotation.y = rot; this.fora.cena.add(n.o); nos.set(k, n); (toca ? this.achados : this.nos).push(n); } n.qtd = q; } for (const [k, n] of nos) if (!vN.has(k)) { nos.delete(k); this.tiraNo(n); }
    { const R = this.rainha; if (R.p.distanceTo(_a.set(Q[0], Q[1], Q[2])) > 6) R.p.copy(_a); R._al = [Q[0], Q[1], Q[2]]; R._alFr = [Q[3], Q[4]]; R.trono = !!Q[5]; } Object.assign(this.esperas ||= {}, { investida: E[0], recuar: E[1], grito: E[2] }); this.tGrito = E[3];
    for (let i = 0; i + 3 < A.length; i += 4) { const p = sala.gente.get(A[i]); if (p) { p.lug = A[i + 1] ? 'fora' : 'toca'; (p.al ||= V()).set(A[i + 2], 0, A[i + 3]); } }
    for (let i = 0; i + 5 < fa.length; i += 6) if (dePalavra(fa[i + 3])) this.faiscas.fora.solta(_a.set(fa[i], fa[i + 1], fa[i + 2]), dePalavra(fa[i + 3]), limita(fa[i + 4], 1, 30), fa[i + 5]); for (const s of so) if (SONS[s]) som(SONS[s]);
    for (let i = 0; i + 5 < da.length; i += 6) { const n = da[i + 5]; this.dano(V(da[i], da[i + 1], da[i + 2]), ['-' + n, '' + n, 'Mordidona! ' + n, 'Desviou!'][da[i + 4]] || '' + n, ['', 'forte', 'ruim', 'boa'][da[i + 3]]); }
  },
  semGolpe(b) { if (!b._golpe) return; const m = b._golpe.m; m.removeFromParent(); m.children.forEach(q => { q.geometry.dispose(); q.material.dispose(); }); b._golpe = null; b._ergue = 0; b._arma = null; },
  someBicho(b) { this.someGuardas(b); b._fim = true; b._est = 'foge'; this.semGolpe(b); this.fora.cena.remove(b._o); b._o.material.dispose(); this.bichos.splice(this.bichos.indexOf(b), 1); for (const s of this.J.salas) if (s.bicho === b) s.bicho = null; for (const f of this.J.formigas) if (f._alvo === b) f._alvo = null; },

  // ---------- a cada quadro: nada é decidido aqui, só mostrado ----------
  passo(dt, ctrl, cam) {
    const J = this.J; this.dt = dt; this.andaOlhar(dt, ctrl, cam); const desliza = q => { const v = q._vai; if (!v) return; const k = Math.min(dt, v.t); q._p.x += v.x * k; q._p.z += v.z * k; if ((v.t -= dt) <= 0) q._vai = null; }, vira = (q, k, x, y, z) => q._fr.lerp(_a.set(x, y, z), 1 - Math.exp(-k * dt));
    if (this.luzCava && performance.now() - (this._tLuz || 0) > 300) { this._tLuz = performance.now(); this.pede('luz', this.luzCava); } this.luzCava = null;
    for (const f of J.formigas) {
      if (!f._alFr) continue; desliza(f); vira(f, 10, ...f._alFr); if (f._salto && (f._salto.t += dt) > .5) f._salto = null; f._sobe = f._alto !== null && f._alto !== undefined ? f._sobe || {} : null;
      if (f._sobe) { const A = this.arvorePerto(f._p); f._p.y = Math.abs(f._p.y - f._alto) > 5 ? f._alto : amortece(f._p.y, f._alto, 8, dt); f._ci.lerp(_a.set(f._p.x - A.x, .3, f._p.z - A.z).normalize(), 1 - Math.exp(-6 * dt)); } else if (f._lug === 'toca') { f.x = f._p.x; f.y = OZ - f._p.z; this.toca.pousa(f.x, f.y, _s); f._p.y = amortece(f._p.y, _s.p.y, 11, dt); f._ci.lerp(_s.c, 1 - Math.exp(-8 * dt)); } else if (f._voa) { f._p.y = Math.abs(f._p.y - f._yv) > 6 ? f._yv : amortece(f._p.y, f._yv, 7, dt); f._ci.lerp(_a.set(0, 1, 0), 1 - Math.exp(-5 * dt)); } else this.pisa(f._p, f._ci, dt);
      this.mostra(f, dt, f._voa ? 3 : f._vv || 0);
    }
    this.vidaVoo(dt); this.trocaEspecie(dt);
    for (const b of [...this.bichos]) {
      const D = BICHOS[b.tipo], u = b._o.userData.u; b._t += dt; if (b.alto) { const G = b._golpe; b._ergue = 0; if (G) { G.t += dt; const k = Math.min(1, G.t / 1.35); G.m.position.set(b._p.x, b._p.y + .3, b._p.z); G.m.children[1].scale.setScalar(k); b._ergue = k; } this.vivePendurado(b, dt); continue; } desliza(b); if (b._alFr) vira(b, 8, b._alFr[0], 0, b._alFr[1]); if (b.tipo === 'ninho') { b._p.y = this.fora.altura(b._p.x, b._p.z); b._o.position.copy(b._p); u.uPisca.value = Math.max(0, u.uPisca.value - dt * 4); continue; }
      if (b._lug === 'toca') { b.x = b._p.x; b.y = OZ - b._p.z; this.toca.pousa(b.x, b.y, _s); b._p.y = amortece(b._p.y, _s.p.y, 10, dt); b._ci.lerp(_s.c, 1 - Math.exp(-7 * dt)); } else this.pisa(b._p, b._ci, dt); if (b._est === 'foge') { b._o.scale.multiplyScalar(1 - dt * (b._t > 1 ? 4 : 0)); b._p.y += Math.abs(Math.sin(b._t * 11)) * .1; if (Math.random() < dt * 7) this.faiscas.fora.solta(_a.copy(b._p).setY(b._p.y + 1.4), 'tonta', 1); }
      const G = b._golpe; if (G) { G.t += dt; const k = Math.min(1, G.t / 1.35); G.m.position.set(b._p.x, b._p.y + .3, b._p.z); G.m.children[1].scale.setScalar(k); G.m.children[0].material.opacity = .6 + .4 * Math.sin(G.t * 18); b._ergue = k; b._arma = G; u.uMord.value = k; } else u.uMord.value = amortece(u.uMord.value, b._bote > .2 ? .8 : 0, 9, dt); this.mostraBicho(b, dt, b._anda ? D.veloz * .7 : 0);
    }
    { const R = this.rainha, u = R.o.userData.u, ox = R.p.x, oz = R.p.z; if (R._al) { R.p.lerp(_a.fromArray(R._al), 1 - Math.exp(-7 * dt)); R.frente.lerp(_a.set(R._alFr[0], 0, R._alFr[1]), 1 - Math.exp(-6 * dt)); } R.x = R.p.x; R.y = OZ - R.p.z; if (R.trono) R.cima.lerp(_a.set(0, 1, 0), 1 - Math.exp(-6 * dt)); else { this.toca.pousa(R.x, R.y, _s); R.cima.lerp(_s.c, 1 - Math.exp(-7 * dt)); } const v = Math.hypot(R.p.x - ox, R.p.z - oz) / Math.max(dt, .001); this.orienta(R.o, R.p, R.frente, R.cima, 10, dt); u.uT.value += dt * (3 + Math.min(4, v) * 2.6); u.uAnda.value = amortece(u.uAnda.value, v > .6 ? 1 : 0, 9, dt); u.uPisca.value = Math.max(0, u.uPisca.value - dt * 3); }
    const cr = 1 / this.tempoOvo(); for (const o of J.ovos) { o._o.visible = !o.espera; if (o.espera) continue; o.t = Math.min(1, o.t + dt * cr * (J.comida > 0 ? 1 : .4)); o._o.scale.setScalar(Math.min(1, (o._e = (o._e ?? 1) + dt * 2)) * (.72 + o.t * .5)); o._o.userData.mat.userData.u.uVivo.value = o.t; o._o.rotation.z = o.t > .82 ? Math.sin(performance.now() * .02) * .12 * (o.t - .8) * 5 : 0; }
    for (const n of [...this.nos, ...this.achados]) { n.t = Math.min(1, n.t + dt * 1.5); n.o.scale.setScalar(n.tam * n.t * (.45 + .55 * n.qtd / n.max)); } for (const k in this.esperas) this.esperas[k] = Math.max(0, this.esperas[k] - dt);
    for (const f of J.formigas) f._pensa = f.alegria < 25 ? 1 : 0; if ((this._tB2 = (this._tB2 || 0) - dt) < 0) { this._tB2 = .25; this.esperas ||= {}; this.olhaBatalha(); for (const m of J.moveis) m._o.position.y = this.toca.profundidade(m.x, m.y); }
    const c = Math.min(1, J.comida / this.capComida); if (Math.abs(c - (this._f ?? -1)) > .02) { this._f = c; this.toca.mostraComida(c); } this.vidaCaidas(dt); this.toca.vive(dt); this.toca.mostraItens(J); this.faiscas.fora.passo(dt);
  },
};
