// A sala online: guarda quem está nela, manda e recebe as mensagens e volta sozinha se a conexão cair.
// O código fica guardado nesta aba: recarregar a página (novo jogo, voltar ao save) não tira você da sala.
import { conectar, codigoNovo, CODIGO_RE } from './online.js';
const KEY = 'protocolo-omega-sala';
const guarda = (v) => { try { if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch (e) { /* sem armazenamento */ } };

export const Room = {
  state: 'off', // off | conectando | on | voltando
  code: null, id: 0, name: '', players: new Map(), // id -> { id, name }
  onMsg: null, onJoin: null, onLeave: null, subs: new Set(), con: null, tries: 0, timer: 0, erro: '',
  get on() { return this.state === 'on'; },
  changed() { for (const f of this.subs) f(this); },
  async criar() {
    for (let k = 0; k < 3; k++) { const r = await codigoNovo(); if (!r.codigo) return r; const e = await this.entrar(r.codigo, true); if (!e.erro || !/em uso/.test(e.erro)) return e; }
    return { erro: 'Não deu para criar a sala agora. Tente de novo.' };
  },
  // entra na sala; a promessa acaba quando entrou ({}) ou quando não deu ({ erro })
  entrar(codigo, criar = false) {
    codigo = String(codigo || '').toUpperCase(); if (!CODIGO_RE.test(codigo)) return Promise.resolve({ erro: 'O código tem 4 letras e números. Confira com o seu amigo.' });
    this.sair(true); this.code = codigo; this.state = 'conectando'; this.erro = ''; this.tries = 0; this.changed();
    return new Promise((ok) => { this.wait = ok; this.open(criar); });
  },
  open(criar) {
    const con = this.con = conectar({ codigo: this.code, criar }, (m) => { if (con === this.con) this.receive(m); }, (f) => { if (con === this.con) this.closed(f); });
  },
  receive(m) {
    if (m.t === 'welcome') {
      this.id = m.id; this.state = 'on'; this.tries = 0; this.players.clear(); for (const p of m.players || []) { this.players.set(p.id, p); if (p.id === m.id) this.name = p.name; }
      guarda(this.code); const w = this.wait; this.wait = null; this.onWelcome?.(); w && w({}); this.changed(); return;
    }
    if (!this.on) return;
    if (m.t === 'join') { this.players.set(m.id, { id: m.id, name: m.name }); this.onJoin?.(m); this.changed(); }
    else if (m.t === 'leave') { const p = this.players.get(m.id); this.players.delete(m.id); if (p) this.onLeave?.(p); this.changed(); }
    else if (m.t === 'm' && this.players.has(m.id) && Array.isArray(m.d)) this.onMsg?.(m.id, m.d);
  },
  closed({ motivo, fim, abriu }) {
    const was = this.state; this.con = null; for (const p of this.players.values()) if (p.id !== this.id) this.onLeave?.(p, true); this.players.clear();
    const w = this.wait; this.wait = null;
    if (fim || (was === 'conectando' && w) || ++this.tries > 9) { this.state = 'off'; this.code = null; this.erro = motivo; guarda(null); w && w({ erro: motivo }); this.changed(); return; }
    this.state = 'voltando'; this.changed(); clearTimeout(this.timer); this.timer = setTimeout(() => { if (this.state === 'voltando') this.open(false); }, Math.min(8000, 700 * 1.7 ** this.tries)); void abriu;
  },
  sair(quieto) {
    clearTimeout(this.timer); const c = this.con; this.con = null; if (c) c.sair(); for (const p of this.players.values()) if (p.id !== this.id) this.onLeave?.(p, true); this.players.clear(); this.state = 'off'; if (!quieto) { this.code = null; guarda(null); this.erro = ''; }
    this.changed();
  },
  // volta para a sala depois de recarregar a página
  resume() { let c = null; try { c = sessionStorage.getItem(KEY); } catch (e) { /* ok */ } if (!c || !CODIGO_RE.test(c) || this.state !== 'off') return false; this.code = c; this.state = 'voltando'; this.tries = 0; this.changed(); this.open(false); return true; },
  send(d) { if (this.on && this.con && this.con.fila() < 40000) { this.con.enviar({ t: 'm', d }); return true; } return false; },
};
