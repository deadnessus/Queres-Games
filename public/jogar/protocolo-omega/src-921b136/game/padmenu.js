// Menus pelo controle: setas ou analógico escolhem, ✕ aperta, ○ volta. Vale para todos os menus do jogo, sem mudar nenhum deles.
import { G, Bus } from './ctx.js';
import { Input } from '../core/input.js';
import { B, sym } from '../core/ps4.js';
import { CoopUI } from './coopui.js';
import { Audio } from '../core/audio.js';
import { MAP } from '../world/layout.js';

const $ = (id) => document.getElementById(id), vis = (e) => !!e && !e.classList.contains('hidden');
const SCREENS = ['intro', 'death', 'victory', 'settings', 'controls', 'newgame', 'menu'];
const BACK = { newgame: 'btnNewBack', settings: 'btnSetBack', controls: 'btnCtrlBack' };
const TABS = ['inventory', 'mapScreen', 'journal'], OPEN = { inventory: 'openInventory', mapScreen: 'openMap', journal: 'openJournal' };
const FIRST = { padKeys: '.pkGrid button', inventory: '#invGrid .cell[data-i]', loot: '.lrow', dialogue: '#dlgOpts button', stash: '#stBag .cell[data-i]', journal: '.jm.sel, .jm', trade: '#buyList button:not([disabled])', newgame: '.diff.sel', settings: 'select', menu: '#btnContinue:not(.hidden), #btnNew' };
const LEGEND = { mapScreen: 'Analógico mover · ✕ marcar lugar · L1 / R1 trocar de aba · ○ fechar', inventory: '✕ escolher · L1 / R1 trocar de aba · ○ fechar', journal: '✕ escolher · L1 / R1 trocar de aba · ○ fechar', loot: '✕ pegar um · □ pegar tudo · ○ fechar', dialogue: '✕ falar · ○ sair', closeup: 'Analógico direito girar · L2 / R2 aproximar · ○ fechar', controls: '↑ ↓ ver mais · ○ voltar', settings: '← → mudar · ✕ escolher · ○ voltar', padKeys: '✕ letra · □ apagar · ○ fechar', intro: '✕ pular', death: '✕ escolher', victory: '✕ escolher', menu: '✕ escolher' };

export const PadMenu = {
  ui: null, id: null, cur: null, at: { x: 0, y: 0 }, rep: 0, dir: null, map: null, keys: null,
  init() {
    this.bar = document.createElement('div'); this.bar.id = 'padBar'; this.bar.className = 'hidden'; this.mark = document.createElement('div'); this.mark.id = 'padCur'; this.mark.className = 'hidden'; document.body.append(this.bar, this.mark);
    addEventListener('mousedown', () => this.clear(), { passive: true }); addEventListener('touchstart', () => this.clear(), { passive: true });
  },
  // o menu que está na frente de tudo agora (ou nada)
  root(ui) {
    this.ui = ui; if (!Input.hasGamepad) return null;
    if (vis(this.keys)) return this.keys;
    if (CoopUI.open) return CoopUI.box;
    if (G.state === 'play' && ui?.open) return $(ui.open);
    for (const id of SCREENS) { const e = $(id); if (vis(e)) return e; }
    if (CoopUI.sigM && vis(CoopUI.sigM)) return CoopUI.sigM;
    return null;
  },
  list(root) { return [...root.querySelectorAll('button,select,input,a[href],.cell[data-i],.eslot,.lrow,.jm')].filter((e) => !e.disabled && e.getClientRects().length && !(e.classList.contains('eslot') && e.querySelector('.muted'))); },
  key(e) { return e.id || e.tagName + JSON.stringify(e.dataset) + (e.closest('[id]')?.id || ''); },
  set(e, quiet) {
    if (this.cur !== e) { this.cur?.classList.remove('padF'); this.cur = e; if (e && !quiet) Audio.play('ui', { vol: 0.18 }); }
    if (!e) return; e.classList.add('padF'); if (this.id !== 'controls') e.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); this.k = this.key(e); this.save();
  },
  save() { const r = this.cur.getBoundingClientRect(); this.at.x = r.left + r.width / 2; this.at.y = r.top + r.height / 2; },
  clear() { this.cur?.classList.remove('padF'); this.cur = null; this.id = null; this.bar.classList.add('hidden'); this.mark.classList.add('hidden'); },
  // a lista pode ter sido refeita (pegou um item, comprou algo): acha o mesmo botão de novo ou o mais perto
  keep(root) {
    if (this.cur && this.cur.isConnected && root.contains(this.cur) && this.cur.getClientRects().length && !this.cur.disabled) return;
    const L = this.list(root); if (!L.length) { this.cur = null; return; }
    let best = this.k && L.find((e) => this.key(e) === this.k);
    if (!best) { let bd = 1e9; for (const e of L) { const r = e.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - this.at.x, r.top + r.height / 2 - this.at.y); if (d < bd) { bd = d; best = e; } } }
    this.set(best, true);
  },
  first(root) { const id = root.id, L = this.list(root); const f = FIRST[id] && [...root.querySelectorAll(FIRST[id])].find((e) => L.includes(e)); return f || L.find((e) => e.classList.contains('primary')) || L.find((e) => !e.classList.contains('close') && !e.classList.contains('cuX')) || L[0] || null; },
  go(root, dx, dy) {
    const c = this.cur; if (!c) return;
    if (dx && c.tagName === 'INPUT' && c.type === 'range') { c.value = +c.value + dx * Math.max(+c.step || 1, (c.max - c.min) / 40); for (const t of ['input', 'change']) c.dispatchEvent(new Event(t, { bubbles: true })); return; }
    if (dx && c.tagName === 'SELECT') { this.cycle(c, dx); return; }
    if (dy && root.id === 'controls') { const b = root.querySelector('.menuBox'); for (const x of [b, root]) if (x.scrollHeight > x.clientHeight + 4) x.scrollTop += dy * 90; return; } // lista de controles: rola a página
    if (dy && root.id === 'settings') { const L = this.list(root), e = L[L.indexOf(c) + dy]; if (e) this.set(e); return; } // configurações: uma embaixo da outra, em ordem
    const a = c.getBoundingClientRect(); let best = null, bs = 1e9;
    for (const e of this.list(root)) {
      if (e === c) continue; const r = e.getBoundingClientRect();
      const main = dx ? (dx > 0 ? r.left - a.right : a.left - r.right) : (dy > 0 ? r.top - a.bottom : a.top - r.bottom); if (main < -Math.min(8, dx ? r.width / 3 : r.height / 3)) continue;
      const gap = dx ? Math.max(0, r.top - a.bottom, a.top - r.bottom) : Math.max(0, r.left - a.right, a.left - r.right), off = dx ? Math.abs(r.top + r.height / 2 - a.top - a.height / 2) : Math.abs(r.left + r.width / 2 - a.left - a.width / 2);
      const s = Math.max(0, main) + gap * 3 + off * 0.35 + (dx && gap > 0 ? 120 : 0); if (s < bs) { bs = s; best = e; }
    }
    if (best) this.set(best);
  },
  cycle(c, d) { c.selectedIndex = (c.selectedIndex + d + c.options.length) % c.options.length; for (const t of ['input', 'change']) c.dispatchEvent(new Event(t, { bubbles: true })); },
  press(root) {
    const c = this.cur; if (!c) return;
    if (c.tagName === 'SELECT') { this.cycle(c, 1); return; }
    { const q = root.querySelector('#coopCode'); if (q && (c === q || (c.parentElement === q.parentElement && q.value.length < 4))) { this.openKeys(q); return; } } // sem código ainda: abre as letras
    if (c.tagName === 'INPUT' && c.type !== 'checkbox') return;
    if (root.id === 'coop') { const r = c.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (t && !root.contains(t)) return; } // a janela de entrar na conta está por cima
    this.save(); const inv = root.id === 'inventory' && !c.closest('#invDetails') && !c.classList.contains('close') && !c.classList.contains('cuOpen');
    if (inv) this.from = this.key(c);
    c.click(); if (c.classList.contains('diff')) { this.set($('btnStart'), true); return; }
    if (inv && this.ui.open === 'inventory') { const b = root.querySelector('#invDetails .btns button:not([disabled])'); if (b) this.set(b, true); } // escolheu o item: já vai para o botão Equipar / Usar
  },
  back(root) {
    const id = root.id, ui = this.ui;
    if (id === 'padKeys') { this.closeKeys(); return; }
    if (id === 'coop') { CoopUI.back(); return; }
    if (id === 'sigMenu') { root.classList.add('hidden'); return; }
    if (id === 'inventory' && this.from && this.cur?.closest('#invDetails')) { const L = this.list(root), e = L.find((x) => this.key(x) === this.from) || L.find((x) => x.classList.contains('cell')); if (e) { this.set(e); return; } }
    if (G.state === 'play' && ui?.open) { ui.close(); return; }
    if (BACK[id]) $(BACK[id]).click();
  },
  // teclado de letras para escrever o código da sala
  openKeys(inp) {
    if (!this.keys) {
      const s = this.keys = document.createElement('section'); s.id = 'padKeys'; s.className = 'screen hidden'; const b = document.createElement('div'); b.className = 'menuBox'; const h = document.createElement('h2'); h.textContent = 'Código da sala'; const v = this.keyV = document.createElement('div'); v.className = 'coopCode'; const g = document.createElement('div'); g.className = 'pkGrid';
      for (const l of 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') { const x = document.createElement('button'); x.textContent = l; x.dataset.l = l; x.addEventListener('click', () => this.type(l)); g.append(x); }
      const r = document.createElement('div'); r.className = 'btns row'; const er = document.createElement('button'); er.textContent = 'Apagar'; er.addEventListener('click', () => this.type(null)); const ok = this.keyOk = document.createElement('button'); ok.textContent = 'Pronto'; ok.className = 'primary'; ok.addEventListener('click', () => this.closeKeys()); r.append(er, ok); b.append(h, v, g, r); s.append(b); document.body.append(s);
    }
    this.keyI = inp; this.keyV.textContent = inp.value || '····'; this.keys.classList.remove('hidden');
  },
  type(l) { const i = $('coopCode') || this.keyI; i.value = l ? (i.value + l).slice(0, 4) : i.value.slice(0, -1); i.dispatchEvent(new Event('input', { bubbles: true })); this.keyV.textContent = i.value || '····'; if (l && i.value.length === 4) this.set(this.keyOk, true); },
  closeKeys() { this.keys.classList.add('hidden'); this.wantK = 'join'; },
  way(p) { const m = p.move, big = Math.max(Math.abs(m.x), Math.abs(m.y)) > 0.55; return p.b[B.UP] ? 'u' : p.b[B.DOWN] ? 'd' : p.b[B.LEFT] ? 'l' : p.b[B.RIGHT] ? 'r' : big ? (Math.abs(m.x) > Math.abs(m.y) ? (m.x > 0 ? 'r' : 'l') : (m.y > 0 ? 'd' : 'u')) : null; },
  tab(d) { const i = TABS.indexOf(this.ui.open); if (i < 0) return; this.ui[OPEN[TABS[(i + d + TABS.length) % TABS.length]]](); },
  update(dt, root) {
    if (!root || !Input.padOn || !Input.pad) { if (this.id) this.clear(); return; }
    const p = Input.pad, e = Input.padEdge, id = root.id, ui = this.ui, node = id === 'dialogue' ? ui.node : null;
    if (this.id !== id || (node && node !== this.node)) { const fresh = this.id !== id; this.id = id; this.node = node; if (fresh) this.from = null; this.k = null; this.cur?.classList.remove('padF'); this.cur = null; const join = this.wantK && id === 'coop' ? root.querySelector('.coopJoin button') : null; this.wantK = null; const f = id === 'mapScreen' ? null : join || this.first(root); if (f) this.set(f, true);
      this.bar.textContent = Input.sym(LEGEND[id] || '✕ escolher · ○ voltar'); this.bar.classList.remove('hidden'); this.map = null; this.rep = 0.38; this.mark.classList.toggle('hidden', id !== 'mapScreen'); this.dir = this.way(p); if (fresh) { if (id === 'mapScreen') this.mapMove(dt, p, []); return; } } // o toque que abriu (ou acordou o controle) não aperta nada
    if (id === 'mapScreen') { this.mapMove(dt, p, e); } else this.keep(root);
    if (id === 'dialogue' && ui.saying) { if (e[B.X] || e[B.Q]) ui.finishSay(); if (e[B.O] || e[B.OPT]) ui.close(); return; }
    // andar pelos botões: um toque anda um, segurar repete
    if (id !== 'mapScreen') {
      const d = this.way(p), big = !(p.b[B.UP] || p.b[B.DOWN]);
      if (!d) { this.dir = null; this.rep = 0; } else { this.rep -= dt; if (d !== this.dir || this.rep <= 0) { this.rep = d !== this.dir ? 0.38 : 0.11; this.dir = d; if (id === 'closeup' && big && (d === 'u' || d === 'd')) { /* analógico */ } else this.go(root, d === 'r' ? 1 : d === 'l' ? -1 : 0, d === 'd' ? 1 : d === 'u' ? -1 : 0); } }
    }
    if (id === 'closeup' && ui.closeup) { const W = ui.closeup.w, c = (v, a, b) => Math.max(a, Math.min(b, v)); W.a -= p.look.x * dt * 3; W.h = c(W.h - p.look.y * dt * 1.2, 0.15, 1.85); W.d = c(W.d * (1 + (p.l2 - p.r2) * dt * 1.4), 0.7, 4.5); if (Math.abs(p.look.x) > 0.2) ui.closeup.mark(null); }
    else if (p.look.y) { let s = this.cur || root; while (s && s !== document.body && !(s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; if (s && s !== document.body) s.scrollTop += p.look.y * dt * 900; }
    if (e[B.X] && id !== 'mapScreen') { this.press(root); return; }
    if (e[B.Q]) { if (id === 'loot') { ui.lootAll(); return; } if (id === 'padKeys') { this.type(null); return; } }
    if (e[B.L1]) { this.tab(-1); return; } if (e[B.R1]) { this.tab(1); return; }
    if (e[B.O] || e[B.OPT]) { this.back(root); return; }
    if (e[B.SHARE] && id === 'inventory') ui.close(); else if (e[B.PAD] && id === 'mapScreen') ui.close();
  },
  // no mapa o analógico leva uma mira, e ✕ marca o destino
  mapMove(dt, p, e) {
    const cv = $('bigmap'), r = cv.getBoundingClientRect(); if (!r.width) return; const P = this.ui.c.player;
    if (!this.map) { const q = P.level ? { x: 0, z: 0 } : P.p; this.map = { x: (q.x + MAP.HALF) / (MAP.HALF * 2), y: (q.z + MAP.HALF) / (MAP.HALF * 2) }; }
    const m = this.map, c = (v) => Math.max(0.01, Math.min(0.99, v)), k = dt * 0.55, dx = p.move.x + (p.b[B.RIGHT] ? 0.6 : 0) - (p.b[B.LEFT] ? 0.6 : 0), dy = p.move.y + (p.b[B.DOWN] ? 0.6 : 0) - (p.b[B.UP] ? 0.6 : 0);
    m.x = c(m.x + dx * k); m.y = c(m.y + dy * k); const x = r.left + m.x * r.width, y = r.top + m.y * r.height; this.mark.style.transform = `translate(${x}px,${y}px)`;
    const b = $('mapScreen').querySelector('.mapBody'); if (b && b.scrollHeight > b.clientHeight + 4) { const q = b.getBoundingClientRect(); if (y > q.bottom - 40) b.scrollTop += 500 * dt; else if (y < q.top + 40) b.scrollTop -= 500 * dt; }
    if (e[B.X]) { cv.dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y, bubbles: true })); Audio.play('ui'); }
  },
};

// símbolos do controle nas partes fixas da tela (voltam ao normal quando você usa teclado ou toque)
const SWAP = [['#qBall', '←'], ['#qGren', '→'], ['#qMed', '↓'], ['#qBag', 'Share']], TXT = ['#lootAll', '.scTip', '.eslot > small', '#mapScreen header .muted'];
export function padLabels(on) {
  for (const [q, t] of SWAP) { const k = document.querySelector(q)?.parentElement?.querySelector('.k'); if (!k) continue; k.dataset.key ??= k.textContent; k.textContent = on ? Input.sym(t) : k.dataset.key; }
  // lista de botões: com um controle ligado mostra só os nomes dele; sem nenhum, mostra os do PlayStation e os do Xbox
  for (const e of document.querySelectorAll('#controls .ps4 [data-b]')) { const p = e.dataset.b, x = sym(p, 'xbox'); e.textContent = on ? Input.sym(p) : p === x || p === 'Touchpad' ? p : p + ' / ' + x; if (p === 'Touchpad') e.parentElement.style.display = on && Input.padModel === 'xbox' ? 'none' : ''; }
  for (const e of document.querySelectorAll('#controls .ps4 [data-d]')) e.textContent = on ? Input.sym(e.dataset.d) : e.dataset.d;
  for (const q of TXT) for (const e of document.querySelectorAll(q)) { e.dataset.txt ??= e.textContent; e.textContent = !on ? e.dataset.txt : q === '.scTip' ? Input.sym('△: muda o zoom · segure L2 para mirar') : Input.text(e.dataset.txt); }
}
// aviso de controle desligado ou de um tipo que o jogo não conhece
export function padNotices(ui) {
  if (Input.padGone) { Input.padGone = false; Bus.toast('Controle desconectado.'); if (G.state === 'play' && ui && !ui.isOpen() && !ui.c.player.dead) ui.openPause(); }
  if (Input.otherPad && !Input.hasGamepad && !PadMenu.warned) { PadMenu.warned = true; Bus.toast('Este jogo funciona com os controles de PS4, PS5 e Xbox. O controle ligado é de outro tipo.'); }
}
