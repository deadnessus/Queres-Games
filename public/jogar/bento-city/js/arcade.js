// Os 5 videogames do Fliperama de Queres City. Cada um é um jogo curtinho num <canvas> por cima da cidade.
// Teclado: setas, Espaço e números. Celular: os botões embaixo da tela (e toque na tela no Robô Saltitante).
// No fim, a pontuação vira fichas (tickets), que se trocam por prêmios no balcão.

const W = 320, H = 420;
const rnd = (a, b) => a + Math.random() * (b - a);

export const GAMES = [
  { id: 'meteoros', nome: 'Chuva de Meteoros', icone: '☄️', como: 'Desvie das pedras com ◀ ▶.', fichas: (p) => Math.floor(p / 4) },
  { id: 'pula', nome: 'Pula Bento', icone: '🏃', como: 'Pule os cones com Espaço (ou ⤒).', fichas: (p) => Math.floor(p / 2) },
  { id: 'cobrinha', nome: 'Cobrinha Elétrica', icone: '🐍', como: 'Coma as pilhas com as setas. Não bata na parede!', fichas: (p) => p },
  { id: 'tijolos', nome: 'Quebra-Tijolos Cósmico', icone: '🧱', como: 'Rebata a bolinha com ◀ ▶ e quebre os tijolos.', fichas: (p) => Math.floor(p / 3) },
  { id: 'robos', nome: 'Robô Saltitante', icone: '🤖', como: 'Toque nos robôs (ou aperte o número do buraco, 1 a 9).', fichas: (p) => Math.floor(p / 2) },
];

function fundo(g, c1, c2) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function texto(g, t, x, y, tam = 16, cor = '#fff', al = 'center') {
  g.font = `bold ${tam}px Arial, sans-serif`; g.textAlign = al; g.fillStyle = cor; g.fillText(t, x, y);
}

// ---------- 1. Chuva de Meteoros ----------
function meteoros() {
  const s = { x: W / 2, pedras: [], t: 0, pts: 0, estrelas: Array.from({ length: 40 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.5 + 0.5]) };
  return {
    update(dt, k) {
      s.t += dt; s.pts = Math.floor(s.t);
      s.x = Math.max(16, Math.min(W - 16, s.x + ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * 230 * dt));
      if (Math.random() < dt * (1.4 + s.t * 0.08)) s.pedras.push({ x: rnd(10, W - 10), y: -20, r: rnd(9, 18), v: rnd(120, 180) + s.t * 4 });
      for (const p of s.pedras) p.y += p.v * dt;
      s.pedras = s.pedras.filter((p) => p.y < H + 30);
      for (const e of s.estrelas) { e[1] += e[2] * 30 * dt; if (e[1] > H) e[1] = 0; }
      return s.pedras.some((p) => Math.hypot(p.x - s.x, p.y - (H - 40)) < p.r + 12);
    },
    draw(g) {
      fundo(g, '#0d0b2b', '#2b1d5c');
      g.fillStyle = '#fff'; for (const e of s.estrelas) g.fillRect(e[0], e[1], e[2], e[2]);
      for (const p of s.pedras) { g.fillStyle = '#8d6e63'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); g.fillStyle = '#ff7043'; g.beginPath(); g.arc(p.x, p.y - p.r * 0.9, p.r * 0.5, 0, 7); g.fill(); }
      // navinha
      g.fillStyle = '#29b6f6'; g.beginPath(); g.moveTo(s.x, H - 58); g.lineTo(s.x + 14, H - 28); g.lineTo(s.x - 14, H - 28); g.fill();
      g.fillStyle = '#ffeb3b'; g.fillRect(s.x - 5, H - 28, 10, 6 + Math.random() * 6);
    },
    get pts() { return s.pts; },
  };
}

// ---------- 2. Pula Bento ----------
function pula() {
  const chao = H - 70;
  const s = { y: 0, vy: 0, cones: [], t: 0, pts: 0, vel: 170, prox: 1.2 };
  return {
    update(dt, k) {
      s.t += dt; s.vel = 170 + s.t * 6;
      if (k.jump && s.y === 0) s.vy = 430;
      s.vy -= 1100 * dt; s.y = Math.max(0, s.y + s.vy * dt); if (s.y === 0) s.vy = Math.max(0, s.vy);
      s.prox -= dt; if (s.prox <= 0) { s.cones.push({ x: W + 20, passou: false }); s.prox = rnd(0.9, 1.8); }
      for (const c of s.cones) { c.x -= s.vel * dt; if (!c.passou && c.x < 60) { c.passou = true; s.pts++; } }
      s.cones = s.cones.filter((c) => c.x > -30);
      return s.cones.some((c) => Math.abs(c.x - 70) < 18 && s.y < 30);
    },
    draw(g) {
      fundo(g, '#81d4fa', '#e1f5fe');
      g.fillStyle = '#7cb342'; g.fillRect(0, chao, W, H - chao);
      g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const cx = ((i * 140 - s.t * 30) % (W + 120) + W + 120) % (W + 120) - 60; g.beginPath(); g.ellipse(cx, 70 + i * 30, 36, 14, 0, 0, 7); g.fill(); }
      for (const c of s.cones) { g.fillStyle = '#ff6d00'; g.beginPath(); g.moveTo(c.x, chao - 34); g.lineTo(c.x + 14, chao); g.lineTo(c.x - 14, chao); g.fill(); g.fillStyle = '#fff'; g.fillRect(c.x - 7, chao - 18, 14, 5); }
      // boneco redondinho
      const by = chao - 26 - s.y;
      g.fillStyle = '#1e88e5'; g.beginPath(); g.arc(70, by + 8, 14, 0, 7); g.fill();
      g.fillStyle = '#ffdbac'; g.beginPath(); g.arc(70, by - 12, 11, 0, 7); g.fill();
      g.fillStyle = '#000'; g.fillRect(66, by - 15, 3, 3); g.fillRect(73, by - 15, 3, 3);
    },
    get pts() { return s.pts; },
  };
}

// ---------- 3. Cobrinha Elétrica ----------
function cobrinha() {
  const C = 20, NX = W / C, NY = (H - 20) / C;
  const s = { corpo: [[8, 10], [7, 10], [6, 10]], dir: [1, 0], prox: [1, 0], pilha: null, t: 0, passo: 0.16, pts: 0 };
  const novaPilha = () => { do { s.pilha = [Math.floor(rnd(1, NX - 1)), Math.floor(rnd(1, NY - 1))]; } while (s.corpo.some((c) => c[0] === s.pilha[0] && c[1] === s.pilha[1])); };
  novaPilha();
  return {
    update(dt, k) {
      const want = k.left ? [-1, 0] : k.right ? [1, 0] : k.up ? [0, -1] : k.down ? [0, 1] : null;
      if (want && (want[0] !== -s.dir[0] || want[1] !== -s.dir[1])) s.prox = want;
      s.t += dt; if (s.t < s.passo) return false; s.t = 0; s.dir = s.prox;
      const cab = [s.corpo[0][0] + s.dir[0], s.corpo[0][1] + s.dir[1]];
      if (cab[0] < 0 || cab[1] < 0 || cab[0] >= NX || cab[1] >= NY || s.corpo.some((c) => c[0] === cab[0] && c[1] === cab[1])) return true;
      s.corpo.unshift(cab);
      if (cab[0] === s.pilha[0] && cab[1] === s.pilha[1]) { s.pts++; s.passo = Math.max(0.07, s.passo - 0.006); novaPilha(); } else s.corpo.pop();
      return false;
    },
    draw(g) {
      fundo(g, '#102027', '#263238');
      g.strokeStyle = 'rgba(255,255,255,0.05)'; for (let x = 0; x <= W; x += C) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, NY * C); g.stroke(); }
      g.fillStyle = '#ffd600'; g.fillRect(s.pilha[0] * C + 5, s.pilha[1] * C + 3, 10, 14); g.fillStyle = '#212121'; g.fillRect(s.pilha[0] * C + 8, s.pilha[1] * C + 1, 4, 3);
      s.corpo.forEach((c, i) => { g.fillStyle = i === 0 ? '#76ff03' : (i % 2 ? '#00e676' : '#00c853'); g.fillRect(c[0] * C + 1, c[1] * C + 1, C - 2, C - 2); });
    },
    get pts() { return s.pts; },
  };
}

// ---------- 4. Quebra-Tijolos Cósmico ----------
function tijolos() {
  const s = { px: W / 2, b: { x: W / 2, y: H - 80, vx: 150, vy: -230 }, tijolos: [], pts: 0, vidas: 3 };
  const cores = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5'];
  const encher = () => { for (let l = 0; l < 5; l++) for (let c = 0; c < 8; c++) s.tijolos.push({ x: 8 + c * 38.5, y: 40 + l * 18, cor: cores[l] }); };
  encher();
  return {
    update(dt, k) {
      s.px = Math.max(30, Math.min(W - 30, s.px + ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * 280 * dt));
      const b = s.b; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < 6 || b.x > W - 6) b.vx *= -1;
      if (b.y < 6) b.vy = Math.abs(b.vy);
      if (b.y > H - 46 && b.y < H - 30 && Math.abs(b.x - s.px) < 34 && b.vy > 0) { b.vy = -Math.abs(b.vy) * 1.02; b.vx = (b.x - s.px) * 6; }
      for (const t of s.tijolos) if (!t.foi && b.x > t.x && b.x < t.x + 34 && b.y > t.y && b.y < t.y + 14) { t.foi = true; b.vy *= -1; s.pts++; break; }
      s.tijolos = s.tijolos.filter((t) => !t.foi);
      if (!s.tijolos.length) encher();
      if (b.y > H + 10) { s.vidas--; Object.assign(b, { x: s.px, y: H - 80, vx: 150 * (Math.random() < 0.5 ? -1 : 1), vy: -230 }); }
      return s.vidas <= 0;
    },
    draw(g) {
      fundo(g, '#1a0033', '#3d1a66');
      for (const t of s.tijolos) { g.fillStyle = t.cor; g.fillRect(t.x, t.y, 34, 14); }
      g.fillStyle = '#e0f7fa'; g.fillRect(s.px - 32, H - 42, 64, 10);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(s.b.x, s.b.y, 6, 0, 7); g.fill();
      texto(g, '❤'.repeat(s.vidas), W - 10, 24, 16, '#ff5252', 'right');
    },
    get pts() { return s.pts; },
  };
}

// ---------- 5. Robô Saltitante ----------
function robos() {
  const s = { buracos: Array.from({ length: 9 }, (_, i) => ({ x: 60 + (i % 3) * 100, y: 120 + Math.floor(i / 3) * 100, t: 0 })), tempo: 40, pts: 0, prox: 0.5, erros: 0 };
  return {
    toque(px, py) {
      for (const b of s.buracos) if (b.t > 0 && Math.hypot(px - b.x, py - (b.y - 18)) < 36) { b.t = 0; s.pts++; return; }
    },
    update(dt, k) {
      s.tempo -= dt;
      for (let i = 0; i < 9; i++) if (k['n' + (i + 1)] && s.buracos[i].t > 0) { s.buracos[i].t = 0; s.pts++; }
      s.prox -= dt;
      if (s.prox <= 0) { const b = s.buracos[Math.floor(Math.random() * 9)]; if (b.t <= 0) b.t = Math.max(0.55, 1.2 - s.pts * 0.02); s.prox = rnd(0.35, 0.8); }
      for (const b of s.buracos) if (b.t > 0) b.t -= dt;
      return s.tempo <= 0;
    },
    draw(g) {
      fundo(g, '#33691e', '#689f38');
      s.buracos.forEach((b, i) => {
        g.fillStyle = '#3e2723'; g.beginPath(); g.ellipse(b.x, b.y, 40, 14, 0, 0, 7); g.fill();
        if (b.t > 0) {
          g.fillStyle = '#90a4ae'; g.fillRect(b.x - 18, b.y - 44, 36, 34);
          g.fillStyle = '#00e5ff'; g.fillRect(b.x - 11, b.y - 36, 7, 7); g.fillRect(b.x + 4, b.y - 36, 7, 7);
          g.fillStyle = '#ff1744'; g.beginPath(); g.arc(b.x, b.y - 52, 5, 0, 7); g.fill();
        }
        texto(g, String(i + 1), b.x, b.y + 30, 12, 'rgba(255,255,255,0.6)');
      });
      texto(g, `⏱ ${Math.max(0, Math.ceil(s.tempo))}`, W - 10, 24, 16, '#fff', 'right');
    },
    get pts() { return s.pts; },
  };
}

const FABRICAS = { meteoros, pula, cobrinha, tijolos, robos };

// Abre um jogo. onFim(pontos, fichas) é chamado quando a partida acaba (ou a pessoa sai).
export function abrirJogo(id, { onFim, sfx, ao } = {}) {
  const def = GAMES.find((g) => g.id === id);
  let el = document.getElementById('arcade');
  if (!el) {
    el = document.createElement('div'); el.id = 'arcade';
    el.innerHTML = `<div class="arc-box"><div class="arc-top"><b id="arc-nome"></b><span id="arc-pts">0</span><button id="arc-sair" class="close">✕</button></div>
      <canvas id="arc-tela" width="${W}" height="${H}"></canvas><p id="arc-como" class="small"></p>
      <div class="arc-ctl"><button data-arc="left">◀</button><button data-arc="up">▲</button><button data-arc="jump">⤒</button><button data-arc="down">▼</button><button data-arc="right">▶</button></div></div>`;
    document.body.appendChild(el);
  }
  const tela = el.querySelector('#arc-tela'), g = tela.getContext('2d');
  el.querySelector('#arc-nome').textContent = `${def.icone} ${def.nome}`;
  el.querySelector('#arc-como').textContent = def.como;
  el.classList.remove('hidden');
  const jogo = FABRICAS[id]();
  const k = {};
  const mapa = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'jump' };
  const down = (e) => {
    if (e.code === 'Escape') { fim(true); return; }
    const a = mapa[e.code] || (/^Digit[1-9]$/.test(e.code) ? 'n' + e.code.slice(5) : /^Numpad[1-9]$/.test(e.code) ? 'n' + e.code.slice(6) : null);
    if (a) { k[a] = true; if (a === 'up' && id === 'pula') k.jump = true; e.preventDefault(); e.stopPropagation(); }
  };
  const up = (e) => { const a = mapa[e.code] || (/^Digit[1-9]$/.test(e.code) ? 'n' + e.code.slice(5) : null); if (a) { k[a] = false; if (a === 'up') k.jump = false; } };
  addEventListener('keydown', down, true); addEventListener('keyup', up, true);
  const botoes = [...el.querySelectorAll('[data-arc]')];
  const btnOn = (e) => { e.preventDefault(); k[e.currentTarget.dataset.arc] = true; };
  const btnOff = (e) => { e.preventDefault(); k[e.currentTarget.dataset.arc] = false; };
  for (const b of botoes) { b.addEventListener('pointerdown', btnOn); b.addEventListener('pointerup', btnOff); b.addEventListener('pointerleave', btnOff); }
  const toque = (e) => { if (!jogo.toque) return; const r = tela.getBoundingClientRect(); jogo.toque((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height); };
  tela.addEventListener('pointerdown', toque);
  let ultimo = performance.now(), acabou = false, raf = 0, ptsAntes = 0;
  const fim = (saiu) => {
    if (acabou) return; acabou = true; cancelAnimationFrame(raf);
    removeEventListener('keydown', down, true); removeEventListener('keyup', up, true);
    for (const b of botoes) { b.removeEventListener('pointerdown', btnOn); b.removeEventListener('pointerup', btnOff); b.removeEventListener('pointerleave', btnOff); }
    tela.removeEventListener('pointerdown', toque);
    const pts = jogo.pts, fichas = Math.min(40, def.fichas(pts));
    if (saiu) { el.classList.add('hidden'); onFim?.(pts, fichas); return; }
    g.fillStyle = 'rgba(0,0,0,0.65)'; g.fillRect(0, 0, W, H);
    texto(g, 'FIM DE JOGO', W / 2, H / 2 - 30, 28, '#ffeb3b');
    texto(g, `${pts} pontos`, W / 2, H / 2 + 6, 20);
    texto(g, `+${fichas} fichas 🎟️`, W / 2, H / 2 + 36, 20, '#69f0ae');
    sfx?.fanfare?.();
    setTimeout(() => { el.classList.add('hidden'); onFim?.(pts, fichas); }, 2200);
  };
  el.querySelector('#arc-sair').onclick = () => fim(true);
  const loop = (now) => {
    const dt = Math.min(0.05, (now - ultimo) / 1000); ultimo = now;
    const perdeu = jogo.update(dt, k);
    jogo.draw(g);
    el.querySelector('#arc-pts').textContent = `${jogo.pts} pts`;
    if (jogo.pts > ptsAntes) { ptsAntes = jogo.pts; sfx?.tone?.(880, 0.05, 'square', 0.06); }
    if (perdeu) { sfx?.bonk?.(); fim(false); return; }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  ao?.();
}

// Desenho parado de cada jogo, para a tela da máquina no fliperama
export function desenharCapa(id, canvas, t = 0) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const def = GAMES.find((x) => x.id === id);
  const cores = { meteoros: ['#0d0b2b', '#ff7043'], pula: ['#81d4fa', '#ff6d00'], cobrinha: ['#102027', '#76ff03'], tijolos: ['#1a0033', '#ffee58'], robos: ['#33691e', '#00e5ff'] }[id];
  g.fillStyle = cores[0]; g.fillRect(0, 0, w, h);
  g.fillStyle = cores[1];
  for (let i = 0; i < 6; i++) { const x = (i * 47 + t * 40) % w, y = 30 + ((i * 29) % (h - 70)); g.fillRect(x, y, 10, 10); }
  // o nome sempre cabe na tela: a letra diminui até caber
  let tam = Math.floor(h * 0.13); g.textAlign = 'center'; g.fillStyle = '#fff';
  do { g.font = `bold ${tam}px Arial, sans-serif`; tam--; } while (g.measureText(def.nome.toUpperCase()).width > w - 12 && tam > 8);
  g.fillText(def.nome.toUpperCase(), w / 2, h - 16);
  g.font = `${Math.floor(h * 0.3)}px serif`; g.fillText(def.icone, w / 2, h * 0.55);
  if (Math.floor(t * 2) % 2 === 0) { g.font = `bold ${Math.floor(h * 0.09)}px Arial, sans-serif`; g.fillStyle = '#ffeb3b'; g.fillText('JOGUE!', w / 2, h * 0.75); }
}
