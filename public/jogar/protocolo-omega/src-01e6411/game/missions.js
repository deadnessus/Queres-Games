// Missões principais e secundárias, diálogos com opções, eventos de missão, marcadores e cronômetros.
import * as THREE from 'three';
import { Audio } from '../core/audio.js';
import { G, Bus } from './ctx.js';
import { POI } from '../world/layout.js';
import { INT_Y, SHIP_Y } from '../world/mothership.js';
import { ITEMS, magSize, itemDef } from './items.js';
import { Story, STORY_MISSIONS, HELPERS } from './story.js';
import { QUEST_MISSIONS } from './quests.js';

const MISSIONS = {
  m1: { title: 'Sobrevivente', main: true, desc: 'Você acordou no porão da sua casa com uma ordem na cabeça: salvar a Terra. A cidade lá fora foi destruída. Pegue seu equipamento e procure outros sobreviventes.', objs: [['equip', 'Pegue seu equipamento no armário do porão'], ['sair', 'Suba as escadas e saia do porão'], ['teo', 'Salve o rapaz que está gritando por socorro'], ['camp', 'Encontre o acampamento de refugiados na Estação Aurora']] },
  m2: { title: 'Sinais de Vida', main: true, desc: 'O acampamento é liderado por Marta. Talvez eles saibam como reagir.', objs: [['marta', 'Fale com Marta'], ['rafa', 'Fale com Rafa, o técnico de rádio']] },
  m3: { title: 'Ondas de Rádio', main: true, desc: 'Rafa precisa de três peças para consertar o transmissor da Torre de Rádio e chamar o exército.', objs: [['p1', 'Peça de rádio: armário de evidências da Delegacia'], ['p2', 'Peça de rádio: Loja de Eletrônicos no Centro'], ['p3', 'Peça de rádio: helicóptero militar caído'], ['entregar', 'Leve as três peças para Rafa'], ['torre', 'Ative o painel da Torre de Rádio'], ['defender', 'Defenda a torre durante a transmissão']] },
  m4: { title: 'O Cartão do Coronel', main: true, desc: 'A mensagem do Coronel Barros fala do Protocolo Ômega: uma ogiva nuclear guardada no Bunker 7. O cartão de acesso ficou com ele, no Hospital Santa Luz.', objs: [['hosp', 'Vá ao Hospital Santa Luz'], ['vieira', 'Fale com o Cabo Vieira dentro do hospital'], ['cartao', 'Pegue o cartão com o corpo do Coronel Barros'], ['segurar', 'Defenda a frente do hospital']] },
  m5: { title: 'Bunker 7', main: true, desc: 'Use o cartão do coronel para abrir o Bunker 7, no Distrito Industrial, e recuperar a Ogiva Ômega.', objs: [['porta', 'Abra a porta do Bunker 7 com o cartão'], ['ogiva', 'Pegue a Ogiva Ômega'], ['fuga', 'Fuja do bunker: os aliens ouviram o alarme'], ['voltar', 'Volte ao acampamento e fale com Marta']] },
  m6: { title: 'Derrubar o Escudo', main: true, desc: 'A nave-mãe está em órbita, no espaço, protegida por um escudo. O feixe do escudo sobe da cratera e é alimentado por três geradores ao redor dela. Destrua os três.', objs: [['bruno', 'Pegue as cargas de demolição com Bruno'], ['g1', 'Destrua o gerador norte'], ['g2', 'Destrua o gerador oeste'], ['g3', 'Destrua o gerador leste']] },
  m7: { title: 'A Nave Fênix', main: true, desc: 'O escudo caiu, mas a nave-mãe está no espaço. O único jeito de chegar lá é a Fênix, uma nave alienígena de ataque que a Força Aérea capturou e adaptou. Ela caiu na Base Aérea no começo da invasão. Ela está quebrada: ache as três peças que faltam, conserte e decole.', objs: [['achar', 'Encontre a nave Fênix na Base Aérea'], ['motor', 'Peça: motor de propulsão (caverna da Serra do Vigia)'], ['nav', 'Peça: computador de navegação (nave alienígena caída)'], ['comb', 'Peça: célula de combustível (pico da Serra do Vigia)'], ['consertar', 'Conserte a Fênix'], ['decolar', 'Decole rumo à nave-mãe no espaço']] },
  m8: { title: 'Protocolo Ômega', main: true, desc: 'Você atracou a Fênix no hangar da nave-mãe. Plante a ogiva no reator e fuja na Fênix antes da explosão.', objs: [['plantar', 'Plante a ogiva no reator da nave'], ['fugir', 'Volte para a Fênix no hangar e fuja'], ['pousar', 'Volte para a cidade']] },
  s1: { title: 'Remédios', desc: 'O Dr. Caio está sem remédios para os feridos do acampamento.', objs: [['farm', 'Pegue o estoque de remédios na Farmácia Popular'], ['caio', 'Entregue os remédios ao Dr. Caio']] },
  s2: { title: 'Onde está Lia?', desc: 'Joana perdeu a filha, Lia, quando os aliens atacaram a escola.', objs: [['lia', 'Encontre Lia na Escola Municipal'], ['joana', 'Conte a novidade para Joana']] },
  s3: { title: 'Caçador', desc: 'Bruno quer saber se você aguenta o tranco.', objs: [['k15', 'Abata 15 aliens'], ['col', 'Derrube um Colosso'], ['bruno', 'Fale com Bruno']] },
  s4: { title: 'O Ninho', desc: 'Os aliens estão botando casulos no Parque da Cidade. Destrua-os antes que eclodam.', objs: [['casulos', 'Destrua os 4 casulos no Parque'], ['caio', 'Leve a amostra para o Dr. Caio']] },
  s5: { title: 'Carga Perdida', desc: 'Seu Tonico perdeu três caixas de suprimentos no Porto.', objs: [['c1', 'Carga 1 no Porto'], ['c2', 'Carga 2 no Porto'], ['c3', 'Carga 3 no Porto'], ['tonico', 'Entregue as cargas ao Seu Tonico']] },
  s6: { title: 'Vozes na Escuridão', desc: 'Há sobreviventes escondidos pela cidade. Convença-os a vir para o acampamento.', objs: [['sv', 'Encontre os 4 sobreviventes escondidos'], ['marta', 'Fale com Marta']] },
  s8: { title: 'O Barco do Zé', desc: 'O irmão do Seu Tonico, o Zé, saiu para pescar antes da invasão e nunca voltou. O barco dele, o Estrela do Mar, de faixa azul, deve estar boiando no mar.', objs: [['barco', 'Nade até o Estrela do Mar e revise a cabine'], ['tonico', 'Leve o diário de bordo ao Seu Tonico']] },
  s9: { title: 'Tesouro Afundado', desc: 'Rafa achou no rádio a posição de três naufrágios com cofres no fundo do mar.', objs: [['t1', 'Mergulhe no naufrágio a oeste e abra o cofre'], ['t2', 'Mergulhe no naufrágio do meio e abra o cofre'], ['t3', 'Mergulhe no naufrágio a leste e abra o cofre'], ['rafa', 'Leve os 3 cofres ao Rafa']] },
  s10: { title: 'Peixe para Todos', desc: 'A comida do acampamento está acabando. Marta pediu peixes frescos dos pontos de pesca da orla.', objs: [['pescar', 'Pesque 4 peixes num ponto de pesca'], ['marta', 'Leve os peixes para Marta']] },
  s11: { title: 'Mergulhador', desc: 'Bruno quer saber se os aliens estão usando os navios afundados como ninho. Mergulhe e confira cada um.', objs: [['w1', 'Mergulhe até o naufrágio a oeste'], ['w2', 'Mergulhe até o naufrágio do meio'], ['w3', 'Mergulhe até o naufrágio a leste'], ['bruno', 'Conte ao Bruno o que viu']] },
  s7: { title: 'Os Túneis', desc: 'Rafa captou vozes vindas dos túneis do metrô, embaixo do acampamento.', objs: [['metro', 'Desça ao metrô pela entrada da Estação Aurora'], ['caverna', 'Encontre os sobreviventes na caverna no fim do túnel']] },
  ...STORY_MISSIONS, ...QUEST_MISSIONS,
};
const CHAIN = ['m1', 'm2', 'mn', 'm3', 'mc', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'mt', 'm10'];

export class Missions {
  constructor(ctx) {
    this.c = ctx; // { world, ship, levels, inv, npcs, aliens, combat, loot, player, fx, plan, ui }
    this.st = {}; this.track = 'm1'; this.timer = null; this.charges = []; this.defense = null; this.ending = null; this.flags = {};
    this.cocoons = []; this.story = new Story(this);
    this.reset();
  }
  reset() {
    this.st = {}; for (const k in MISSIONS) this.st[k] = { status: 'locked', done: {}, n: {} };
    this.track = 'm1'; this.timer = null; this.charges = []; this.defense = null; this.ending = null; this.flags = {};
  }
  def(id) { return MISSIONS[id]; }
  start(id, silent = false) {
    const s = this.st[id]; if (s.status !== 'locked') return;
    s.status = 'active'; this.quests?.onStart(id); if (MISSIONS[id].main || !this.st[this.track] || this.st[this.track].status !== 'active') this.track = id;
    if (!silent) { Bus.banner(MISSIONS[id].title, MISSIONS[id].main ? 'Nova missão principal' : 'Nova missão secundária'); Audio.play('mission'); }
  }
  isActive(id) { return this.st[id]?.status === 'active'; }
  isDone(id) { return this.st[id]?.status === 'done'; }
  done(id, obj) { return !!this.st[id]?.done[obj]; }
  complete(id, obj, silent = false) {
    const s = this.st[id]; if (s.status !== 'active' || s.done[obj]) return;
    s.done[obj] = true;
    const txt = MISSIONS[id].objs.find((o) => o[0] === obj)?.[1];
    if (!silent && txt) { Bus.notify('✔ ' + txt, 'obj'); Audio.play('objective'); }
    if (MISSIONS[id].objs.every((o) => s.done[o[0]])) this.finish(id);
  }
  // próxima missão principal: a primeira da fila que ainda não começou (a m9 começa sozinha depois da explosão da nave)
  nextMain(id) {
    if (!MISSIONS[id].main || id === 'm8') return null; const S = this.st;
    if (CHAIN.some((k) => k !== 'mn' && S[k].status === 'active')) return null;
    const nx = CHAIN.find((k) => S[k].status === 'locked'); if (!nx) return null;
    return nx === 'm7' && S.mn.status === 'active' ? null : nx; // sem a Sofia, do navio, a Fênix não voa
  }
  finish(id) {
    const s = this.st[id]; s.status = 'done';
    if (this.quests) this.quests.finish(id); else Bus.banner(MISSIONS[id].title, 'Missão concluída'); Audio.play('mission');
    const next = this.nextMain(id), wait = this.quests && MISSIONS[id].main ? 6600 : 2800;
    if (this.track === id) this.track = null; const had = this.track;
    if (HELPERS.includes(id)) setTimeout(() => Bus.notify('Isso ajuda na missão grande: ' + MISSIONS[id].helps, 'ok'), 1600);
    if (next) { this.start(next, true); this.track = next; setTimeout(() => { Bus.banner(MISSIONS[next].title, 'Nova missão principal'); Audio.play('mission'); }, wait); }
    void had; if (id === 'm2') this.start('s6', true);
    if (next === 'm3') setTimeout(() => { Bus.radio('Rafa', 'Você salvou todo mundo! E tem mais: com o rádio do navio eu peguei um sinal fraco do exército. Se eu consertar a Torre de Rádio, a gente fala com eles. Vem aqui que eu te explico!', 8); }, 5200);
    if (id === 'm6' && this.st.mn.status === 'active') { this.track = 'mn'; setTimeout(() => Bus.radio('Rafa', 'O escudo caiu! Só que quem sabe consertar a nave Fênix é a Sofia, e ela ainda está presa no navio Esperança. Salve o pessoal do navio primeiro!', 8), 3500); }
    if (next === 'm7') setTimeout(() => { Bus.radio('Rafa', 'O escudo caiu! Agora, a nave-mãe: ela está lá em cima, no espaço. A única coisa que voa até lá é a Fênix: uma nave alienígena que a Força Aérea capturou. Ela caiu na Base Aérea. Os aliens não vão desconfiar de uma nave deles!', 8); setTimeout(() => Bus.radio('Rafa', 'Ela está quebrada. Falta o motor, o computador de navegação e a célula de combustível. Ache as peças e conserte!', 6), 7500); }, 3500);
    if (!this.track) this.track = Object.keys(this.st).find((k) => this.st[k].status === 'active') || null;
    G.save?.('auto');
  }
  // o que vem no anzol
  fishCatch(f) {
    const r = Math.random(); let id, n = 1, msg;
    if (r < 0.5) { id = 'peixe'; msg = 'Você pescou um peixe!'; }
    else if (r < 0.68) { id = 'peixe_grande'; msg = 'Você pescou um PEIXE GRANDE!'; }
    else if (r < 0.8) { id = 'eletronicos'; msg = 'Veio um rádio velho enroscado no anzol. Dá para tirar peças.'; }
    else if (r < 0.9) { id = Math.random() < 0.5 ? 'leve' : 'cartucho'; n = 8 + Math.floor(Math.random() * 10); msg = 'Você puxou uma bolsa afundada com munição!'; }
    else if (r < 0.96) { id = 'joia'; msg = 'Um relógio de ouro preso no anzol!'; }
    else { id = 'cristal'; msg = 'Um cristal alienígena brilhando no fundo do mar!'; }
    this.give(id, n); Bus.toast(msg); Audio.play('splash', { pos: this.c.player.p, vol: 0.7 });
  }
  fishCount() { return this.c.inv.count('peixe') + this.c.inv.count('peixe_grande'); }
  give(id, n = 1, r) { const e = { id, n }; if (r !== undefined) e.r = r; if (magSize({ id, r })) e.mag = magSize({ id, r }); const left = this.c.inv.add(e); if (left) this.c.loot.dropItems(this.c.player.p.clone(), [{ ...e, n: left }], this.c.player.level); Bus.notify('Recebeu: ' + (itemDef(id)?.name || id) + (n > 1 ? ' ×' + n : ''), 'item', r); }
  // ---------- eventos ----------
  onEvent(type, d) {
    const S = this.st; this.story.onEvent(type, d); this.quests?.onEvent(type, d);
    if (type === 'open') {
      if (d.id === 'inicio') this.complete('m1', 'equip');
      if (d.id === 'peca1') this.complete('m3', 'p1'); if (d.id === 'peca2') this.complete('m3', 'p2'); if (d.id === 'peca3') this.complete('m3', 'p3');
      if (d.id === 'coronel') this.complete('m4', 'cartao');
      if (d.id === 'ogiva') { this.complete('m5', 'ogiva'); this.bunkerAlarm(); }
      if (d.id === 'remedios') { if (S.s1.status === 'locked') this.start('s1', true); this.complete('s1', 'farm'); }
      if (d.id === 'diario') { if (S.s8.status === 'locked') this.start('s8', true); this.complete('s8', 'barco'); }
      for (const k of [1, 2, 3]) if (d.id === 'tesouro' + k) { if (S.s9.status === 'locked') this.start('s9', true); this.complete('s9', 't' + k); }
      for (const k of [1, 2, 3]) if (d.id === 'carga' + k) { if (S.s5.status === 'locked') this.start('s5', true); this.complete('s5', 'c' + k); }
    }
    if (type === 'kill' && S.s3.status === 'active') {
      S.s3.n.kills = (S.s3.n.kills || 0) + 1; if (S.s3.n.kills >= 15) this.complete('s3', 'k15');
      if (d.species === 'colosso') this.complete('s3', 'col');
    }
    if (type === 'portal') {
      if (d.id === 'porao_sair') this.complete('m1', 'sair');
      if (d.id === 'metro_entrar') { if (S.s7.status === 'locked') this.start('s7', true); this.complete('s7', 'metro'); }
    }
  }
  bunkerAlarm() {
    const b = this.c.plan.special.bunker; const A = this.c.aliens;
    Bus.radio('Você', 'Alarme! Eles estão vindo. Preciso sair daqui!', 4); Audio.play('alert');
    for (const [dx, dz, sp] of [[60, 20, ['sentinela', 'sentinela', 'rastejador']], [-50, 40, ['rastejador', 'rastejador', 'rastejador', 'rastejador']], [10, 70, ['cuspidor', 'sentinela']]]) A.wave(sp, b.x + dx, b.z + dz);
    this.flags.bunkerAlarm = true;
  }
  // ---------- atualização ----------
  update(dt) {
    const P = this.c.player, S = this.st;
    if (S.m1.status === 'active' && S.m1.done.sair && !P.level && Math.hypot(P.p.x - POI.camp.x, P.p.z - POI.camp.z) < 40) this.complete('m1', 'camp');
    if (S.m4.status === 'active' && !P.level && Math.hypot(P.p.x - POI.hospital.x, P.p.z - POI.hospital.z) < 45) this.complete('m4', 'hosp');
    if (S.s10.status === 'active' && !S.s10.done.pescar && this.fishCount() >= 4) this.complete('s10', 'pescar');
    if (S.s11.status === 'active' && P.under) (this.c.plan.wrecks || []).forEach((w, k) => { if (!S.s11.done['w' + (k + 1)] && Math.hypot(P.p.x - w.x, P.p.z - w.z) < 12) { this.complete('s11', 'w' + (k + 1)); Bus.toast(['Só peixes e algas por aqui.', 'Tem marcas de garras no casco... mas nenhum ninho.', 'Achei ovos alienígenas presos no casco!'][k]); } });
    if (S.m5.status === 'active' && S.m5.done.ogiva && !S.m5.done.fuga) { const b = this.c.plan.special.bunker; if (Math.hypot(P.p.x - b.x, P.p.z - b.z) > 120) this.complete('m5', 'fuga'); }
    if (S.m7.status === 'active') {
      const f = this.c.plan.special.fenix; if (f && !P.level && Math.hypot(P.p.x - f.x, P.p.z - f.z) < 30) this.complete('m7', 'achar');
      if (!S.m7.done.consertar) for (const [o, it] of [['motor', 'motor_fenix'], ['nav', 'nav_fenix'], ['comb', 'celula_fenix']]) if (this.c.inv.count(it)) this.complete('m7', o);
    }
    if (S.m6.status === 'active') { this.c.ship.gens.forEach((g, k) => { if (!g.alive) this.complete('m6', 'g' + (k + 1)); }); }
    if (S.s6.status === 'active') { const n = ['sobrevivente1', 'sobrevivente2', 'sobrevivente3', 'sobrevivente4'].filter((id) => this.c.npcs.get(id)?.loc !== 'home').length; S.s6.n.sv = n; if (n >= 4) this.complete('s6', 'sv'); }
    // cargas de demolição plantadas
    for (let i = this.charges.length - 1; i >= 0; i--) {
      const c = this.charges[i]; c.t -= dt; c.mesh.material.emissiveIntensity = Math.sin(c.t * (c.t < 3 ? 20 : 8)) > 0 ? 3 : 0.2;
      if (Math.floor(c.t * 2) !== Math.floor((c.t + dt) * 2)) Audio.play('beep', { pos: c.mesh.position, vol: 0.6 });
      if (c.t <= 0) { this.c.combat.explode(c.mesh.position.clone(), 8, 200, 'player', 'sua carga de demolição'); this.c.ship.destroyGenerator(c.k); this.c.scene.remove(c.mesh); this.charges.splice(i, 1); }
    }
    // defesa da torre
    if (this.defense) {
      const d = this.defense; if (!d.stop) d.t -= dt; d.wave -= dt;
      G.timerText = d.stop ? 'Transmissor parado! Conserte!' : 'Transmissão: ' + Math.ceil(d.t) + ' s';
      if (d.wave <= 0 && d.t > 8) { d.wave = 11; const a = Math.random() * 6.28; const sp = [['rastejador', 'rastejador', 'rastejador'], ['sentinela', 'sentinela'], ['cuspidor', 'rastejador', 'rastejador'], ['espectro', 'rastejador']][d.n++ % 4]; this.c.aliens.wave(sp, d.x + Math.cos(a) * 55, d.z + Math.sin(a) * 55); }
      if (d.t <= 0) {
        this.defense = null; G.timerText = null; this.complete('m3', 'defender');
        const msg = [['Coronel Barros (gravação)', 'Aqui é o Coronel Barros, Base Delta. Se alguém ouvir isto... ativamos o Protocolo Ômega.', 6], ['Coronel Barros (gravação)', 'Uma ogiva nuclear tática está guardada no Bunker 7, no Distrito Industrial. Meu cartão de acesso abre a porta.', 7], ['Coronel Barros (gravação)', 'Estou levando os feridos para o Hospital Santa Luz. Se eu não sair de lá... o cartão estará comigo.', 7], ['Coronel Barros (gravação)', 'E mais uma coisa, muito importante: a ogiva... a nave não é o que... (chiado)', 5]];
        let t = 0; for (const m of msg) { setTimeout(() => Bus.radio(m[0], m[1], m[2]), t * 1000); t += m[2]; }
        setTimeout(() => { if (this.isActive('mc')) Bus.radio('Rafa', 'Soldado... eles rastrearam o sinal. Estão descendo TODOS para cá, para a Estação Aurora! Volta! Volta AGORA!', 8); }, (t + 0.5) * 1000);
      }
    }
    this.story.update(dt); this.quests?.update(dt);
    // fim de jogo: cronômetro da ogiva
    if (this.ending) this.updateEnding(dt);
  }
  // ---------- pontos de interação de missão ----------
  interactables(P) {
    const out = []; const S = this.st; const sp = this.c.plan.special; const inv = this.c.inv;
    if (this.c.props) out.push(...this.c.props.interactables(P));
    if (this.c.puzzles) out.push(...this.c.puzzles.interactables(P));
    if (this.c.play) out.push(...this.c.play.interactables(P)); if (this.c.fair) out.push(...this.c.fair.interactables(P));
    if (this.c.war) out.push(...this.c.war.interactables(P));
    out.push(...this.story.interactables(P));
    const stash = { id: 'stash', r: 2.4, label: 'Abrir o baú (guardar itens)', action: () => this.c.ui.openStash() };
    if (P.level === 'basement' && this.c.levels?.stashPoint) out.push({ ...stash, ...this.c.levels.stashPoint });
    if (!P.level) for (const st of (sp.stashes || [sp.stash])) if (st) out.push({ ...stash, x: st.x, z: st.z });
    if (!P.level && P.mode === 'walk') for (const f of this.c.plan.fishSpots || []) out.push({ id: 'pesca', x: f.x, z: f.z, y: 0.2, r: 1.9, label: 'Pescar (segure E)', hold: 5, fish: f, action: () => this.fishCatch(f) });
    if (!P.level) {
      if (S.m3.status === 'active' && S.m3.done.entregar && !S.m3.done.torre && sp.radioPanel) out.push({ id: 'torre', x: sp.radioPanel.x, z: sp.radioPanel.z, r: 3, label: 'Ativar o transmissor da torre', hold: 1.5, action: () => this.startDefense() });
      const door = this.c.world.doors.bunker;
      if (door && !door.open && sp.bunker) out.push({ id: 'bunker', x: sp.bunker.x, z: sp.bunker.z + 9.6, r: 3.2, label: inv.count('cartao') ? 'Usar o cartão do coronel na porta' : 'Porta do Bunker 7 (precisa de cartão de acesso)', hold: inv.count('cartao') ? 1.2 : 0, disabled: !inv.count('cartao'), action: () => { door.unlock(); Audio.play('beep'); Audio.play('open', { pos: P.p }); this.complete('m5', 'porta'); Bus.notify('Porta do Bunker 7 aberta', 'ok'); } });
      for (const g of this.c.ship.gens) {
        if (!g.alive || this.charges.some((c) => c.k === g.k)) continue;
        out.push({ id: 'gen' + g.k, x: g.x, z: g.z, r: 9.5, label: inv.count('carga_demolicao') ? 'Plantar carga de demolição' : 'Gerador do escudo (atire ou use explosivos)', hold: inv.count('carga_demolicao') ? 2 : 0, disabled: !inv.count('carga_demolicao'), action: () => this.plantCharge(g, P) });
      }
      const fx = sp.fenix;
      if (fx && S.m7.status === 'active' && S.m7.done.achar) {
        const has = ['motor_fenix', 'nav_fenix', 'celula_fenix'].filter((k) => inv.count(k)).length;
        if (this.quests?.fix) { /* a Sofia está consertando */ } else if (!S.m7.done.consertar) out.push({ id: 'consertar', x: fx.x, z: fx.z, r: 19, label: has >= 3 ? 'Consertar a Fênix' : 'Fênix quebrada (peças: ' + has + '/3)', hold: has >= 3 ? 5 : 0, disabled: has < 3, action: () => (this.quests ? this.quests.startFix() : this.repairFenix()) });
        else if (!S.m7.done.decolar) out.push({ id: 'decolar', x: fx.x, z: fx.z, r: 19, label: inv.count('ogiva') ? 'Decolar rumo à nave-mãe' : 'Decolar (pegue a Ogiva Ômega antes!)', hold: inv.count('ogiva') ? 1.5 : 0, disabled: !inv.count('ogiva'), action: () => this.launchFenix() });
      }
      if (fx && S.m8.status === 'active' && !S.m8.done.plantar) out.push({ id: 'decolar', x: fx.x, z: fx.z, r: 19, label: inv.count('ogiva') ? 'Voltar para a nave-mãe na Fênix' : 'Fênix (pegue a Ogiva Ômega antes!)', hold: inv.count('ogiva') ? 1.5 : 0, disabled: !inv.count('ogiva'), action: () => this.launchFenix() });
      for (const c of this.cocoons) if (c.alive) { /* casulos são alvos de tiro */ }
    } else if (P.level === 'espaco' || P.level === 'naveaberta') {
      if (this.c.space) out.push(...this.c.space.interactables(P));
    } else if (P.level === 'ship') {
      const pp = this.c.ship.plantPoint;
      if (S.m8.status === 'active' && !S.m8.done.plantar) out.push({ id: 'plantar', x: pp.x, y: pp.y, z: pp.z, r: 3, label: this.quests?.guardAlive() ? 'O Guardião protege o reator' : 'Plantar a Ogiva Ômega no reator', disabled: !!this.quests?.guardAlive(), hold: 4, action: () => this.plantBomb() });
      const pad = this.c.ship.pad;
      if (S.m8.done.plantar && !S.m8.done.fugir) out.push({ id: 'fugir', x: pad.x, y: pad.y, z: pad.z, r: 4, label: 'Fugir na Fênix!', hold: 0.6, action: () => this.jump() });
    }
    return out;
  }
  startDefense() {
    const sp = this.c.plan.special.radioPanel;
    this.complete('m3', 'torre'); this.defense = { t: 50, wave: 2, n: 0, x: sp.x, z: sp.z };
    Bus.radio('Rafa', 'Transmissor ligado! Segure eles aí por um minuto enquanto eu varro as frequências!', 5);
    Audio.play('alert');
  }
  plantCharge(g, P) {
    if (!this.c.inv.remove('carga_demolicao', 1)) return;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.3), new THREE.MeshStandardMaterial({ color: 0x4a4030, emissive: 0xff2200, emissiveIntensity: 1 }));
    const dx = P.p.x - g.x, dz = P.p.z - g.z, L = Math.hypot(dx, dz) || 1;
    m.position.set(g.x + dx / L * 3.4, 1.4, g.z + dz / L * 3.4); this.c.scene.add(m);
    this.charges.push({ k: g.k, t: 10, mesh: m });
    Bus.hint('Carga plantada! Corra — explosão em 10 segundos.', 4); Audio.play('beep');
  }
  // ---------- final ----------
  repairFenix() {
    for (const k of ['motor_fenix', 'nav_fenix', 'celula_fenix']) this.c.inv.remove(k, 1);
    this.complete('m7', 'consertar'); Audio.play('objective');
    Bus.radio('Você', 'Motor no lugar, navegação ligada, célula carregada. A Fênix está pronta para voar!', 5);
  }
  launchFenix(dock = false) {
    const ship = this.c.ship, P = this.c.player; this.quests?.sendHome();
    if (this.st.m7.status === 'active') this.complete('m7', 'decolar');
    if (!dock && this.c.space) { Bus.banner('Decolagem', 'A Fênix sobe para a órbita'); Audio.play('explosion', { vol: 0.5 }); this.c.fade(() => this.c.space.launch()); return; }
    if (!dock) { Bus.banner('Decolagem', 'A Fênix sobe rumo à nave-mãe no espaço'); Audio.play('explosion', { vol: 0.5 }); }
    this.c.fade(() => {
      this.c.space?.stop();
      this.c.setLevel('ship'); P.place(ship.pad.x, ship.pad.y + 0.35, ship.pad.z - 3, 0, 'ship');
      if (!this.c.coop?.at('ship')) for (const s of ship.intSpawns) this.c.aliens.wave(s.species, s.x, s.z, { level: 'ship', y: INT_Y });
      Bus.radio('Você', 'Atraquei a Fênix no hangar da nave-mãe. O reator fica no fim do corredor.', 5);
    });
  }
  plantBomb() {
    if (!this.c.inv.count('ogiva')) { Bus.toast('Você não está com a ogiva!'); return; }
    this.c.inv.remove('ogiva', 1); this.complete('m8', 'plantar');
    this.ending = { t: 120, phase: 'run' };
    Bus.radio('Ogiva Ômega', 'Detonação armada. Dois minutos.', 4); Audio.play('alert');
    const ship = this.c.ship;
    for (const s of ship.intSpawns.slice(0, 3)) this.c.aliens.wave(s.species, s.x, s.z, { level: 'ship', y: INT_Y });
  }
  jump() {
    const P = this.c.player; this.complete('m8', 'fugir');
    this.ending.phase = 'flight'; G.timerText = null;
    Bus.banner('Fuga', 'A Fênix se solta do hangar e mergulha de volta para a cidade');
    this.c.fade(() => {
      this.c.setLevel(null); const f = this.c.plan.special.fenix || { x: 30, z: 120 };
      P.place(f.x + 6, this.c.world.groundBase(f.x + 6, f.z + 6), f.z + 6, Math.PI, null);
      this.ending.phase = 'boom'; this.complete('m8', 'pousar'); this.c.shipExplosion();
    }, true);
  }
  updateEnding(dt) {
    const e = this.ending, P = this.c.player;
    if (e.phase === 'run') {
      e.t -= dt; G.timerText = 'Detonação: ' + Math.max(0, Math.ceil(e.t)) + ' s';
      if (e.t <= 0) { Bus.radio('Sofia', 'Segura firme! Eu piloto a Fênix daqui de baixo e vou te buscar!', 5); this.jump(); } // ninguém fica para trás
    } else if (e.phase === 'fall') {
      e.t -= dt; G.timerText = 'Detonação: ' + Math.max(0, Math.ceil(e.t)) + ' s';
      if (P.mode !== 'para' && !P.onGround && P.heightAbove() < 28 && P.vel.y < -8) { P.mode = 'para'; P.chute = true; P.chuteMesh.visible = true; Bus.hint('Paraquedas aberto automaticamente.', 3); }
      if (P.onGround || e.t <= 0) { e.phase = 'boom'; G.timerText = null; this.complete('m8', 'pousar'); this.c.shipExplosion(); }
    }
  }
  // ---------- objetivo rastreado e marcador ----------
  tracked() {
    const id = this.track; if (!id || !this.st[id] || this.st[id].status !== 'active') return null;
    const s = this.st[id]; const objs = MISSIONS[id].objs.map((o) => ({ id: o[0], text: this.objText(id, o), done: !!s.done[o[0]] }));
    return { id, title: MISSIONS[id].title, objs: this.visibleObjs(id, objs), bonus: this.quests?.bonus(id) };
  }
  visibleObjs(id, objs) {
    // objetivos sequenciais: mostra os concluídos + o próximo (peças e geradores aparecem juntos)
    const grp = { m3: ['p1', 'p2', 'p3'], m6: ['g1', 'g2', 'g3'], m7: ['motor', 'nav', 'comb'], s5: ['c1', 'c2', 'c3'], s9: ['t1', 't2', 't3'], s11: ['w1', 'w2', 'w3'], mn: ['ze', 'coz', 'gerador'], sl: ['rubra', 'geada', 'casca'], m10: ['sv1', 'sv2', 'sv3'], mt: ['mem', 'otavio', 'bia', 'waldir', 'vera'] }[id] || [];
    const out = []; let open = false;
    for (const o of objs) { if (o.done) { out.push(o); continue; } if (!open || grp.includes(o.id) && out.some((x) => grp.includes(x.id) && !x.done)) { out.push(o); open = true; } }
    return out;
  }
  objText(id, o) {
    const s = this.st[id]; const st = this.story.objText(id, o[0], o[1]) || this.quests?.objText(id, o[0], o[1]); if (st) return st;
    if (id === 's3' && o[0] === 'k15') return o[1] + ' (' + Math.min(15, s.n.kills || 0) + '/15)';
    if (id === 's10' && o[0] === 'pescar') return o[1] + ' (' + Math.min(4, this.fishCount()) + '/4)';
    if (id === 's9' && o[0] === 'rafa') return o[1] + ' (' + this.c.inv.count('cofre') + '/3)';
    if (id === 's6' && o[0] === 'sv') return o[1] + ' (' + (s.n.sv || 0) + '/4)';
    if (id === 's4' && o[0] === 'casulos') return o[1] + ' (' + this.cocoons.filter((c) => !c.alive).length + '/4)';
    return o[1];
  }
  marker() {
    const t = this.tracked(); if (!t) return null;
    const obj = t.objs.find((o) => !o.done); if (!obj) return null;
    const sp = this.c.plan.special, L = this.c.loot.byId, npc = (id) => { const n = this.c.npcs.get(id); return n ? { x: n.p.x, z: n.p.z, level: n.level, y: n.p.y } : null; }, cont = (id) => { const c = L.get(id); return c ? { x: c.x, z: c.z, level: c.level || null, y: c.y } : null; };
    const m = {
      m1: { equip: cont('inicio'), sair: this.c.levels.stairBase && { ...this.c.levels.stairBase, level: 'basement' }, camp: { x: POI.camp.x, z: POI.camp.z } },
      m2: { marta: npc('marta'), rafa: npc('rafa') },
      m3: { p1: cont('peca1'), p2: cont('peca2'), p3: cont('peca3'), entregar: npc('rafa'), torre: sp.radioPanel, defender: sp.radioPanel },
      m4: { hosp: POI.hospital, vieira: npc('vieira'), cartao: cont('coronel') },
      m5: { porta: sp.bunker && { x: sp.bunker.x, z: sp.bunker.z + 10 }, ogiva: cont('ogiva'), fuga: null, voltar: npc('marta') },
      m6: { bruno: npc('bruno'), g1: this.genPos(0), g2: this.genPos(1), g3: this.genPos(2) },
      m7: { achar: sp.fenix, motor: cont('fenix1'), nav: cont('fenix2'), comb: cont('fenix3'), consertar: sp.fenix, decolar: sp.fenix },
      m8: { plantar: { ...this.c.ship.plantPoint, level: 'ship' }, fugir: { ...this.c.ship.pad, level: 'ship' }, pousar: null },
      s1: { farm: cont('remedios'), caio: npc('caio') }, s2: { lia: npc('lia'), joana: npc('joana') }, s3: { k15: null, col: null, bruno: npc('bruno') },
      s4: { casulos: sp.nest && { x: POI.park.x, z: POI.park.z + 20 }, caio: npc('caio') }, s5: { c1: cont('carga1'), c2: cont('carga2'), c3: cont('carga3'), tonico: npc('tonico') },
      s8: { barco: sp.estrela, tonico: npc('tonico') }, s9: { t1: cont('tesouro1'), t2: cont('tesouro2'), t3: cont('tesouro3'), rafa: npc('rafa') },
      s10: { pescar: this.nearestFishSpot(), marta: npc('marta') }, s11: { w1: this.c.plan.wrecks?.[0], w2: this.c.plan.wrecks?.[1], w3: this.c.plan.wrecks?.[2], bruno: npc('bruno') },
      s6: { sv: this.nearestSurvivor(), marta: npc('marta') }, s7: { metro: this.c.levels.portals.find((p) => p.id === 'metro_entrar'), caverna: npc('tuca') },
    }[t.id]?.[obj.id] || this.story.marker(t.id, obj.id) || this.quests?.marker(t.id, obj.id);
    if (!m) return null;
    return { x: m.x, z: m.z, y: m.y, level: m.level ?? null, label: obj.text };
  }
  nearestFishSpot() { const P = this.c.player; let b = null, bd = 1e9; for (const f of this.c.plan.fishSpots || []) { const d = Math.hypot(f.x - P.p.x, f.z - P.p.z); if (d < bd) { bd = d; b = f; } } return b; }
  genPos(k) { const g = this.c.ship.gens[k]; return g && g.alive ? { x: g.x, z: g.z } : null; }
  nearestSurvivor() { const P = this.c.player; let best = null, bd = 1e9; for (const id of ['sobrevivente1', 'sobrevivente2', 'sobrevivente3', 'sobrevivente4']) { const n = this.c.npcs.get(id); if (!n || n.loc !== 'home') continue; const d = n.p.distanceTo(P.p); if (d < bd) { bd = d; best = { x: n.p.x, z: n.p.z }; } } return best; }
  // ---------- casulos do ninho ----------
  buildCocoons() {
    const sp = this.c.plan.special; if (!sp.nest) return;
    const mat = new THREE.MeshStandardMaterial({ color: 0x5a4a6a, emissive: 0x9a40ff, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.1 });
    const geo = new THREE.SphereGeometry(0.9, 16, 12); geo.scale(1, 1.5, 1);
    sp.nest.forEach((n, i) => {
      const m = new THREE.Mesh(geo, mat.clone()); const y = this.c.world.groundBase(n.x, n.z) + 1.1; m.position.set(n.x, y, n.z); m.castShadow = true; this.c.scene.add(m);
      const c = { id: 'casulo' + i, pos: m.position, r: 1.2, hp: 160, alive: true, mesh: m };
      c.hit = (d) => { if (!c.alive) return; c.hp -= d; m.material.emissiveIntensity = 2.5; setTimeout(() => { if (c.alive) m.material.emissiveIntensity = 0.6; }, 120); if (c.hp <= 0) this.killCocoon(c); };
      this.cocoons.push(c); this.c.combat.targets.push(c);
    });
  }
  killCocoon(c, silent = false) {
    c.alive = false; c.mesh.visible = false;
    if (!silent) { this.c.fx.acidSplash(c.pos); Audio.play('alienDeath', { pos: c.pos }); }
    if (this.st.s4.status === 'locked' && !silent) this.start('s4', true);
    if (this.cocoons.every((x) => !x.alive) && !silent) { this.complete('s4', 'casulos'); this.give('amostra'); }
  }
  // ---------- diálogos ----------
  // retorna { text, opts: [{ t, next?, act? }] }
  dialogue(n, P) {
    const S = this.st, inv = this.c.inv, npcs = this.c.npcs, M = this;
    const say = (text, opts) => ({ text, opts: opts.filter(Boolean) });
    const bye = { t: 'Até mais.' };
    const recruit = (n2) => n2.def.recruit && n2.loc !== 'party' ? { t: 'Venha comigo. Preciso de ajuda lá fora.', act: () => { if (!npcs.canRecruit()) return say('Seu grupo já está cheio (máximo de 4 aliados). Dispense alguém primeiro.', [bye]); npcs.setLoc(n2.id, 'party'); Bus.notify(n2.name + ' entrou no seu grupo', 'ok'); return say(n2.id === 'nilza' ? 'Vou cuidar de você quando se ferir. Vamos.' : n2.id === 'tuca' ? 'Faz tempo que eu quero acertar uns desses bichos. Vamos.' : 'Estou com você. Eu cubro sua retaguarda.', [bye]); } } : null;
    const dismiss = (n2) => n2.loc === 'party' ? { t: 'Volte para o acampamento e descanse.', act: () => { npcs.setLoc(n2.id, 'camp'); Bus.notify(n2.name + ' saiu do grupo e foi para o acampamento', 'ok'); return say('Certo. Me chame se precisar.', [bye]); } } : null;
    if (!this._st && this.quests) { const r = this.quests.talk(n); if (r) return r; const x = this.quests.extra(n); if (x.length) { const q = this.quests; this.quests = null; try { const base = this.dialogue(n, P); return { ...base, opts: [...x, ...(base.opts || [])] }; } finally { this.quests = q; } } }
    if (!this._st) { const r = this.story.dialogue(n, P); if (r && r.text) return r; if (r && r.extra) { this._st = 1; try { const base = this.dialogue(n, P); return { ...base, opts: [...r.extra, ...base.opts] }; } finally { this._st = 0; } } }
    switch (n.id) {
      case 'marta': {
        if (S.m2.status === 'active' && !S.m2.done.marta) return say('Você... é da Base Delta? Achei que não tinha sobrado ninguém. Eu sou Marta. A gente segura este acampamento desde a queda.', [
          { t: 'Sou da elite. Fui treinado para defender esta cidade.', act: () => { M.complete('m2', 'marta'); return say('Então chegou tarde para a cidade, mas não para a gente. O Rafa acha que consegue falar com o exército pelo rádio. Fale com ele, perto da mesa de rádio.', [bye]); } },
          { t: 'O que aconteceu aqui?', next: say('Eles vieram do céu há doze dias. A nave-mãe parou sobre o Centro e abriu fogo. Em uma noite, o Centro virou uma cratera. Quem sobrou se esconde.', [{ t: 'Entendi. E agora?', act: () => { M.complete('m2', 'marta'); return say('Agora a gente sobrevive. E se o Rafa conseguir o rádio, talvez revide. Vá falar com ele.', [bye]); } }]) },
        ]);
        if (S.m5.status === 'active' && S.m5.done.ogiva && !S.m5.done.voltar) return say('Isso é... uma ogiva nuclear? O Coronel Barros sabia o que fazia. Mas a nave tem um escudo. Nada passa por ele.', [
          { t: 'Então eu derrubo o escudo.', act: () => { M.complete('m5', 'voltar'); return say('O Bruno trabalhou com demolição no exército. Se alguém sabe derrubar coisa grande, é ele.', [bye]); } },
        ]);
        if (S.s6.status === 'active' && S.s6.done.sv && !S.s6.done.marta) return say('Os quatro chegaram! Dona Célia já está cozinhando para todo mundo. Você trouxe esperança de volta, soldado.', [
          { t: 'Eles merecem uma chance.', act: () => { M.complete('s6', 'marta'); M.give('armadura_pesada', 1, 1); return say('Fique com esta armadura. Era do meu irmão. Ele ia querer que alguém como você usasse.', [bye]); } },
        ]);
        if (S.s10.status === 'active' && S.s10.done.pescar && !S.s10.done.marta && this.fishCount() >= 4) return say('Peixe fresco! Hoje ninguém dorme com fome. Obrigada, soldado.', [{ t: 'Bom apetite para todos.', act: () => { let left = 4; for (const id of ['peixe', 'peixe_grande']) { const k = Math.min(left, inv.count(id)); if (k) inv.remove(id, k); left -= k; } M.complete('s10', 'marta'); M.give('kit', 2); M.give('granada', 2); return say('Leve isto para a sua próxima saída.', [bye]); } }]);
        return say(this.martaLine(), [
          S.s6.status === 'locked' && S.m2.status === 'done' ? { t: 'Tem mais gente escondida pela cidade?', act: () => { M.start('s6'); return say('O rádio pegou pedidos de socorro de quatro lugares. Gente escondida em abrigos improvisados. Traga todos para cá.', [bye]); } } : null,
          S.s10.status === 'locked' && S.m2.status === 'done' ? { t: 'Posso ajudar com a comida?', act: () => { M.start('s10'); return say('Pode! Na orla tem pontos de pesca, uns píeres compridos com uma cabana na ponta. Segure E na beira e espere o peixe morder. Traga quatro peixes.', [bye]); } } : null,
          { t: 'Como está o acampamento?', next: say('Comida para poucos dias, remédio quase nenhum. Mas estamos vivos. Fale com o Dr. Caio e com o Seu Tonico se puder ajudar.', [bye]) },
          { t: 'Onde posso descansar?', next: say('Na fogueira, no meio do acampamento. Descansar passa o tempo e cuida dos seus ferimentos. E o jogo fica salvo.', [bye]) },
          bye,
        ]);
      }
      case 'rafa': {
        const PECAS = 'A Torre de Rádio ainda está de pé, lá no norte da Vila Esperança, mas o transmissor queimou. Preciso de três peças: uma no armário de evidências da Delegacia, uma na Loja de Eletrônicos do Centro, do outro lado da cratera, e uma no helicóptero militar que caiu.';
        if (S.m2.status === 'active' && S.m2.done.marta && !S.m2.done.rafa) {
          if (S.mn.status === 'done') return say('Você é o soldado que salvou o pessoal do navio! Eu sou o Rafa. ' + PECAS, [{ t: 'Deixa comigo.', act: () => { M.complete('m2', 'rafa'); return null; } }]);
          const vai = { t: 'Vou buscar todo mundo. Agora!', act: () => {
            M.complete('m2', 'rafa'); M.complete('mn', 'rafa', true); this.story.F.h2 = 1; if (S.h2.status === 'locked') M.start('h2', true); M.track = 'mn';
            M.give('smg', 1, 0); M.give('leve', 90); M.give('kit', 1);
            return say('Então leva isto: uma submetralhadora e munição. Tem uma lancha do lado do píer, na praia aqui em frente. Se você juntar 3 eletrônicos, eu monto uma isca de som que tira parte dos aliens do navio. Boa sorte, soldado. E corre!', [{ t: 'Segura firme, Esperança. Estou indo!', act: () => { this.story.shipScene(); return null; } }]);
          } };
          return say('Ei! Você é o soldado? Eu sou o Rafa, o do rádio. Espera... SILÊNCIO! Está entrando um sinal. (chiado) "...aqui é o navio Esperança... tem gente viva... eles estão no convés... SOCORRO!"', [
            { t: 'De onde está vindo isso?', next: say('Do MAR! O Esperança é um cargueiro gigante, parado perto da costa. A engenheira Sofia está presa lá dentro. Só ela sabe consertar a única nave nossa que chega até a nave-mãe. Se os aliens pegarem ela, acabou.', [vai]) },
            vai,
          ]);
        }
        if (S.m3.status === 'active' && !S.m3.done.entregar) {
          const n3 = inv.count('peca_radio');
          if (n3 >= 3) return say('Você conseguiu as três! Dá aqui... pronto, transmissor montado. Agora é com você: ligue o painel na Torre de Rádio e segure os aliens enquanto eu transmito.', [{ t: 'Vou para a torre.', act: () => { inv.remove('peca_radio', 3); M.complete('m3', 'entregar'); return null; } }]);
          if (!n3 && !this.flags.pecas) { this.flags.pecas = 1; return say(PECAS, [{ t: 'Pode contar comigo.' }, { t: 'Por que o rádio é tão importante?', next: say('No rádio do navio eu ouvi uma voz do exército. Se alguém lá ainda estiver vivo, pode ter um plano. Ou armas. Ou os dois.', [{ t: 'Certo. Vou buscar as peças.' }]) }]); }
          return say('Você tem ' + n3 + ' de 3 peças. A Delegacia fica ao norte daqui, a Loja de Eletrônicos no Centro, do outro lado da cratera, e o helicóptero caiu perto da cratera.', [bye]);
        }
        if (S.s9.status === 'active' && !S.s9.done.rafa && inv.count('cofre') >= 3) return say('Os três cofres! Deixa eu ver... (clique) Ouro, cristais e um mapa antigo. Metade é sua, combinado é combinado.', [{ t: 'Combinado.', act: () => { inv.remove('cofre', 3); M.complete('s9', 'rafa'); M.give('cristal', 5); M.give('joia', 2); M.give('kit', 1); return say('Se precisar de mais coisa do fundo do mar, já sabe onde me achar.', [bye]); } }]);
        return say('Sem novidades no rádio, só chiado. Às vezes acho que escuto vozes... vindas de baixo da terra.', [
          S.s9.status === 'locked' && S.m2.status === 'done' ? { t: 'Captou mais alguma coisa?', act: () => { M.start('s9'); return say('O rádio do porto ainda manda a posição de três naufrágios: um a oeste, um no meio e um a leste da orla. Cada um tem um cofre no fundo. Mergulhe, abra e traga os cofres. Cuidado com o ar!', [bye]); } } : null,
          S.s7.status === 'locked' ? { t: 'Vozes debaixo da terra?', act: () => { M.start('s7'); return say('A Estação Aurora tem um acesso ao metrô, aqui no acampamento. Os túneis vão longe. Se tiver gente lá embaixo, precisa de ajuda.', [bye]); } } : null,
          bye,
        ]);
      }
      case 'caio': {
        if (S.s1.status === 'active' && S.s1.done.farm && inv.count('remedios')) return say('Os remédios! Você não imagina quantas vidas isso salva. Tome, você merece mais do que eu posso dar.', [{ t: 'Fico feliz em ajudar.', act: () => { inv.remove('remedios', 1); M.complete('s1', 'caio'); M.give('kit', 2); M.give('colete_tatico', 1, 1); return null; } }]);
        if (S.s4.status === 'active' && S.s4.done.casulos && inv.count('amostra')) return say('Fascinante... e assustador. Com isto posso entender como eles se reproduzem. Leve este detector: ele mostra os aliens por perto.', [{ t: 'Obrigado, doutor.', act: () => { inv.remove('amostra', 1); M.complete('s4', 'caio'); M.give('detector', 1, 2); inv.sucata += 40; inv.changed(); return null; } }]);
        return say('Sou o Dr. Caio. Se estiver ferido, posso cuidar de você.', [
          { t: 'Pode cuidar dos meus ferimentos?', act: () => { P.heal(100); Audio.play('pickup'); return say('Pronto. Tente não levar tantos tiros.', [bye]); } },
          S.s1.status === 'locked' ? { t: 'Precisa de alguma coisa?', act: () => { M.start('s1'); return say('Remédios. Estamos sem nada. A Farmácia Popular, perto da orla, deve ter estoque nos fundos.', [bye]); } } : null,
          S.s4.status === 'locked' && (S.s1.status === 'done' || S.m3.status === 'done') ? { t: 'Notou algo estranho nos aliens?', act: () => { M.start('s4'); return say('Eles estão botando casulos no Parque da Cidade, ao norte. Se aquilo eclodir... Destrua os casulos e me traga uma amostra.', [bye]); } } : null,
          bye,
        ]);
      }
      case 'tonico': {
        if (S.s8.status === 'active' && inv.count('diario')) return say('O diário do Zé... (lê em silêncio) Ele escreveu que viu luzes caindo no mar e foi para o norte, para as ilhas. Talvez ainda esteja vivo. Obrigado, de verdade.', [{ t: 'Tomara que ele esteja bem.', act: () => { inv.remove('diario', 1); M.complete('s8', 'tonico'); M.give('reparo', 1); M.give('kit', 1); M.give('peixe_grande', 2); return say('Leve isto. E se um dia achar o Zé, diga que o irmão dele está esperando.', [bye]); } }]);
        if (S.s5.status === 'active' && inv.count('carga') >= 3) return say('Minhas cargas! Rapaz, você é uma bênção. A partir de agora, tudo mais barato para você.', [{ t: 'Negócio fechado.', act: () => { inv.remove('carga', 3); M.complete('s5', 'tonico'); inv.sucata += 90; inv.changed(); this.flags.discount = true; return null; } }]);
        const up = inv.canUpgrade();
        return say('Seu Tonico, às ordens. Eu compro, vendo e conserto. Sucata é a moeda agora.', [
          { t: 'Quero negociar.', act: () => { this.c.ui.openTrade(); return null; } },
          { t: up ? (up.max ? 'Minha armadura já está no máximo.' : 'Pode reforçar minha armadura? (' + this.costText(up.cost) + ')') : 'Pode reforçar uma armadura? (equipe uma primeiro)', act: () => { if (!up || up.max) return say(up ? 'Não dá para melhorar mais do que isso.' : 'Vista uma armadura ou colete e volte aqui.', [bye]); if (!up.ok) return say('Faltam materiais. Preciso de ' + this.costText(up.cost) + '.', [bye]); inv.upgrade(); Audio.play('reload'); return say('Pronto! Placas reforçadas. Nível ' + inv.equip.body.u + ' de 3.', [bye]); } },
          S.s8.status === 'locked' && S.s5.status !== 'locked' ? { t: 'Mais algum serviço?', act: () => { M.start('s8'); return say('Meu irmão Zé saiu para pescar na manhã da invasão. O barco dele, o Estrela do Mar, tem uma faixa azul. Se estiver boiando por aí, o diário de bordo fica na cabine.', [bye]); } } : null,
          S.s5.status === 'locked' ? { t: 'Algum serviço para mim?', act: () => { M.start('s5'); return say('Perdi três caixas de carga no Porto, quando fugimos. Os aliens tomaram tudo por lá. Traga as caixas e eu te pago bem.', [bye]); } } : null,
          bye,
        ]);
      }
      case 'joana': {
        if (S.s2.status === 'active' && S.s2.done.lia) return say('A Lia está aqui! Ela está viva! Eu... não tenho como agradecer. Leve isto. Era do meu marido.', [{ t: 'Cuide bem dela.', act: () => { M.complete('s2', 'joana'); M.give('visor_noturno', 1, 2); return null; } }]);
        if (S.s2.status === 'locked') return say('Por favor... minha filha, Lia. Ela estava na Escola Municipal quando os aliens chegaram. Eu não consegui voltar para buscá-la.', [{ t: 'Vou encontrá-la.', act: () => { M.start('s2'); return say('A escola fica no extremo norte da Vila Esperança. Por favor, traga minha menina.', [bye]); } }, { t: 'Agora não posso.', next: say('Eu entendo... mas não demore.', [bye]) }]);
        return say('Fico olhando para o norte o dia inteiro, esperando.', [bye]);
      }
      case 'lia': {
        if (n.loc === 'camp') return say('Obrigada por me salvar! A mamãe não para de me abraçar.', [bye]);
        return say('(soluçando) Você... não é um deles? Eu fiquei escondida aqui o tempo todo. A minha mãe... ela está viva?', [
          { t: 'Sua mãe está no acampamento da Estação Aurora. Vamos.', act: () => { if (S.s2.status === 'locked') M.start('s2', true); M.complete('s2', 'lia'); this.c.fade(() => npcs.setLoc('lia', 'camp')); return say('Eu conheço um caminho pelos fundos! Vou correndo!', [bye]); } },
        ]);
      }
      case 'bruno': {
        if (S.m6.status === 'active' && !S.m6.done.bruno) return say('Derrubar o escudo? Três geradores alimentam aquilo, em volta da cratera. Tome estas três cargas de demolição. Plante perto do gerador, segure E e corra.', [{ t: 'Pode deixar.', act: () => { M.give('carga_demolicao', 3); M.complete('m6', 'bruno'); return say('Dá para derrubar no tiro também, mas vai gastar muita munição. Granadas e o lança-granadas funcionam bem.', [bye]); } }]);
        if (S.s11.status === 'active' && S.s11.done.w1 && S.s11.done.w2 && S.s11.done.w3 && !S.s11.done.bruno) return say('Ovos no navio do leste? Então eles estão chegando pelo mar também. Bom trabalho, mergulhador. Fica com isto.', [{ t: 'Valeu, Bruno.', act: () => { M.complete('s11', 'bruno'); M.give('adrenalina', 1); M.give('granada', 3); return say('Com isso você aguenta mais tempo no sufoco.', [bye]); } }]);
        if (S.s3.status === 'active' && S.s3.done.k15 && S.s3.done.col) return say('Quinze aliens e um Colosso? Tá bom, você é dos bons. Fica com o meu rifle de precisão.', [{ t: 'Valeu, Bruno.', act: () => { M.complete('s3', 'bruno'); M.give('sniper', 1, 2); M.give('fuzil', 30); return null; } }]);
        return say('Bruno. Ex-sargento, demolição. Se precisar explodir alguma coisa, sou eu.', [
          recruit(n), dismiss(n),
          S.s11.status === 'locked' && S.m2.status === 'done' ? { t: 'Tem algum serviço no mar?', act: () => { M.start('s11'); return say('Três navios afundados perto da orla: oeste, meio e leste. Quero saber se os bichos fazem ninho neles. Mergulhe até cada um. Aperte C para descer e fique de olho no ar.', [bye]); } } : null,
          S.s3.status === 'locked' ? { t: 'Quer ver do que eu sou capaz?', act: () => { M.start('s3'); return say('Abata quinze desses bichos e derrube um Colosso. Aí a gente conversa.', [bye]); } } : null,
          bye,
        ]);
      }
      case 'vieira': {
        if (S.m4.status === 'active' && !S.m4.done.vieira) return say('Soldado... da Delta? O Coronel Barros trouxe a gente pra cá. Ele foi buscar ajuda nos fundos do hospital... e o Colosso pegou ele. O cartão do bunker deve estar com o corpo.', [{ t: 'Vou pegar o cartão. Aguente firme.', act: () => { M.complete('m4', 'vieira'); return null; } }]);
        if (!this.flags.vieiraHealed) return say('Minha perna... não consigo andar direito.', [inv.count('kit') ? { t: 'Use este kit médico.', act: () => { inv.remove('kit', 1); this.flags.vieiraHealed = true; n.sitting = false; n.home.sitting = false; return say('Obrigado... já consigo ficar de pé. Se precisar de mais uma arma, estou com você.', [recruit(n), bye]); } } : { t: 'Vou arrumar um kit médico para você.', next: say('Agradeço, soldado.', [bye]) }, bye]);
        return say('Pronto para o serviço.', [recruit(n), dismiss(n), n.loc !== 'camp' && n.loc !== 'party' ? { t: 'Vá para o acampamento da Estação Aurora.', act: () => { npcs.setLoc('vieira', 'camp'); return say('Entendido.', [bye]); } } : null, bye]);
      }
      case 'sobrevivente1': case 'sobrevivente2': case 'sobrevivente3': case 'sobrevivente4': {
        if (n.loc === 'camp') return say('Obrigado por me trazer para cá. Aqui pelo menos tem fogueira e gente.', [n.def.recruit ? recruit(n) : null, bye]);
        if (n.loc === 'party') return say('Estou pronto.', [dismiss(n), bye]);
        const lines = { sobrevivente1: 'Ai, meu Deus! Não atire! Faz dias que eu não vejo ninguém vivo.', sobrevivente2: 'Abaixe a arma... Ícaro, Polícia Civil. Estou entrincheirado aqui desde o ataque.', sobrevivente3: 'Shhh! Eles passam aqui toda noite. Você é de verdade?', sobrevivente4: 'Achei que eu ia morrer sozinho aqui embaixo.' };
        return say(lines[n.id], [
          { t: 'Há um acampamento seguro na Estação Aurora. Vá para lá.', act: () => { if (S.s6.status === 'locked') M.start('s6', true); this.c.fade(() => npcs.setLoc(n.id, 'camp')); return say('Obrigado! Vou com cuidado.', [bye]); } },
          n.def.recruit ? { t: 'Prefere lutar ao meu lado?', act: () => { if (!npcs.canRecruit()) return say('Seu grupo está cheio. Vou para o acampamento então.', [bye]); if (S.s6.status === 'locked') M.start('s6', true); npcs.setLoc(n.id, 'party'); Bus.notify(n.name + ' entrou no seu grupo', 'ok'); return say('Com certeza. Já estava cansado de me esconder.', [bye]); } } : null,
        ]);
      }
      case 'tuca': case 'nilza': {
        if (S.s7.status !== 'done') { if (S.s7.status === 'locked') this.start('s7', true); this.complete('s7', 'metro', true); this.complete('s7', 'caverna'); }
        const txt = n.id === 'tuca' ? 'Gente da superfície! A gente se escondeu na caverna quando os túneis desabaram. Os bichos rondam o túnel, mas aqui eles não entram.' : 'Sou enfermeira. Cuido de quem aparece aqui embaixo. Se precisar, posso ir com você.';
        return say(n.loc === 'party' ? 'Estou com você.' : txt, [recruit(n), dismiss(n), n.loc === 'home' ? { t: 'O acampamento lá em cima é seguro. Querem subir?', act: () => { npcs.setLoc(n.id, 'camp'); return say('Vamos subir pela escada da estação. Obrigado!', [bye]); } } : null, bye]);
      }
      // ---------- refúgios novos ----------
      case 'padre': return say('Que a paz esteja com você, filho. Aqui na capela ninguém fica sem abrigo.', [
        { t: 'Pode cuidar dos meus ferimentos?', act: () => { P.heal(100); Audio.play('pickup'); return say('Pronto. Vá com Deus, e com cuidado.', [bye]); } },
        { t: 'Existem outros refúgios?', next: say('Quatro que eu saiba: o acampamento da Estação Aurora, esta capela, a fábrica no Distrito Industrial e o porto. Estão marcados em verde no seu mapa.', [bye]) },
        bye]);
      case 'ines': return say('Fico de olho na rua dia e noite. Você viu aqueles ovos gosmentos pela cidade?', [
        { t: 'O que eles são?', next: say('Ninhadas dos aliens. Se você chegar muito perto, alguns chocam. Melhor estourar de longe, com um tiro ou uma granada.', [bye]) },
        { t: 'E essa gosma verde no chão?', next: say('É o rastro deles. Onde tem muita gosma, tem ninho perto.', [bye]) },
        bye]);
      case 'zuleide': case 'zeca': {
        const k = 'food_' + n.id; const last = this.flags[k] ?? -1e9; const ok = G.time - last > 240;
        const txt = n.id === 'zeca' ? 'Pesquei uns peixes no cais hoje cedo. Quer um?' : 'Fiz uma sopa com o que sobrou. Tem pra você também, meu bem.';
        return say(txt, [
          ok ? { t: 'Aceito, obrigado.', act: () => { this.flags[k] = G.time; M.give('comida', 2); M.give('agua', 1); return say(n.id === 'zeca' ? 'Toma. Volte amanhã que tem mais.' : 'Come tudo, hein? Volte mais tarde que eu faço mais.', [bye]); } }
            : { t: 'Tem mais comida?', next: say('Agora não, acabou. Volte mais tarde.', [bye]) },
          bye]);
      }
      case 'rosa': return say('Rosa, mecânica. Eu conserto qualquer coisa: carro, moto, arma. Sucata vale ouro aqui.', [
        { t: 'Quero negociar.', act: () => { this.c.ui.openTrade(); return null; } },
        { t: 'Algum carro funcionando por aqui?', next: say('Os queimados não têm jeito. Mas carro com pintura inteira geralmente liga. Procure nas ruas do Distrito Industrial.', [bye]) },
        bye]);
      case 'kenji': return say('Estudei os geradores do escudo antes de virmos para cá. Tecnologia incrível. E assustadora.', [
        { t: 'Tem alguma dica contra os aliens?', next: say('O Ceifador tem um saco verde embaixo do corpo: é o ponto fraco. E os Sentinelas perdem o escudo se você usar um pulso eletromagnético.', [bye]) },
        bye]);
      case 'iara': return say('Bem-vindo ao porto. Eu troco de tudo, desde que você tenha sucata.', [
        { t: 'Quero negociar.', act: () => { this.c.ui.openTrade(); return null; } },
        bye]);
      case 'vovo': return say('Senta aqui, menino. Na minha idade eu já vi muita coisa, mas disco voador... essa é nova.', [
        { t: 'Como a senhora chegou aqui?', next: say('O Dante me carregou nas costas desde a Vila Esperança. Um anjo, aquele rapaz. Grandão, mas um anjo.', [bye]) },
        bye]);
      case 'beto': case 'luiza': case 'dante': {
        const intro = { beto: 'Beto, ex-bombeiro. Já tirei muita gente de prédio pegando fogo. Alien é novidade.', luiza: 'Luíza. Eu caçava antes disso tudo. Agora caço outra coisa.', dante: 'Dante. Trabalhava no cais. Se precisar de alguém para segurar a linha, sou eu.' }[n.id];
        return say(n.loc === 'party' ? 'Estou com você. Só não me acerte com esse tiro, hein?' : intro, [recruit(n), dismiss(n), bye]);
      }
    }
    return say('...', [bye]);
  }
  martaLine() {
    const S = this.st;
    if (S.mn.status === 'active' && this.track === 'mn') return 'Tem gente presa naquele navio, no mar. Traga todos para cá, soldado.';
    if (S.mc.status === 'active') return S.mc.done.ondas ? 'Primeiro os feridos, soldado. Depois a gente conversa.' : 'Eles estão chegando! Fique perto da fogueira e proteja o pessoal!';
    if (S.m3.status === 'active') return 'O Rafa não para de falar dessas peças de rádio. Vá com cuidado.';
    if (S.m4.status === 'active') return 'O Hospital Santa Luz fica no Centro, a leste da cratera. Um Colosso ronda por lá.';
    if (S.m5.status === 'active') return 'O Bunker 7 fica no Distrito Industrial, no nordeste. Volte inteiro.';
    if (S.m6.status === 'active') return 'Os geradores do escudo ficam em volta da cratera. Que Deus te acompanhe.';
    if (S.mn.status === 'active') return 'Tem gente presa naquele navio, no mar. Traga todos para cá, soldado.';
    if (S.m7.status === 'active') return 'O escudo caiu, mas a nave-mãe está no espaço. Conserte a Fênix e vá até lá, soldado.';
    if (S.m8.status === 'active') return 'Você voltou?! A nave-mãe ainda está lá em cima. Termine isso, soldado.';
    return 'Bom te ver inteiro, soldado.';
  }
  costText(c) { return Object.entries(c).map(([k, v]) => k === 'sucata' ? v + ' sucata' : v + ' ' + (ITEMS[k]?.name || k).toLowerCase()).join(', '); }
  saveSoon() { setTimeout(() => G.save?.('auto'), 900); }
  startNext(id) { if (this.st[id].status !== 'locked') return; this.start(id); this.track = id; }
  save() { return { st: this.st, track: this.track, flags: this.flags, cocoons: this.cocoons.map((c) => c.alive), defense: !!this.defense }; }
  load(s) {
    if (!s) return; this.st = { ...this.st, ...s.st }; this.track = s.track; this.flags = s.flags || {};
    (s.cocoons || []).forEach((alive, i) => { if (!alive && this.cocoons[i]?.alive) this.killCocoon(this.cocoons[i], true); });
    if (this.flags.vieiraHealed) { const v = this.c.npcs.get('vieira'); if (v) { v.sitting = false; v.home.sitting = false; } }
    if (this.st.m3.done.torre && !this.st.m3.done.defender) { this.st.m3.done.torre = false; }
    if (this.st.m8 && this.st.m8.status === 'active' && !this.st.m8.done.pousar) { this.st.m8.done = {}; }
    for (const k in MISSIONS) this.st[k] ||= { status: 'locked', done: {}, n: {} };
    if (this.st.mc.status === 'locked' && this.st.m4.status !== 'locked') { this.st.mc.status = 'done'; for (const o of MISSIONS.mc.objs) this.st.mc.done[o[0]] = true; } // jogo salvo de antes do cerco existir
    if (this.st.m1.status === 'done') this.st.m1.done.teo = true; if (this.st.m4.status === 'done') this.st.m4.done.segurar = true;
    if (this.st.m9.status === 'locked' && this.st.m8.status === 'done') this.start('m9', true);
    const chain = CHAIN;
    if (!chain.some((k) => this.st[k].status === 'active')) { const nx = chain.find((k) => this.st[k].status === 'locked'); if (nx && chain.indexOf(nx) > 0 && this.st[chain[chain.indexOf(nx) - 1]].status === 'done') this.start(nx, true); }
    if (!this.st[this.track] || this.st[this.track].status !== 'active') this.track = chain.find((k) => this.st[k].status === 'active') || Object.keys(this.st).find((k) => this.st[k].status === 'active') || null;
    this.story.load(); this.quests?.load();
  }
}
