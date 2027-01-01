// Os outros formigueiros: eles crescem, mandam ataques e tentam chegar na sua rainha.
// Também cuida dos bichos que saem da terra dentro da toca e de quem defende o reino.
import * as THREE from '../vendor/three/three.min.js';
import { BICHOS, OBRAS, DURACAO_ESTACAO, vidaDoBicho, forcaDoBicho } from './dados.js';
import { SALA, ENTRADA, OZ } from './toca.js';
import { nota } from './reino.js';
import { acaso, escolhe, limita, TAU } from './util.js';
import { som } from './som.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _s = { p: V(), c: V() };
export const POVOS = [['Formigas-de-fogo', '#ff7a4a'], ['Formigas-pretas', '#6a6a78'], ['Formigas-amarelas', '#ffd070']];
export const tempoTexto = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

export const Rivais = {
  preparaRivais() {
    const J = this.J; if (!J.rivais) { J.rivais = []; const n = J.lugar === 'floresta' ? 3 : 2; for (let i = 0; i < n; i++) for (let k = 0; k < 60; k++) { const a = Math.PI + (i - (n - 1) / 2) * 1.05 + acaso(-.25, .25), d = acaso(66, 90), x = Math.sin(a) * d, z = Math.cos(a) * d; if (!this.fora.livre(x, z, 4)) continue; J.rivais.push({ id: 'r' + i, nome: POVOS[i][0], cor: POVOS[i][1], x, z, nivel: 2 + i, vida: vidaDoBicho('ninho', 2 + i), vencido: false }); break; } }
    for (const r of J.rivais) if (!this.fora.livre(r.x, r.z, 2.5)) for (let k = 0; k < 80; k++) { const a = Math.atan2(r.x, r.z) + acaso(-.5, .5), d = acaso(60, 94), x = Math.sin(a) * d, z = Math.cos(a) * d; if (this.fora.livre(x, z, 4)) { r.x = x; r.z = z; break; } }
    for (const r of J.rivais) if (!r.vencido) { const b = { id: 'b' + r.id, tipo: 'ninho', nivel: r.nivel, vida: r.vida, rival: r }; this.corpoBicho(b, 'fora'); b._casa = V(r.x, 0, r.z); b._p.copy(b._casa); b._o.scale.setScalar(1.15); b._o.material.roughness = 1.6; b._o.material.envMapIntensity = .5; b._o.material.color.set(r.cor).lerp(new THREE.Color('#fff'), .8); }
  },
  // barulho de cavar, construir ou passar acorda quem dorme ali perto
  barulho(id, raio = 17) { const q = SALA[id]; for (const s of this.J.salas) { const b = s.bicho; if (b && s.id !== id && Math.hypot(SALA[s.id].x - q.x, SALA[s.id].y - q.y) < raio) this.acorda(b, s); } },
  acorda(b, s) {
    if (b._inv || b._est === 'foge' || (b._sono || 0) > 0) return; b._inv = { t: 0, fase: 'vai', quer: 'despensa', leva: 0 }; b._veio = s.id; b._lar = s.id; b._sala = s.id; b._rota = []; b._atraso = 1.2; this.faiscas.toca.solta(_a.copy(b._p).setY(b._p.y + 1.6), 'tonta', 6); this.fala('acordou', b, s);
  },
  vidaMoradores(dt) {
    const J = this.J; for (const s of J.salas) { const b = s.bicho; if (!b || b._inv || b._est === 'foge' || !b._p) continue; b._sono = Math.max(0, (b._sono ?? 12) - dt); if (b.tipo !== 'escorpiao') b._fome = (b._fome ?? acaso(280, 400)) - dt; if (b._sono > 0) continue;
      if (b._fome < 0) { b._fome = acaso(300, 420); this.acorda(b, s); continue; } if (J.formigas.some(f => f._lug === 'toca' && !f.tonta && f.missao !== 'atacar' && Math.hypot(f.x - SALA[s.id].x, f.y - SALA[s.id].y) < SALA[s.id].rx + 1.5)) { this.acorda(b, s); continue; }
      if (J.salas.some(q => q.cavando && q.prog > .25 && SALA[q.id].pai === s.id)) this.acorda(b, s); }
  },
  // no inverno e com mirantes, as rivais demoram mais
  get pressa() { return (this.J.conf.sossego ? .45 : 1) * (this.est.neve ? .6 : 1) * (1 - Math.min(.45, this.valeObra('mirante') * .1)); },
  vivos() { return this.J.rivais.filter(r => !r.vencido); },
  // quantas vêm no próximo ataque
  tamanhoAtaque() { const J = this.J; if (!J.saida) return 2 + Math.min(3, J.onda || 0) + Math.floor(Math.max(0, J.formigas.length - 15) / 6); return Math.min(26, 3 + Math.floor((J.onda || 0) * 1.1 + Math.max(0, J.formigas.length - 14) / 7) + (J.ano - 1) * 2); },
  vidaRivais(dt) {
    const J = this.J; J.tempo = (J.tempo || 0) + dt;
    // a saída só abre depois de um ano inteiro
    if (!J.saida) { J.tSaida = J.ano > 1 ? 0 : (4 - J.estacao) * DURACAO_ESTACAO - J.tEst; if (J.tSaida <= 0) { J.saida = true; J.tAtaque = Math.max(J.tAtaque, 480); this.toca.abrindo = true; this.faiscas.toca.solta(_a.set(0, -1, OZ + 3), 'terra', 40, 1.8); som('vence'); this.fala('abriuSaida'); this.salva(); } }
    this.vidaMoradores(dt);
    // bichos que saem da terra, dentro da toca: dão comida
    if ((this.tFundo = (this.tFundo ?? 14) - dt) < 0) { this.tFundo = J.saida ? acaso(130, 190) : acaso(65, 95); if (this.bichos.filter(b => b._solto && b._est !== 'foge').length < 1) this.saiDaTerra(); }
    // ataques
    const inv = this.bichos.filter(b => b._inv && b._est !== 'foge'); this.invasores = inv; const vv = this.vivos();
    if (vv.length && !inv.some(b => b._povo) && !this.toca.abrindo) { const a = J.tAtaque; J.tAtaque -= dt * this.pressa; if (a > 40 && J.tAtaque <= 40) { this.atacante = escolhe(vv); som('nao'); this.fala('alerta', this.atacante, this.tamanhoAtaque()); } if (J.tAtaque <= 0) this.ataque(this.atacante && !this.atacante.vencido ? this.atacante : escolhe(vv)); }
    if (J.saida) for (const r of vv) { r._t = (r._t || 0) + dt; if (r._t > 260 && r.nivel < 12) { r._t = 0; r.nivel++; const b = this.bichos.find(q => q.rival === r); if (b) { b.nivel = r.nivel; b.vida = vidaDoBicho('ninho', r.nivel); } } }
    for (const b of this.bichos) if (b.rival) b.rival.vida = b.vida;
    if ((this.tDef = (this.tDef || 0) - dt) < 0) { this.tDef = .8; this.defende(inv); }
    // a rainha
    if (J.comida <= 0) { J.vida -= dt * .35; this.avisoRaro('fomeR', 'A rainha está com fome e perdendo energia!', 25); } else if (!inv.some(b => b._lug === 'toca')) J.vida = Math.min(100, J.vida + dt * .5);
    J.vida = Math.max(0, J.vida); if (J.vida <= 0 && !this.acabou) { this.acabou = true; J.vida = 0; this.fala('fim'); }
  },
  // a cada ano, um formigueiro vencido é ocupado por um povo novo e mais forte
  voltaRival() { const J = this.J, r = J.rivais.find(q => q.vencido); if (!r) return; r.vencido = false; r.nivel = 3 + this.fase; r.vida = vidaDoBicho('ninho', r.nivel); const b = { id: 'b' + r.id + J.ano, tipo: 'ninho', nivel: r.nivel, vida: r.vida, rival: r }; this.corpoBicho(b, 'fora'); b._casa = V(r.x, 0, r.z); b._p.copy(b._casa); b._o.scale.setScalar(1.15); b._o.material.roughness = 1.6; b._o.material.envMapIntensity = .5; b._o.material.color.set(r.cor).lerp(new THREE.Color('#fff'), .8); this.avisoRaro('volta', `${r.nome} novas ocuparam um formigueiro vazio!`, 5); },
  saiDaTerra() {
    const J = this.J, l = J.salas.filter(s => s.prog >= 1 && !s.bicho && !['salao', 'bercario'].includes(s.tipo)); if (!l.length) return; const s = escolhe(l), nv = limita(this.fase + (J.saida ? Math.round(acaso(0, 1.4)) : 0), 1, 8), t = escolhe(J.saida && this.fase > 1 ? ['larva', 'minhoca', 'tatuzinho', 'centopeia'] : ['larva', 'larva', 'minhoca', 'tatuzinho']);
    const b = { id: 'b' + J.prox++, tipo: t, nivel: nv, vida: vidaDoBicho(t, nv) }; this.corpoBicho(b, 'toca', s); b._solto = true; b._o.scale.multiplyScalar(.8); this.faiscas.toca.solta(b._p, 'terra', 26, .9); this.fala('saiuDaTerra', b, s);
  },
  ataque(r) {
    if (!this.J.saida) return this.ataquePorBaixo(r); const J = this.J, n = this.tamanhoAtaque(), nv = limita(1 + Math.floor((J.onda || 0) / 2.5), 1, 12); J.onda = (J.onda || 0) + 1; J.tAtaque = acaso(840, 1020); this.atacante = null;
    for (let i = 0; i < n; i++) { const b = { id: 'b' + J.prox++, tipo: 'rival', nivel: nv, vida: vidaDoBicho('rival', nv) }; this.corpoBicho(b, 'fora'); const a = i * 2.4; b._casa = V(r.x + Math.sin(a) * 3.6, 0, r.z + Math.cos(a) * 3.6); b._p.copy(b._casa); this.fora.empurra(b._p, .8); b._inv = { t: 0, fase: 'vai', quer: i % 3 === 2 ? 'despensa' : 'salao', leva: 0 }; b._povo = r; b._o.material.color.set(r.cor); b._atraso = i * .5; }
    som('estacao'); this.fala('ataque', r, n);
  },
  // enquanto a saída está fechada, as rivais cavam um túnel e aparecem numa sala longe da rainha
  ataquePorBaixo(r) {
    const J = this.J, n = this.tamanhoAtaque(), l = J.salas.filter(s => s.prog >= 1 && !s.bicho && !['salao', 'bercario'].includes(s.tipo)).sort((a, b) => Math.hypot(SALA[b.id].x, SALA[b.id].y) - Math.hypot(SALA[a.id].x, SALA[a.id].y)), s = escolhe(l.slice(0, 3)), nv = 1 + Math.floor(((J.onda || 0) + 1) / 2); J.tAtaque = acaso(840, 1020); this.atacante = null; if (!s) return; J.onda = (J.onda || 0) + 1;
    for (let i = 0; i < n; i++) { const b = { id: 'b' + J.prox++, tipo: 'rival', nivel: nv, vida: vidaDoBicho('rival', nv) }; this.corpoBicho(b, 'toca', s); b._inv = { t: 0, fase: 'vai', quer: i % 3 === 1 ? 'despensa' : 'salao', leva: 0 }; b._povo = r; b._o.material.color.set(r.cor); b._atraso = 1 + i * .7; b._veio = s.id; b._rota = []; this.faiscas.toca.solta(b._p, 'terra', 16, .8); }
    som('estacao'); this.fala('ataque', r, n, s);
  },
  // quem está de guarda, os soldados livres e, se o bicho entrou na toca, todo mundo que está perto
  defende(inv) {
    const J = this.J; if (!inv.length) return; const dentro = inv.filter(b => b._lug === 'toca');
    for (const f of J.formigas) { if (f.tonta || f.missao === 'atacar' || this.filhote(f)) continue; const pronta = f.missao === 'guardar' || (f.missao === 'livre' && (f.tipo === 'soldado' || nota(f, 'forca') >= 6 || dentro.length)) || (f.missao === 'seguir' && inv.some(b => b._p.distanceTo(f._p) < 9)); if (!pronta) continue;
      const l = f._lug === 'toca' && dentro.length ? dentro : inv.filter(b => b._lug === 'toca' || Math.hypot(b._p.x, b._p.z) < 26 || b._p.distanceTo(f._p) < 12); if (!l.length) continue; const b = l.reduce((a, q) => (q._em.length * 3 + q._p.distanceTo(f._p) < a._em.length * 3 + a._p.distanceTo(f._p) ? q : a)); const v = f.missao; f.missao = 'atacar'; f._alvo = b; f._volta = v; f._rota = []; f._fazer = null; f._cam = null; f._cava = null; }
  },
  // um inimigo a caminho: morde construções no trajeto, entra na toca, rouba comida ou vai até a rainha
  passoInvasor(b, dt) {
    const I = b._inv, D0 = BICHOS[b.tipo], J = this.J, mole = b._lug === 'fora' && this.perto('areia', b._p), D = mole ? { ...D0, veloz: D0.veloz * (.5 - mole * .08) } : D0; I.t += dt; if ((b._atraso -= dt) > 0) return 0; let v = 0; const fd = forcaDoBicho(b.tipo, b.nivel);
    if (b._lug === 'fora') {
      for (const o of J.obras) if (o.tipo === 'posto' && o.prog >= 1 && b._p.distanceTo(o._p) < 7) { b.vida -= dt * 5 * (o.nv || 1); b._o.userData.u.uPisca.value = .25; if (b.vida <= 0) { this.vence(b); return 0; } }
      for (const o of J.obras) if (o.tipo === 'espinheira' && o.prog >= 1 && b._p.distanceTo(o._p) < 3.6) { b.vida -= dt * 13 * (o.nv || 1); b._o.userData.u.uPisca.value = .35; if (b.vida <= 0) { this.vence(b); return 0; } }
      if (I.fase === 'volta') { const c = b._povo; if (this.anda(b, c.x, c.z, dt, 5, D.veloz)) { b._est = 'foge'; b._t = 1; } return b._v || 0; }
      const dO = q => q._p.distanceTo(b._p) - (q.tipo === 'muralha' ? 7 : 0), o = J.obras.filter(q => dO(q) < 11).sort((p, q) => dO(p) - dO(q))[0]; // a muralha chama a atenção primeiro
      if (o) { const R = OBRAS[o.tipo].raio, g = Number(b.id.slice(1)) * 2.4; if (this.anda(b, o.x + Math.sin(g) * (R + .7), o.z + Math.cos(g) * (R + .7), dt, .7, D.veloz) || Math.hypot(b._p.x - o.x, b._p.z - o.z) < R + 1.1) { b._v = 0; b._fr.lerp(_a.set(o.x - b._p.x, 0, o.z - b._p.z).normalize(), .1); if ((b._cd -= dt) < 0) { b._cd = 1.2; b._bote = 1; this.fereObra(o, fd * .9); } } return b._v || 0; }
      if (this.anda(b, 0, 0, dt, 1.6, D.veloz)) { b._lug = 'toca'; b.x = ENTRADA.x + acaso(-.3, .3); b.y = -.4; b._sala = 'entrada'; b._rota = []; this.toca.pousa(b.x, b.y, _s); b._p.copy(_s.p); this.avisoRaro('entrou', 'Tem formigas rivais dentro da toca!', 20); } return b._v || 0;
    }
    if (b._rota?.length) { v = D.veloz * .85; this.andaToca(b, v, dt); if (!b._rota.length) { b._sala = b._dest; if (b._sala === 'entrada') { b._lug = 'fora'; b._p.set(acaso(-1, 1), .5, -1.5); b._cam = null; } } return v; }
    if (I.fase === 'volta') { const c = J.saida && !b._veio ? 'entrada' : b._veio; if (b._sala === c || !this.vaiPara(b, c, 'sair')) { if (b._lar) { b._inv = null; b._sono = 150; b._casa.set(b.x, this.toca.chaoDe(b._lar), OZ - b.y); b.y = OZ - b._casa.z; this.fala('voltou', b); return 0; } this.faiscas.toca.solta(b._p, 'terra', 10, .6); b._est = 'foge'; b._t = 1; } return 0; }
    const alvo = I.quer === 'despensa' ? this.salaDe('despensa', b) || 'salao' : 'salao'; if (b._sala !== alvo) { if (!this.vaiPara(b, alvo, 'x')) I.fase = 'volta'; return 0; }
    if (I.quer === 'despensa' && alvo !== 'salao') { if ((b._cd -= dt) < 0) { b._cd = 1; b._bote = 1; const q = Math.min(J.comida, 3); J.comida -= q; I.leva += q; this.fala('mais', _a.copy(b._p).setY(b._p.y + 1), '-' + Math.round(q)); if (I.leva >= 15 || J.comida <= 0) I.fase = 'volta'; } return 0; }
    // junto da rainha
    const R = this.rainha.p, dx = R.x - b.x, dy = OZ - R.z - b.y, d = Math.hypot(dx, dy); if (d > 2.1) { const k = Math.min(d, D.veloz * .7 * dt); b.x += dx / d * k; b.y += dy / d * k; v = D.veloz * .7; b._fr.lerp(_a.set(dx, 0, -dy).normalize(), .15); } else { b._fr.lerp(_a.set(dx, 0, -dy).normalize(), .15); if ((b._cd -= dt) < 0) { b._cd = 1.4; b._bote = 1; J.vida -= fd * .8 / (1 + this.soma('real') * .15); this.rainha.o.userData.u.uPisca.value = .8; this.avisoRaro('rainha', 'A rainha está em perigo! Mande todo mundo defender.', 10); this.fala('ai'); } }
    if (I.t > 150) I.fase = 'volta'; return v;
  },
  fereObra(o, d) { const D = OBRAS[o.tipo]; o.vida = (o.vida ?? this.vidaObra(o)) - d; this.faiscas.fora.solta(_a.copy(o._p).setY(o._p.y + 1), 'terra', 4, 1); if (o.vida <= 0) { this.derruba(o); this.fala('aviso', `Derrubaram: ${D.nome.toLowerCase()}!`); } },
  // o caminho pelos túneis, igual para formigas e invasores
  andaToca(f, vel, dt) { const p = f._rota[0], dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy), v = vel * dt; if (d <= v) { f.x = p.x; f.y = p.y; f._rota.shift(); } else { f.x += dx / d * v; f.y += dy / d * v; } },
};
