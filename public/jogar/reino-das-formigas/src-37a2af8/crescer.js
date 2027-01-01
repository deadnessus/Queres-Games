// Tudo o que faz o reino crescer: cavar onde quiser, segredos na terra, o que cada sala e construção
// produz, enfeites da toca e os prêmios de cada nível.
import * as THREE from '../vendor/three/three.min.js';
import { SALAS, OBRAS, MOVEIS, MAX_MOVEIS, GOSTO_MAX, NIVEL_OBRA, ITENS, FORMIGAS, nivelDe, vidaDoBicho } from './dados.js';
import { SALA, LIGA, OZ, TAMANHOS, LIMITE_SALAS, FIXA, poeSala, ligaSala, cresce, rende } from './toca.js';
import { novaCoisa } from './modelos.js';
import { acaso, escolhe, limita, TAU } from './util.js';
import { som } from './som.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V();
const lugarDe = s => (s.x === undefined ? FIXA[s.id] : s);

// ---------- segredos escondidos na terra ----------
function poeSegredo(J, dentro, x, y) {
  if (x === undefined) { for (let i = 0; i < 60; i++) { const X = acaso(-37, 37), Y = -acaso(7, 46); if (Math.hypot(X, Y) < 9 || J.segredos.some(q => Math.hypot(q.x - X, q.y - Y) < 6.5) || J.salas.some(s => { const q = lugarDe(s); return Math.hypot((X - q.x) / (q.rx + 2.5), (Y - q.y) / (q.ry + 2.5)) < 1; })) continue; x = X; y = Y; break; } if (x === undefined) return null; }
  const s = { id: 'g' + J.prox++, x: +x.toFixed(2), y: +y.toFixed(2), dentro }; J.segredos.push(s); return s;
}
// reinos antigos tinham lugares marcados; agora só ficam os que já foram abertos, e o resto da terra é livre
export function ajeitaToca(J) {
  J.moveis ||= []; J.dons ||= {}; J.premios ??= 0; for (const k of ['segredos', 'moveis']) J.marcas[k] ??= 0; if (J.segredos) return J;
  J.segredos = []; J.salas = J.salas.filter(s => (s.prog > 0 && FIXA[s.id]) || s.x !== undefined); const livre = (x, y) => J.salas.every(s => { const q = lugarDe(s); return Math.hypot((x - q.x) / (q.rx + 2.5), (y - q.y) / (q.ry + 2.5)) > 1; });
  for (const [d, x, y] of [['tesouro', 12, -21], ['bicho', 0, -30], ['tesouro', -21, -22]]) if (livre(x, y)) poeSegredo(J, d, x, y); if (!J.marcas.escorpiao && !J.salas.some(s => s.dentro === 'escorpiao' && s.prog < 1) && !J.salas.some(s => s.bicho?.tipo === 'escorpiao')) { for (const x of [0, 9, -9, 18, -18]) if (livre(x, -45)) { poeSegredo(J, 'escorpiao', x, -45); break; } }
  for (let i = 0; i < 13; i++) poeSegredo(J, i % 5 < 3 ? 'tesouro' : 'bicho'); return J;
}

const DONS = {
  veloz: ['Pernas ligeiras', 'Todo mundo anda 5% mais rápido, para sempre', 'exploradora'], forca: ['Mordida firme', 'Todo mundo luta 6% melhor, para sempre', 'soldado'], carga: ['Costas largas', 'Todo mundo carrega 6% mais, para sempre', 'coletora'],
  cavar: ['Garras de terra', 'Cavar e construir fica 8% mais rápido, para sempre', 'escavadora'], casca: ['Casca grossa', 'Todo mundo aguenta 6% mais, para sempre', 'gigante'], choca: ['Colo quentinho', 'Os ovos nascem 6% mais rápido, para sempre', 'baba'], fome: ['Barriga cheia', 'O reino gasta 4% menos comida e água, para sempre', 'curandeira'],
};

export const Crescer = {
  // ---------- somas: quanto valem as salas, as construções e os enfeites ----------
  soma(t) { let n = 0; for (const s of this.J.salas) if (s.tipo === t && s.prog >= 1 && !s.bicho) n += s.nivel * rende(s.id); return n; },
  valeObra(t) { let n = 0; for (const o of this.J.obras) if (o.tipo === t && o.prog >= 1) n += o.nv || 1; return n; },
  perto(t, p) { for (const o of this.J.obras) if (o.tipo === t && o.prog >= 1 && Math.hypot(o.x - p.x, o.z - p.z) < OBRAS[t].alcance) return o.nv || 1; return 0; },
  dom(k, v = .05) { return 1 + (this.J.dons[k] || 0) * v; },
  get gosto() { let n = 0; for (const m of this.J.moveis) n += MOVEIS[m.tipo]?.gosto || 0; return Math.min(GOSTO_MAX, n); },
  // o ânimo do reino: enfeites e festa fazem todo mundo trabalhar melhor
  get animo() { if (this._tAn > performance.now()) return this._an; this._tAn = performance.now() + 700; return (this._an = 1 + this.gosto / 100 + Math.min(.5, this.soma('festa') * .05)); },
  get ritmo() { if (this._tRi > performance.now()) return this._ri; this._tRi = performance.now() + 700; return (this._ri = 1 + Math.min(.6, this.soma('pista') * .06)); },

  // ---------- cavar em qualquer lugar ----------
  ondeCavar(x, y, tam) {
    const J = this.J, T = TAMANHOS[tam], nao = motivo => ({ ok: false, motivo, x, y, rx: T.rx, ry: T.ry }); if (T.nv > J.nv) return nao(`Esse tamanho libera no nível ${T.nv}.`); if (J.salas.length >= LIMITE_SALAS) return nao('A toca já está enorme! Aumente as salas que você tem.');
    if (Math.abs(x) + T.rx > 41.5 || y - T.ry < -49.5) return nao('Aqui acaba a terra do reino.'); if (y + T.ry > -3.2) return nao('Muito perto da saída. Escolha mais para baixo.');
    for (const s of J.salas) { const q = SALA[s.id], G = s.prog >= 1 ? cresce(s) : 1; if (Math.hypot((x - q.x) / (T.rx + q.rx * G + 1.1), (y - q.y) / (T.ry + q.ry * G + 1.1)) < 1) return nao('Muito perto de outra sala. Vá um pouquinho para o lado.'); }
    const longe = q => Math.hypot(x - q.x, y - q.y) - Math.min(q.rx, q.ry) - T.ry, l = [];
    for (const s of J.salas) if (s.prog >= 1) { const q = SALA[s.id], d = longe(q); let c = d + (s.bicho ? 14 : 0); for (const o of J.salas) if (o !== s) { const w = SALA[o.id]; for (let k = 1; k < 8; k++) if (Math.hypot((q.x + (x - q.x) * k / 8 - w.x) / (w.rx + 1), (q.y + (y - q.y) * k / 8 - w.y) / (w.ry + 1)) < 1) { c += 12; break; } } l.push({ s, q, d, c }); }
    l.sort((a, b) => a.c - b.c); const p = l[0]; if (!p) return nao('Abra uma sala primeiro.');
    // se outra sala aberta estiver pertinho, do outro lado, liga nela também: vira atalho
    const a = Math.atan2(p.q.y - y, p.q.x - x), v = l.find(o => o !== p && o.d < 9.5 && o.c < o.d + 5 && Math.cos(Math.atan2(o.q.y - y, o.q.x - x) - a) < .35); return { ok: true, x, y, rx: T.rx, ry: T.ry, pai: p.s.id, par: v?.s.id, liga: [p.q, v?.q].filter(Boolean), d: p.d };
  },
  // onde a pessoa tocou: tenta a sala inteira, depois um pouquinho para o lado, depois uma menor
  acheLugar(x, y) {
    let m = null; for (const tam of ['media', 'pequena', 'tunel']) for (const r of [0, .8, 1.6, 2.4]) for (let i = 0; i < (r ? 10 : 1); i++) { const a = i / 10 * TAU, o = this.ondeCavar(x + Math.sin(a) * r, y + Math.cos(a) * r, tam); if (o.ok) return { ...o, tam }; m ||= o; } return m;
  },
  cavaAqui(x, y, tam) {
    const J = this.J, o = this.ondeCavar(x, y, tam); if (!o.ok) return null; const s = { id: 'c' + J.prox++, x: +x.toFixed(2), y: +y.toFixed(2), rx: o.rx, ry: o.ry, pai: o.pai, tam, tipo: null, nivel: 1, prog: 0, cavando: true, bicho: null }; if (o.par) s.par = o.par; if (tam === 'tunel') s.tunel = true; J.salas.push(s); poeSala(s); ligaSala(s); this.chamaCava(); som('manda'); this.salva(); return s;
  },
  chamaCava() { for (const f of this.J.formigas) if (f.missao === 'livre' && !f._cava && ['escavadora', 'operaria', 'gigante', 'tatubola', 'besourao'].includes(f.tipo)) { f._t = 0; f._fazer = null; f._rota = []; } },
  // quanto trabalho dá: tamanho da sala, comprimento do túnel e profundidade
  trabalhoCava(s) { const q = SALA[s.id], p = SALA[q.pai] || q; return 50 + q.rx * q.ry * 13 + Math.hypot(q.x - p.x, q.y - p.y) * 8 + Math.abs(q.y) * 4; },
  desisteCava(id) {
    const J = this.J, s = this.toca.sala(id); if (!s || s.prog >= 1) return; for (const f of J.formigas) if (f._cava === id) { f._sala = SALA[id].pai; f._cava = null; f._t = .5; } s.cavando = false;
    if (s.prog < .03 && s.x !== undefined) { const a = this.toca.areaDe(id); J.salas.splice(J.salas.indexOf(s), 1); for (let i = LIGA.length - 1; i >= 0; i--) if (LIGA[i].para === id) LIGA.splice(i, 1); delete SALA[id]; this.toca.refaz(a); } this.salva();
  },
  // o que a sala nova encontrou: o segredo mais importante que ela ou o túnel dela tocou
  acheiSegredo(s) {
    const J = this.J, q = SALA[s.id], pts = LIGA.filter(l => l.para === s.id).flatMap(l => l.pts), l = J.segredos.filter(g => Math.hypot((g.x - q.x) / (q.rx + 1.6), (g.y - q.y) / (q.ry + 1.6)) < 1 || pts.some(p => Math.hypot(p[0] - g.x, p[1] - g.y) < 2.4)); if (!l.length) return null;
    for (const g of l) { J.segredos.splice(J.segredos.indexOf(g), 1); g._o?.removeFromParent(); J.marcas.segredos++; this.ganhaXp(14); } const ord = ['escorpiao', 'bicho', 'tesouro']; return { d: ord.find(k => l.some(g => g.dentro === k)), n: l.filter(g => g.dentro === 'tesouro').length };
  },
  corpoSegredo(g) { const o = g._o = novaCoisa(g.dentro === 'tesouro' ? 'sinalTesouro' : 'sinalBicho'); o.scale.setScalar(g.dentro === 'escorpiao' ? 1.7 : 1.15); o.position.set(g.x, 0, OZ - g.y); o.rotation.y = g.x * 3; (this.toca.cena || this.fora.cena).add(o); },
  novoSegredo() { const g = this.J.segredos.length < 17 && poeSegredo(this.J, Math.random() < .55 ? 'tesouro' : 'bicho'); if (g) this.corpoSegredo(g); return g; },

  // ---------- enfeites ----------
  cabeMovel(x, y) { const s = this.toca.salaEm(x, y); if (!s || s.bicho || s.prog < 1) return null; const q = SALA[s.id], G = cresce(s); if (Math.hypot((x - q.x) / (q.rx * G), (y - q.y) / (q.ry * G)) > .93 || this.J.moveis.some(m => Math.hypot(m.x - x, m.y - y) < .95) || (s.id === 'salao' && Math.hypot(x - q.x, y - q.y) < 2.4)) return null; return s; },
  corpoMovel(m) { m._o = novaCoisa(m.tipo); m._o.position.set(m.x, this.toca.profundidade(m.x, m.y), OZ - m.y); m._o.rotation.y = m.ang || 0; m._p = m._o.position; (this.toca.cena || this.fora.cena).add(m._o); },
  poeMovel(t, x, y, ang = 0) { const J = this.J, D = MOVEIS[t]; if (J.moveis.length >= MAX_MOVEIS || nivelDe(D) > J.nv || !this.cabeMovel(x, y) || !this.gasta(D.preco)) return null; const m = { id: J.prox++, tipo: t, x: +x.toFixed(2), y: +y.toFixed(2), ang: +ang.toFixed(2) }; J.moveis.push(m); this.corpoMovel(m); J.marcas.moveis++; this.ganhaXp(5); this.faiscas.toca.solta(_a.copy(m._p).setY(m._p.y + .6), 'estrela', 10); som('missao'); this.salva(); return m; },
  tiraMovel(m) { if (!this.J.moveis.includes(m)) return; this.ganha(MOVEIS[m.tipo].preco); this.J.moveis.splice(this.J.moveis.indexOf(m), 1); m._o.removeFromParent(); som('cava'); this.salva(); },

  // ---------- melhorar uma construção ----------
  precoSobeObra(o) { const p = {}, n = o.nv || 1; for (const k in OBRAS[o.tipo].preco) p[k] = Math.ceil(OBRAS[o.tipo].preco[k] * (.6 + n * .6)); return p; },
  nivelSobeObra(o) { return Math.min(28, nivelDe(OBRAS[o.tipo]) + (o.nv || 1) * 3); },
  vidaObra(o) { return Math.round(OBRAS[o.tipo].vida * (1 + ((o.nv || 1) - 1) * .5)); },
  sobeObra(o) { if (o._fim || o.prog < 1 || (o.nv || 1) >= NIVEL_OBRA || this.nivelSobeObra(o) > this.J.nv || !this.gasta(this.precoSobeObra(o))) return false; o.nv = (o.nv || 1) + 1; o.vida = this.vidaObra(o); this.cresceObra(o); this.faiscas.fora.solta(_a.copy(o._p).setY(o._p.y + 1.5), 'estrela', 24, 1.8); this.ganhaXp(18); som('vence'); this.salva(); return true; },

  // ---------- prêmios de nível ----------
  // três cartas: um dom para sempre, um pacote de coisas e uma ajuda na hora
  cartas() {
    const J = this.J; if (J._cartas?.nv === J.nv - J.premios) return J._cartas.l; const ks = Object.keys(DONS).sort(() => Math.random() - .5), d = ks.find(k => (J.dons[k] || 0) < 5) || ks[0], n = J.nv, itens = { casca: 2 + Math.floor(n / 3), pedrinha: 2 + Math.floor(n / 3), semente: 1 }; itens[escolhe(['mel', 'petala', 'espinho', 'pena'])] = 1 + Math.floor(n / 8);
    const l = [{ tipo: 'dom', k: d }, { tipo: 'itens', g: itens }, Math.random() < .5 ? { tipo: 'itens', g: { comida: 50 + n * 12, agua: 30 + n * 5, folhas: 10 + n } } : { tipo: 'sorte' }].map(c => this.vesteCarta(c));
    J._cartas = { nv: J.nv - J.premios, l }; return l;
  },
  // o nome, o texto e o desenho de cada carta
  vesteCarta(c) {
    if (c.tipo === 'dom') return { ...c, nome: DONS[c.k][0], texto: DONS[c.k][1], icone: DONS[c.k][2] }; if (c.tipo === 'sorte') return { ...c, nome: 'Ovos da sorte', texto: 'Os próximos 2 ovos nascem com talento', icone: 'ovo-coletora' };
    if (c.g.comida) return { ...c, nome: 'Banquete', texto: `${c.g.comida} de comida, ${c.g.agua} de água e ${c.g.folhas} folhas`, icone: this.migalha }; return { ...c, nome: 'Baú de coisas', texto: Object.entries(c.g).map(([k, q]) => `${q} ${ITENS[k].nome.toLowerCase().replace(/^\S+/, w => (q > 1 ? w + 's' : w))}`).join(', '), icone: 'casca' };
  },
  pegaPremio(i) { const J = this.J; if (J.premios < 1) return null; const c = this.cartas()[i]; if (!c) return null; J.premios--; J._cartas = null; if (c.tipo === 'dom') J.dons[c.k] = (J.dons[c.k] || 0) + 1; else if (c.tipo === 'sorte') J.sorte += 2; else this.ganha(c.g); som('vence'); this.faiscas[this.lug].solta(_a.copy(this.luz).setY(this.luz.y + 1.5), 'estrela', 26, 2.5); this.salva(); return c; },

  // ---------- o que salas e construções fazem sozinhas ----------
  // conta o tempo de uma produção e devolve quantas vezes ela aconteceu
  relogio(k, dt, cada) { const T = this._rel ||= {}; T[k] = (T[k] || 0) + dt; if (T[k] < cada) return false; T[k] = 0; return true; },
  junta(k, lim = 40) { if (this.J.itens[k] >= lim) return false; this.J.itens[k]++; return true; },
  aponta(t, texto) { const s = this.J.salas.find(q => q.tipo === t && q.prog >= 1); if (s) this.fala('mais', _a.set(SALA[s.id].x, this.toca.chaoDe(s.id) + 1, OZ - SALA[s.id].y), texto); },
  vidaCrescer(dt) {
    const J = this.J, S = k => this.soma(k); let n;
    if ((n = S('oficina')) && this.relogio('oficina', dt, 50 / n)) { const k = Math.random() < .5 ? 'casca' : 'pedrinha'; if (this.junta(k)) this.aponta('oficina', '+1 ' + ITENS[k].nome.toLowerCase()); }
    if ((n = S('melaria')) && this.relogio('melaria', dt, 100 / n) && this.junta('mel', 12)) this.aponta('melaria', '+1 mel');
    if ((n = S('tesouro')) && this.relogio('tesouro', dt, 120 / n)) { const k = escolhe(['petala', 'espinho', 'pena', 'semente', 'mel']); if (this.junta(k, 20)) this.aponta('tesouro', '+1 ' + ITENS[k].nome.toLowerCase()); }
    if ((n = S('composteira'))) this.ganha({ folhas: dt * n * 7 / 60 }); if ((n = S('pulgoes'))) this.ganha({ comida: dt * n * 24 / 60 }); if ((n = S('lago'))) this.ganha({ agua: dt * n * .5 });
    if ((n = S('escola')) && this.relogio('escola', dt, 4)) for (const f of J.formigas) if (f._lug === 'toca' && !f.tonta) this.xp(f, n * .22);
    if ((n = S('armadilhas')) && this.invasores.length) for (const s of J.salas) if (s.tipo === 'armadilhas' && !s.bicho) { const q = SALA[s.id]; for (const b of [...this.invasores]) if (b._lug === 'toca' && b._est !== 'foge' && Math.hypot(b.x - q.x, b.y - q.y) < q.rx + 5) { b.vida -= dt * s.nivel * rende(s.id) * 6; b._o.userData.u.uPisca.value = .3; if (b.vida <= 0) this.vence(b); } }
    for (const o of J.obras) if (o.prog >= 1) this.vidaObra1(o, dt, o.nv || 1); this.vidaTiros(dt);
    let ag = 0, jd = 0; for (const f of J.formigas) if (!f.tonta) { if (f.tipo === 'aguadeira') ag++; else if (f.tipo === 'jardineira') jd++; } if (ag) this.ganha({ agua: dt * .04 * ag }); if (jd) this.ganha({ comida: dt * .05 * jd });
    if (this.relogio('moveis', dt, 1.5)) for (const m of J.moveis) m._o.position.y = this.toca.profundidade(m.x, m.y); if (this.relogio('segredo', dt, 150)) this.novoSegredo();
  },
  vidaObra1(o, dt, n) {
    const J = this.J, vez = s => { o._c = (o._c || 0) + dt; if (o._c < s / n) return false; o._c = 0; return true; }, diz = t => this.fala('mais', _a.copy(o._p).setY(o._p.y + 2), t);
    switch (o.tipo) {
      case 'laguinho': if (vez(10) && J.agua < this.capAgua) { this.ganha({ agua: 4 }); diz('+4'); } break; case 'cogumelal': if (vez(10) && J.comida < this.capComida) { this.ganha({ comida: 7 }); diz('+7'); } break; case 'estufa': if (vez(7) && J.folhas < 99) { this.ganha({ folhas: 1 }); diz('+1'); } break;
      case 'pedreira': if (vez(45) && this.junta('pedrinha')) diz('+1 pedrinha'); break; case 'cascaria': if (vez(45) && this.junta('casca')) diz('+1 casca'); break; case 'viveiro': if (vez(70) && this.junta('semente', 20)) diz('+1 semente'); break; case 'floreira': if (vez(120) && this.junta('petala', 12)) diz('+1 pétala'); break;
      case 'rede': for (const f of J.formigas) if (f._lug === 'fora' && f.vida < 1 && Math.hypot(f._p.x - o.x, f._p.z - o.z) < OBRAS.rede.alcance) f.vida = Math.min(1, f.vida + dt * n / 14); break;
      case 'lancador': if ((o._c = (o._c || 0) - dt) < 0) { const b = this.bichos.filter(q => q._lug === 'fora' && q._est !== 'foge' && ((q._inv && !(q._atraso > 0)) || q._caca) && q._p.distanceTo(o._p) < OBRAS.lancador.alcance).sort((p, q) => p._p.distanceTo(o._p) - q._p.distanceTo(o._p))[0]; if (!b) { o._c = .3; break; } o._c = 1.7; const m = novaCoisa('semente', false); m.scale.setScalar(.5); this.fora.cena.add(m); (this.tiros ||= []).push({ m, a: V(o.x, o._p.y + 2.6, o.z), b, t: 0, d: 8 + n * 7 }); o._o.rotation.y = Math.atan2(b._p.x - o.x, b._p.z - o.z); som('corre'); } break;
    }
  },
  vidaTiros(dt) { const l = this.tiros; if (!l?.length) return; for (let i = l.length - 1; i >= 0; i--) { const q = l[i], k = Math.min(1, q.t += dt / (q.f ? .34 : .55)); q.m.position.lerpVectors(q.a, q.b._p, k); q.m.position.y += Math.sin(k * Math.PI) * (q.f ? .9 : 3) + k * .8; q.m.rotation.x += dt * 12; if (k < 1) continue; q.m.removeFromParent(); l.splice(i, 1); if (q.f) { if (q.b._est !== 'foge' && !q.b._fim) this.fere(q.b, q.d, q.f); continue; } if (q.b._est !== 'foge' && !q.b._fim) { q.b.vida -= q.d; q.b._o.userData.u.uPisca.value = .8; this.faiscas.fora.solta(_b.copy(q.b._p).setY(q.b._p.y + 1), 'migalha', 6); som('bate'); if (q.b.vida <= 0) this.vence(q.b); } } },
};
export { DONS };
