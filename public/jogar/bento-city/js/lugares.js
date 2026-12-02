// Lugares para entrar e pagar: Fliperama (com parquinho e 5 videogames), Shopping, Clube da Dança, Clube Aquático e Cinema.
// Tem um de cada em Queres City e outro em Bento City (nome terminado em 2). A construção fica no world.js (buildLugar);
// aqui fica o que acontece lá dentro.
import * as THREE from 'three';
import { GAMES, abrirJogo, desenharCapa } from './arcade.js';
import { ITEMS, CATALOGO_SHOPPING } from './outfits.js';
import { Character, HATS } from './character.js';

const PRECO = { arcade: 5, clube: 10, aquatico: 8, cinema: 8 };
const JOGADA = 2; // cada partida no fliperama custa $2
const NOMES = { arcade: '🕹️ Fliperama', shopping: '🛍️ Shopping', clube: '💃 Clube da Dança', aquatico: '🏊 Clube Aquático', cinema: '🎬 Cinema' };
const FILME_S = 46; // duração do filminho, em segundos

export class Lugares {
  // ctx: { scene, world, player, save, persist, toast, sfx, openPanel, closePanel, openLoja, openPremios, input }
  constructor(ctx) {
    Object.assign(this, ctx);
    this.L = this.world.lugares;
    this.dancando = false;
    this.sentado = null; // cinema onde a pessoa está sentada
    this.t = 0;
    this.montar();
  }

  todos(tipo) { return Object.values(this.L).filter((l) => l.type === tipo); }

  // Pontos de "E" (o main.js transforma em anéis no chão)
  stations() {
    const out = [];
    const st = (l, acao, zona, label, color, extra = {}) => out.push({ kind: 'lugar', lugar: l.id, acao, loc: { zone: zona }, label, color, ...extra });
    for (const l of Object.values(this.L)) {
      if (PRECO[l.type]) st(l, 'entrar', l.zones.entrada, `${NOMES[l.type]} ($${PRECO[l.type]})`, '#c2185b');
      if (l.type === 'arcade') {
        l.maquinas.forEach((m, i) => st(l, 'jogar', m.zona, `${GAMES[i].icone} ${GAMES[i].nome}`, '#6a1b9a', { jogo: GAMES[i].id, r: 1.4, small: true, alto: i % 2 ? 4.5 : 3.4 }));
        st(l, 'premios', l.zones.premios, '🎟️ Prêmios', '#ff8f00', { r: 1.8, small: true });
      }
      if (l.type === 'shopping') {
        for (const loja of l.lojas) st(l, 'loja', loja.zona, `🛍️ ${loja.nome}`, '#00838f', { loja: loja.id, small: true });
        st(l, 'armario', l.zones.armario, '🚪 Meu Armário', '#6d4c41', { small: true });
      }
      if (l.type === 'clube') st(l, 'dancar', l.zones.pista, '💃 Dançar', '#ad1457', { small: true });
      if (l.type === 'cinema') st(l, 'sentar', l.zones.sentar, '🍿 Assistir ao filme', '#4527a0', { small: true });
    }
    return out;
  }

  montar() {
    const S = this.scene;
    for (const a of this.todos('arcade')) {
      // telas das máquinas (desenho de capa, animado quando a pessoa está perto)
      a.maquinas.forEach((m, i) => {
        const c = document.createElement('canvas'); c.width = 256; c.height = 200;
        desenharCapa(GAMES[i].id, c, 0);
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
        m.tela.material = new THREE.MeshBasicMaterial({ map: tex });
        m.canvas = c; m.tex = tex;
      });
      // bolinhas da piscina de bolinhas (só enfeite: pulam quando alguém entra)
      const b = a.bolinhas, n = 140;
      const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.45 }), n);
      const cores = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0xff7043, 0xab47bc].map((c) => new THREE.Color(c));
      b.pos = [];
      const m4 = new THREE.Matrix4();
      for (let i = 0; i < n; i++) {
        const p = [b.x0 + 0.2 + Math.random() * (b.x1 - b.x0 - 0.4), 0.35 + Math.random() * 0.55, b.z0 + 0.2 + Math.random() * (b.z1 - b.z0 - 0.4)];
        b.pos.push(p); m4.makeTranslation(...p); inst.setMatrixAt(i, m4); inst.setColorAt(i, cores[i % cores.length]);
      }
      S.add(inst); b.inst = inst;
    }
    // manequins do shopping vestindo o que a loja vende
    for (const sh of this.todos('shopping')) {
      for (const loja of sh.lojas) {
        // os manequins vestem o que ESTE shopping vende
        const cat = CATALOGO_SHOPPING[sh.id] || CATALOGO_SHOPPING.shopping;
        const roupas = cat[loja.id].filter((k) => ITEMS[k]).map((k) => [k, ITEMS[k]]);
        const chapeus = cat[loja.id].filter((k) => HATS[k]);
        loja.manequins.forEach((p, k) => {
          const look = { shirt: 0xeeeeee, pants: 0x9e9e9e, skin: 0xe0e0e0, hat: 'none', hatColor: [0xe91e63, 0x29b6f6][k] };
          if (chapeus.length) look.hat = chapeus[k % chapeus.length];
          if (roupas.length) { const [id, it] = roupas[k % roupas.length]; look[it.slot] = id; }
          const ch = new Character(look);
          ch.root.position.set(p.x, 0.75, p.z);
          ch.animate(0.016, { speed: 0, grounded: true, mode: 'walk' });
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.6, 16), new THREE.MeshStandardMaterial({ color: 0xffffff }));
          base.position.set(p.x, 0.45, p.z); S.add(base, ch.root);
          ch.root.traverse((o) => { o.castShadow = false; }); // sem sombra: são muitos bonecos parados
          (sh.bonecos || (sh.bonecos = [])).push(ch.root, base);
        });
      }
    }
    // telão de cada cinema: o filminho desenhado na hora
    for (const k of this.todos('cinema')) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 288;
      k.filme = { c, g: c.getContext('2d'), tex: new THREE.CanvasTexture(c), t: 0, acc: 0 };
      k.filme.tex.colorSpace = THREE.SRGBColorSpace;
      k.tela.material = new THREE.MeshBasicMaterial({ map: k.filme.tex });
      desenharFilme(k.filme.g, 0); k.filme.tex.needsUpdate = true;
    }
  }

  loc(l) { return this.world.locations[l.id]; }
  dentro(l, x, z) {
    if (l.type === 'aquatico') { const c = this.loc(l); return Math.abs(x - c.x) < 26 && Math.abs(z - c.z) < 26; }
    return x > l.x0 && x < l.x1 && z > l.z0 && z < l.z1;
  }

  // E num ponto
  use(s) {
    const save = this.save, l = this.L[s.lugar];
    if (s.acao === 'entrar') {
      const k = l.type;
      if (l.catraca && l.catraca.aberta) { this.toast('A catraca já está aberta. Pode entrar! 😄'); return; }
      this.openPanel(`<h2>${NOMES[k]}</h2><p>${TEXTO[k]}</p><p class="small muted">Entrada: <b>$${PRECO[k]}</b> · Você tem $${save.money}</p>
        <div class="row"><button class="btn primary" id="lugar-pagar" data-lugar="${k}" ${save.money < PRECO[k] ? 'disabled' : ''}>Pagar e entrar</button></div>`, (el) => {
        el.querySelector('#lugar-pagar').onclick = () => {
          if (save.money < PRECO[k]) return;
          save.money -= PRECO[k]; this.persist(); this.sfx.coin();
          this.world.catraca(l.id, true); this.closePanel();
          this.toast(`${NOMES[k]}: pode entrar! A catraca está aberta.`);
        };
      });
      return;
    }
    if (s.acao === 'jogar') {
      const def = GAMES.find((g) => g.id === s.jogo);
      this.openPanel(`<h2>${def.icone} ${def.nome}</h2><p>${def.como}</p><p class="small muted">Cada partida custa <b>$${JOGADA}</b>. Quanto mais pontos, mais fichas 🎟️ (troque por prêmios no balcão).<br>Você tem $${save.money} e ${save.tickets || 0} 🎟️</p>
        <div class="row"><button class="btn primary" id="arcade-jogar" data-jogo="${def.id}" ${save.money < JOGADA ? 'disabled' : ''}>🕹️ Jogar ($${JOGADA})</button></div>`, (el) => {
        el.querySelector('#arcade-jogar').onclick = () => {
          if (save.money < JOGADA) return;
          save.money -= JOGADA; this.persist(); this.sfx.coin(); this.closePanel();
          this.input.enabled = false;
          abrirJogo(def.id, {
            sfx: this.sfx,
            onFim: (pts, fichas) => {
              this.input.enabled = true; this.input.keys.clear();
              save.tickets = (save.tickets || 0) + fichas; this.persist();
              this.toast(`${def.icone} ${pts} pontos: +${fichas} 🎟️ (total ${save.tickets})`, 'money');
            },
          });
        };
      });
      return;
    }
    if (s.acao === 'premios') { this.openPremios(); return; }
    if (s.acao === 'loja') { this.openLoja(s.loja, s.lugar); return; }
    if (s.acao === 'armario') { this.openArmario(); return; }
    if (s.acao === 'dancar') {
      this.dancando = !this.dancando;
      this.toast(this.dancando ? '💃 Dançando! Ande para parar.' : 'Parou de dançar.');
      return;
    }
    if (s.acao === 'sentar') {
      const a = l.assento, p = this.player;
      p.pos.set(a.x, a.y, a.z); p.vel.set(0, 0, 0); p.ry = Math.PI;
      this.sentado = l; l.filme.t = 0;
      this.toast('🍿 Sessão começando! Aperte E para levantar.');
    }
  }

  levantar() {
    const l = this.sentado; if (!l) return;
    this.sentado = null;
    this.player.char.root.visible = true;
    const s = l.zones.sentar; this.player.pos.set(s.x, 0.2, s.z + 1);
  }

  // Câmera do cinema (devolve true quando está usando)
  camera(cam) {
    const l = this.sentado; if (!l) return false;
    const a = l.assento;
    cam.position.set(a.x, a.y + 1.3, a.z - 0.3); // nos olhos de quem está sentado
    cam.lookAt(l.tela.position.x, l.tela.position.y - 0.4, l.tela.position.z);
    return true;
  }

  aviso() { return this.sentado ? 'E ou ✋: levantar e sair do filme' : ''; }

  update(dt) {
    this.t += dt;
    const p = this.player, w = this.world, x = p.pos.x, z = p.pos.z;
    const perto = (l, d = 70) => { const c = this.loc(l); return Math.abs(x - c.x) < d && Math.abs(z - c.z) < d; };
    for (const l of Object.values(this.L)) {
      // catracas fecham sozinhas quando a pessoa vai embora (aí precisa pagar de novo)
      if (l.catraca && l.catraca.aberta && !this.dentro(l, x, z) && !perto(l, 45)) w.catraca(l.id, false);
      const pertinho = perto(l);
      if (l.grupo) { const ver = perto(l, 170); if (l.grupo.visible !== ver) l.grupo.visible = ver; } // de longe, a parte de dentro some
      // manequins só aparecem de perto (são muitos shoppings: assim o celular não fica lento)
      if (l.bonecos) { const ver = perto(l, 45); if (l.bonecos[0].visible !== ver) for (const b of l.bonecos) b.visible = ver; }
      if (!pertinho) continue;
      if (l.type === 'arcade') this.fliperama(l, dt, x, z);
      else if (l.type === 'clube') this.clube(l, dt, x, z);
      else if (l.type === 'aquatico' && !p.vehicle && !p.ragdoll) {
        const tr = l.trampolim;
        if (Math.abs(x - tr.x) < 0.55 && z > tr.z - 1 && z < tr.z + 0.3 && p.pos.y > 1.85 && p.vel.y <= 0.1) { p.vel.y = 10; p.vel.z += 3; this.sfx.tone(200, 0.25, 'sine', 0.15, 300); }
      } else if (l.type === 'cinema' && l !== this.sentado && perto(l, 40)) {
        // de longe o telão mostra a abertura em repetição
        const f = l.filme; f.acc += dt;
        if (f.acc > 0.2) { f.acc = 0; desenharFilme(f.g, this.t % 6); f.tex.needsUpdate = true; }
      }
    }
    // quem anda para de dançar; fora do clube também
    if (this.dancando && (Math.hypot(p.vel.x, p.vel.z) > 0.8 || p.vehicle || !this.todos('clube').some((c) => this.dentro(c, x, z)))) this.dancando = false;
    const l = this.sentado;
    if (l) {
      const f = l.filme, a = l.assento;
      p.pos.set(a.x, a.y, a.z); p.vel.set(0, 0, 0); p.ry = Math.PI; p.char.root.visible = false;
      f.t += dt; f.acc += dt;
      if (f.acc > 1 / 20) { f.acc = 0; desenharFilme(f.g, f.t); f.tex.needsUpdate = true; }
      musica(this.sfx, f.t);
      if (f.t > FILME_S + 3) { this.levantar(); this.toast('🎬 Fim do filme! Gostou? Volte quando quiser.'); }
    }
  }

  fliperama(a, dt, x, z) {
    const p = this.player;
    a.acc = (a.acc || 0) + dt;
    if (a.acc > 0.25) { a.acc = 0; a.maquinas.forEach((m, i) => { desenharCapa(GAMES[i].id, m.canvas, this.t); m.tex.needsUpdate = true; }); }
    if (p.vehicle || p.ragdoll) return;
    // cama elástica
    if (Math.hypot(x - a.cama.x, z - a.cama.z) < a.cama.r && p.pos.y < a.cama.y + 0.25 && p.vel.y <= 0.1) { p.vel.y = 13; p.grounded = false; this.sfx.tone(260, 0.2, 'sine', 0.15, 400); }
    // escorregador: na rampa, desce sozinho
    const r = a.rampa;
    if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1 && p.pos.y > 0.4) p.pos.x -= 7 * dt;
    // piscina de bolinhas: as bolinhas perto da pessoa pulam
    const b = a.bolinhas;
    if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) {
      b.acc = (b.acc || 0) + dt;
      if (b.acc > 0.08) {
        b.acc = 0; const m4 = new THREE.Matrix4();
        b.pos.forEach((q, i) => { if (Math.abs(q[0] - x) < 1.3 && Math.abs(q[2] - z) < 1.3) { q[1] = 0.35 + Math.random() * 0.7; m4.makeTranslation(...q); b.inst.setMatrixAt(i, m4); } });
        b.inst.instanceMatrix.needsUpdate = true;
      }
    }
  }

  clube(c, dt, x, z) {
    c.globo.rotation.y += dt * 0.8;
    c.acc = (c.acc || 0) + dt;
    if (c.acc > 0.45) {
      c.acc = 0; const cor = new THREE.Color(), passo = Math.floor(this.t / 0.45);
      for (let i = 0; i < 36; i++) c.pista.setColorAt(i, cor.setHSL(((i * 7 + passo * 5) % 36) / 36, 0.85, (i + passo) % 3 ? 0.5 : 0.25));
      c.pista.instanceColor.needsUpdate = true;
      if (this.dentro(c, x, z)) { this.sfx.tone(passo % 2 ? 98 : 65, 0.18, 'sine', 0.22); if (passo % 2) this.sfx.noise(0.06, 0.08, 6000); if (passo % 4 === 0) this.sfx.tone([392, 440, 523, 494][(passo / 4) % 4], 0.3, 'triangle', 0.05); }
    }
    c.feixes.forEach((f, k) => { f.rotation.z = Math.sin(this.t * 1.3 + k) * 0.5; f.rotation.x = Math.cos(this.t * 1.1 + k * 2) * 0.4; });
  }
}

const TEXTO = {
  arcade: 'Cinco videogames, escorregador, cama elástica e piscina de bolinhas! Ganhe fichas 🎟️ nos jogos e troque por prêmios.',
  clube: 'Pista de dança com luzes e música. Vá até a pista e aperte E para dançar.',
  aquatico: 'Piscina com trampolim e espreguiçadeiras. Suba a escadinha e pule na água!',
  cinema: 'Sessão de hoje: "Robozinho e a Flor da Lua", um filminho curtinho feito aqui em Queres City.',
};

// ---------- O filminho: "Robozinho e a Flor da Lua" (desenhado no canvas, sem vídeo) ----------
function robo(g, x, y, s = 1, t = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const p = Math.sin(t * 8) * 4;
  g.fillStyle = '#90a4ae'; g.fillRect(-10, 10, 7, 14 + p * 0.3); g.fillRect(3, 10, 7, 14 - p * 0.3);
  g.fillStyle = '#cfd8dc'; g.fillRect(-16, -14, 32, 26);
  g.fillStyle = '#b0bec5'; g.fillRect(-12, -36, 24, 20);
  g.fillStyle = '#00e5ff'; g.fillRect(-8, -30, 6, 6); g.fillRect(2, -30, 6, 6);
  g.strokeStyle = '#90a4ae'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -36); g.lineTo(0, -46); g.stroke();
  g.fillStyle = '#ff5252'; g.beginPath(); g.arc(0, -48, 3, 0, 7); g.fill();
  g.restore();
}
function flor(g, x, y, s, cor = '#ff4081') {
  g.strokeStyle = '#43a047'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 24 * s); g.stroke();
  g.fillStyle = cor; for (let k = 0; k < 5; k++) { const a = k * 1.256; g.beginPath(); g.arc(x + Math.cos(a) * 6 * s, y - 24 * s + Math.sin(a) * 6 * s, 5 * s, 0, 7); g.fill(); }
  g.fillStyle = '#ffeb3b'; g.beginPath(); g.arc(x, y - 24 * s, 4 * s, 0, 7); g.fill();
}
function legenda(g, txt) {
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 248, 512, 40);
  g.font = 'bold 20px Arial, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(txt, 256, 275);
}
function desenharFilme(g, t) {
  const W = 512, H = 288;
  g.textAlign = 'center';
  if (t < 6) { // abertura
    g.fillStyle = '#111'; g.fillRect(0, 0, W, H);
    const a = Math.min(1, t / 1.5);
    g.globalAlpha = a; g.font = 'bold 18px Arial, sans-serif'; g.fillStyle = '#ffd54f'; g.fillText('CINE QUERES APRESENTA', W / 2, 90);
    g.font = 'bold 38px Arial, sans-serif'; g.fillStyle = '#fff'; g.fillText('Robozinho', W / 2, 150); g.fillText('e a Flor da Lua', W / 2, 195);
    g.globalAlpha = 1;
    for (let k = 0; k < 12; k++) { g.fillStyle = (Math.floor(t * 4) + k) % 2 ? '#ffd54f' : '#ff8f00'; g.beginPath(); g.arc(30 + k * 41, 30, 6, 0, 7); g.fill(); g.beginPath(); g.arc(30 + k * 41, 258, 6, 0, 7); g.fill(); }
    return;
  }
  if (t < 16) { // cena 1: a cidade de manhã, o robô passeia e vê a Lua
    const k = (t - 6) / 10;
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#4fc3f7'); gr.addColorStop(1, '#ffe0b2'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffeb3b'; g.beginPath(); g.arc(420, 70 - k * 20, 30, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(110, 60 - k * 30, 14, 0, 7); g.fill(); // a Lua aparecendo de dia
    const cores = ['#ef5350', '#5c6bc0', '#26a69a', '#ffa726', '#8d6e63', '#ab47bc'];
    for (let i = 0; i < 9; i++) { g.fillStyle = cores[i % 6]; const h = 70 + (i * 37) % 60; g.fillRect(i * 60 - 10, 220 - h, 50, h); g.fillStyle = '#fff59d'; for (let j = 0; j < 3; j++) g.fillRect(i * 60, 230 - h + j * 20, 10, 10); }
    g.fillStyle = '#7cb342'; g.fillRect(0, 220, W, 68);
    robo(g, 40 + k * 300, 200, 1, t);
    legenda(g, k < 0.5 ? 'Era uma vez um robozinho em Queres City...' : 'Ele sonhava em plantar uma flor na Lua.');
    return;
  }
  if (t < 26) { // cena 2: constrói um foguete e decola
    const k = (t - 16) / 10;
    g.fillStyle = '#ffcc80'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#8d6e63'; g.fillRect(0, 220, W, 68);
    const sobe = Math.max(0, k - 0.45) * 520;
    g.save(); g.translate(330, 210 - sobe);
    g.fillStyle = '#eceff1'; g.fillRect(-18, -80, 36, 80);
    g.fillStyle = '#e53935'; g.beginPath(); g.moveTo(-18, -80); g.lineTo(0, -112); g.lineTo(18, -80); g.fill();
    g.fillRect(-30, -20, 12, 20); g.fillRect(18, -20, 12, 20);
    g.fillStyle = '#29b6f6'; g.beginPath(); g.arc(0, -52, 9, 0, 7); g.fill();
    if (k > 0.4) { g.fillStyle = Math.random() < 0.5 ? '#ffeb3b' : '#ff7043'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(0, 30 + Math.random() * 20); g.lineTo(12, 0); g.fill(); }
    g.restore();
    if (k < 0.45) { robo(g, 150 + k * 300, 200, 1, t); flor(g, 120, 214, 0.8); }
    legenda(g, k < 0.45 ? 'Ele pegou uma sementinha e construiu um foguete!' : '3... 2... 1... DECOLAR! 🚀');
    return;
  }
  if (t < 36) { // cena 3: no espaço, chega na Lua
    const k = (t - 26) / 10;
    g.fillStyle = '#0b1026'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { g.fillStyle = '#fff'; g.fillRect((i * 97 + t * 30) % W, (i * 53) % H, 2, 2); }
    g.fillStyle = '#4fc3f7'; g.beginPath(); g.arc(70, 230, 40, 0, 7); g.fill(); g.fillStyle = '#66bb6a'; g.beginPath(); g.arc(60, 220, 15, 0, 7); g.fill();
    g.fillStyle = '#cfd8dc'; g.beginPath(); g.arc(430, 200 + (1 - k) * 60, 110, 0, 7); g.fill();
    g.fillStyle = '#b0bec5'; g.beginPath(); g.arc(400, 150 + (1 - k) * 60, 14, 0, 7); g.fill(); g.beginPath(); g.arc(460, 190 + (1 - k) * 60, 20, 0, 7); g.fill();
    const rx = 120 + k * 230, ry = 160 - Math.sin(k * 3) * 40;
    g.save(); g.translate(rx, ry); g.rotate(1.2);
    g.fillStyle = '#eceff1'; g.fillRect(-12, -40, 24, 50); g.fillStyle = '#e53935'; g.beginPath(); g.moveTo(-12, -40); g.lineTo(0, -60); g.lineTo(12, -40); g.fill();
    g.fillStyle = '#ffeb3b'; g.beginPath(); g.moveTo(-8, 10); g.lineTo(0, 30 + Math.random() * 10); g.lineTo(8, 10); g.fill();
    g.restore();
    legenda(g, k < 0.5 ? 'Passou pelas estrelas...' : '...e pousou na Lua! 🌙');
    return;
  }
  if (t < FILME_S) { // cena 4: planta a flor, ela cresce e brilha
    const k = (t - 36) / (FILME_S - 36);
    g.fillStyle = '#0b1026'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) { g.fillStyle = '#fff'; g.fillRect((i * 97) % W, (i * 53) % 200, 2, 2); }
    g.fillStyle = '#4fc3f7'; g.beginPath(); g.arc(420, 70, 26, 0, 7); g.fill();
    g.fillStyle = '#b0bec5'; g.fillRect(0, 210, W, 78);
    robo(g, 190, 200, 1, k > 0.3 ? 0 : t);
    const s = Math.min(1.6, Math.max(0, k - 0.25) * 3);
    if (s > 0) { g.shadowColor = '#ff80ab'; g.shadowBlur = 20 * s; flor(g, 260, 212, s); g.shadowBlur = 0; }
    if (k > 0.7) for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(${(i * 45 + t * 90) % 360},90%,65%)`; g.fillRect(260 + Math.cos(i + t * 2) * 60, 150 + Math.sin(i * 2 + t * 3) * 40, 5, 5); }
    legenda(g, k < 0.3 ? 'Ele plantou a sementinha...' : k < 0.7 ? '...e a primeira flor da Lua nasceu! 🌸' : 'Sonhos grandes começam pequenininhos. ✨');
    return;
  }
  g.fillStyle = '#111'; g.fillRect(0, 0, W, H);
  g.font = 'bold 54px Arial, sans-serif'; g.fillStyle = '#ffd54f'; g.fillText('FIM', W / 2, 150);
  g.font = '18px Arial, sans-serif'; g.fillStyle = '#fff'; g.fillText('Um filminho do Cine Queres', W / 2, 190);
}
// trilha sonora simples: uma nota a cada meio segundo
const MELODIA = [523, 587, 659, 523, 659, 698, 784, 0, 784, 698, 659, 587, 523, 587, 523, 0];
let notaAnterior = -1;
function musica(sfx, t, dt) {
  const n = Math.floor(t * 2);
  if (n === notaAnterior || t > FILME_S) return;
  notaAnterior = n;
  const f = MELODIA[n % MELODIA.length];
  if (f) { sfx.tone(f, 0.4, 'triangle', 0.07); if (n % 4 === 0) sfx.tone(f / 2, 0.8, 'sine', 0.06); }
}
