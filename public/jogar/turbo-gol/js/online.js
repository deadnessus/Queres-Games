// ONLINE: quem estiver com a página aberta pode entrar na partida.
// Quem começou primeiro é o "dono": o aparelho dele calcula o jogo e manda para os outros.
const Online = {
  sala: null,
  async ligar() {
    try { this.sala = (await window.claude?.use?.('room')) || null; } catch (e) { this.sala = null; }
  },
  outros() { try { return this.sala ? this.sala.peers().filter((p) => !p.sameTab && p.kind === 'viewer') : []; } catch (e) { return []; } },
  dono() { return this.outros().find((p) => p.presence.h && typeof p.presence.h === 'object'); },
  manda(o) { if (this.sala) this.sala.presence(o).catch(() => {}); },
};
