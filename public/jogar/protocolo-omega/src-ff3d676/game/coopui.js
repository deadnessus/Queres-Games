// Janela "Jogar com amigos": criar sala, entrar com o código, ver quem está nela e ir até um amigo.
// Aparece no menu e na pausa, só quando o servidor online do site responde.
import { onlineNoAr, conta, MAX_AMIGOS } from '../net/online.js';
import { Room } from '../net/room.js';
import { SIGNALS } from './coop.js';
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };

export const CoopUI = {
  ok: false, box: null, g: null, // g: ligações com o jogo (main.js)
  async init(g) {
    this.g = g; Room.subs.add(() => this.render());
    this.ok = await onlineNoAr(); if (!this.ok) return; // fora do queres.games (ou servidor fora do ar): o jogo segue igual, sozinho
    const mk = (id) => { const b = el('button', '', '👥 Jogar com amigos'); b.id = id; b.addEventListener('click', () => { g.sound(); this.show(); }); return b; };
    document.getElementById('btnNew')?.after(mk('btnCoop')); document.getElementById('btnResume')?.after(mk('btnPCoop'));
    this.sigUI(); Room.resume();
  },
  build() {
    const s = this.box = el('section', 'screen hidden'); s.id = 'coop'; const b = this.in = el('div', 'menuBox'); s.append(b); document.getElementById('ui')?.append(s) ?? document.body.append(s);
    s.addEventListener('keydown', (e) => e.stopPropagation()); s.addEventListener('keyup', (e) => e.stopPropagation());
  },
  get open() { return !!this.box && !this.box.classList.contains('hidden'); },
  async show() { if (!this.box) this.build(); this.box.classList.remove('hidden'); this.msg = ''; this.me = undefined; this.render(); const C = await conta(); this.me = C ? await C.me() : null; this.render(); },
  hide() { this.box?.classList.add('hidden'); },
  btn(txt, fn, cls = '') { const b = el('button', cls, txt); b.type = 'button'; b.addEventListener('click', () => { this.g.sound(); fn(); }); return b; },
  async run(p) { if (this.busy) return; this.busy = true; this.msg = 'Um momento…'; this.render(); const r = await p(); this.busy = false; this.msg = r && r.erro ? r.erro : ''; if (r && r.login) this.me = { logado: false }; this.render(); },
  render() {
    if (!this.open) return; const b = this.in, playing = this.g.playing(), keep = b.querySelector('#coopCode')?.value || ''; b.textContent = ''; b.append(el('h2', '', 'Jogar com amigos'));
    const btns = el('div', 'btns');
    if (Room.state === 'on' || Room.state === 'voltando') {
      b.append(el('p', 'muted', 'Passe este código para os seus amigos (até ' + MAX_AMIGOS + ' pessoas):'), el('div', 'coopCode', Room.code || ''));
      const ul = el('div', 'coopList'); if (Room.state === 'voltando') ul.append(el('div', 'muted', 'Voltando para a sala…'));
      for (const p of Room.players.values()) { const r = el('div', 'coopRow'); r.append(el('b', '', p.name + (p.id === Room.id ? ' (você)' : ''))); if (p.id !== Room.id && playing) { const c = this.g.coop(), m = c && c.mates.get(p.id); if (m && c.canGo(m)) r.append(this.btn('Ir até lá', () => { if (c.goTo(m)) this.back(true); })); else r.append(el('span', 'muted', !m || !m.s ? 'no menu' : m.other ? 'outra versão do jogo' : m.level !== null ? 'em lugar fechado' : '')); } ul.append(r); }
      b.append(ul);
      if (playing) btns.append(this.btn('Voltar ao jogo', () => this.back(true), 'primary'));
      else { if (this.g.hasSave()) btns.append(this.btn('Continuar meu jogo', () => { this.hide(); this.g.cont(); }, 'primary')); btns.append(this.btn('Novo jogo', () => { this.hide(); this.g.novo(); }, this.g.hasSave() ? '' : 'primary')); }
      btns.append(this.btn('Sair da sala', () => { Room.sair(); this.msg = 'Você saiu da sala.'; this.render(); }));
      if (!playing) btns.append(this.btn('Voltar', () => this.back()));
    } else {
      b.append(el('p', 'muted', 'Lutem juntos na mesma cidade! Cada um usa o seu jogo salvo, os seus itens e as suas missões. Os aliens são os mesmos para todos.'));
      if (this.me === undefined) b.append(el('p', '', 'Vendo a sua conta…'));
      else if (!this.me || !this.me.logado) { b.append(el('p', '', 'Para jogar online, entre na sua conta do queres.games. Seus amigos vão ver o seu apelido.')); btns.append(this.btn('Entrar ou criar conta', async () => { const C = await conta(); if (!C) { this.msg = 'Não deu para abrir a conta. Confira a internet.'; this.render(); return; } const r = await C.entrar(); this.me = r ? { logado: true, apelido: r.apelido } : await C.me(); this.msg = ''; this.render(); }, 'primary')); }
      else {
        b.append(el('p', '', 'Você vai aparecer como ' + this.me.apelido + '.')); btns.append(this.btn('Criar uma sala', () => this.run(() => Room.criar()), 'primary'));
        const row = el('div', 'coopJoin'), i = el('input'); i.id = 'coopCode'; i.maxLength = 4; i.placeholder = 'CÓDIGO'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'characters'); i.setAttribute('aria-label', 'Código da sala'); i.value = keep; i.addEventListener('input', () => { i.value = i.value.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, ''); });
        const go = () => this.run(() => Room.entrar(i.value)); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); row.append(i, this.btn('Entrar com o código', go)); btns.append(row);
      }
      btns.append(this.btn('Voltar', () => this.back()));
    }
    const m = el('p', 'coopMsg', this.msg || Room.erro || ''); m.setAttribute('role', 'status'); b.append(m, btns);
  },
  back(game) { this.hide(); Room.erro = ''; if (game) this.g.resume(); },
  // sinais rápidos (frases prontas, sem digitar): botão 📣 ou tecla Y
  sigUI() {
    const b = this.sig = el('button', '', '📣'); b.id = 'btnSig'; b.title = 'Sinais para os amigos (Y)'; b.setAttribute('aria-label', 'Sinais para os amigos'); const m = this.sigM = el('div', 'hidden'); m.id = 'sigMenu';
    SIGNALS.forEach((t, i) => { const x = el('button', '', (i + 1) + '  ' + t); x.addEventListener('click', (e) => { e.stopPropagation(); this.send(i); }); m.append(x); });
    b.addEventListener('click', (e) => { e.stopPropagation(); m.classList.toggle('hidden'); }); for (const n of [b, m]) for (const t of ['touchstart', 'mousedown', 'pointerdown']) n.addEventListener(t, (e) => e.stopPropagation());
    const h = document.getElementById('hud'); h?.append(b, m);
    addEventListener('keydown', (e) => { if (!Room.on || !this.g.playing() || this.g.panel()) return; if (e.code === 'KeyY') { m.classList.toggle('hidden'); return; } const k = /^(Digit|Numpad)([1-6])$/.exec(e.code); if (k && !m.classList.contains('hidden')) { e.preventDefault(); e.stopImmediatePropagation(); this.send(+k[2] - 1); } }, true);
  },
  send(i) { this.sigM.classList.add('hidden'); this.g.coop()?.signal(i); },
  tick() { if (!this.sig) return; const on = Room.on && Room.players.size > 1; if (this.sigOn !== on) { this.sigOn = on; this.sig.classList.toggle('on', on); if (!on) this.sigM.classList.add('hidden'); } },
};
