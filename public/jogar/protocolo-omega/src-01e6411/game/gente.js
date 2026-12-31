// A gente da Terra: seguranças e funcionários da Vértice (todos contra você), moradores controlados pela Torre da Voz,
// moradores que duvidam e moradores que ajudam. Cada um só existe enquanto você está por perto.
import * as THREE from 'three';
import { Audio } from '../core/audio.js';
import { G, Bus, DIFF } from './ctx.js';
import { RNG } from '../core/utils.js';

const SK = [[0.78, 0.6, 0.48], [0.55, 0.38, 0.28], [0.36, 0.25, 0.19], [0.88, 0.7, 0.58], [0.66, 0.48, 0.36]], HR = [[0.07, 0.05, 0.04], [0.26, 0.15, 0.08], [0.6, 0.4, 0.18], [0.5, 0.5, 0.5], [0.12, 0.09, 0.07]];
const SH = [[0.62, 0.2, 0.18], [0.2, 0.36, 0.55], [0.75, 0.68, 0.4], [0.3, 0.5, 0.36], [0.72, 0.72, 0.7], [0.45, 0.3, 0.5], [0.85, 0.5, 0.35]];
const NM = ['Paulo', 'Cláudia', 'Tiago', 'Renata', 'Sérgio', 'Aline', 'Marcos', 'Dona Lúcia', 'Fábio', 'Camila', 'Henrique', 'Sônia', 'Igor', 'Patrícia', 'Edson', 'Bete'];
const GUARD = (r, elite) => ({ name: elite ? 'Segurança de elite' : 'Segurança', role: 'Vértice', height: 1.75, foe: elite ? 'rifle' : r.chance(0.5) ? 'pistol' : 'rifle', hp: elite ? 130 : 85, look: { shirt: elite ? [0.08, 0.08, 0.09] : [0.16, 0.17, 0.2], pants: [0.1, 0.1, 0.12], vest: elite ? [0.75, 0.32, 0.06] : [0.12, 0.13, 0.15], helmet: elite ? [0.1, 0.1, 0.11] : undefined, cap: elite ? undefined : [0.85, 0.38, 0.08], skin: r.pick(SK), hair: r.pick(HR) } });
const WORKER = (r) => { const f = r.chance(0.5); return { name: f ? 'Cientista' : 'Funcionário', role: 'Vértice', height: 1.75, hp: 55, look: { female: f, longHair: f, shirt: f ? [0.9, 0.91, 0.92] : [0.14, 0.15, 0.19], pants: [0.14, 0.14, 0.17], hair: r.pick(HR), skin: r.pick(SK) } }; };
const TOWN = (r, name) => { const f = /a$|e$/.test(name) && !/Tiago|Jorge|Henrique/.test(name); return { name, role: 'morador' + (f ? 'a' : ''), height: 1.7, hp: 60, look: { female: f, longHair: f && r.chance(0.7), shirt: r.pick(SH), pants: r.pick([[0.16, 0.2, 0.32], [0.25, 0.23, 0.2], [0.12, 0.12, 0.13]]), hair: r.pick(HR), beard: !f && r.chance(0.3), skin: r.pick(SK) } }; };
const GRITO = ['Ele voltou! Não era para você voltar!', 'É a pessoa do cartaz! Peguem!', 'Traidor! Volte para o seu planeta!', 'A Voz avisou que você vinha!'];
const LIVRE = ['Minha cabeça... Tinha uma voz lá dentro. Ela sumiu. Obrigado.', 'Eu gritei com você? Desculpa. Eu nem sei por quê.', 'Faz quanto tempo que eu estava assim? Vou ligar para a minha mãe.', 'A Voz dizia que você era o inimigo. Era mentira, né?'];
const AMIGO = ['Bom dia! Você não é daqui, né? Essa armadura é de festa?', 'Não liga para os cartazes. Eu nunca acreditei na Vértice.', 'Cuidado com quem usa aquele aparelho laranja na orelha. Eles ficam estranhos.', 'O parque está lindo hoje. Aproveite!', 'O meu vizinho entrou para a Vértice e nunca mais voltou para casa.'];
const NEWS = ['A Bia publicou tudo no jornal! A cidade só fala de você.', 'Li a sua história. Força, viu?'];

export class Gente {
  constructor(story) { this.st = story; this.c = story.c; this.list = []; this.specs = []; this.t = 0; this.callT = 0; }
  get T() { return this.st.terra; }
  get F() { const f = this.st.F; f.gente ||= {}; return f.gente; }
  // ---------- quem fica onde ----------
  plan() {
    if (this.specs.length) return; const T = this.T, C = T.city, S = this.specs, r = new RNG(515); const add = (key, team, x, z, o = {}) => S.push({ key, team, x: T.X(x), y: o.y ?? T.Y(o.in ? 0.16 : 0.14), z: T.Z(z), seed: r.int(1, 1e6), ...o });
    // seguranças e funcionários de cada prédio da empresa
    for (const b of C.vb) { const L = (k, x, z, o) => { const p = b.f.at(x, z); add('v' + b.k + k, 'vertice', p.x, p.z, { b: b.k, yaw: b.dir * Math.PI / 2, ...o }); }; const h = b.d / 2;
      L('a', -4, -h - 2.4, { walk: 5 }); L('b', 4, -h - 2.4, {}); if (b.k === 0) { L('c', -5, -4, { in: 1, walk: 4 }); L('d', 6, 5, { in: 1 }); L('e', 3.4, -2, { in: 1, worker: 1 }); } if (b.k === 1) { L('c', -4, -8, { in: 1, walk: 5 }); L('d', 6, 7.6, { in: 1, elite: 1 }); L('e', -6, 6.4, { in: 1, worker: 1 }); L('f', 2, -4, { in: 1, worker: 1 }); } if (b.k === 2) { L('c', 6, -5, { in: 1, walk: 4 }); L('d', -9, 5, { in: 1, elite: 1 }); L('e', -7.4, -3, { in: 1, worker: 1 }); L('f', 4.6, 6, { in: 1, worker: 1 }); } }
    // sede: praça, saguão e andar 40
    for (const [k, x, z, o] of [['a', -5, 20, { walk: 4 }], ['b', 9, 22, {}], ['c', -8, 46, { walk: 6 }], ['d', 8, 48, {}]]) add('p' + k, 'vertice', x, z, { y: T.Y(), praca: 1, yaw: Math.PI, ...o });
    for (const [k, x, z, o] of [['a', -6, 0, { walk: 4 }], ['b', 7, -4, { elite: 1 }], ['c', -1.6, -9.6, { worker: 1 }], ['d', -12, -12, { worker: 1 }]]) add('s' + k, 'vertice', x, z, { y: T.Y(), sede: 1, yaw: Math.PI, ...o });
    for (const [k, x, z, o] of [['a', -24, 0, { walk: 5 }], ['b', -8, 4, { worker: 1 }], ['c', 1, -5, { worker: 1 }], ['d', 12, 0, { elite: 1, walk: 4 }], ['e', 24, -7, { elite: 1 }]]) add('t' + k, 'vertice', x, z, { y: T.Y(T.C.top), top: 1, yaw: Math.PI / 2, ...o });
    // moradores andando pelas calçadas: uns controlados (m), uns desconfiados (d), a maioria normal (n)
    const W = [['m', -78.6, 112, 0, 24], ['n', -65.4, 128, 0, 26], ['m', -40, 101.6, 1, 22], ['n', -8.8, 116, 0, 24], ['d', 8.8, 134, 0, 18], ['n', 40, 149.6, 1, 26], ['m', 65.4, 124, 0, 24], ['n', 78.6, 132, 0, 22], ['m', -8.8, 186, 0, 26], ['n', 8.8, 190, 0, 26], ['d', -40, 162.4, 1, 26], ['m', -46, 211.4, 1, 20], ['n', -65.4, 188, 0, 24], ['m', 65.4, 182, 0, 26], ['n', 32, 211.4, 1, 24], ['d', -37, 238, 0, 14], ['m', -8.8, 240, 0, 20], ['m', 104, 149.6, 1, 26], ['n', -104, 162.4, 1, 22], ['n', -26, 244.4, 1, 14]];
    W.forEach(([k, x, z, ax, len], i) => add('c' + i, k === 'm' ? 'mind' : 'town', x, z, { ax, len, name: NM[i % NM.length], doubt: k === 'd' }));
  }
  wants(s) {
    const F = this.F, st = this.st; if (s.team === 'vertice' && F[s.key]) return false; if (s.b !== undefined && this.T.city.vb[s.b].state > 1) return false;
    if (s.praca && st.F.povo) return false; if ((s.sede || s.top) && !st.on('m10')) return false; if (s.top && st.has('m10', 'transmitir')) return false; return true;
  }
  // ---------- criar e tirar ----------
  spawn(s) {
    const r = new RNG(s.seed), N = this.c.npcs, d = s.team === 'vertice' ? (s.worker ? WORKER(r) : GUARD(r, s.elite)) : TOWN(r, s.name); if (s.worker && r.chance(0.35)) d.foe = 'pistol';
    const n = N.make({ id: 'tp_' + s.key, x: s.x, y: s.y, z: s.z, rot: s.yaw || 0, level: 'terra' }, d); Object.assign(n, { spec: s, team: s.team, hp: d.hp, maxHp: d.hp, state: 'patrol', aw: 0, lostT: 0, leg: 1, wait: r.range(0, 2), alive: true, foe: s.team === 'vertice' || (s.team === 'mind' && !this.F[s.key] && !this.st.F.voz) });
    if (s.team === 'mind') { const m = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1, 0.2) })), q = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.009, 6, 24, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.6, 0.15) })); m.position.set(0.122, 0.14, 0.01); q.position.set(0, 0.17, 0); n.ear = new THREE.Group(); n.ear.add(m, q); n.h.head.add(n.ear); n.ear.visible = n.foe; if (!n.foe) n.friend = 2; }
    if (s.doubt && this.F[s.key]) n.friend = 1; this.list.push(n); return n;
  }
  remove(n) { this.list = this.list.filter((x) => x !== n); this.c.npcs.drop(n); }
  clear() { for (const n of this.list.slice()) this.remove(n); }
  foes() { return this.list.filter((n) => n.foe && n.alive); }
  // ---------- todo quadro ----------
  update(dt, P) {
    if (P.level !== 'terra' || !this.T) { if (this.list.length) this.clear(); return; } this.plan(); this.c.npcs.gente = this; this.c.npcs.guide = P.p.y < this.T.C.y + 40 ? this.T.city : null;
    if ((this.t -= dt) <= 0) { this.t = 0.12; const up = P.p.y > this.T.C.y + 40;
      for (const n of this.list) { const d = Math.hypot(n.p.x - P.p.x, n.p.z - P.p.z); if (!this.wants(n.spec) && n.alive || d > 105 || !!n.spec.top !== up || (!n.alive && n.koAnim > 30 && d > 26)) { this.remove(n); break; } }
      if (this.list.length < 30) { let best = null, bd = 78; for (const s of this.specs) { if (!!s.top !== up || this.list.some((n) => n.spec === s) || !this.wants(s)) continue; const d = Math.hypot(s.x - P.p.x, s.z - P.p.z); if (d < bd) { bd = d; best = s; } } if (best) this.spawn(best); } }
  }
  // cada pessoa pensa aqui (chamado pelo sistema de pessoas)
  think(n, dt, P) {
    const N = this.c.npcs, d = n.p.distanceTo(P.p); if (n.mode === 'ko') { if (n.team !== 'vertice' && n.koT <= 0) return; return; }
    if (!n.foe) { if (n.hostile) return N.updateHostile(n, dt, P); this.stroll(n, dt, P, d < 3.2 || n.talkT > 0 || n.listen); return; }
    this.sense(n, dt, P, d);
    if (n.state === 'alert') { n.hostile = true; if (n.los) n.lostT = 0; else if ((n.lostT += dt) > 11 && d > 14) { n.state = 'search'; n.aw = 0.6; n.hostile = false; n.aiming = false; n.lostT = 0; } if (P.dead) { n.state = 'patrol'; n.hostile = false; n.aiming = false; n.aw = 0; } else N.updateHostile(n, dt, P); return; }
    n.hostile = false; n.aiming = false;
    if (n.state !== 'patrol' && n.seen) { const q = n.seen, L = Math.hypot(q.x - n.p.x, q.z - n.p.z); if (L > 2 && n.state === 'search') N.moveTo(n, q.x, q.z, 2.6, dt); else { N.moveTo(n, 0, 0, 0, dt); const a = Math.atan2(-(q.x - n.p.x), -(q.z - n.p.z)); n.yaw += Math.atan2(Math.sin(a - n.yaw), Math.cos(a - n.yaw)) * Math.min(1, dt * 4); } return; }
    this.stroll(n, dt, P, false);
  }
  // andar de um lado para o outro
  stroll(n, dt, P, stop) {
    const N = this.c.npcs, s = n.spec, len = s.len || s.walk || 0; n.wait -= dt; if (stop) { N.moveTo(n, 0, 0, 0, dt); if (n.p.distanceTo(P.p) < 5) { const a = Math.atan2(-(P.p.x - n.p.x), -(P.p.z - n.p.z)); n.yaw += Math.atan2(Math.sin(a - n.yaw), Math.cos(a - n.yaw)) * Math.min(1, dt * 4); } return; }
    if (!len) { const L = Math.hypot(s.x - n.p.x, s.z - n.p.z); if (L > 1) N.moveTo(n, s.x, s.z, 2, dt); else { N.moveTo(n, 0, 0, 0, dt); const a = (s.yaw || 0) + Math.sin(G.time * 0.4 + s.seed) * 0.5; n.yaw += Math.atan2(Math.sin(a - n.yaw), Math.cos(a - n.yaw)) * Math.min(1, dt * 2); } return; }
    const h = len / 2, ax = s.ax ?? 1, gx = ax ? s.x + n.leg * h : s.x, gz = ax ? s.z : s.z + n.leg * h, L = Math.hypot(gx - n.p.x, gz - n.p.z); n.stuck = n.speed < 0.3 && n.wait <= 0 ? (n.stuck || 0) + dt : 0; if (L < 0.8 || n.stuck > 1.5) { n.leg *= -1; n.wait = 1 + Math.random() * 3; n.stuck = 0; } N.moveTo(n, gx, gz, n.wait > 0 ? 0 : 1.35, dt);
  }
  // ver e ouvir: ? cinza, ? amarelo, ! vermelho (como os aliens)
  sense(n, dt, P, d) {
    n.lookT = (n.lookT || 0) - dt; if (n.lookT > 0) return; const el = 0.2; n.lookT = el; if (P.dead) return; const st = this.st, D = DIFF[G.diff].detect; let g = 0;
    n.los = d < 60 && this.c.world.col.segmentClear({ x: n.p.x, y: n.p.y + 1.55, z: n.p.z }, { x: P.p.x, y: P.p.y + (P.crouch ? 0.8 : 1.3), z: P.p.z });
    const R = (n.team === 'mind' ? 15 : 24) * (P.crouch ? 0.6 : 1) * (n.team === 'vertice' && st.F.cracha ? 0.6 : 1) * (n.team === 'mind' && st.F.jornal ? 0.6 : 1); const a = Math.atan2(-(P.p.x - n.p.x), -(P.p.z - n.p.z)), da = Math.abs(Math.atan2(Math.sin(a - n.yaw), Math.cos(a - n.yaw)));
    if (n.los && d < R && (da < 1.15 || d < 2.2)) g = (0.35 + 1.5 * (1 - d / R)) * D; for (const q of G.noises) if (G.time - q.t < 0.25 && q.src !== 'npc') { const nd = Math.hypot(q.x - n.p.x, q.z - n.p.z); if (nd < (q.r || 0) * 0.8 && Math.abs(q.y - n.p.y) < 8) { g = Math.max(g, q.r > 25 ? 1.6 : 0.8); n.seen = { x: q.x, z: q.z }; } }
    if (n.state === 'alert') return; n.aw = Math.max(0, Math.min(1, n.aw + (g > 0 ? g * el : -0.12 * el))); if (n.los && d < R) n.seen = { x: P.p.x, z: P.p.z };
    if (n.aw >= 1) this.alert(n, true); else if (n.aw > 0.4) { if (n.state === 'patrol') n.state = 'suspicious'; if (n.aw > 0.7) n.state = 'search'; } else if (n.aw < 0.1) n.state = 'patrol';
  }
  alert(n, call) {
    if (n.state === 'alert' || !n.alive) return; n.state = 'alert'; n.aw = 1; n.lostT = 0; n.cd = 0.7 + Math.random() * 0.7; n.hostile = true; n.talkT = 1.6; if (!call) return; Audio.play('alert', { pos: n.p, vol: 0.6 });
    if (G.time - this.callT > 7) { this.callT = G.time; Bus.radio(n.name, n.team === 'mind' ? GRITO[(Math.random() * 4) | 0] : ['Ele está aqui! Todos na posição!', 'É o soldado que voltou! Não deixem escapar!', 'Você não era para voltar!'][(Math.random() * 3) | 0], 3); }
    for (const m of this.list) if (m !== n && m.foe && m.alive && m.team === n.team && m.p.distanceTo(n.p) < 20) this.alert(m, false);
  }
  // ---------- levou golpe ----------
  hit(n, dmg, pt, owner) {
    if (!n.alive) return; const P = this.c.player, calm = n.state !== 'alert'; if (!n.foe && n.team !== 'vertice') { if (!n.hostile) { n.hostile = true; n.cd = 0.8; Bus.notify(n.name + ' ficou contra você!', 'bad'); } }
    if (calm && n.foe) dmg *= 1.6; n.hp -= dmg; n.hitT = 0.35; if (owner !== 'ally') Bus.dmgNum(pt || n.p.clone().setY(n.p.y + 1.4), dmg, false); Audio.play('hitFlesh', { pos: n.p, vol: 0.5 }); if (n.foe) { n.seen = { x: P.p.x, z: P.p.z }; this.alert(n, true); } if (n.hp <= 0) this.fall(n);
  }
  fall(n, quiet = false) {
    n.alive = false; n.hostile = false; n.aiming = false; n.state = 'down'; n.mode = 'ko'; n.koAnim = 0; n.speed = 0; n.vel.set(0, 0, 0); const v = n.team === 'vertice'; n.koT = v ? 1e9 : 14; if (!v) { n.wake = n.team === 'mind' && n.foe; Bus.notify(n.name + ' desmaiou.', 'ok'); return; }
    this.F[n.spec.key] = 1; G.stats.foes = (G.stats.foes || 0) + 1; const r = Math.random(), it = n.def.foe ? [{ id: n.def.foe === 'pistol' ? 'leve' : 'fuzil', n: 8 + (Math.random() * 14 | 0) }] : [{ id: 'sucata', n: 0 }]; if (r < 0.16) it.push({ id: 'bandagem', n: 1 }); else if (r < 0.24) it.push({ id: 'granada', n: 1 }); this.c.loot.dropItems(n.p.clone(), it.filter((q) => q.n), 'terra'); if (!quiet) Bus.notify(n.name + ' derrotado', 'ok');
  }
  // acordou do desmaio: quem estava controlado volta a ser ele mesmo
  wake(n) { n.alive = true; n.hp = n.maxHp; n.mode = 'idle'; n.state = 'patrol'; n.hostile = false; n.aw = 0; if (n.wake) this.free(n); }
  // tirar o aparelho laranja: a pessoa volta a pensar sozinha
  free(n, quiet = false) {
    if (!n.foe || n.team !== 'mind') return; n.foe = false; n.hostile = false; n.aiming = false; n.state = 'patrol'; n.friend = 2; n.wait = 5; n.talkT = 3; if (n.ear) n.ear.visible = false; if (this.F[n.spec.key]) return; this.F[n.spec.key] = 1; this.count(); if (!quiet) { Audio.play('objective'); Bus.radio(n.name, LIVRE[(Math.random() * LIVRE.length) | 0], 4); }
  }
  freed() { return this.specs.filter((s) => s.team === 'mind' && this.F[s.key]).length; }
  count() { const M = this.st.M, S = this.st.S; if (S.h5.status === 'locked') M.start('h5'); if (this.freed() >= 5 && !this.st.has('h5', 'livres')) { this.st.F.povo = 1; M.complete('h5', 'livres'); Bus.radio('Nina', 'As pessoas que você libertou foram para a praça da Vértice! Os seguranças de lá fugiram.', 6); } }
  freeAll() { this.plan(); for (const n of this.list) this.free(n, true); for (const s of this.specs) if (s.team === 'mind') this.F[s.key] = 1; this.count(); }
  // ---------- pontos de interação ----------
  interactables(P, add) {
    for (const n of this.list) { if (!n.foe || !n.alive || n.state === 'alert') continue; const d = n.p.distanceTo(P.p); if (d > 2.2) continue; if (n.team === 'mind') add('free' + n.id, n.p, 2.1, 'Tirar o aparelho da orelha de ' + n.name, 0.8, () => this.free(n)); else { const a = Math.atan2(-(P.p.x - n.p.x), -(P.p.z - n.p.z)); if (Math.abs(Math.atan2(Math.sin(a - n.yaw), Math.cos(a - n.yaw))) > 1.5) add('down' + n.id, n.p, 1.9, 'Derrubar sem barulho', 0.5, () => { Audio.play('takedown', { pos: n.p }); this.fall(n); G.stats.takedowns++; }); } }
  }
  // ---------- conversas com moradores ----------
  talk(n, say) {
    const bye = { t: 'Até mais.' }, s = n.spec, F = this.st.F, i = s.seed % 5;
    if (s.doubt && !n.friend) {
      const win = (t) => ({ act: () => { n.friend = 1; this.F[s.key] = 1; Audio.play('objective'); Bus.notify('Você mudou a cabeça de ' + n.name + '!', 'ok'); this.st.M.give('comida', 1); return say(t, [bye]); } }), no = (t) => ({ next: say(t, [bye]) });
      const Q = [['Eu vi o seu rosto no cartaz. A Vértice disse que você é perigoso. Por que eu acreditaria em você?', [['Porque eu estou mandando.', no('É igualzinho ao que a Vértice fala. Me deixa em paz.')], ['Não precisa acreditar em mim. Pergunte onde estão os soldados que eles mandaram.', win('...O meu primo foi um deles. Ninguém responde as cartas. Você tem razão: tem coisa errada aí. Leva este lanche.')], ['Então fuja!', no('Está vendo? Perigoso.')]]], ['Todo mundo diz que você traiu a Terra. É verdade?', [['Eu me enganei. Agora quero consertar.', win('Ninguém da Vértice nunca disse "eu me enganei". Isso eu respeito. Toma, você parece com fome.')], ['Não é da sua conta.', no('Foi o que eu pensei.')], ['A culpa é de todo mundo, menos minha.', no('Que conversa feia.')]]], ['A Vértice deu emprego para o meu bairro. Por que você quer acabar com ela?', [['Porque eu gosto de destruir.', no('Sai de perto de mim!')], ['Emprego você arruma outro.', no('Fácil falar, né?')], ['Ela dá emprego aqui, mas rouba a memória das pessoas para fazer isso.', win('Rouba a... É por isso que o seu João não me reconheceu na padaria? Meu Deus. Obrigado por me contar.')]]]][s.seed % 3];
      return say(Q[0], [...Q[1].map(([t, o]) => ({ t, ...o })), bye]);
    }
    if (n.friend === 1) return say('Pensei no que você falou. Já contei para três amigos.', [bye]); if (n.friend === 2) return say(LIVRE[i % LIVRE.length], [bye]); return say(F.jornal && i % 2 ? NEWS[i % NEWS.length] : AMIGO[i], [{ t: 'Obrigado. Até mais.' }]);
  }
}
