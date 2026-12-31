// O que as formigas acham do reino. Cada uma tem a sua alegria, de 0 a 100: sobe com comida, água, enfeites e
// sossego, e desce com fome, sede e perigo. Quem fica triste avisa antes; se nada melhorar, vai embora.
// Se o reino voltar a ser gostoso, quem saiu pode voltar.
import { limita, escolhe } from './util.js';
import { som } from './som.js';

export const TRISTE = 25, MINIMO = 4;           // abaixo de TRISTE ela pensa em sair; MINIMO: nunca sobra menos que isso
const AVISA = 60, ENTRE = 50;                   // segundos entre o aviso e a saída, e entre uma saída e outra
export const humor = v => (v >= 65 ? ['feliz', 'Está gostando muito do reino'] : v >= 42 ? ['bem', 'Acha o reino bom'] : v >= TRISTE ? ['meio', 'Queria que o reino fosse melhor'] : ['triste', 'Está pensando em ir embora']);

export const Conforto = {
  // os motivos, do jeito que aparecem na tela: [conta, texto, o que fazer]
  get motivos() {
    if (this._tMo > performance.now()) return this._mo; this._tMo = performance.now() + 500;
    const J = this.J, l = [], c = J.comida / this.capComida, p = (n, t, d = '') => l.push([n, t, d]);
    J.comida <= 0 ? p(-45, 'Não tem comida', 'Mande formigas buscarem comida.') : J.comida < 20 ? p(-10, 'Tem pouca comida', 'Mande mais formigas buscarem comida.') : p(c > .5 ? 18 : 12, c > .5 ? 'Tem muita comida' : 'Tem comida');
    J.agua <= 0 ? p(-26, 'Não tem água', 'Faça uma Fonte de água ou busque gotas.') : J.agua < 10 ? p(-6, 'Tem pouca água', 'Faça uma Fonte de água.') : p(8, 'Tem água');
    const g = Math.min(26, this.gosto * 1.2 + this.soma('festa') * 3); g >= 4 ? p(Math.round(g), 'A toca é bonita e confortável') : p(0, 'A toca tem poucos enfeites', 'Ponha enfeites para ficar confortável.');
    if (this.invasores.length) p(-12, 'Tem inimigo atacando', 'Defenda a toca.'); if (this._luto > 0) p(-10, 'Uma amiga morreu na luta', 'Mande só quem está forte para lutar.');
    if (J.vida < 40) p(-10, 'A rainha está fraquinha', 'Proteja e alimente a rainha.'); if (this.est.neve && !(J.quente > 0)) p(-4, 'Está frio'); return (this._mo = l);
  },
  get alegria() { const l = this.J.formigas; return l.length ? l.reduce((s, f) => s + (f.alegria ?? 60), 0) / l.length : 60; },
  // cada uma é de um jeito: umas reclamam mais, outras menos; quem está machucada ou cansada também fica mais tristinha
  querido(f) { return limita(40 + this.motivos.reduce((s, m) => s + m[0], 0) + (f.id * 7 % 15) - 7 - (f.tonta ? 8 : f.vida < .4 ? 6 : 0), 0, 100); },
  vidaConforto(dt) {
    const J = this.J, n = J.marcas.perdas || 0; if (n > (this._perdas ?? n)) this._luto = 90; this._perdas = n; this._luto = Math.max(0, (this._luto || 0) - dt); this._tSai = Math.max(0, (this._tSai || 0) - dt); this.vidaPartidas(dt);
    let triste = null; for (const f of J.formigas) { f.alegria ??= 60; const q = this.querido(f), d = q - f.alegria; f.alegria += Math.sign(d) * Math.min(Math.abs(d), dt * (d > 0 ? .9 : .5)); if (f.alegria >= TRISTE + 6) f._pensa = 0; else if (f.alegria < TRISTE) { f._pensa = (f._pensa || 0) + dt; if (!triste || f._pensa > triste._pensa) triste = f; } }
    // só avisa e só sai uma por vez, e ninguém abandona o reino no meio de um ataque
    if (triste && J.formigas.length > MINIMO && !this.invasores.length) {
      if (!this._avisou || this._avisou._fim || !(this._avisou._pensa > 0)) { this._avisou = triste; this._tAvisou = 0; som('nao'); this.fala('triste', triste, this.pior()); }
      else if ((this._tAvisou += dt) > AVISA && !this._tSai && this._avisou.alegria < TRISTE && this._avisou._lug) { this.vaiEmbora(this._avisou); this._avisou = null; this._tSai = ENTRE; }
    }
    if (J.longe?.length && this.alegria >= 62 && J.formigas.length + J.ovos.length < this.capFormigas && this.relogio('volta', dt, 75)) this.voltaPraCasa();
  },
  pior() { return [...this.motivos].filter(m => m[2]).sort((a, b) => a[0] - b[0])[0] || [0, '', 'Ponha enfeites para ficar confortável.']; },
  vaiEmbora(f) {
    const J = this.J, i = J.formigas.indexOf(f); if (i < 0) return; J.formigas.splice(i, 1); f._fim = true; f._alvo = null; for (const b of this.bichos) { if (b._pega === f) b._pega = null; if (b._quem === f) b._quem = null; } f._no = null;
    const o = f._o; if (f._leva) o.remove(f._leva); (this.partidas ||= []).push({ o, p: f._p.clone(), fr: f._fr.clone().setY(0).normalize(), s: o.scale.x, t: 0 });
    (J.longe ||= []).push(Object.fromEntries(Object.entries(f).filter(([k]) => k[0] !== '_'))); if (J.longe.length > 12) J.longe.shift(); J.marcas.sairam = (J.marcas.sairam || 0) + 1; this.fala('foiEmbora', f); this.salva();
  },
  // ela anda um pouquinho, cava um túnel só dela e some na terra
  vidaPartidas(dt) {
    const l = this.partidas; if (!l) return; for (let i = l.length - 1; i >= 0; i--) { const q = l[i], u = q.o.userData.u; q.t += dt; const anda = Math.min(q.t, 1) * 1.1, k = limita((q.t - 1) / 1.8, 0, 1); q.o.position.copy(q.p).addScaledVector(q.fr, anda + k * .5); q.o.position.y -= k * 1.5; q.o.scale.setScalar(Math.max(.001, q.s * (1 - k * .45))); u.uT.value += dt * 9; u.uAnda.value = 1;
      if (q.t > 1 && (q.c = (q.c || 0) - dt) <= 0) { q.c = .16; this.faiscas.fora.solta(q.p.clone().addScaledVector(q.fr, 1.4), 'terra', 5, .5); } if (k >= 1) { q.o.removeFromParent(); q.o.material.dispose(); l.splice(i, 1); } }
  },
  voltaPraCasa() {
    const J = this.J, f = escolhe(J.longe); J.longe.splice(J.longe.indexOf(f), 1); Object.assign(f, { missao: 'livre', tonta: false, vida: Math.max(.6, f.vida), alegria: 60 }); J.formigas.push(f); this.corpo(f); som('nasce'); this.fala('voltouCasa', f); this.salva();
  },
};
