// Online: cliente WebSocket das salas do queres.games. Não existe chat: só passam posição, veículos, buzina e visual.
// O servidor (Worker do Cloudflare) decide o nome de cada jogador pelo apelido da conta do site.
export class Net {
  constructor() {
    this.ws = null; this.id = null; this.connected = false; this.handlers = {};
    this.room = ''; this.host = ''; this.live = 0; this.lastSend = 0;
  }
  on(t, f) { this.handlers[t] = f; }
  emit(t, m) { this.handlers[t]?.(m); }
  // url: wss://.../online/bento-city/sala/ABCD?modo=criar|entrar  ou  wss://.../online/bento-city/live
  // opts: { mode: 'create' | 'join' | 'live', room }
  // Recusa do servidor: o erro traz .cheio (mundo Live cheio: tente de novo) e .fechado (Live fechado por hoje).
  connect(url, opts, name, look) {
    return new Promise((resolve, reject) => {
      let done = false, aberta = false, ws;
      const falhar = (msg, extra) => {
        if (done) return; done = true; clearTimeout(to);
        try { ws.close(); } catch (e) { /* já fechada */ }
        reject(Object.assign(new Error(msg), extra || {}));
      };
      try { ws = this.ws = new WebSocket(url); } catch (e) { reject(e); return; }
      const to = setTimeout(() => falhar('Tempo esgotado. Confira a internet e tente de novo.'), 8000);
      ws.onopen = () => ws.send(JSON.stringify({ t: 'join', mode: opts.mode, room: opts.room || '', name, look }));
      ws.onmessage = (ev) => {
        if (ws !== this.ws) return; // conexão antiga
        let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.t === 'welcome') {
          this.id = m.id; this.connected = true; aberta = true; this.room = m.room; this.host = m.host; this.live = m.live || 0;
          if (!done) { done = true; clearTimeout(to); resolve(m); }
        } else if (m.t === 'error') {
          falhar(m.msg, { cheio: !!m.cheio, fechado: !!m.fechado });
          return;
        }
        this.emit(m.t, m);
      };
      ws.onerror = () => falhar('Não consegui conectar. Confira a internet e se você está na sua conta.');
      ws.onclose = (ev) => {
        if (!done) { falhar('A conexão foi encerrada. Tente de novo.'); return; }
        if (!aberta || ws !== this.ws) return; // recusada antes de entrar, ou conexão antiga
        this.connected = false; this.emit('close', { code: ev.code });
      };
    });
  }
  send(m) {
    if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m));
  }
  close() {
    try { this.ws?.close(); } catch (e) { /* já fechada */ }
    this.connected = false;
  }
}
