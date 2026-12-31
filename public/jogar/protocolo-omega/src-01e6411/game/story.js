// A história: o navio Esperança, as missões que ajudam, as pistas do mistério, a verdade sobre o planeta e a volta à Terra.
import * as THREE from 'three';
import { Audio } from '../core/audio.js';
import { G, Bus } from './ctx.js';
import { NAVIO_AT } from '../world/navio.js';
import { Terra } from '../world/terra.js';
import { label, steelMats } from '../world/navio.js';
import { box, cyl, sphere, merge } from '../world/geom.js';
import { Gente } from './gente.js';

export const STORY_MISSIONS = {
  mn: { title: 'O Gigante do Mar', main: true, desc: 'O Rafa captou um pedido de socorro que vem do mar. O Esperança, um navio cargueiro gigante, está parado perto da costa, cheio de aliens. A engenheira Sofia está presa lá dentro, e só ela sabe consertar a única nave que chega até a nave-mãe. Salve todo mundo!', objs: [['rafa', 'Fale com Rafa sobre o sinal que vem do mar'], ['subir', 'Pegue a lancha no píer, vá até o navio Esperança e suba pela escada amarela'], ['ze', 'Solte o homem preso no contêiner do convés'], ['coz', 'Salve o Nando e a Dra. Yara no refeitório'], ['gerador', 'Ligue o gerador na casa de máquinas'], ['sofia', 'Encontre a engenheira Sofia'], ['helena', 'Suba à ponte e fale com a Capitã Helena'], ['chefe', 'Derrote o Ceifador que subiu no convés'], ['volta', 'Volte à ponte e leve todos para terra firme']] },
  m9: { title: 'A Verdade', main: true, desc: 'A nave caiu, mas antes de explodir ela mandou uma última mensagem. Alguma coisa está muito errada.', objs: [['sinal', 'Fale com Rafa sobre a mensagem da nave'], ['marta', 'Fale com Marta: ela lembrou de uma coisa'], ['capsula', 'Veja a cápsula que apareceu perto da sua casa'], ['reunir', 'Conte a verdade para todos na fogueira do acampamento'], ['voar', 'Voe na Fênix até a Terra de verdade']] },
  mt: { title: 'Não Era Para Você Voltar', main: true, desc: 'Você acordou num beco de uma cidade da Terra e não lembra como chegou. Tem cartazes com o seu rosto. A Corporação Vértice contou uma mentira para todo mundo, e muita gente não gosta de você. Mas nem todos. Ache as suas lembranças, mude a cabeça das pessoas e derrube os prédios da empresa.', objs: [['nina', 'Você não lembra de nada: ache alguém que converse com você'], ['mem', 'Ache as suas 3 lembranças perdidas (luzes laranja)'], ['otavio', 'Mude a cabeça do Guarda Otávio'], ['bia', 'Mude a cabeça da jornalista Bia'], ['waldir', 'Mude a cabeça do Seu Waldir, do mercado'], ['vera', 'Mude a cabeça da Vera, no parque'], ['voz', 'Entre na Torre da Voz e troque a mensagem'], ['t1', 'Destrua a Torre da Voz'], ['t2', 'Destrua a Fábrica de Robôs'], ['devolver', 'Devolva as lembranças roubadas, no Laboratório de Memória'], ['t3', 'Destrua o Laboratório de Memória']] },
  h5: { title: 'Livres de Novo', helps: 'Os seguranças da praça da Vértice fogem', desc: 'A Vértice pôs um aparelho laranja na orelha de alguns moradores. Ele faz a pessoa odiar você. Chegue de mansinho e tire o aparelho, ou troque a mensagem da Torre da Voz.', objs: [['livres', 'Liberte 5 moradores controlados']] },
  m10: { title: 'De Volta à Terra', main: true, desc: 'A Corporação Vértice mentiu para todo mundo. Sem os três prédios, a barreira da sede caiu. Lá dentro ninguém gosta de você. Entre, desligue os servidores e mostre a verdade para o mundo inteiro.', objs: [['entrar', 'Entre na sede da Corporação Vértice'], ['recep', 'Use o computador da recepção para liberar o elevador'], ['subir', 'Suba para o andar 40'], ['sv1', 'Desligue o servidor 1'], ['sv2', 'Desligue o servidor 2'], ['sv3', 'Desligue o servidor 3'], ['tita', 'Derrote o Titã da Vértice'], ['diretor', 'Enfrente o Diretor Falcão'], ['transmitir', 'Transmita a verdade para o mundo'], ['mapa', 'Olhe o mapa secreto da empresa']] },
  h1: { title: 'A Chave do Arsenal', helps: 'O arsenal do navio abre: armas e munição de graça', desc: 'O navio Esperança tem um arsenal trancado na ponte de comando. A Iara sabe onde o marinheiro perdeu a chave.', objs: [['pegar', 'Ache a chave no píer de pesca do leste']] },
  h2: { title: 'Isca de Som', helps: 'Menos aliens no convés do navio', desc: 'Aliens vão atrás de barulho. O Rafa pode montar uma isca de som para tirar parte deles do navio.', objs: [['pecas', 'Junte 3 eletrônicos'], ['rafa', 'Leve os eletrônicos para o Rafa'], ['ligar', 'Ligue a isca de som na ponta do píer do meio']] },
  h3: { title: 'Mala Médica', helps: 'A enfermaria do navio cura você de graça', desc: 'O Dr. Caio disse que tem uma médica no navio, mas ela está sem remédio nenhum.', objs: [['itens', 'Junte 2 kits médicos ou bandagens'], ['caio', 'Entregue ao Dr. Caio para ele montar a mala']] },
  h4: { title: 'Fogo Amigo', helps: 'O morteiro do porto acerta o chefe do navio', desc: 'O Dante achou um morteiro velho no porto. Se a rua ficar limpa, ele consegue atirar até o navio.', objs: [['k8', 'Derrote 8 aliens'], ['dante', 'Volte ao Dante, no Refúgio do Porto']] },
};
export const HELPERS = ['h1', 'h2', 'h3', 'h4'];
const PISTAS = {
  dias: ['Doze dias', 'Todo mundo no acampamento diz que a invasão foi "há doze dias". As mesmas palavras, sempre. Parece decorado.'],
  luas: ['Duas luas', 'O Zé escreveu no diário: "O céu piscou. Por um segundo vi duas luas, e as estrelas estavam fora do lugar."'],
  escudo: ['O escudo ao contrário', 'O Kenji mediu o escudo: ele não protege só a nave. Ele cobre a cidade inteira, como se guardasse o planeta de quem vem de fora.'],
  horas: ['O dia comprido', 'O relógio de corda da Vó Cida atrasa todo dia. Ela contou: o dia aqui tem 26 horas.'],
  carimbo: ['O carimbo', 'As cargas do navio têm um carimbo: "VÉRTICE — COLÔNIA ÔMEGA-7". Que colônia?'],
  rota: ['Rota 7', 'O mapa da Capitã Helena não é de mar. Ele diz: "Rota 7 — Terra para Ômega-7".'],
  parque: ['Unidade 4 de 12', 'Debaixo da ferrugem da roda-gigante tem uma plaquinha: "PARQUE ALEGRIA — montado pela Vértice. Unidade 4 de 12." Quem monta doze parques iguais? E onde?'],
  barros: ['A gravação cortada', 'A gravação do Coronel Barros acaba num chiado: "...a nave não é o que..."'],
};

const REVEAL = [
  'A nave caiu. A cidade inteira gritou de alegria.',
  'Mas, quando a fumaça abriu, o céu piscou… e se apagou como uma tela.',
  'Atrás dele havia outro céu. Um planeta enorme, com anéis. Duas luas. Nenhuma estrela conhecida.',
  'E em todos os rádios tocou a última mensagem da nave:<br><i>"Nós só estávamos protegendo a nossa casa."</i>',
];
const VOYAGE = [
  'A Fênix atravessa a Rota 7 sozinha, seguindo o mapa do navio Esperança.',
  'Sete minutos para você. Sete anos-luz para o universo.',
  'E então, uma bolinha azul no escuro. A Terra. A de verdade.<br>Inteira. Bonita. Sem nenhuma guerra.',
  'Uma luz laranja pisca lá embaixo. Uma vez. Duas vezes.',
  '…',
  'Você abre os olhos. Está deitado num beco. A sua cabeça dói.<br>Que lugar é este? Como você chegou aqui?<br><i>Você não lembra de nada.</i>',
];
const MEMS = [
  ['A Fênix', 'Você está dentro da Fênix. A Terra cresce na janela. No rádio, uma voz fria: "É o soldado de Ômega-7. Ele voltou. Não era para ninguém voltar. Usem o raio da memória." E então, a luz laranja.', 'Foi a Vértice. Eles apagaram a minha cabeça de novo.'],
  ['A sala branca', 'Uma sala branca, cheia de cápsulas. Antes de fechar a sua, você olha para o lado. Tem um rapaz dormindo. Na etiqueta: DAVI. A mãe dele chora do lado de fora do vidro. O nome dela é Vera.', 'Davi... Eu preciso contar isso para a mãe dele.'],
  ['A fogueira', 'Uma fogueira. A Marta segura a sua mão. O Rafa, o Caio, a Lia... todos olham para você. A nave que você derrubou só defendia a casa dela. "Vá para a Terra e acabe com a Vértice. Por todos nós."', 'Agora eu lembro. Eu sei quem eu sou e o que eu vim fazer.'],
];
const FINAL = [
  'Naquela noite, o mundo inteiro viu a verdade. A Corporação Vértice acabou. O Diretor Falcão foi preso, e as pessoas das cápsulas acordaram.',
  'Naves partiram para Ômega-7: umas para buscar quem queria voltar para casa, outras para pedir desculpas aos donos do planeta.',
  'Você tinha cumprido a missão. Dessa vez, a certa.',
  'Só que o mapa continuava aceso na parede.',
  'Ômega-1. Ômega-2. Ômega-3… Ômega-12.',
  'Em cada um deles, alguém acabou de acordar num porão, achando que precisa salvar a Terra.',
];
const PRED = ['Torre da Voz', 'Fábrica de Robôs', 'Laboratório de Memória'];

export class Story {
  constructor(M) { this.M = M; this.c = M.c; this.bossG = null; this.guards = null; this.gente = new Gente(this); }
  get S() { return this.M.st; }
  get F() { return this.M.flags; }
  get nav() { return this.c.navio; }
  on(id) { return this.M.isActive(id); }
  has(id, o) { return this.M.done(id, o); }
  helped(id) { return this.M.isDone(id); }
  // ---------- pistas ----------
  clue(id) {
    const P = this.F.pistas ||= {}; if (P[id] || !PISTAS[id]) return; P[id] = 1; const n = Object.keys(P).length;
    Bus.notify('🔎 Pista ' + n + '/' + Object.keys(PISTAS).length + ': ' + PISTAS[id][0], 'item'); Audio.play('objective');
    if (n === 1) setTimeout(() => Bus.hint('Você achou uma pista! Elas ficam guardadas em Missões.', 6), 1500);
  }
  clueList() { return Object.keys(this.F.pistas || {}).filter((k) => PISTAS[k]).map((k) => PISTAS[k]); }
  clueTotal() { return Object.keys(PISTAS).length; }
  // ---------- quando algo acontece ----------
  onEvent(type, d) {
    const M = this.M, S = this.S, P = this.c.player;
    if (type === 'open' && d.id === 'diario') setTimeout(() => this.clue('luas'), 1500);
    if (type === 'kill') {
      if (S.h4.status === 'active' && !S.h4.done.k8) { S.h4.n.k = (S.h4.n.k || 0) + 1; if (S.h4.n.k >= 8) M.complete('h4', 'k8'); }
      if (P.level === 'navio' && d.species === 'ceifador' && this.on('mn') && this.has('mn', 'helena')) { M.complete('mn', 'chefe'); Bus.radio('Capitã Helena', 'Vocês viram isso? O monstro caiu! Volte aqui na ponte, vou tirar todo mundo deste navio.', 6); M.saveSoon(); }
      if (P.level === 'terra' && d.species === 'tita' && this.on('m10')) { M.complete('m10', 'tita'); this.terra.openOffice(); Bus.radio('Rafa', 'Isso! A porta do diretor abriu. Vai lá!', 4); M.saveSoon(); }
    }
    if (type === 'portal') {
      if (d.id === 'nav_subir') {
        if (S.mn.status === 'locked') M.start('mn', true); M.complete('mn', 'rafa', true); const first = !this.has('mn', 'subir'); M.complete('mn', 'subir'); Bus.banner('Esperança', 'Navio cargueiro');
        if (first && this.on('mn')) setTimeout(() => Bus.radio('Voz no alto-falante', 'Você aí no convés! Tem gente viva no navio. O elevador da ponte está sem energia: ligue o gerador lá embaixo!', 7), 2500);
        this.helpNote(); M.saveSoon();
      }
      if (d.id === 'nav_maq') Bus.notify('Casa de máquinas', 'ok'); if (d.id === 'nav_ponte') Bus.notify('Ponte de comando', 'ok'); if (d.id === 'nav_descer') Bus.hint('Você está na plataforma do navio. Pule na água para nadar até a praia.', 5);
      if (d.id === 'terra_subir') { M.complete('m10', 'subir'); setTimeout(() => Bus.radio('Você', 'São pessoas... dormindo. Dezenas delas. É daqui que eles mandam a gente.', 5), 1800); M.saveSoon(); }
    }
  }
  helpNote() { const n = HELPERS.filter((h) => this.helped(h)).length; if (n && !this.F.helpNote) { this.F.helpNote = 1; Bus.notify('Ajudas prontas para o navio: ' + n + ' de 4', 'ok'); } }
  // ---------- atualização ----------
  update(dt) {
    const P = this.c.player, S = this.S, M = this.M, inv = this.c.inv;
    if (this.nav) this.nav.update(dt, P);
    G.shipEase = S.mn.status !== 'done' && S.m3.status !== 'done'; // o navio é uma das primeiras missões: os aliens de lá são mais fracos para quem está começando
    if (S.h2.status === 'active' && !S.h2.done.pecas && inv.count('eletronicos') >= 3) M.complete('h2', 'pecas');
    if (S.h3.status === 'active' && !S.h3.done.itens && this.meds() >= 2) M.complete('h3', 'itens');
    if (P.level === 'navio' && !P.dead) {
      if (this.on('mn') && this.has('mn', 'helena') && !this.has('mn', 'chefe') && Math.abs(P.p.y - this.nav.C.y) < 1.5 && P.p.x > this.nav.X(-33)) this.spawnBoss();
      if (this.mortar) { const m = this.mortar; m.t -= dt; if (m.t <= 0 && m.n > 0) { m.n--; m.t = 0.8; const a = this.bossG && this.c.aliens.list.find((x) => x.alive && x.group === this.bossG.g && x.species === 'ceifador'); const at = a ? a.p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 3, 0.4, (Math.random() - 0.5) * 3)) : new THREE.Vector3(this.nav.X(20 + Math.random() * 18), this.nav.C.y + 0.4, this.nav.Z((Math.random() - 0.5) * 8)); Audio.play('explosion', { pos: at, vol: 1.2 }); this.c.combat.fx?.explosion?.(at, 6, { scale: 1.2, shake: 0.4 }); if (a) this.c.aliens.damage(a, 95, { part: 'body', point: at, explosive: true }); } if (m.n <= 0) this.mortar = null; }
    }
    this.gente.update(dt, P);
    if (P.level === 'terra' && this.terra) {
      this.terra.update(dt, P, this.c.combat.fx, this.cityOn ||= { honk: (p) => Audio.play('beep', { pos: p, vol: 0.5 }), tick: (n, b) => { Audio.play('beep'); Bus.notify(b.name + ' cai em ' + n + '… CORRA!', 'bad'); }, boom: (b) => this.boom(b) });
      if (this.on('mt')) { const b = this.terra.city.vb[1]; if (!b.woke && b.state < 1 && Math.abs(P.p.x - this.terra.X(b.cx)) < 13 && Math.abs(P.p.z - this.terra.Z(b.cz)) < 15) { b.woke = 1; if (!this.mate('terra')) this.c.aliens.wave(['robo', 'robo'], this.terra.X(b.cx + 8), this.terra.Z(b.cz + 9), { level: 'terra', y: this.terra.Y(0.2) }); Bus.radio('Alto-falante', 'Intruso na fábrica. Ligando dois robôs.', 4); } }
      if (this.on('m10')) {
        if (!this.has('m10', 'entrar') && P.p.z < this.terra.Z(9) && P.p.y < this.terra.Y(3)) { M.complete('m10', 'entrar'); Bus.radio('Sofia', 'O elevador está travado. Deve dar para liberar no computador da recepção.', 5); M.saveSoon(); }
        const all = ['sv1', 'sv2', 'sv3'].every((k) => this.has('m10', k)); if (all && !this.has('m10', 'tita') && P.p.y > this.terra.Y(60)) this.spawnTitan();
      }
    }
    if (this.pod) { this.podT = (this.podT || 0) + dt; this.podLed.visible = this.podT % 1.2 < 0.6; }
    if (S.m9.status === 'active' && this.has('m9', 'marta') && !this.pod) this.makePod();
  }
  meds() { return this.c.inv.count('kit') + this.c.inv.count('bandagem'); }
  alive(g) { return g && this.c.aliens.list.some((a) => a.alive && a.group === g); }
  spawnBoss() {
    if (this.bossG) { if (!this.bossG.told && this.F.dante && this.c.inv.count('sinalizador')) { this.bossG.told = 1; Bus.hint('Use o sinalizador no convés para chamar o morteiro do Dante!', 6); } return; }
    const b = this.nav.boss; this.bossG = { g: this.mate('navio') ? null : this.c.aliens.wave(G.shipEase ? ['ceifador', 'rastejador'] : ['ceifador', 'rastejador', 'rastejador'], b.x, b.z, { level: 'navio', y: b.y }) };
    Bus.banner('Ceifador', 'O monstro do navio'); Audio.play('roar', { pos: new THREE.Vector3(b.x, b.y, b.z) });
  }
  mate(level) { return !!this.c.coop?.at(level); }
  spawnTitan() {
    if (this.titanG) return; const b = this.terra.titan; this.titanG = this.mate('terra') ? {} : this.c.aliens.wave(['tita', 'drone', 'drone'], b.x, b.z, { level: 'terra', y: b.y }); Bus.banner('Titã da Vértice', 'Acerte o reator brilhante nas costas dele'); Audio.play('alert'); Audio.play('roar', { pos: new THREE.Vector3(b.x, b.y, b.z) });
  }
  // ---------- depois da explosão da nave ----------
  afterExplosion() { this.F.verdade = 1; this.c.cinema(REVEAL, () => { Bus.radio('Rafa', 'Soldado... volta para o acampamento. Você precisa ouvir isto.', 6); setTimeout(() => this.M.startNext('m9'), 1200); }); }
  makePod() {
    const h = this.c.world.playerHouse; if (!h) return; const nav = this.c.world.nav; let at = null; for (const [dx, dz] of [[14, 0], [-14, 0], [0, 14], [0, -14], [16, 16], [-16, 16]]) { const f = nav.nearestFree(h.x + dx, h.z + dz, 4); if (f) { at = f; break; } } at = at || { x: h.x + 12, z: h.z + 12 };
    const y = this.c.world.groundBase(at.x, at.z), g = this.pod = new THREE.Group(), M = this.c.world.M; const W = [0.8, 0.81, 0.8], D = [0.14, 0.15, 0.16];
    const a = new THREE.Mesh(merge([cyl(0.95, 1.15, 2.2, 28, 0, -0.5, 0, W, 0.4), cyl(0.35, 0.95, 0.8, 28, 0, 1.7, 0, W, 0.4), cyl(1.2, 1.2, 0.16, 28, 0, 0.5, 0, [0.9, 0.42, 0.1], 0.4), box(0.9, 1.3, 0.2, 0, 0.1, 1.0, 0, D, 0.5), ...[0, 1, 2, 3].map((k) => box(0.14, 1.6, 0.5, Math.cos(k * 1.571 + 0.78) * 1.25, -0.5, Math.sin(k * 1.571 + 0.78) * 1.25, -k * 1.571 - 0.78, D, 1))]), steelMats().paint); a.rotation.z = 0.24; a.castShadow = a.receiveShadow = true; g.add(a);
    const dirt = []; for (let k = 0; k < 12; k++) { const t = k / 12 * 6.283; dirt.push(sphere(0.75 + (k * 7 % 5) * 0.09, Math.cos(t) * 1.85, -0.12, Math.sin(t) * 1.85, [0.13, 0.09, 0.06], { sy: 0.55, ws: 12, hs: 8, jitter: 0.22, seed: k + 3 })); } const d = new THREE.Mesh(merge(dirt), M.plain); d.receiveShadow = true; g.add(d);
    const l = label('VÉRTICE', 1.1, 0.26, null, '#22282c', { worn: true }); l.position.set(-0.3, 1.52, 1.0); l.rotation.set(-0.06, 0, 0.24); g.add(l); this.podLed = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.9, 0.2) })); this.podLed.position.set(-0.6, 2.5, 0); g.add(this.podLed);
    g.position.set(at.x, y, at.z); this.c.world.group.add(g); this.podAt = { x: at.x, z: at.z }; this.c.world.col.add({ x: at.x, z: at.z, hx: 1.0, hz: 1.0, y0: y - 1, y1: y + 2.2, kind: 'prop' });
  }
  // ---------- a Terra ----------
  makeTerra() { if (!this.terra) this.terra = new Terra({ scene: this.c.scene, world: this.c.world, levels: this.c.levels }); this.terra.build(); return this.terra; }
  flyToEarth() {
    const M = this.M; Bus.banner('Decolagem', 'A Fênix sobe para a Rota 7'); Audio.play('explosion', { vol: 0.5 });
    this.c.cinema(VOYAGE, () => {
      const T = this.makeTerra(); this.gente.clear(); this.sync(); const s = T.spawn; this.c.setLevel('terra'); this.c.player.place(s.x, s.y, s.z, s.yaw, 'terra'); this.c.npcs.teleportParty(this.c.player); this.c.sky.time = 10; this.c.sky.setRain(false, 1200); this.c.sky.rain = 0; this.addGuards();
      Bus.banner('Onde eu estou?', 'Uma cidade que você não reconhece'); setTimeout(() => Bus.radio('Você', 'A minha cabeça... Que cidade é esta? Está tudo inteiro. Por que tem cartazes com o meu rosto?', 6), 1500); setTimeout(() => Bus.hint('Quem tem um aparelho laranja na orelha não gosta de você. Os outros podem conversar.', 7), 8500);
      if (this.on('m9')) setTimeout(() => M.complete('m9', 'voar', true), 3000);
    });
  }
  // um prédio da empresa vem abaixo
  boom(b) {
    const T = this.terra, P = this.c.player, M = this.M, fx = this.c.combat.fx, at = new THREE.Vector3(T.X(b.cx), T.Y(1), T.Z(b.cz)); Audio.play('explosion', { pos: at, vol: 1.6 });
    for (let k = 0; k < 6; k++) setTimeout(() => { const q = at.clone().add(new THREE.Vector3((Math.random() - 0.5) * b.w, 1 + Math.random() * 6, (Math.random() - 0.5) * b.d)); fx?.explosion?.(q, 8, { scale: 1.3, shake: 0.5 }); if (k % 2) Audio.play('explosion', { pos: q, vol: 1 }); }, k * 260);
    const d = Math.hypot(P.p.x - at.x, P.p.z - at.z), R = Math.max(b.w, b.d) * 0.72; if (d < R) P.damage(P.level === 'terra' ? 85 * (1 - d / R) + 25 : 0, { from: at, who: 'a explosão', explosion: true });
    for (const a of this.c.aliens.list) if (a.alive && a.level === 'terra' && Math.hypot(a.p.x - at.x, a.p.z - at.z) < R) this.c.aliens.damage(a, 999, { part: 'body', point: a.p.clone(), explosive: true });
    this.F['pred' + b.k] = 1; if (this.on('mt')) M.complete('mt', 't' + (b.k + 1)); const n = [0, 1, 2].filter((k) => this.F['pred' + k]).length;
    setTimeout(() => { if (n < 3) Bus.radio('Diretor Falcão', ['Você voltou só para quebrar as minhas coisas? Seguranças, achem esse soldado!', 'Dois prédios! Você sabe quanto isso custou?!'][n - 1], 5); else { T.openField(); Bus.radio('Nina', 'Os três caíram! E a barreira laranja da sede sumiu. É agora, vai pegar o Falcão!', 6); } }, 4600); M.saveSoon();
  }
  plant(b) { this.c.inv.remove('carga_vertice', 1); this.terra.city.blow(b.k); Audio.play('objective'); Bus.banner('8 segundos', 'Saia do prédio!'); }
  memory(o) {
    const F = this.F, m = MEMS[o.k]; o.got = true; o.g.visible = false; (F.mems ||= {})[o.k] = 1; Audio.play('mission'); const n = Object.keys(F.mems).length; this.panel('Lembrança ' + n + ' de 3', m[0], m[1], m[2]);
    if (n >= 3 && this.on('mt')) setTimeout(() => { this.M.complete('mt', 'mem'); this.M.saveSoon(); }, 800); else this.M.saveSoon();
  }
  // a mensagem que a Torre da Voz manda para a cabeça das pessoas
  voice() {
    const M = this.M, say = (text, opts) => ({ text, opts }); const ok = (t) => { M.complete('mt', 'voz'); this.F.voz = 1; this.terra.city.hero(); this.gente.freeAll(); Audio.play('mission'); setTimeout(() => Bus.radio('Voz da Torre', '"' + t + '"', 5), 900); M.saveSoon(); return null; };
    const node = () => say('A tela mostra a mensagem que toca na cabeça de todo mundo: "O SOLDADO É SEU INIMIGO. A VÉRTICE É SUA AMIGA." O cursor pisca. O que você quer dizer para a cidade?', [
      { t: '"A Vértice mentiu. Pensem com a própria cabeça."', act: () => ok('A Vértice mentiu. Pensem com a própria cabeça.') },
      { t: '"Todo mundo tem que me obedecer."', act: () => say('Você para com o dedo em cima do botão. Isso não seria igualzinho ao que a Vértice faz?', [{ t: 'É verdade. Vou escrever outra coisa.', act: node }]) },
      { t: '"Procurem quem sumiu. Façam perguntas."', act: () => ok('Procurem quem sumiu. Façam perguntas.') }]);
    this.c.ui.openPanelDialogue({ name: 'Painel da Torre da Voz', def: { role: 'mensagem para toda a cidade' } }, node());
  }
  // mudar a cabeça de alguém: três perguntas, é preciso acertar pelo menos duas ouvindo o que a pessoa sente
  convince(o) {
    const say = (text, opts) => ({ text, opts }); let ok = 0;
    const step = (k, pre = '') => { if (k >= o.q.length) return ok >= o.q.length - 1 ? (o.win(), Audio.play('mission'), Bus.notify('Você mudou a cabeça de ' + o.name + '!', 'ok'), say(pre + o.end, [{ t: o.bye || 'Obrigado por me ouvir.' }])) : say(pre + o.fail, [{ t: 'Deixa eu tentar explicar de novo.', act: () => { ok = 0; return step(0); } }, { t: 'Eu volto depois.' }]); const [t, opts] = o.q[k]; return say(pre + t, opts.map(([a, good, r]) => ({ t: a, act: () => { if (good) ok++; return step(k + 1, r + ' '); } }))); };
    return step(0);
  }
  addGuards() { if (this.guards || this.has('m10', 'recep') || this.mate('terra')) return; const T = this.terra; this.guards = [['robo', -8, 15], ['robo', 8, 15], ['drone', 0, 28]].map(([sp, x, z]) => this.c.aliens.addGroup({ id: 'tg' + x + z, species: [sp], x: T.X(x), z: T.Z(z), y: T.Y(), r: 4, level: 'terra', guard: true, temp: true })); }
  hackLobby() {
    const T = this.terra, M = this.M; M.complete('m10', 'recep'); T.lift = true; Audio.play('alert'); Bus.radio('Alto-falante', 'Atenção, funcionários: o soldado que voltou está no saguão. Todos contra ele!', 5);
    if (!this.mate('terra')) { this.c.aliens.wave(['robo', 'robo'], T.X(-16), T.Z(-16), { level: 'terra', y: T.Y() }); this.c.aliens.wave(['robo', 'drone'], T.X(15), T.Z(2), { level: 'terra', y: T.Y() }); }
    M.saveSoon();
  }
  serverOff(k) {
    const T = this.terra, M = this.M; M.complete('m10', 'sv' + (k + 1)); T.serverOff(k); Audio.play('beep'); const n = [1, 2, 3].filter((i) => this.has('m10', 'sv' + i)).length;
    Bus.radio(...[['Alto-falante', 'Servidor desligado. Enviando robôs.', 3], ['Diretor Falcão', 'Pare com isso agora! Você não sabe o que está fazendo!', 4], ['Diretor Falcão', 'Chega. Soltem o Titã!', 3]][n - 1]);
    if (n < 3 && !this.mate('terra')) this.c.aliens.wave(n === 1 ? ['robo', 'robo'] : ['robo', 'drone', 'drone'], T.X(22), T.Z(4), { level: 'terra', y: T.Y(70) }); M.saveSoon();
  }
  ending() {
    this.M.complete('m10', 'mapa'); this.c.cinema(FINAL, () => this.c.showVictory('fim'));
  }
  // ---------- estado do navio e da Terra de acordo com o que já foi feito ----------
  sync() {
    const N = this.nav, H = (id, o) => this.has(id, o); if (N) { if (H('mn', 'gerador')) N.setPower(true); if (H('mn', 'ze')) N.openZe(true); if (this.F.arsenal) N.unlockArsenal(); if (this.F.isca) this.clearLured(); }
    if (this.terra?.built) { const T = this.terra, C = T.city; for (const k of [0, 1, 2]) if (this.F['pred' + k] || this.has('mt', 't' + (k + 1)) || this.S.m10.status !== 'locked') C.ruin(k); if (this.S.m10.status !== 'locked') T.openField(); for (const o of C.orbs) { o.got = !!this.F.mems?.[o.k]; o.g.visible = !o.got && this.on('mt'); } if (this.F.voz) C.hero(); if (H('m10', 'recep')) T.lift = true; for (const k of [0, 1, 2]) if (H('m10', 'sv' + (k + 1))) T.serverOff(k); if (H('m10', 'tita')) T.openOffice(true); if (H('m10', 'transmitir')) T.showMap(); }
  }
  clearLured() { const ids = []; for (const s of this.nav.spawns) if (s.isca) (Array.isArray(s.species) ? s.species : [s.species]).forEach((_, i) => ids.push(s.id + ':' + i)); this.c.aliens.markDead(ids); }
  load() {
    this.bossG = null; const S = this.S, M = this.M; this.gente.clear();
    if (S.mt.status === 'locked' && S.m10.status !== 'locked') { if (S.m10.status === 'active' && !Object.keys(S.m10.done).length) { S.m10.status = 'locked'; S.mt.status = 'active'; M.track = 'mt'; } else { S.mt.status = 'done'; this.F.voz = 1; } } // jogo salvo antes de existir a cidade da Terra 
    if (S.m8.status === 'done') this.F.verdade = 1;
    if (S.mn.status === 'locked' && S.m2.status === 'done') { const t = M.track; M.start('mn', true); M.track = S.m6.status === 'done' ? 'mn' : t; } // jogo salvo antes de o navio ser a terceira missão
    if (S.mn.status === 'active') for (const h of HELPERS) if (S[h].status === 'locked' && this.F[h]) M.start(h, true);
    if (S.m9.status === 'active' && this.has('m9', 'marta')) this.makePod(); this.sync();
  }
  prepare(level) { if (level === 'terra') { this.makeTerra(); this.sync(); this.addGuards(); } }
  // ---------- pontos de interação ----------
  interactables(P) {
    const out = [], S = this.S, M = this.M, inv = this.c.inv, N = this.nav; const add = (id, p, r, lb, hold, action, disabled) => out.push({ id, x: p.x, y: p.y, z: p.z, r, label: lb, hold: disabled ? 0 : hold, disabled, action });
    if (!P.level) {
      const fs = this.piers();
      if (S.h1.status === 'active' && fs.l) add('h1', { x: fs.l.x, z: fs.l.z }, 2.6, 'Pegar a chave pendurada no píer', 1, () => { M.give('chave_arsenal'); M.complete('h1', 'pegar'); Bus.hint('Use a chave na ponte de comando do navio Esperança.', 5); });
      if (S.h2.status === 'active' && S.h2.done.rafa && fs.m) add('h2', { x: fs.m.x, z: fs.m.z }, 2.6, 'Ligar a isca de som', 2, () => { inv.remove('isca_som', 1); this.F.isca = 1; this.clearLured(); M.complete('h2', 'ligar'); Audio.play('alert', { vol: 0.6 }); Bus.radio('Rafa', 'Funcionou! Tem um monte deles pulando do navio atrás do som!', 5); });
      if (this.podAt && this.on('m9') && !this.has('m9', 'capsula')) add('pod', this.podAt, 3, 'Examinar a cápsula', 1.5, () => this.podTalk());
      const camp = this.c.plan.special.refuges?.[0]?.fire; if (camp && this.on('m9') && this.has('m9', 'capsula') && !this.has('m9', 'reunir')) { add('reunir', camp, 4.5, 'Contar a verdade para todos', 1, () => this.tellAll()); out[out.length - 1].pri = 6; }
      const fx = this.c.plan.special.fenix; if (fx && ((this.on('m9') && this.has('m9', 'reunir')) || this.on('mt') || this.on('m10'))) add('terra', fx, 19, 'Voar para a Terra de verdade', 1.5, () => this.flyToEarth());
      return out;
    }
    if (P.level === 'navio') {
      const act = this.on('mn');
      if (!N.zeOpen) add('ze', N.zeDoorAt, 2, 'Quebrar a tranca do contêiner', 2.5, () => { N.openZe(); Audio.play('open', { pos: P.p }); if (act) M.complete('mn', 'ze'); });
      if (!N.power) add('gerador', N.gen, 1.9, 'Ligar o gerador', 3, () => { N.setPower(true); Audio.play('objective'); if (act) M.complete('mn', 'gerador'); Bus.radio('Capitã Helena', 'A luz voltou! O elevador da ponte está funcionando. Suba!', 5); M.saveSoon(); });
      if (!this.F.arsenal) { const k = inv.count('chave_arsenal'); add('arsenal', N.arsenal, 2, k ? 'Destrancar o arsenal com a chave' : 'Arsenal trancado (a Iara, do porto, sabe da chave)', 1, () => { inv.remove('chave_arsenal', 1); this.F.arsenal = 1; N.unlockArsenal(); Audio.play('open', { pos: P.p }); Bus.notify('Arsenal aberto!', 'ok'); }, !k); }
      if (this.F.enf) add('enf', N.enf, 1.9, 'Usar a enfermaria (cura tudo)', 1, () => { P.heal(100); Audio.play('pickup'); Bus.notify('Vida recuperada', 'ok'); }); else { const k = inv.count('mala_medica'); add('enf', N.enf, 1.9, k ? 'Montar a enfermaria com a mala médica' : 'Enfermaria vazia (o Dr. Caio pode montar uma mala)', 1.5, () => { inv.remove('mala_medica', 1); this.F.enf = 1; P.heal(100); Audio.play('pickup'); Bus.notify('Enfermaria pronta: cure-se aqui quando quiser', 'ok'); }, !k); }
      if (!this.F.pistas?.carimbo) { add('carimbo', { x: N.X(-5.5), y: N.C.y, z: N.Z(-7.3) }, 2.2, 'Ler o carimbo do contêiner', 0.6, () => this.clue('carimbo')); add('carimbo2', { x: N.X(9.5), y: N.C.y, z: N.Z(7.3) }, 2.2, 'Ler o carimbo do contêiner', 0.6, () => this.clue('carimbo')); }
      if (!this.F.pistas?.rota) add('rota', N.radio, 1.9, 'Olhar o mapa da capitã', 0.6, () => this.clue('rota'));
      if (inv.count('sinalizador') && this.bossG && !this.has('mn', 'chefe') && Math.abs(P.p.y - N.C.y) < 1.5) add('sinal', { x: P.p.x, y: P.p.y, z: P.p.z }, 3, 'Usar o sinalizador (morteiro)', 0.8, () => { inv.remove('sinalizador', 1); this.mortar = { n: 5, t: 1.8 }; Bus.radio('Dante', 'Vi o seu sinal! Fogo! Fica longe do bicho!', 4); });
    }
    if (P.level === 'terra' && this.terra) this.gente.interactables(P, add);
    if (P.level === 'terra' && this.terra && this.on('mt')) {
      const T = this.terra, C = T.city, at = (p) => ({ x: T.X(p.x), y: T.Y(0.15), z: T.Z(p.z) }), q = inv.count('carga_vertice'), has = (o) => this.has('mt', o);
      for (const o of C.orbs) if (!o.got) add('mem' + o.k, o, 2.4, 'Tocar na lembrança', 0.8, () => this.memory(o));
      if (!has('voz') && C.vb[0].state < 1) { const p = C.vb[0].f.at(1.6, -1.7); add('voz', at(p), 2, 'Trocar a mensagem da Torre da Voz', 1.5, () => this.voice()); }
      if (!has('devolver') && C.vb[2].state < 1) add('dev', at(C.vb[2].mach), 2.2, 'Devolver as lembranças roubadas', 3, () => { M.complete('mt', 'devolver'); Audio.play('mission'); P.heal(100); Bus.radio('Voz da máquina', 'Devolvendo 4.812 lembranças. Abrindo os arquivos... pronto.', 4); setTimeout(() => Bus.radio('Nina', 'A rua inteira parou! As pessoas estão lembrando dos filhos, dos amigos... Você conseguiu!', 6), 4800); M.saveSoon(); });
      for (const b of C.vb) { if (b.state > 0) continue; const p = b.k === 0 ? b.f.at(-1.8, 0.6) : b.at, wait = b.k === 0 && !has('voz') ? 'Primeiro troque a mensagem no painel' : b.k === 2 && !has('devolver') ? 'Primeiro devolva as lembranças' : !q ? 'Falta uma carga de implosão (fale com o Guarda Otávio)' : null; add('pl' + b.k, at(p), 2.3, wait || 'Plantar a carga: ' + b.name, 2.5, () => this.plant(b), !!wait); }
    }
    if (P.level === 'terra' && this.terra && this.on('m10')) {
      const T = this.terra;
      if (!this.has('m10', 'recep')) add('recep', T.pc, 2, 'Liberar o elevador', 2.5, () => { M.complete('m10', 'entrar', true); this.hackLobby(); });
      for (const s of T.servers) if (!s.off) add('sv' + s.k, s, 2.2, 'Desligar o servidor ' + (s.k + 1), 2.5, () => this.serverOff(s.k));
      add('cap', T.capsule, 2, 'Ler a etiqueta da cápsula vazia', 0.5, () => this.panel('Cápsula vazia', 'etiqueta', 'SOLDADO DE ELITE — UNIDADE DELTA. Mandado para: Ômega-7. Memória: trocada. Ele vai acordar num porão e achar que está em casa.', 'Então eu saí daqui...'));
      add('cap2', T.capsuleB, 2, 'Ler a etiqueta da cápsula', 0.5, () => this.panel('Cápsula ocupada', 'etiqueta', 'Vai para: Ômega-9. Partida: amanhã. História: "os aliens invadiram a sua cidade".', 'Amanhã, não. Ninguém mais vai.'));
      if (this.has('m10', 'diretor') && !this.has('m10', 'transmitir')) add('tx', T.tx, 2, 'Transmitir a verdade para o mundo', 4, () => this.broadcast());
      if (this.has('m10', 'transmitir')) add('mapa', T.mapAt, 3, 'Olhar o mapa secreto', 0.6, () => this.ending());
    }
    return out;
  }
  panel(name, role, text, t) { this.c.ui.openPanelDialogue({ name, def: { role } }, { text, opts: [{ t }] }); }
  // pontas dos píeres de pesca: a do meio e a mais a leste
  piers() { if (this._p) return this._p; const f = (this.c.plan.fishSpots || []).filter((q) => q.fz === 1).sort((a, b) => a.x - b.x), xs = f.filter((q, i) => i % 2 === 0); return this._p = { m: xs[Math.floor(xs.length / 2)] || f[0], l: xs[xs.length - 1] || f[0] }; }
  podTalk() {
    const M = this.M; const say = (text, opts) => ({ text, opts });
    const fim = { t: 'Preciso contar isso para todo mundo.', act: () => { M.complete('m9', 'capsula'); M.saveSoon(); return null; } };
    this.c.ui.openPanelDialogue({ name: 'Cápsula de pouso', def: { role: 'Corporação Vértice' } }, say('A porta está aberta. Dentro tem um lugar com o seu nome e um telão rachado. Ele liga sozinho.', [{ t: 'Ver a mensagem.', next: say('"Bem-vindo a Ômega-7, soldado. Este planeta tem cristais que valem uma fortuna, e donos que não querem vender. Por isso trocamos a sua memória. Você vai achar que está na Terra."', [{ t: 'E a nave-mãe?', next: say('"A grande nave no céu é a defesa deles. Destrua-a, e a Vértice poderá pousar. As pessoas que você encontrar foram mandadas antes, com a mesma missão. Elas também não lembram."', [fim]) }]) }]));
  }
  tellAll() {
    const M = this.M; const say = (text, opts) => ({ text, opts });
    const fim = { t: 'Eu vou até lá acabar com isso.', act: () => { M.complete('m9', 'reunir'); M.give('kit', 2); M.give('fuzil', 40); Bus.radio('Sofia', 'O mapa do Esperança já está na Fênix. Ela sabe o caminho para a Terra. Boa sorte!', 6); M.saveSoon(); return null; } };
    this.c.ui.openPanelDialogue({ name: 'Todos no acampamento', def: { role: 'em volta da fogueira' } }, say('Você conta tudo. Ninguém fala nada. Só dá para ouvir a fogueira.', [{ t: 'A gente veio da Terra. Todos nós.', next: say('Dr. Caio: "Então a nave só estava defendendo a casa dela..." Bruno: "E a gente derrubou." Marta segura a sua mão: "Você não sabia. Nenhum de nós sabia."', [{ t: 'A Vértice sabia.', next: say('Marta: "Tem outras pessoas dormindo na Terra, esperando a vez delas. Se ninguém parar essa empresa, isso nunca acaba."', [fim]) }]) }]));
  }
  broadcast() {
    const M = this.M; M.complete('m10', 'transmitir'); this.terra.showMap(); Audio.play('mission');
    const L = [['Transmissão mundial', 'Aqui está tudo: os vídeos, os planetas, os nomes. O mundo inteiro está vendo.', 5], ['Repórter', 'Urgente: a Corporação Vértice está sendo fechada neste momento. A polícia está entrando no prédio.', 6], ['Rafa', 'Você conseguiu! Acabou! ...Espera. O que é esse mapa atrás de você?', 5]]; let t = 0.5; for (const [w, x, d] of L) { setTimeout(() => Bus.radio(w, x, d), t * 1000); t += d; } M.saveSoon();
  }
  // ---------- conversas ----------
  dialogue(n, P) {
    const S = this.S, M = this.M, inv = this.c.inv; const say = (text, opts) => ({ text, opts: opts.filter(Boolean) }), bye = { t: 'Até mais.' }; if (n.spec) return this.gente.talk(n, say); const earth = this.earthTalk(n, P, say, bye); if (earth) return earth; const onShip = n.level === 'navio', act = this.on('mn');
    const help = (id, t, text) => S[id].status === 'locked' && (S.mn.status === 'active') && !this.has('mn', 'chefe') ? { t, act: () => { M.start(id); this.F[id] = 1; return say(text, [bye]); } } : null;
    switch (n.id) {
      case 'rafa':
        if (act && !this.has('mn', 'rafa')) return say('Escuta isso! Um pedido de socorro, vindo do MAR. É o Esperança, um navio cargueiro gigante parado perto da costa. Tem gente viva lá... e um monte de alien.', [
          { t: 'Quem está pedindo ajuda?', next: say('Uma engenheira, a Sofia. Só ela sabe consertar a única nave nossa que chega até a nave-mãe. Sem ela a gente não sai do chão.', [{ t: 'Vou buscar todo mundo.', act: () => { M.complete('mn', 'rafa'); this.F.h2 = 1; M.start('h2', true); M.track = 'mn'; return say('Vá de barco ou nadando. A escada amarela fica do lado da praia. E junta 3 eletrônicos para mim: eu monto uma isca de som que tira parte dos aliens do navio. A Iara e o Dante, do porto, e o Dr. Caio também podem ajudar.', [bye]); } }]) }]);
        if (S.h2.status === 'active' && !S.h2.done.rafa && inv.count('eletronicos') >= 3) return say('Três eletrônicos! Dá aqui... fio com fio... pronto. Uma isca de som. Ligue na ponta do píer do meio, na praia.', [{ t: 'Deixa comigo.', act: () => { M.complete('h2', 'pecas', true); inv.remove('eletronicos', 3); M.give('isca_som'); M.complete('h2', 'rafa'); return null; } }]);
        if (this.on('m9') && !this.has('m9', 'sinal')) return say('Eu consegui traduzir a mensagem da nave. Senta. Ela diz: "Este planeta é nosso. Pedimos que fossem embora. Nunca quisemos lutar."', [
          { t: 'Como assim, "este planeta"?', next: say('Olha para cima, soldado. Duas luas e um planeta com anéis. Tinha um satélite escondendo o céu de verdade. Quando a nave explodiu, ele pifou. A gente... não está na Terra.', [{ t: 'E a gravação do Coronel?', next: say('Consertei o final. Escuta: "...a nave não é o que disseram. Ela protege este lugar. NÃO usem a ogiva!" Ele tentou avisar. Fala com a Marta. Ela lembrou de uma coisa.', [{ t: 'Vou falar com ela.', act: () => { M.complete('m9', 'sinal'); this.clue('barros'); return null; } }]) }]) }]);
        if (this.on('m9')) return say('Eu ainda não acredito. Eu tinha uma casa, um cachorro... e isso tudo foi há quanto tempo?', [bye]);
        return null;
      case 'marta':
        if (this.on('m9') && this.has('m9', 'sinal') && !this.has('m9', 'marta')) return say('Quando o céu apagou, eu lembrei. Eu não sou daqui. Eu entrei numa nave, com um capacete igual ao seu. Eu também era soldado. Eu também vim salvar a Terra.', [
          { t: 'Você veio antes de mim?', next: say('Todos nós viemos. O Rafa, o Caio, o Bruno... A gente chegou, a memória sumiu, e sobrou só a mesma frase: "há doze dias". Faz muito mais que doze dias.', [{ t: 'Quem fez isso com a gente?', act: () => { M.complete('m9', 'marta'); this.clue('dias'); return say('Uma empresa. Não lembro o nome. Mas a explosão rachou o chão perto da sua casa, e apareceu uma cápsula de metal. Vai ver o que é.', [bye]); } }]) }]);
        if (this.on('m9') && this.has('m9', 'capsula')) return say('O nome era Vértice... Eu lembrei. Reúna todo mundo na fogueira. Eles precisam ouvir de você.', [bye]);
        if (this.on('m10')) return say('Vá para a Terra e acabe com a Vértice. Por todos nós.', [bye]);
        return null;
      case 'caio':
        if (S.h3.status === 'active' && this.meds() >= 2) return say('Perfeito. Com isto eu monto uma mala médica completa. Leve para a Dra. Yara, na enfermaria do navio.', [{ t: 'Pode deixar, doutor.', act: () => { let k = 2; for (const id of ['bandagem', 'kit']) { const q = Math.min(k, inv.count(id)); if (q) inv.remove(id, q); k -= q; } M.complete('h3', 'itens', true); M.give('mala_medica'); M.complete('h3', 'caio'); return null; } }]);
        if (S.h3.status === 'locked' && act && !this.has('mn', 'chefe') && !(S.s1.status === 'active' && S.s1.done.farm)) return say('Soube do navio. A Dra. Yara está lá, e ela não tem mais nada. Se eu montar uma mala médica, a enfermaria de bordo volta a funcionar.', [{ t: 'Do que você precisa?', act: () => { this.F.h3 = 1; M.start('h3'); return say('Dois kits ou bandagens, tanto faz. Eu cuido do resto.', [bye]); } }, { t: 'Pode cuidar dos meus ferimentos?', act: () => { P.heal(100); Audio.play('pickup'); return say('Pronto. Tente não levar tantos tiros.', [bye]); } }, bye]);
        return null;
      case 'iara': { const h = help('h1', 'Você sabe alguma coisa do navio Esperança?', 'Sei! Tem um arsenal inteiro na ponte dele, trancado. O marinheiro fugiu e perdeu a chave no píer de pesca do leste, bem na ponta. Se achar, é sua.'); return h ? say('Bem-vindo ao porto. Está vendo aquele navio enorme lá fora? Ninguém tem coragem de chegar perto.', [h, { t: 'Quero negociar.', act: () => { this.c.ui.openTrade(); return null; } }, bye]) : null; }
      case 'dante': {
        if (S.h4.status === 'active' && S.h4.done.k8 && !S.h4.done.dante) return say('Rua limpa! Montei o morteiro virado para o navio. Leve este sinalizador. Quando o bicho grande aparecer no convés, acenda. O resto é comigo.', [{ t: 'Não vai errar, hein?', act: () => { M.give('sinalizador'); this.F.dante = 1; M.complete('h4', 'dante'); return say('Eu? Errar? Só fica longe dele.', [bye]); } }]);
        const h = help('h4', 'Pode me ajudar com o navio?', 'Achei um morteiro velho aqui no cais. Só preciso de sossego para montar. Derrote oito aliens e volte aqui.'); return h && n.loc !== 'party' ? { extra: [h] } : null; }
      case 'kenji': return this.F.pistas?.escudo ? null : { extra: [{ t: 'O que você descobriu do escudo?', act: () => { this.clue('escudo'); return say('Uma coisa que não me deixa dormir. O escudo não cobre só a nave. Ele cobre a cidade inteira. Parece feito para não deixar ninguém ENTRAR no planeta. Quem se protege assim... está atacando ou defendendo?', [bye]); } }] };
      case 'vovo': return this.F.pistas?.horas ? null : { extra: [{ t: 'Que relógio bonito!', act: () => { this.clue('horas'); return say('Era da minha mãe. Nunca errou um minuto. Mas, desde que tudo começou, ele atrasa duas horas por dia. Ou o relógio cansou... ou o dia aqui tem 26 horas.', [bye]); } }] };
      case 'tonico': if (this.has('mn', 'volta') && !this.F.irmaos) return say('Zé! Meu irmão Zé está vivo! (enxuga os olhos) Você trouxe ele de volta do mar. Eu não tenho como pagar isso, mas vou tentar.', [{ t: 'Família não tem preço.', act: () => { this.F.irmaos = 1; M.give('reparo', 1); inv.sucata += 80; inv.changed(); return say('Pega! E olha: o bom café é por minha conta. Para sempre.', [bye]); } }]); return null;
      // ---------- gente do navio ----------
      case 'ze': if (!onShip) return say('Terra firme! Nunca mais reclamo de areia no sapato. O Tonico não para de me abraçar.', [bye]);
        if (act) M.complete('mn', 'ze'); return say('Rapaz do céu, você me achou! Eu sou o Zé. Saí para pescar, o céu piscou, e quando vi estava boiando perto deste navio. Aí os bichos me trancaram aqui.', [{ t: 'Seu irmão Tonico está esperando você.', next: say('O Tonico está vivo?! Então eu não morro aqui de jeito nenhum! O pessoal está na torre branca: no refeitório tem o cozinheiro e a doutora. Eu espero aqui, quietinho.', [bye]) }, bye]);
      case 'nando': if (!onShip) return say('Montei uma cozinha com três latas e um sonho. Quer sopa?', [this.F.food_nando === undefined || G.time - this.F.food_nando > 240 ? { t: 'Quero!', act: () => { this.F.food_nando = G.time; M.give('comida', 2); return say('Cuidado que está quente!', [bye]); } } : null, bye]);
        if (act) M.complete('mn', 'coz'); return say('Abaixa a arma, eu sou só o cozinheiro! Nando. Eu segurei a porta com uma frigideira durante dias.', [{ t: 'Fique aqui. Vou tirar todo mundo do navio.', next: say('A Sofia desceu para ligar o gerador e não voltou. A escada para lá fica do lado de fora, no convés, perto da borda. Leva isto para a viagem.', [{ t: 'Obrigado, Nando.', act: () => { if (!this.F.nandoGift) { this.F.nandoGift = 1; M.give('comida', 2); M.give('agua', 1); } return null; } }]) }]);
      case 'yara': if (!onShip) return say('Eu e o Caio dividimos os plantões agora. Pela primeira vez, consegui dormir.', [{ t: 'Pode cuidar dos meus ferimentos?', act: () => { P.heal(100); Audio.play('pickup'); return say('Prontinho.', [bye]); } }, bye]);
        if (act) M.complete('mn', 'coz'); return say('Sou a Dra. Yara. Estão todos vivos, mas a minha enfermaria está vazia.', [inv.count('mala_medica') ? { t: 'O Dr. Caio mandou esta mala médica.', act: () => { inv.remove('mala_medica', 1); this.F.enf = 1; P.heal(100); return say('O Caio é um anjo! Pronto: quando se machucar, use a maca aqui do lado.', [bye]); } } : this.F.enf ? { t: 'Pode me curar?', act: () => { P.heal(100); Audio.play('pickup'); return say('Pronto. Volte inteiro.', [bye]); } } : { t: 'Aguente firme.', next: say('Vou aguentar. Procure a Sofia na casa de máquinas.', [bye]) }]);
      case 'sofia': if (!onShip) return say(this.on('m9') || this.on('m10') ? 'Eu achava que o mapa do Esperança era um código. Era uma rota no espaço, o tempo todo.' : this.S.m7.status === 'locked' ? 'Obrigada por me tirar daquele navio. A Força Aérea conseguiu capturar uma nave deles, a Fênix, e eu ajudei a montar metade dela. Nem lembro direito onde... estranho. Quando o escudo cair, ela vai ser o nosso caminho até lá em cima.' : 'A Fênix é linda, né? Eu ajudei a montar metade dela. Nem lembro direito onde... estranho.', [!this.F.sofiaNav && this.on('m7') && !this.has('m7', 'nav') ? { t: 'Você consegue ajudar com a Fênix?', act: () => { this.F.sofiaNav = 1; M.give('nav_fenix'); return say('Com certeza. Tirei este computador de navegação do Esperança. É do mesmo tipo! Uma peça a menos para você procurar.', [bye]); } } : null, bye]);
        if (act) M.complete('mn', 'sofia'); return say(this.nav.power ? 'Foi você que ligou o gerador? Eu estava presa atrás dessas caixas, com eles andando em volta. Sou a Sofia, engenheira.' : 'Shhh! Eles estão aqui. Sou a Sofia. O painel do gerador fica na máquina amarela, daquele lado. Liga para mim?', [{ t: 'O Rafa disse que você conserta naves.', next: say('Conserto! Ajudei a montar a Fênix, a única nave nossa que chega até a nave-mãe. Me tire daqui e um dia eu boto ela para voar. A Capitã Helena está na ponte, lá em cima. Ela decide quando a gente sai.', [bye]) }, bye]);
      case 'helena': if (!onShip) return say('Um capitão nunca abandona a tripulação. E agora a minha tripulação é este acampamento.', [bye]);
        if (act && !this.has('mn', 'helena')) return say('Capitã Helena, do Esperança. Eu vi você cruzar o convés inteiro sozinho. Foi a coisa mais corajosa, ou mais maluca, que eu já vi.', [
          { t: 'Vim tirar vocês daqui.', next: say('Eu tenho um bote de resgate que leva todos nós. Mas tem um problema: um Ceifador enorme dorme na água, do lado do navio. Com o barulho do gerador... ele acordou.', [{ t: 'Eu cuido dele.', act: () => { M.complete('mn', 'helena'); M.give('granada', 3); M.saveSoon(); return say('Então desça ao convés e mostre quem manda. Leve estas granadas. O ponto fraco dele é o saco verde embaixo do corpo.', [{ t: 'Já volto.' }]); } }]) },
          { t: 'Para onde este navio ia?', next: say('Sabe que... eu não lembro? O mapa fala em "Rota 7". Eu olho para ele todo dia e não reconheço nenhum mar.', [{ t: 'Estranho... Vim tirar vocês daqui.', next: say('Tenho um bote para todos, mas um Ceifador enorme acordou com o barulho do gerador. Ele está subindo no convés.', [{ t: 'Eu cuido dele.', act: () => { M.complete('mn', 'helena'); M.give('granada', 3); M.saveSoon(); return say('Desça ao convés. O ponto fraco dele é o saco verde embaixo do corpo.', [{ t: 'Já volto.' }]); } }]) }]) }]);
        if (act && !this.has('mn', 'chefe')) return say('O Ceifador está lá embaixo, no convés. Cuidado com os braços dele!', [bye]);
        if (act) return say('Você conseguiu! O bote está pronto. Todos a bordo... quer dizer, todos fora de bordo!', [{ t: 'Vamos para casa.', act: () => { this.c.fade(() => this.goHome()); return null; } }, { t: 'Ainda quero olhar o navio.' }]);
        return say('O navio continua aqui, se você quiser voltar.', [bye]);
      case 'falcao':
        if (this.has('m10', 'diretor')) return say('Vocês não vão conseguir provar nada...', [{ t: 'O mundo inteiro vai ver.' }]);
        return say('Impressionante. De todos os soldados que eu mandei para lá, você é o primeiro que voltou.', [
          { t: 'Você mentiu para todo mundo!', next: say('Eu dei a vocês um motivo para lutar! Ninguém ia arriscar a vida por cristais. Mas para salvar a Terra... ah, para isso todos dizem sim.', [{ t: 'Aquela nave só protegia a casa deles.', next: say('E você a derrubou para mim. Obrigado, aliás. Fique do meu lado e eu te faço rico. O que me diz?', [
            { t: 'Não. Acabou, Falcão.', act: () => this.arrest(say) }, { t: 'Eu vim por quem você enganou.', act: () => this.arrest(say) }]) }]) }]);
      default: return null;
    }
  }
  // ---------- gente da cidade da Terra ----------
  earthTalk(n, P, say, bye) {
    const M = this.M, inv = this.c.inv, act = this.on('mt'), H = (o) => this.has('mt', o), mem = this.F.mems || {}, fim = this.has('m10', 'transmitir'), done = (o) => { M.complete('mt', o); M.saveSoon(); };
    switch (n.id) {
      case 'nina':
        if (act && !H('nina')) return say('Ei! Entra, rápido, e sai da janela! ...Você está bem? Eu vi você caído no beco. Você é a pessoa dos cartazes.', [
          { t: 'Eu não lembro de nada. Que cidade é esta?', next: say('Você está na Terra. E a Corporação Vértice disse na TV que "um soldado perigoso voltou, e não era para ele voltar". Muita gente acreditou. Eu, não. O meu irmão foi trabalhar para eles e nunca mais ligou.', [
            { t: 'Por que todo mundo me odeia?', next: say('Nem todo mundo. Tem a Torre da Voz, que fala dentro da cabeça de quem usa aquele aparelho laranja. Esses vão querer brigar com você. Se chegar por trás, sem barulho, dá para tirar o aparelho. A pessoa volta ao normal na hora.', [
              { t: 'E a minha memória?', act: () => { M.complete('mt', 'nina'); M.start('h5', true); M.give('comida', 2); M.give('kit', 1); M.saveSoon(); return say('Desde que você caiu, apareceram três luzes laranja pela cidade. Uma num beco, uma na rua da torre e uma no parque. Acho que são suas. E tem gente boa que só precisa ouvir a verdade: o Guarda Otávio, a Bia do jornal, o Seu Waldir do mercado e a Vera, no parque. Leva este lanche.', [{ t: 'Obrigado, Nina. De verdade.' }]); } }]) }]) }]);
        return say(fim ? 'A cidade inteira está na rua comemorando. O café hoje é de graça para todo mundo. E o meu irmão ligou! Ele acordou!' : this.on('m10') ? 'O prédio grande está sem barreira. Lá dentro ninguém vai ser legal com você. Toma cuidado.' : 'Quer um café? Você parece que não dorme há sete anos-luz.', [this.F.food_nina === undefined || G.time - this.F.food_nina > 240 ? { t: 'Aceito um lanche.', act: () => { this.F.food_nina = G.time; M.give('comida', 2); P.heal(40); return say('Prontinho. Volte inteiro!', [bye]); } } : null, act ? { t: 'O que eu faço agora?', act: () => say(!H('mem') ? 'Procure as luzes laranja e converse com as pessoas que eu falei. Abra o mapa para achar os lugares.' : !H('t1') || !H('t2') || !H('t3') ? 'O Otávio tem umas cargas de implosão guardadas. Derrube a torre, a fábrica e o laboratório. São eles que mantêm a barreira da sede.' : 'Falta pouco!', [bye]) } : null, bye]);
      case 'otavio':
        if (act && !H('otavio')) return say('Parado aí! Eu conheço esse rosto. Está em todos os cartazes. Mãos para cima, e fale devagar.', [{ t: 'Só quero conversar.', act: () => this.convince({ name: 'Otávio', q: [
          ['Conversar? A minha ordem é prender você. Por que eu não faria isso?', [['Porque eu sou mais forte que você.', false, 'Isso foi uma ameaça?'], ['Pode me prender depois. Antes, me responda: que crime eu cometi?', true, 'Crime... Sabe que o papel não diz? Está em branco.'], ['Porque a sua ordem é boba.', false, 'Respeito, por favor.']]],
          ['A Vértice disse que você é perigoso. Eu protejo esta cidade há vinte anos.', [['Então me ajude a proteger. As pessoas estão sumindo.', true, 'Eu tenho uma gaveta cheia de gente sumida. Todos trabalhavam para eles.'], ['Vinte anos fazendo o quê?', false, 'Como é que é?'], ['Eu sou perigoso mesmo.', false, 'Pelo menos é sincero.']]],
          ['E se você estiver mentindo para mim?', [['Não estou, e pronto.', false, 'Hum.'], ['Não acredite em mim nem neles. Olhe as provas da sua gaveta.', true, 'Olhar as provas. É o que um guarda de verdade faria.'], ['Todo mundo mente.', false, 'Que resposta triste.']]]],
          fail: 'Não me convenceu. Mas eu também não vou prender ninguém com um papel em branco.', end: 'Eu estava obedecendo sem pensar. Chega. Peguei estas três cargas de implosão numa obra ilegal da Vértice. Derrube os prédios deles, mas saia de dentro antes! E o armário da guarda é seu.', win: () => { M.give('carga_vertice', 3); M.give('fuzil', 40); M.give('leve', 40); done('otavio'); } }) }, bye]);
        return say(act && !inv.count('carga_vertice') && [0, 1, 2].some((k) => !this.F['pred' + k]) ? 'Ficou sem carga? Eu guardei mais uma.' : 'Eu cuido das ruas. Você cuida deles.', [act && !inv.count('carga_vertice') && [0, 1, 2].some((k) => !this.F['pred' + k]) ? { t: 'Preciso dela.', act: () => { M.give('carga_vertice', 1); return say('Aqui. Oito segundos, hein? Corra!', [bye]); } } : null, bye]);
      case 'bia':
        if (act && !H('bia')) return say('O soldado dos cartazes, dentro da minha redação! Ou eu grito, ou eu faço a entrevista da minha vida. Me convença.', [Object.keys(mem).length ? { t: 'Faça a entrevista.', act: () => this.convince({ name: 'Bia', q: [
          ['Primeira pergunta. De onde você veio?', [['De Ômega-7, um planeta que a Vértice quer roubar. Eles me fizeram achar que era a Terra.', true, 'Um planeta?! Está gravando... continua.'], ['Isso é segredo.', false, 'Segredo não vende jornal.'], ['Daqui mesmo.', false, 'Hum. Não bate com o que eu sei.']]],
          ['E você fez alguma coisa errada lá?', [['Não. Eu sou o herói da história.', false, 'Todo mundo fala isso.'], ['Fiz. Derrubei uma nave que só defendia a casa dela. Eu não sabia.', true, 'Você admite... Isso é coragem.'], ['Próxima pergunta.', false, 'Está fugindo do assunto.']]],
          ['Que prova você tem?', [['A minha palavra.', false, 'Palavra é pouco para a primeira página.'], ['A minha memória: eu ouvi eles mandarem usar o raio em mim. E tem um laboratório cheio disso.', true, 'O Laboratório de Memória! Eu sempre quis saber o que tinha lá!'], ['Você é jornalista, descubra.', false, 'Que ajuda, hein?']]]],
          fail: 'Assim eu não consigo publicar. Preciso da verdade inteira, mesmo a parte feia.', end: 'Isso vai para a primeira página AGORA. Quem ler vai pensar duas vezes antes de gritar com você.', win: () => { this.F.jornal = 1; M.give('kit', 1); done('bia'); } }) } : { t: 'Eu... não lembro de nada.', next: say('Sem memória não tem entrevista. Ache pelo menos uma daquelas luzes laranja e volte aqui.', [bye]) }, bye]);
        return say(this.F.voz ? 'A torre mudou de mensagem e o telefone da redação não para. Todo mundo quer falar de quem sumiu!' : 'Edição extra! "ELE VOLTOU PARA NOS AVISAR". Gostou do título?', [bye]);
      case 'waldir':
        if (act && !H('waldir')) return say('Não vendo para bandido! Sai do meu mercado! Aquela voz avisou: "o soldado é seu inimigo".', [{ t: 'Calma, Seu Waldir. Eu não vou pegar nada.', act: () => this.convince({ name: 'Seu Waldir', q: [
          ['Ah, sabe o meu nome? Andou me espionando?', [['Está escrito no seu avental.', true, 'Está... É mesmo. (dá uma risadinha)'], ['Sei tudo sobre você.', false, 'Viu? Eu sabia!'], ['E se eu tiver?', false, 'Fora!']]],
          ['A voz fala comigo o dia todo. Desde que a minha esposa foi embora, só ela conversa comigo.', [['Que bobagem, é só um rádio.', false, 'Bobagem para você.'], ['Deve ser solitário. O senhor quer conversar comigo um pouco?', true, 'Faz tempo que ninguém pergunta isso.'], ['Então obedece a ela, ué.', false, 'É o que eu faço...']]],
          ['E o que essa voz ganharia mentindo para um velho?', [['O senhor compra o que ela manda e desconfia de quem ela manda. É isso que ela ganha.', true, 'Eu comprei quarenta caixas de biscoito Vértice este mês. Eu nem gosto daquele biscoito!'], ['Nada. Ela é legal.', false, 'Pois é.'], ['Não sei.', false, 'Então por que veio?']]]],
          fail: 'Eu ainda não confio em você. Mas você foi educado. Pode voltar.', end: 'Tirei o aparelho da orelha. Que silêncio gostoso! Pega o que precisar da prateleira. E, se quiser trocar coisas, eu faço preço de amigo.', win: () => { M.give('comida', 3); M.give('agua', 2); M.give('bandagem', 2); done('waldir'); } }) }, bye]);
        return say('Meu amigo! Entra! Hoje tem pão quentinho.', [{ t: 'Quero negociar.', act: () => { this.c.ui.openTrade(); return null; } }, bye]);
      case 'vera':
        if (act && !H('vera')) return say('Você é o soldado... O meu Davi também é soldado. A Vértice disse que ele está treinando longe e que gente como você quer fazer mal a ele. Vá embora, por favor.', [mem[1] ? { t: 'Vera, eu lembro do Davi.', act: () => this.convince({ name: 'Vera', q: [
          ['Você... conhece o meu filho? Onde ele está?', [['Dormindo numa cápsula, do lado da minha. Eu vi a senhora chorando no vidro.', true, 'Era você... Eu lembro. Você sorriu para mim naquele dia.'], ['Esquece, não é nada.', false, 'Por favor, me fale!'], ['Ele está ótimo!', false, 'Você está falando isso só para me acalmar.']]],
          ['Ele está sofrendo?', [['Muito.', false, '(ela começa a tremer)'], ['Não. Ele está dormindo, e ainda dá tempo de acordar ele.', true, 'Ainda dá tempo... Graças a Deus.'], ['Não sei e não importa.', false, 'Como não importa?!']]],
          ['Por que você faria isso por mim? Você nem me conhece.', [['Porque a senhora vai me pagar.', false, 'Eu não tenho dinheiro...'], ['Porque alguém prometeu acordar o Davi, e esse alguém fui eu.', true, 'Então cumpra. Por favor, cumpra.'], ['Porque sim.', false, 'Hum.']]]],
          fail: 'Eu quero tanto acreditar em você... Me explique melhor.', end: 'Eu limpo as salas da Vértice à noite. Leve o meu crachá: com ele na roupa, os seguranças demoram mais para desconfiar. Traga o meu filho para casa.', bye: 'Eu prometo.', win: () => { this.F.cracha = 1; Bus.notify('Crachá da Vértice: os seguranças demoram mais para notar você', 'item'); done('vera'); } }) } : { t: 'Eu queria ajudar, mas não lembro de nada.', next: say('Então nós dois perdemos alguma coisa.', [bye]) }, bye]);
        return say(fim ? 'O Davi acordou! Ele perguntou se tinha bolo. (ela ri e chora ao mesmo tempo) Obrigada.' : 'Eu fico aqui neste banco. Era onde ele brincava quando era pequeno.', [bye]);
      default: return null;
    }
  }
  arrest(say) { this.M.complete('m10', 'diretor'); this.M.saveSoon(); return say('Espera... os servidores estão desligados. Meus robôs não respondem. (senta na cadeira) Eu... eu não tenho mais ninguém, não é?', [{ t: 'Não. Agora o mundo vai saber.' }]); }
  // a câmera voa da praia até o navio enquanto o pedido de socorro toca no rádio (qualquer botão pula)
  shipScene() {
    const A = NAVIO_AT, V = (x, y, z) => new THREE.Vector3(A.x + x, y, A.z + z), path = new THREE.CatmullRomCurve3([V(-190, 24, -175), V(-130, 9, -110), V(-62, 13, -52), V(6, 27, -44), V(66, 38, -58)]), look = [V(-40, 6, 0), V(-6, 11, 0)], at = new THREE.Vector3();
    this.c.flyby(8.5, (cam, k) => { const e = k * k * (3 - 2 * k); path.getPointAt(e, cam.position); at.lerpVectors(look[0], look[1], e); cam.lookAt(at); });
    Bus.radio('Voz no rádio', 'Aqui é o navio Esperança! Os aliens subiram no convés! Tem gente escondida aqui dentro. Se alguém está ouvindo... por favor, venham!', 8); setTimeout(() => Audio.play('roar', { vol: 0.5 }), 4200);
  }
  goHome() {
    const c = this.c, P = c.player; this.M.complete('mn', 'volta'); for (const id of ['ze', 'nando', 'yara', 'sofia', 'helena']) c.npcs.setLoc(id, 'camp');
    const f = c.plan.special.camp; c.setLevel(null); P.place(f.x + 2, c.world.groundBase(f.x + 2, f.z + 7), f.z + 7, 0, null); c.npcs.teleportParty(P); Bus.notify('Cinco pessoas salvas do navio Esperança!', 'ok'); this.M.give('kit', 2); this.M.give('cristal', 4);
  }
  // ---------- marcador no mapa ----------
  marker(id, o) {
    const N = this.nav, T = this.terra, n = (k) => { const q = this.c.npcs.get(k); return q ? { x: q.p.x, y: q.p.y, z: q.p.z, level: q.level } : null; }, L = (p, level) => p && { x: p.x, y: p.y, z: p.z, level }; const P = this.c.player, sp = this.c.plan.special, near = (id2) => this.c.levels.portals.find((p) => p.id === id2);
    if (id === 'mn') { const ship = { x: NAVIO_AT.x - 31, y: 1, z: NAVIO_AT.z - 12.6 }; if (o === 'rafa') return n('rafa'); if (P.level !== 'navio') { // longe do navio e a pé: mostra a lancha mais perto
        if (P.mode === 'drive' || Math.hypot(P.p.x - ship.x, P.p.z - ship.z) < 130) return ship; let b = null, d = 1e9; for (const v of this.c.vehicles?.list || []) if (v.type === 'lancha') { const e = Math.hypot(v.p.x - P.p.x, v.p.z - P.p.z); if (e < d) { d = e; b = v; } } return b ? { x: b.p.x, y: 0, z: b.p.z } : ship; }
      const low = P.p.y < N.C.y - 3, up = P.p.y > N.C.y + 8; const eng = low ? null : L(N.hatch, 'navio');
      const m = { ze: L(N.zeDoorAt, 'navio'), coz: n('nando'), gerador: eng || L(N.gen, 'navio'), sofia: eng || n('sofia'), helena: up ? n('helena') : L(N.escada, 'navio'), chefe: up ? L(near('nav_ponte_sair'), 'navio') : L(N.boss, 'navio'), volta: up ? n('helena') : L(N.escada, 'navio') }[o]; return low && !['gerador', 'sofia'].includes(o) ? L(near('nav_maq_sair'), 'navio') : up && !['helena', 'volta', 'chefe'].includes(o) ? L(near('nav_ponte_sair'), 'navio') : m; }
    if (id === 'm9') return { sinal: n('rafa'), marta: n('marta'), capsula: this.podAt, reunir: sp.refuges?.[0]?.fire, voar: sp.fenix }[o];
    if (id === 'mt' || id === 'h5') { if (P.level !== 'terra' || !T) return sp.fenix; const C = T.city, c = (p) => ({ x: T.X(p.x), y: T.Y(), z: T.Z(p.z), level: 'terra' }); if (id === 'h5') { const q = this.gente.specs.filter((s) => s.team === 'mind' && !this.gente.F[s.key]).sort((a, b) => Math.hypot(a.x - P.p.x, a.z - P.p.z) - Math.hypot(b.x - P.p.x, b.z - P.p.z))[0], g = q && this.gente.list.find((n2) => n2.spec === q), s = g ? g.p : q; return s ? { x: s.x, y: s.y, z: s.z, level: 'terra' } : null; }
      if (o === 'mem') { const q = C.orbs.filter((b) => !b.got).sort((a, b) => Math.hypot(a.x - P.p.x, a.z - P.p.z) - Math.hypot(b.x - P.p.x, b.z - P.p.z))[0]; return q ? { x: q.x, y: q.y, z: q.z, level: 'terra' } : null; } const b = { voz: 0, t1: 0, t2: 1, devolver: 2, t3: 2 }[o]; if (b === undefined) return n(o); const B = C.vb[b], inside = Math.abs(P.p.x - T.X(B.cx)) < 17 && Math.abs(P.p.z - T.Z(B.cz)) < 17; if (o[0] === 't' && !this.c.inv.count('carga_vertice') && B.state < 1) return n('otavio'); return c(!inside ? B.door : o === 'voz' ? B.f.at(1.6, -1.7) : o === 'devolver' ? B.mach : b === 0 ? B.f.at(-1.8, 0.6) : B.at); }
    if (id === 'm10') { if (P.level !== 'terra' || !T) return sp.fenix; const lab = P.p.y > T.Y(40); if (!lab && !['entrar', 'recep'].includes(o)) return L(T.elev, 'terra'); return { entrar: { x: T.X(0), y: T.Y(), z: T.Z(9), level: 'terra' }, recep: L(T.pc, 'terra'), sv1: L(T.servers[0], 'terra'), sv2: L(T.servers[1], 'terra'), sv3: L(T.servers[2], 'terra'), tita: L(T.titan, 'terra'), diretor: L(T.director, 'terra'), transmitir: L(T.tx, 'terra'), mapa: L(T.mapAt, 'terra') }[o]; }
    const f = this.piers(); return { h1: { pegar: f.l }, h2: { rafa: n('rafa'), ligar: f.m }, h3: { caio: n('caio') }, h4: { dante: n('dante') } }[id]?.[o] || null;
  }
  objText(id, o, t) {
    if (id === 'mt' && o === 'mem') return t + ' (' + Object.keys(this.F.mems || {}).length + '/3)';
    if (id === 'h5') return t + ' (' + Math.min(5, this.gente.freed()) + '/5)';
    if (id === 'h2' && o === 'pecas') return t + ' (' + Math.min(3, this.c.inv.count('eletronicos')) + '/3)';
    if (id === 'h3' && o === 'itens') return t + ' (' + Math.min(2, this.meds()) + '/2)';
    if (id === 'h4' && o === 'k8') return t + ' (' + Math.min(8, this.S.h4.n.k || 0) + '/8)';
    return null;
  }
}
