// As grandes cenas das missões: o Téo sendo perseguido, o cerco ao acampamento, a antena, o hospital, a fuga do bunker,
// os geradores, o conserto da Fênix, o Guardião do Reator, a caçada às lendas e a caravana. Também as estrelas, o diário e as conversas.
import * as THREE from 'three';
import { G, Bus } from './ctx.js';
import { Audio } from '../core/audio.js';
import { clamp, dampAngle } from '../core/utils.js';
import { POI, REFUGES } from '../world/layout.js';
import { INT_Y } from '../world/mothership.js';
import { itemDef } from './items.js';
import { mmss } from './war.js';
import { BOSSES } from './aliens.js';
import { NPC_DEF } from './npcs.js';

const V3 = THREE.Vector3, ease = (k) => k * k * (3 - 2 * k), pick = (a) => a[Math.floor(Math.random() * a.length)];
export const QUEST_MISSIONS = {
  mc: { title: 'O Cerco', main: true, desc: 'A transmissão funcionou... e mostrou aos aliens onde vocês estão. Eles vão atacar a Estação Aurora. Volte e lute ao lado dos refugiados.', objs: [['voltar', 'Volte correndo para a Estação Aurora'], ['ondas', 'Defenda o acampamento'], ['curar', 'Ajude quem caiu na batalha'], ['marta', 'Fale com Marta']] },
  sl: { title: 'Caçada às Lendas', desc: 'A Luíza marcou no mapa três aliens que ninguém conseguiu derrubar. Cada um deles carrega uma coisa que ninguém mais tem.', objs: [['rubra', 'Derrote a Rainha Rubra na Vila Esperança'], ['geada', 'Derrote a Dama da Geada no Porto'], ['casca', 'Derrote o Casca-Velha no Distrito Industrial'], ['luiza', 'Conte tudo para a Luíza']] },
  sc: { title: 'A Caravana', desc: 'Três pessoas saíram da Capela a pé para chegar à Estação Aurora e pararam no meio do caminho, com medo. Leve todas até o acampamento.', objs: [['achar', 'Encontre a caravana parada na rua'], ['levar', 'Leve os três até a Estação Aurora'], ['padre', 'Dê a notícia ao Padre Mateus']] },
};
// objetivo bônus de cada missão principal: vale uma estrela
const BONUS = {
  m1: ['Salve o Téo sem deixar ele cair', (q) => q.F.teo && !q.F.teoCaiu],
  m2: ['Não morra nenhuma vez', (q, r) => r.d === 0],
  mn: ['Acerte 5 golpes finais na cabeça', (q, r) => r.h >= 5, (r) => Math.min(5, r.h) + '/5'],
  m3: ['Não deixe o transmissor parar', (q) => !q.F.antenaParou],
  mc: ['Termine com 5 pessoas de pé', (q) => (q.F.cercoPe || 0) >= 5],
  m4: ['O Cabo Vieira não pode cair', (q) => !q.F.vieiraCaiu],
  m5: ['Fuja sem ser atingido pelo raio', (q) => !q.F.raio],
  m6: ['Pule as três primeiras ondas de choque', (q) => (q.F.pulos || 0) >= 3, (r, q) => Math.min(3, q.F.pulos || 0) + '/3'],
  m7: ['A Sofia não pode cair', (q) => !q.F.sofiaCaiu],
  m8: ['Vença o Guardião com um golpe na cabeça ou no ponto fraco', (q) => q.F.guardiaoCrit],
  m9: ['Não morra nenhuma vez', (q, r) => r.d === 0],
  mt: ['Faça 3 eliminações silenciosas ou não morra', (q, r) => r.k >= 3 || r.d === 0],
  m10: ['Não morra nenhuma vez', (q, r) => r.d === 0],
};
const PAR = { m1: 420, m2: 300, mn: 1500, m3: 1200, mc: 480, m4: 600, m5: 600, m6: 720, m7: 1200, m8: 600, m9: 420, mt: 1500, m10: 900 }; // tempo bom (s) para ganhar a 3ª estrela
const PRIZE = { m1: ['granada', 3], m2: ['kit', 1], mn: ['capacete_tatico', 1, 1], m3: ['colete_tatico', 1, 1], mc: ['ar7', 1, 2], m4: ['calca_tatica', 1, 1], m5: ['armadura_noturna', 1, 1], m6: ['lancador', 1, 1], m7: ['capacete_alien', 1, 1], m8: ['calca_alien', 1, 1], m9: ['kit', 2], mt: ['adrenalina', 1], m10: ['cristal', 5] };
const LEGENDS = {
  rubra: { at: [-200, -290], sp: 'retalhador', o: BOSSES[2], mates: ['retalhador', 'rastejador', 'rastejador'], prize: ['espada', 1, 3], line: 'Uma vez por noite ela canta. Quem escuta, corre.' },
  geada: { at: [330, 238], sp: 'criogenico', o: BOSSES[3], mates: ['criogenico', 'ferrao', 'ferrao'], prize: ['armadura_branca', 1, 3], line: 'O chão congela por onde ela passa.' },
  casca: { at: [318, -118], sp: 'colosso', o: BOSSES[4], mates: ['sentinela', 'cuspidor'], prize: ['escudo', 1, 3], line: 'É tão velho que nasceu planta nas costas dele.' },
};
const DIARY = {
  m1: ['Dia 12, manhã', 'Acordei no porão com a cabeça estourando. Não lembro do ataque. Não lembro de quase nada. Lá fora a cidade acabou. Um rapaz chamado Téo quase virou comida de alien na minha frente. Ele disse que tem gente viva.'],
  m2: ['Dia 12, tarde', 'A Marta segura este lugar com as mãos. Ela me perguntou o nome da minha rua. Eu não soube responder. Ela fingiu que não percebeu.'],
  mn: ['O Esperança', 'Um navio daquele tamanho, tão perto da costa, e ninguém sabe de onde ele veio. A Capitã Helena mudou de assunto quando eu perguntei. A Sofia sabe consertar uma nave que ninguém daqui construiu.'],
  m3: ['Ondas de rádio', 'A voz do Coronel falou em Protocolo Ômega. Quando eu ouvi esse nome, a minha mão tremeu sozinha. Eu já conhecia essas palavras.'],
  mc: ['O cerco', 'Eles vieram às dezenas, e o pessoal da Estação Aurora não correu. O Seu Tonico atirou até acabar a munição. Hoje eu entendi: não estou salvando a Terra. Estou salvando estas pessoas.'],
  m4: ['O Coronel', 'O Coronel Barros tinha o meu nome num papel dobrado no bolso. Embaixo estava escrito: "Turma 7". O que é Turma 7?'],
  m5: ['A ogiva', 'A nave atirou em mim lá de cima. Podia ter me acertado três vezes. Parecia que ela só queria me assustar.'],
  m6: ['O escudo caiu', 'Quando o último gerador explodiu, os aliens da rua pararam e olharam para o céu. Juro que eles pareciam com medo.'],
  m7: ['A Fênix', 'A Sofia chorou quando a nave ligou. Ela disse que era poeira. No painel tem uma placa arrancada. Sobrou só uma letra: V.'],
  m8: ['Ômega', 'Eu consegui. Então por que o Guardião não me atacou até eu chegar perto do reator? Ele estava protegendo alguma coisa. Ou alguém.'],
  m9: ['A verdade', 'Não era a Terra. Nunca foi. A nave protegia a casa deles, e fui eu que a derrubei. Vou achar quem me mandou para cá.'],
  mt: ['A cidade dos cartazes', 'Meu rosto está em todas as paredes. Tem gente com raiva de mim que nunca me viu. Aprendi que dá para vencer uma pessoa sem bater nela: é só tirar a mentira do ouvido.'],
  m10: ['Vértice', 'Acabou para o Falcão. Mas o mapa tinha doze luzes acesas. Em algum lugar, alguém está acordando num porão.'],
};
const GOSSIP = {
  early: ['Você viu o tamanho daquela nave?', 'Hoje não teve sirene. Ainda.', 'A sopa acabou, mas tem biscoito.', 'O soldado voltou! Pessoal, o soldado voltou!', 'Dizem que os aliens não gostam de fogo.'],
  mid: ['Depois do cerco, eu não tenho mais medo de sirene.', 'O meu filho quer ser soldado igual a você.', 'O Rafa achou outra voz no rádio.', 'Se o escudo cair, a gente tem chance.', 'Achei uma caixa com um V laranja. Era leite em pó!'],
  late: ['O céu está diferente, não está?', 'Você acha que eles tinham família?', 'Quando isso acabar, eu quero ver o mar sem medo.', 'Doze dias. Sempre doze dias. Que esquisito.'],
  truth: ['Duas luas... e eu achando que era o cansaço.', 'Então a minha casa fica em outro planeta?', 'Eu não culpo você, soldado. Mentiram para todos nós.', 'A gente devia pedir desculpas para eles.'],
  own: {
    marta: ['Ronda dobrada hoje à noite. Quem topa?', 'Se alguém tiver medo, vem para perto da fogueira.'], rafa: ['Alô? Alô? Alguém na escuta? ...Chiado. De novo.', 'Esse rádio e eu temos um caso de amor e ódio.'],
    caio: ['Bebam água. É ordem médica.', 'Mais três curados hoje!'], tonico: ['Sucata! Quem tem sucata, tem tudo!', 'Esse preço é de amigo, viu?'], joana: ['Lia, não vai longe, filha!'], teo: ['Eu corro mais rápido que qualquer alien. Quase.', 'Entrega para a Capela! Quem tem recado?'],
    padre: ['Hoje a capela está cheia. Que bom.'], ines: ['Rua limpa. Por enquanto.'], zuleide: ['Quem lavar a panela ganha repetição!'], rosa: ['Esse motor ainda pega. Eu sinto.'], kenji: ['O escudo gira para fora. Por que para fora?'], iara: ['Peixe por munição! Quem quer?'], vovo: ['O meu relógio atrasou de novo. Duas horas certinhas.'], zeca: ['O mar está calmo demais.'],
  },
  walk: ['Fica junto. Eles atacam quem anda sozinho.', 'Você ouviu isso?', 'Eu morava perto daqui.', 'Se eu cair, você me levanta, né?', 'Essa rua era cheia de crianças.', 'Com você na frente, eu até durmo em pé.'],
  party: { bruno: ['Eu explodiria aquele prédio. Só por segurança.', 'Já desarmei bomba com menos calma que você.'], vieira: ['O Coronel ia gostar de você.', 'A perna já está boa. Quase.'], nilza: ['Está mancando? Me deixa ver.', 'Prometi a mim mesma: ninguém morre no meu turno.'], tuca: ['Prefiro os túneis. Aqui tem céu demais.'], beto: ['Bombeiro não corre do fogo. Nem de alien.'], luiza: ['Pegadas. Umas duas horas.', 'O segredo é respirar antes do tiro.'], dante: ['Eu carregava contêiner. Alien é leve.'], sobrevivente2: ['Polícia Civil! ...força do hábito.'] },
};

export class Quests {
  constructor(M) {
    this.M = M; this.c = M.c; this.war = this.c.war; this.npcs = this.c.npcs; this.aliens = this.c.aliens; this.world = this.c.world; this.cards = []; this.cardT = 0; this.leg = {}; this.gen = [{}, {}, {}]; this.escape = null;
    const R = REFUGES[0]; this.teo = this.npcs.make({ id: 'teo', x: R.x - 4, z: R.z + 17, rot: 2.9, level: null }, NPC_DEF.teo); this.teo.refuge = 'aurora'; this.teo.present = false;
  }
  get F() { return this.M.flags; }
  get P() { return this.c.player; }
  on(id, o) { return this.M.isActive(id) && (!o || !this.M.done(id, o)); }
  busy() { return !!(this.teoOn || this.M.defense || this.hosp || this.escape || this.fix || this.car || this.legendNear); }
  mate(l = null) { return !!this.c.coop?.at(l); }
  // ---------- começo e fim de cada missão ----------
  counters() { const s = G.stats; return { t: G.time, d: s.deaths || 0, k: s.takedowns || 0, h: s.heads || 0 }; }
  onStart(id) { const s = this.M.st[id]; s.n = s.n || {}; s.n.b = this.counters(); }
  run(id) { const b = this.M.st[id].n?.b, c = this.counters(); return b ? { t: c.t - b.t, d: c.d - b.d, k: c.k - b.k, h: c.h - b.h, ok: true } : { t: 0, d: 0, k: 0, h: 0, ok: false }; }
  bonus(id) { const b = BONUS[id]; if (!b) return null; const r = this.run(id), n = b[2] ? ' (' + b[2](r, this) + ')' : ''; return { text: b[0] + n, ok: !!b[1](this, r) }; }
  finish(id) {
    const M = this.M, d = M.def(id), r = this.run(id); if (!d.main) { this.card({ sub: 'Missão concluída', title: d.title, lines: r.ok ? [['Tempo', mmss(r.t)]] : [] }); return; }
    const b = this.bonus(id), fast = r.ok && r.t <= (PAR[id] || 900), stars = 1 + (b && b.ok ? 1 : 0) + (fast ? 1 : 0); const best = this.F.estrelas = this.F.estrelas || {}; best[id] = Math.max(best[id] || 0, stars);
    const inv = this.c.inv, cash = 20 + stars * 20; inv.sucata += cash; inv.changed(); const L = [['Tempo', r.ok ? mmss(r.t) + (fast ? ' ★' : ' · bom: ' + mmss(PAR[id])) : '—'], ['Bônus: ' + b.text, b.ok ? '★' : 'não deu']]; let p = null;
    if (stars === 3 && (p = PRIZE[id]) && itemDef(p[0])) { L.push(['Prêmio de 3 estrelas', itemDef(p[0]).name + (p[1] > 1 ? ' ×' + p[1] : '')]); setTimeout(() => M.give(p[0], p[1], p[2]), 1500); } L.push(['Recompensa', cash + ' sucata']);
    this.card({ sub: 'Missão cumprida', title: d.title, stars, lines: L }); if (DIARY[id]) setTimeout(() => Bus.notify('Página nova no seu diário [J]', 'item'), 6200);
  }
  // cartão de resultado com estrelas
  card(o) { this.cards.push(o); if (this.cardT <= 0) this.nextCard(); }
  nextCard() {
    const o = this.cards.shift(); let e = this.el; if (!e) { e = this.el = document.createElement('div'); e.id = 'mcard'; document.getElementById('hud').appendChild(e); } if (!o) { e.classList.remove('on'); return; }
    const esc = (t) => String(t).replace(/[&<>]/g, (q) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[q])); e.innerHTML = `<small>${esc(o.sub)}</small><h2>${esc(o.title)}</h2>${o.stars ? `<div class="st">${[1, 2, 3].map((k) => `<i class="${k <= o.stars ? 'y' : ''}" style="animation-delay:${0.25 + k * 0.28}s">★</i>`).join('')}</div>` : ''}${(o.lines || []).map((l) => `<div class="ln"><span>${esc(l[0])}</span><b>${esc(l[1])}</b></div>`).join('')}`;
    e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); this.cardT = o.stars ? 6.5 : 4; if (o.stars) for (let k = 1; k <= o.stars; k++) setTimeout(() => Audio.play('pickup'), 250 + k * 280);
  }
  // ---------- eventos ----------
  onEvent(type, d) {
    const M = this.M;
    if (type === 'kill') {
      if (d.head && !d.npc) G.stats.heads = (G.stats.heads || 0) + 1;
      if (d.legend) { for (const k in LEGENDS) if (LEGENDS[k].o.name === d.legend) this.legendDown(k); if (d.legend === 'Guardião do Reator') { this.F.guardiao = 1; if (d.head || d.weak) this.F.guardiaoCrit = 1; Bus.banner('O Guardião caiu', 'O reator está livre'); setTimeout(() => Bus.radio('Guardião', 'Por que... vocês... sempre... voltam...?', 5), 900); setTimeout(() => Bus.radio('Você', 'Ele... falou? Falou a nossa língua?', 4), 6500); M.saveSoon(); } }
    }
    if (type === 'open' && d.id === 'coronel') setTimeout(() => this.startHosp(), 1200);
    if (type === 'open' && d.id === 'ogiva') this.F.raio = 0;
  }
  // ---------- a cada quadro ----------
  update(dt) {
    if (this.cardT > 0 && (this.cardT -= dt) <= 0) this.nextCard();
    const P = this.P; if (P.dead) { return; }
    this.updTeo(dt, P); this.updSiege(dt, P); this.updTower(dt, P); this.updHosp(dt, P); this.updEscape(dt, P); this.updGens(dt, P); this.updFix(dt, P); this.updShip(dt, P); this.updLegends(dt, P); this.updCaravan(dt, P);
  }
  // ----- m1: o Téo -----
  updTeo(dt, P) {
    const M = this.M, n = this.teo, F = this.F; if (!n.present && !this.teoOn && (F.teo || M.isDone('m1'))) { n.present = true; n.script = null; }
    if (!this.teoOn && (!this.on('m1', 'teo') || !M.done('m1', 'sair'))) return; if (P.level) { this.teoW = 0; return; }
    if (!this.teoOn) {
      if (Math.hypot(P.p.x - POI.camp.x, P.p.z - POI.camp.z) < 60) { F.teo = F.teo || 0; M.complete('m1', 'teo', true); n.present = true; return; }
      this.teoW = (this.teoW || 0) + dt; if (this.teoW < 5 || P.mode !== 'walk' || P.indoor) return; const nav = this.world.nav, a0 = Math.atan2(POI.camp.x - P.p.x, POI.camp.z - P.p.z); let at = null;
      for (let k = 0; k < 16 && !at; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.35, x = P.p.x + Math.sin(a) * 36, z = P.p.z + Math.cos(a) * 36; if (!nav.isFree(x, z) || this.world.groundBase(x, z) > 0.8) continue; const p = nav.findPath(x, z, P.p.x, P.p.z, 1500); if (p && p.length) at = { x, z, a }; } if (!at) { this.teoW = 3; return; }
      n.p.set(at.x, this.world.groundBase(at.x, at.z), at.z); n.present = true; n.victim = true; n.keepDown = true; n.hp = 170; n.mode = 'idle'; n.soft = 0.7; n.onFall = () => { F.teoCaiu = 1; }; this.teoOn = { st: 'run', t: 0 }; this.war.vT = 0;
      const far = nav.nearestFree(at.x + Math.sin(at.a) * 11, at.z + Math.cos(at.a) * 11, 6) || at; this.teoOn.g = this.aliens.wave(['rastejador'], far.x, far.z, { prey: n, hpk: 0.8 }); n.script = (q, d) => this.teoScript(q, d, P);
      this.war.say(n, 'SOCORRO! TIRA ELE DE MIM!', 4); Audio.play('cry', { pos: n.p }); Bus.hint('Um alien está atrás daquele rapaz! Atire antes que ele o alcance.', 6); return;
    }
    const T = this.teoOn; T.t += dt; const dead = !T.g || !this.aliens.list.some((a) => a.alive && a.group === T.g);
    if ((T.st === 'run' || T.st === 'hide') && T.t > 1 && dead && n.mode !== 'hurt') { T.st = 'talk'; T.t = 0; F.teo = 1; n.keepDown = false; M.complete('m1', 'teo'); this.war.say(n, 'Você acertou! Cara, você ACERTOU!', 3.5); n.cheer = 1.5; Bus.radio('Téo', 'Obrigado! Eu sou o Téo. Tem gente viva na Estação Aurora, gente boa! Vem, eu te levo. E corre, que eles escutam tudo!', 8); }
    if ((P.p.distanceTo(n.p) > 170 || T.t > 6 && n.mode !== 'hurt' && Math.hypot(n.p.x - POI.camp.x, n.p.z - POI.camp.z) < 45) && T.st !== 'lead' && T.st !== 'talk') { this.teoOn = null; n.script = null; n.present = true; F.teo = F.teo || 0; M.complete('m1', 'teo', true); this.war.settle(n, dt, true); }
  }
  teoScript(n, dt, P) {
    const T = this.teoOn, N = this.npcs; if (!T) { n.script = null; return; } const d = n.p.distanceTo(P.p);
    if (T.st === 'run') { N.moveTo(n, P.p.x, P.p.z, d > 6 ? 4.7 : 0, dt); if (d < 6.5) { T.st = 'hide'; this.war.say(n, 'Atira! ATIRA!', 3); } return; }
    if (T.st === 'hide') { n.cower = true; N.moveTo(n, n.p.x, n.p.z, 0, dt); return; } n.cower = false;
    if (T.st === 'talk') { N.moveTo(n, n.p.x, n.p.z, 0, dt); n.yaw = dampAngle(n.yaw, Math.atan2(-(P.p.x - n.p.x), -(P.p.z - n.p.z)), 5, dt); if (T.t > 5) { T.st = 'lead'; T.t = 0; } return; }
    // guia o caminho até o acampamento e espera quem fica para trás
    const s = { x: n.home.x, z: n.home.z }, left = Math.hypot(s.x - n.p.x, s.z - n.p.z); if (left < 1.5) { n.script = null; n.victim = false; n.soft = 1; this.teoOn = null; n.yaw = n.home.yaw; this.war.say(n, 'Chegamos! Fala com a Marta!', 4); return; }
    const go = d < 13 || left < 30; N.moveTo(n, s.x, s.z, go ? (d < 6 ? 5 : 3.6) : 0, dt); if (!go) { n.yaw = dampAngle(n.yaw, Math.atan2(-(P.p.x - n.p.x), -(P.p.z - n.p.z)), 5, dt); T.w = (T.w || 0) - dt; if (T.w <= 0) { T.w = 7; this.war.say(n, pick(['Por aqui!', 'Vem, soldado!', 'É logo ali na frente!']), 2.5); } if (d > 140) { n.p.set(s.x, this.world.groundBase(s.x, s.z), s.z); } }
  }
  // ----- mc: o cerco -----
  updSiege(dt, P) {
    if (!this.M.isActive('mc')) return; const M = this.M, R = REFUGES[0], w = this.war, d = P.level ? 999 : Math.hypot(P.p.x - R.x, P.p.z - R.z);
    if (!M.done('mc', 'voltar')) { if (d < 55) { M.complete('mc', 'voltar', true); this.siegeScene(R); } return; }
    if (!M.done('mc', 'ondas')) {
      const join = w.raid && w.raid.guest && !w.raid.main && w.remote(0)?.main; // eu já ajudava o amigo e agora o cerco também é meu
      if (w.raid && !join || d > 75 || this.siegeT > 0) { if (this.siegeT > 0) this.siegeT -= dt; return; }
      w.rescue = null; w.startRaid({ k: 0, main: true, warn: 7, from: this.F.cercoOnda || 1, waves: [['rastejador', 'rastejador', 'rastejador', 'rastejador'], ['rastejador', 'cuspidor', 'retalhador', 'rastejador', 'rastejador', 'ferrao'], ['sentinela', 'rastejador', 'rastejador', 'cuspidor']], boss: BOSSES[0],
        onWave: (k) => { this.F.cercoOnda = k; if (k === 2) Bus.radio('Seu Tonico', 'Tem mais vindo! Quem estiver de pé, atira! Quem caiu, grita!', 5); if (k === 3) { Bus.radio('Rafa', 'Tem uma coisa ENORME vindo com eles! Mira nas costas dele!', 5); } M.saveSoon(); },
        onEnd: (win, r) => { if (!win) return; this.F.cercoPe = r.up; this.F.cercoOnda = 0; M.complete('mc', 'ondas'); Bus.radio('Marta', 'Eles estão fugindo... ELES ESTÃO FUGINDO! Soldado, ajude quem caiu!', 6); for (const n of r.people) n.keepDown = true; } }); return;
    }
    if (!M.done('mc', 'curar')) { const L = w.people(0); if (!L.some((n) => n.mode === 'hurt')) { for (const n of L) n.keepDown = false; M.complete('mc', 'curar'); } else for (const n of L) if (n.mode === 'hurt') n.hurtT = Math.max(n.hurtT, 5); }
  }
  siegeScene(R) {
    this.siegeT = 1.5; const a = new V3(), sirens = this.war; Audio.play('siren', { pos: a.set(R.x, 6, R.z).clone() }); if (!sirens.remote(0) && !this.c.coop?.senior(R.x, R.z, 110)) for (let k = 0; k < 3; k++) sirens.later(0.4 + k * 0.9, () => sirens.pod(R.x + [52, -52, 56][k], R.z + [-10, 12, 16][k], ['rastejador'], { raid: 1, hpk: 0.7 }));
    this.c.flyby(7.5, (cam, k) => { const e = ease(k); cam.position.set(R.x - 38 + e * 26, 17 - e * 5, R.z + 44 - e * 8); a.set(R.x + 30 * (0.4 + e), 9 - e * 5, R.z - 12); cam.lookAt(a); });
    Bus.radio('Marta', 'Todo mundo para trás da fogueira! Quem tem arma, comigo no portão! Eles não vão tirar a nossa casa de nós. HOJE NÃO!', 7);
  }
  // ----- m3: o transmissor -----
  updTower(dt, P) { const D = this.M.defense; if (!D) { if (this.ant) { this.war.dropPost(this.ant); this.ant = null; } return; } if (!this.ant) { this.F.antenaParou = 0; this.ant = this.war.addPost({ id: 'antena', name: 'o transmissor', p: new V3(D.x, this.world.groundBase(D.x, D.z), D.z), hp: 300, r: 3.4, fix: true, level: null, onBreak: () => { this.F.antenaParou = 1; Bus.radio('Rafa', 'O sinal caiu! Conserta o transmissor, rápido!', 4); } }); } D.stop = this.ant.hp <= 0; D.hp = this.ant.hp / this.ant.max; }
  // ----- m4: a frente do hospital -----
  startHosp() {
    if (!this.on('m4', 'segurar') || this.hosp) return; const v = this.npcs.get('vieira'), H = POI.hospital; const f = this.world.nav.nearestFree(H.x - 2, H.z + 10, 6) || { x: H.x, z: H.z + 12 };
    this.hosp = { t: 0, w: 0, x: f.x, z: f.z, gs: [], pend: 0 }; this.F.vieiraCaiu = 0;
    if (v && v.loc === 'home' && !v.hostile) { this.hosp.v = v; v.postAt = { x: f.x, z: f.z, yaw: Math.PI }; v.sitting = false; v.p.set(f.x, this.world.groundBase(f.x, f.z), f.z); v.keepDown = true; v.hp = 150; v.soft = 0.75; v.onFall = () => { this.F.vieiraCaiu = 1; }; Bus.radio('Cabo Vieira', 'Soldado, cápsulas! Estão caindo na frente do hospital! Eu cubro a porta, você cuida da rua!', 6); } else Bus.radio('Rafa', 'Soldado, tem cápsulas caindo bem em cima de você! Se prepara!', 5);
    Audio.play('alert'); this.war.vT = 0;
  }
  updHosp(dt, P) {
    const h = this.hosp; if (!h) { if (this.on('m4', 'segurar') && this.M.done('m4', 'cartao') && !P.level && Math.hypot(P.p.x - POI.hospital.x, P.p.z - POI.hospital.z) < 60) { this.hospW = (this.hospW || 0) + dt; if (this.hospW > 3) this.startHosp(); } return; }
    h.t += dt; const alive = h.pend + this.aliens.list.filter((a) => a.alive && h.gs.includes(a.group)).length; G.timerText = 'Defenda o hospital · onda ' + Math.max(1, h.w) + '/2 · aliens: ' + alive;
    const W = [['rastejador', 'rastejador', 'cuspidor'], ['sentinela', 'retalhador', 'rastejador', 'rastejador']]; const far = P.level || Math.hypot(P.p.x - h.x, P.p.z - h.z) > 130; h.far = far ? (h.far || 0) + dt : 0;
    if (h.w < 2 && h.t > (h.w ? 9 : 2.2) && alive <= (h.w ? 1 : 99)) { const L = W[h.w]; h.w++; h.t = 0; Audio.play('alert'); for (let s = 0; s < 2; s++) { const sp = L.slice(s * 2, s * 2 + 2); if (!sp.length) continue; h.pend += sp.length; this.war.later(s * 1.4, () => this.war.pod(h.x + (s ? 26 : -24), h.z + 22 + s * 6, sp, { hunt: true, prey: h.v || null, hpk: 0.85 }, (g) => { h.pend -= sp.length; h.gs.push(g); })); } return; }
    if (h.w >= 2 && h.t > 60) for (const a of this.aliens.list) if (a.alive && h.gs.includes(a.group) && (h.t > 110 || Math.hypot(a.p.x - h.x, a.p.z - h.z) > 55 && a.p.distanceTo(P.p) > 40)) { a.alive = false; a.remove = true; } // ninguém fica preso longe
    if (h.w >= 2 && h.t > 4 && !alive || h.far > 25) {
      this.hosp = null; G.timerText = null; const v = h.v; if (v) { v.keepDown = false; v.soft = 1; if (v.mode === 'hurt') v.hurtT = 8; } if (h.far > 25) this.F.vieiraCaiu = 1; this.M.complete('m4', 'segurar'); if (v) { v.cheer = 3; Bus.radio('Cabo Vieira', h.far > 25 ? 'Eles foram atrás de outra coisa. Segui o meu caminho. Vai com o cartão, soldado!' : 'Limpo! O Coronel não morreu à toa. Vá abrir aquele bunker, soldado.', 6); v.postAt = null; v.war = 'back'; v.calmT = 9; }
    }
  }
  // ----- m5: o raio da nave-mãe -----
  updEscape(dt, P) {
    const b = this.c.plan.special.bunker, go = this.on('m5', 'fuga') && this.M.done('m5', 'ogiva') && b; if (!go) { if (this.escape) { this.escape = null; if (this.war.hitByBeam) this.F.raio = 1; } return; }
    const d = Math.hypot(P.p.x - b.x, P.p.z - b.z); if (P.level || P.indoor || d > 125 || d < 7) return; if (!this.escape) { this.escape = { t: 1.2, n: 0 }; this.war.hitByBeam = 0; Bus.radio('Rafa', 'SOLDADO! A nave-mãe está mirando em você! Não fica parado! CORRE!', 5); Bus.hint('Saia de dentro do círculo antes que o raio caia. Fuja para longe do bunker!', 6); }
    const e = this.escape; e.t -= dt; if (this.war.hitByBeam) this.F.raio = 1; if (e.t <= 0 && this.war.strikes.length < 1) { e.t = Math.max(1.5, 2.7 - e.n * 0.1); e.n++; const ld = e.n % 3 ? 0.1 : 1.3; const v = P.vel || P.v || { x: 0, z: 0 }; this.war.strike(P.p.x + (v.x || 0) * ld + (Math.random() - 0.5) * 2, P.p.z + (v.z || 0) * ld + (Math.random() - 0.5) * 2, { dmg: 45, R: 4.6 }); }
  }
  // ----- m6: ondas de choque e guardas dos geradores -----
  updGens(dt, P) {
    if (!this.M.isActive('m6') || P.level) return; const S = this.c.ship;
    S.gens.forEach((g, k) => {
      if (!g.alive) return; const q = this.gen[k], d = Math.hypot(P.p.x - g.x, P.p.z - g.z); if (g.max === undefined) g.max = g.hp;
      if (!q.woke && d < 45 && (g.hp < g.max * 0.75 || this.M.charges.some((c) => c.k === k))) { q.woke = 1; if (!this.mate()) { const L = [[['ferrao', 'ferrao', 'ferrao'], ['rastejador', 'rastejador']], [['espectro', 'espectro'], ['cuspidor']], [['ceifador'], ['sentinela', 'sentinela']]][k]; L.forEach((sp, i) => this.war.later(i * 1.5, () => this.war.pod(g.x + (i ? -22 : 22), g.z + (i ? 14 : -14), sp, { hunt: true }))); } Bus.radio('Rafa', ['Eles sentiram! Cápsulas caindo no gerador norte!', 'Cuidado! Esses ficam invisíveis!', 'Mandaram um Ceifador para proteger o último!'][k], 4); }
      if (d > 34) { q.t = 3; q.r = null; return; } q.t = (q.t ?? 3) - dt;
      if (q.t <= 0 && !q.r) { q.t = 6.5; q.r = { t: -0.9 }; const at = new V3(g.x, 0.1, g.z); this.c.fx.flash(g.x, 5, g.z, 0xc070ff, 260, 26, 0.7); Audio.play('laserCharge', { pos: at, vol: 0.8 }); if (!this.F.dicaPulo) { this.F.dicaPulo = 1; Bus.hint('O gerador solta ondas de choque. PULE quando o anel roxo chegar em você!', 6); } }
      if (q.r) { const r = q.r, p0 = r.t; r.t += dt; if (p0 < 0 && r.t >= 0) { const at = new V3(g.x, this.world.groundBase(g.x, g.z) + 0.15, g.z); this.c.fx.ring(at, 30, 0xd080ff, 1.6); this.c.fx.ring(at.clone().setY(at.y + 0.5), 30, 0x9040ff, 1.6); Audio.play('emp', { pos: at }); r.hit = false; } const R0 = 30 * (0.2 + clamp(p0 / 1.6, 0, 1) * 0.8), R1 = 30 * (0.2 + clamp(r.t / 1.6, 0, 1) * 0.8); if (r.t > 0 && !r.hit && d >= R0 - 0.4 && d <= R1) { r.hit = true; if (P.onGround && P.mode === 'walk') { P.damage(13, { from: new V3(g.x, 1, g.z), who: 'a onda de choque do gerador' }); } else { this.F.pulos = (this.F.pulos || 0) + 1; Bus.notify('Boa! Você pulou a onda.', 'ok'); } } if (r.t > 1.7) q.r = null; }
    });
  }
  // ----- m7: a Sofia conserta a Fênix -----
  startFix() {
    const f = this.c.plan.special.fenix, s = this.npcs.get('sofia'), N = this.npcs; if (!s || this.fix) { if (!s) this.M.repairFenix(); return; } this.F.sofiaCaiu = 0;
    this.c.fade(() => {
      const put = (n, dx, dz, face) => { const q = this.world.nav.nearestFree(f.x + dx, f.z + dz, 8) || { x: f.x + dx, z: f.z + dz }; n._lv = n.level; n.level = null; n.present = true; n.postAt = { x: q.x, z: q.z, yaw: face }; n.p.set(q.x, this.world.groundBase(q.x, q.z), q.z); n.yaw = face; n.sitting = false; n.mode = 'idle'; n.war = null; n.hp = 130; n.path = null; n.keepDown = true; n.soft = n === s ? 0.3 : 0.36; };
      s.victim = true; s.soft = 0.3; s.onFall = () => { this.F.sofiaCaiu = 1; Bus.radio('Sofia', 'Ai! Estou bem, estou bem... Me ajuda a levantar!', 4); }; put(s, 9, 8, Math.atan2(9, 8)); s.script = (n, dt) => { n.speed = 0; n.vel.set(0, 0, 0); const q = n.postAt; if (Math.hypot(q.x - n.p.x, q.z - n.p.z) > 0.8) N.moveTo(n, q.x, q.z, 3, dt); else { n.yaw = Math.atan2(-(f.x - n.p.x), -(f.z - n.p.z)); n.talkT = 1; if (Math.random() < 0.12) this.c.fx.impact(new V3(n.p.x - Math.sin(n.yaw) * 1.1, n.p.y + 1.2, n.p.z - Math.cos(n.yaw) * 1.1), null, 'hard'); } };
      // quem vem ajudar: gente armada dos refúgios que você defendeu (o acampamento sempre manda alguém)
      const D = this.F.defesas || {}, help = []; for (const [id, L] of [['aurora', ['tonico', 'marta']], ['igreja', ['ines', 'beto']], ['fabrica', ['rosa', 'luiza']], ['porto', ['dante', 'iara']]]) if (id === 'aurora' || D[id]) for (const k of L) { const n = N.get(k); if (n && n.present && n.loc !== 'party' && !n.hostile && n.mode === 'idle' && help.length < 5) help.push(n); }
      help.forEach((n, i) => { const a = i / Math.max(1, help.length) * 6.283 + 0.5; put(n, Math.cos(a) * 17, Math.sin(a) * 17, Math.atan2(-Math.cos(a), -Math.sin(a))); }); this.fix = { t: 0, w: 0, next: 5, s, help, f, gs: [] }; this.war.vT = 0;
      Bus.banner('Consertando a Fênix', 'Proteja a Sofia'); Bus.radio('Sofia', 'Preciso de um minuto e meio! O motor é barulhento, eles vão ouvir. Não deixa nenhum chegar perto de mim!', 7); if (help.length > 1) setTimeout(() => Bus.radio(help[1].name, 'Soldado! Você ajudou a gente. Agora é a nossa vez!', 5), 7500);
    });
  }
  updFix(dt, P) {
    const x = this.fix; if (!x) return; const d = P.level ? 999 : Math.hypot(P.p.x - x.f.x, P.p.z - x.f.z), T = 85; if (d > 140) { G.timerText = 'Volte para a Fênix!'; return; }
    if (x.s.mode !== 'hurt') x.t += dt; else x.s.hurtT = 999; x.next -= dt; G.timerText = x.s.mode === 'hurt' ? 'A Sofia caiu! Levante a Sofia!' : 'Conserto da Fênix: ' + Math.floor(clamp(x.t / T, 0, 1) * 100) + '%';
    const al = this.aliens.list.filter((a) => a.alive && x.gs.includes(a.group)).length;
    if (x.next <= 0 && x.t < T - 8 && al < 9) { x.next = 19; const L = [['rastejador', 'rastejador', 'cuspidor'], ['ferrao', 'ferrao', 'sentinela'], ['retalhador', 'retalhador'], ['incendiario', 'rastejador', 'rastejador'], ['ceifador', 'sentinela']][Math.min(4, x.w++)]; const a = Math.random() * 6.28; this.war.pod(x.f.x + Math.cos(a) * 36, x.f.z + Math.sin(a) * 36, L, { prey: x.w % 2 ? x.s : null, hunt: true }, (g) => x.gs.push(g)); }
    if (x.t > T * 0.5 && !x.half) { x.half = 1; Bus.radio('Sofia', 'Metade! Essa placa... tem um símbolo raspado aqui. Depois eu te mostro. Aguenta aí!', 6); }
    if (x.t >= T) { this.fix = null; G.timerText = null; for (const n of [x.s, ...x.help]) { n.keepDown = false; if (n.mode === 'hurt') n.hurtT = 6; n.cheer = 5; n.soft = 1; } x.s.script = null; x.s.victim = false; this.fixed = [x.s, ...x.help]; this.M.repairFenix(); Bus.banner('A Fênix está viva', 'Suba e decole'); setTimeout(() => Bus.radio('Sofia', 'Ela ligou... ela LIGOU! Voa, soldado. E volta inteiro, tá?', 6), 5200); }
  }
  // todos voltam para casa quando você decola
  sendHome() { for (const n of this.fixed || []) { n.postAt = null; n.level = n._lv ?? null; n.war = null; n.mode = 'idle'; const s = this.war.spot(n); n.p.set(s.x, s.y ?? this.world.groundBase(s.x, s.z), s.z); n.yaw = s.yaw || 0; } this.fixed = null; }
  // ----- m8: o Guardião do Reator -----
  updShip(dt, P) {
    if (P.level !== 'ship' || !this.on('m8', 'plantar') || this.F.guardiao) return; const pp = this.c.ship.plantPoint; if (this.guard && this.aliens.list.some((a) => a.alive && a.group === this.guard)) return;
    if (this.guard && this.guardT === undefined) this.guardT = 1; if (Math.hypot(P.p.x - pp.x, P.p.z - pp.z) > 27) return; if (this.mate('ship')) { this.F.guardiao = 1; return; }
    this.guard = this.aliens.wave(['ceifador'], pp.x, pp.z + 6, { level: 'ship', y: INT_Y, boss: BOSSES[1] }); this.showBoss('Guardião do Reator', 'Ele não ataca... ele protege', new V3(pp.x, INT_Y + 2, pp.z + 6), 13, this.guard);
  }
  guardAlive() { return this.P.level === 'ship' && !this.F.guardiao; }
  // apresentação de um chefe: a câmera dá a volta nele
  showBoss(name, sub, at, R = 11, gr = null) { const B = gr && this.aliens.list.find((q) => q.group === gr && q.legend); if (B) B.hold = 3; Bus.banner(name, sub); Audio.play('roar', { pos: at }); const a0 = Math.atan2(this.P.p.x - at.x, this.P.p.z - at.z) - 0.5, col = this.world.col, eye = new V3(), dir = new V3(); this.c.flyby(3.4, (cam, k) => { if (B) at.set(B.p.x, B.p.y + (B.def.height || 3) * 0.5 * (B.B?.g?.scale?.x || 1), B.p.z); const a = a0 + ease(k) * 1; dir.set(Math.sin(a), 0.2, Math.cos(a)).normalize(); let r = R - k * 2; const h = col.raycast?.(at, dir, r, null, 'cam'); if (h && h.dist < r) r = Math.max(3, h.dist - 0.4); eye.copy(at).addScaledVector(dir, r); cam.position.copy(eye); cam.lookAt(at.x, at.y + 0.6, at.z); }); }
  // ----- caçada às lendas -----
  updLegends(dt, P) {
    this.legendNear = false; if (!this.M.isActive('sl') || P.level) return;
    for (const k in LEGENDS) { if (this.M.done('sl', k)) continue; const L = LEGENDS[k], s = this.legPos(k), d = Math.hypot(P.p.x - s.x, P.p.z - s.z), g = this.leg[k]; const a = g && this.aliens.list.find((q) => q.legend && q.group === g); if (a && a.alive && !a.net && this.c.coop?.on && this.aliens.list.some((q) => q.alive && q.net && q.legend === a.legend && q.net.owner < this.c.coop.room.id)) { for (const q of this.aliens.list) if (q.group === g || q.group === this.leg[k + 'm']) { q.alive = false; q.remove = true; } this.leg[k] = null; continue; } // os dois chamaram a mesma lenda: fica a do amigo de número menor
      if (a && a.alive) { this.legendNear = d < 70; if (a.p.distanceTo(P.p) > 190) { for (const q of this.aliens.list) if (q.group === g || q.group === this.leg[k + 'm']) { q.alive = false; q.remove = true; } this.leg[k] = null; } continue; }
      if (d > 62) continue; if (this.aliens.list.some((q) => q.alive && q.net && q.legend === L.o.name)) { this.legendNear = true; this.legW = 0; continue; } // o amigo já encontrou: é a mesma lenda
      if (this.c.coop?.senior(s.x, s.z, 130) && (this.legW = (this.legW || 0) + dt) < 4) continue; this.legW = 0; const y = this.world.groundBase(s.x, s.z); this.leg[k] = this.aliens.wave([L.sp], s.x, s.z, { hunt: d < 30, boss: L.o }); this.leg[k + 'm'] = this.aliens.wave(L.mates, s.x + 5, s.z + 4, { hunt: d < 30 }); this.showBoss(L.o.name, L.line, new V3(s.x, y + 2, s.z), 13, this.leg[k]); this.legendNear = true; }
  }
  legPos(k) { const L = LEGENDS[k]; return L.pos || (L.pos = this.world.nav.nearestFree(L.at[0], L.at[1], 16) || { x: L.at[0], z: L.at[1] }); }
  legendDown(k) { const L = LEGENDS[k]; if (!this.M.isActive('sl') || this.M.done('sl', k)) return; this.M.complete('sl', k); this.leg[k] = null; Bus.banner(L.o.name + ' caiu', 'Uma lenda a menos'); setTimeout(() => { if (itemDef(L.prize[0])) this.M.give(L.prize[0], L.prize[1], L.prize[2]); this.M.give('cristal', 2); }, 1200); this.M.saveSoon(); }
  // ----- a caravana -----
  carPos() { return this._cp || (this._cp = this.world.nav.nearestFree(-240, -22, 12) || { x: -240, z: -22 }); }
  updCaravan(dt, P) {
    if (!this.on('sc', 'levar') || P.level && !this.car) return; const s = this.carPos(), R = REFUGES[0];
    if (!this.car) { const d = Math.hypot(P.p.x - s.x, P.p.z - s.z); if (d > 75) return; this.car = { st: 'wait', pp: [8, 9, 10].map((i, k) => { const q = this.world.nav.nearestFree(s.x + (k - 1) * 1.8, s.z + (k % 2) * 1.5, 5) || s; const n = this.war.civ(i, q.x, q.z); n.away = false; n.keepDown = true; n.hp = 140; n.soft = 0.8; return n; }), amb: [0.72, 0.38], len: Math.hypot(s.x - R.x, s.z - R.z) }; return; }
    const c = this.car, L = c.pp;
    if (c.st === 'wait') { if (P.p.distanceTo(L[1].p) < 9) { c.st = 'go'; this.M.complete('sc', 'achar'); this.war.say(L[0], 'O Padre mandou alguém! Eu disse que alguém vinha!', 4); Bus.radio('Nelson', 'A gente vai atrás de você. Só não corre demais, que o meu joelho não ajuda.', 5); for (const n of L) n.script = (q, d2) => { if (q.p.distanceTo(P.p) < 60) q.postAt = { x: P.p.x, z: P.p.z, yaw: q.yaw }; else q.postAt = { x: q.p.x, z: q.p.z, yaw: q.yaw }; const nr = this.aliens.list.some((a) => a.alive && a.state === 'alert' && !a.level && a.p.distanceTo(q.p) < 7.5); if ((nr || q.p.distanceTo(P.p) > 60) && this.war.react(q, d2, P)) return; q.war = null; q.cower = false; const e = q.p.distanceTo(P.p), r = 2.6 + L.indexOf(q) * 1.3; q.goT = e > r + 1.5 || q.goT && e > r; this.npcs.moveTo(q, P.p.x, P.p.z, q.goT && e < 60 ? (e > 9 ? 5.4 : 3.6) : 0, d2); }; } return; }
    const m = L.reduce((a, n) => a + Math.hypot(n.p.x - R.x, n.p.z - R.z), 0) / 3; for (let i = 0; i < c.amb.length; i++) if (m < c.len * c.amb[i]) { c.amb.splice(i, 1); const n = L[1], a = Math.random() * 6.28, sp = c.amb.length ? ['rastejador', 'rastejador', 'cuspidor'] : ['retalhador', 'rastejador', 'rastejador']; Bus.radio('Clarice', 'O céu! Tem uma coisa caindo do céu!', 4); this.war.pod(n.p.x + Math.cos(a) * 24, n.p.z + Math.sin(a) * 24, sp, { prey: n, hunt: true }); break; }
    if (L.every((n) => n.mode !== 'hurt' && Math.hypot(n.p.x - R.x, n.p.z - R.z) < 34)) { for (const n of L) { n.script = null; n.postAt = null; n.keepDown = false; n.cheer = 3; } this.car = null; this.F.caravana = 1; this.M.complete('sc', 'levar'); this.caravanHome(); Bus.radio('Nelson', 'Chegamos... Chegamos! Gente, tem fogueira! Tem SOPA!', 5); this.M.saveSoon(); }
  }
  caravanHome() { const R = REFUGES[0]; [8, 9, 10].forEach((i, k) => { const a = 2.2 + k * 0.7, f = this.world.nav.nearestFree(R.x + Math.cos(a) * 11, R.z + Math.sin(a) * 11, 6) || R; const old = this.war.civs.get(i), p = old && old.p.clone(); const n = this.war.civ(i, f.x, f.z); n.home.yaw = Math.atan2(-(R.x - f.x), -(R.z - f.z)); n.refuge = 'aurora'; n.resident = true; n.away = false; if (p && this.P.p.distanceTo(p) < 90) { n.p.copy(p); n.war = 'back'; n.calmT = 5; } }); }
  // ---------- pontos de interação ----------
  interactables() { return []; }
  // ---------- marcador e texto ----------
  marker(id, o) {
    if (id === 'm1' && o === 'teo') return this.teoOn ? { x: this.teo.p.x, z: this.teo.p.z } : null; const R = REFUGES[0];
    if (id === 'm4' && o === 'segurar') return POI.hospital; if (id === 'mc') { if (o === 'marta') { const n = this.npcs.get('marta'); return { x: n.p.x, z: n.p.z }; } if (o === 'curar') { const n = this.war.people(0).find((q) => q.mode === 'hurt'); if (n) return { x: n.p.x, z: n.p.z }; } return { x: R.x, z: R.z }; }
    if (id === 'sl') { if (LEGENDS[o]) return this.legPos(o); const n = this.npcs.get('luiza'); return n && { x: n.p.x, z: n.p.z, level: n.level }; } if (id === 'sc') { if (o === 'achar') return this.carPos(); if (o === 'levar') return { x: R.x, z: R.z }; const n = this.npcs.get('padre'); return n && { x: n.p.x, z: n.p.z }; } return null;
  }
  objText(id, o, t) {
    if (id === 'mc' && o === 'ondas' && this.war.raid) return t + ' (onda ' + Math.max(1, this.war.raid.wave) + ' de 3)'; if (id === 'm7' && o === 'consertar') return this.fix ? 'Proteja a Sofia enquanto ela conserta a Fênix' : 'Chame a Sofia para consertar a Fênix'; if (id === 'm8' && o === 'plantar' && !this.F.guardiao && this.P.level === 'ship') return 'Derrote o Guardião e plante a ogiva no reator'; if (id === 'm3' && o === 'defender' && this.ant) return t + ' (transmissor: ' + Math.round(Math.max(0, this.ant.hp) / this.ant.max * 100) + '%)'; if (id === 'sc' && o === 'levar' && this.car) { const d = this.car.pp.filter((n) => n.mode === 'hurt').length; return t + (d ? ' (' + d + ' no chão!)' : ''); } return null;
  }
  // ---------- conversas ----------
  talk(n) {
    const M = this.M, S = M.st, say = (text, opts) => ({ text, opts: opts.filter(Boolean) }), bye = { t: 'Até mais.' };
    if (n.def.civ) { if (this.car && this.car.pp.includes(n)) return say(this.car.st === 'wait' ? 'Você veio do acampamento? Graças a Deus!' : 'Vamos logo, antes que escureça!', [{ t: 'Fiquem perto de mim.' }]); return this.war.civTalk(n); }
    if (n.id === 'teo') return say(M.isDone('m10') ? 'Um porão por planeta... Se você for atrás dos outros, me leva junto?' : this.F.verdade ? 'Então eu corri de alien a vida toda no planeta DELES? Cara... eu também teria corrido atrás de mim.' : M.isDone('mc') ? 'No cerco eu carreguei munição de um lado para o outro. Ninguém me acertou! Quer dizer, quase ninguém.' : pick(['E aí, soldado! Ainda não acredito que você acertou aquele bicho.', 'Eu era entregador. Agora eu entrego recado, remédio e susto.']), [
      { t: 'Alguma novidade nas ruas?', act: () => say(pick(['Tem gente gritando por ajuda por aí. Se você ouvir "socorro", corre: quem você salva vem morar com a gente.', 'Viu um V laranja numa caixa? Eu vi três iguais. Todas vazias. Quem joga caixa do céu?', 'A Luíza, da Fábrica, conhece uns monstros com NOME. Se tem nome, é porque ninguém matou.', 'O Padre está preocupado com uma caravana que não chegou.']), [bye]) }, bye]);
    if (n.id === 'marta' && this.on('mc', 'marta') && M.done('mc', 'curar')) return say('Eu contei as pessoas três vezes. Estão todas aqui. TODAS. Você sabe quanto tempo faz que eu não durmo sem perder alguém?', [{ t: 'Vocês lutaram muito bem.', act: () => { M.complete('mc', 'marta'); M.give('kit', 2); M.give('fuzil', 60); return say('A gente lutou porque você voltou. Agora termina isto: ache o Coronel no Hospital Santa Luz. E soldado... se a sirene tocar em outro refúgio, eles também vão precisar de você.', [bye]); } }, { t: 'Como eles acharam a gente?', act: () => say('O Rafa acha que foi a transmissão. Mas eu vi uma coisa estranha: eles passaram correndo pelas crianças e nem olharam. Foram direto em quem estava armado.', [{ t: 'Isso não faz sentido...' }]) }]);
    return null;
  }
  extra(n) {
    const M = this.M, S = M.st, say = (text, opts) => ({ text, opts: opts.filter(Boolean) }), bye = { t: 'Pode deixar.' }, out = [];
    if (n.id === 'luiza') { if (S.sl.status === 'locked' && M.isDone('m3')) out.push({ t: 'Ouvi falar de uns monstros com nome...', act: () => { M.start('sl'); return say('Três. A Rainha Rubra, na Vila Esperança. A Dama da Geada, no Porto. E o Casca-Velha, aqui no Distrito Industrial. Eu acertei os três. Nenhum deles caiu. Marquei no seu mapa: leve munição e não vá com sono.', [bye]); } }); if (this.on('sl', 'luiza') && ['rubra', 'geada', 'casca'].every((k) => M.done('sl', k))) out.push({ t: 'As três lendas caíram.', act: () => { M.complete('sl', 'luiza'); M.give('sniper', 1, 4); M.give('fuzil', 60); return say('...As três? (ela fica em silêncio) Este rifle era do meu avô. Ele dizia: "Dê para alguém que atire melhor que você". Demorei para achar.', [bye]); } }); }
    if (n.id === 'padre' || n.id === 'ines') { if (S.sc.status === 'locked' && M.isDone('m2')) out.push({ t: 'Você parece preocupado' + (n.id === 'ines' ? '. Digo, preocupada.' : '.'), act: () => { M.start('sc'); return say('O Nelson, a Clarice e o Ivo saíram daqui ontem, a pé, para a Estação Aurora. Eles não chegaram. Devem ter parado no meio do caminho, a oeste da cratera. Leve os três até lá, por favor.', [bye]); } }); }
    if (n.id === 'padre' && this.on('sc', 'padre') && M.done('sc', 'levar')) out.push({ t: 'A caravana chegou à Estação Aurora.', act: () => { M.complete('sc', 'padre'); M.give('kit', 2); M.give('armadura_deserto', 1, 1); return say('Os três? Vivos? (ele fecha os olhos e sorri) Hoje eu toco o sino. Só uma vez, baixinho, para os aliens não ouvirem.', [bye]); } });
    return out;
  }
  gossip() { const M = this.M, base = [...(this.F.verdade ? GOSSIP.truth : M.isDone('m5') ? GOSSIP.late.concat(GOSSIP.mid) : M.isDone('mc') ? GOSSIP.mid : GOSSIP.early)]; if (this.F.parque && !this.F.verdade) base.push('Você viu? A roda-gigante acendeu! Eu chorei de alegria.', 'Meu filho quer dar uma volta no carrossel. Um dia, eu disse. Um dia.'); return { camp: this.F.salvos ? base.concat(['Soube que você salvou ' + this.F.salvos + ' pessoas na rua!']) : base, own: GOSSIP.own, walk: GOSSIP.walk, party: GOSSIP.party }; }
  diary() { return Object.keys(DIARY).filter((k) => this.M.isDone(k)).map((k) => ({ id: k, t: DIARY[k][0], x: DIARY[k][1], s: this.F.estrelas?.[k] || 0 })); }
  load() { if (this.F.caravana) this.caravanHome(); if (this.F.parque && this.M.c.fair) this.M.c.fair.power(null, true); this.teo.present = !!(this.F.teo || this.M.isDone('m1')); }
}
