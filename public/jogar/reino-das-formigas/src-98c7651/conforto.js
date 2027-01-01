// O que as formigas acham do reino. Cada uma tem a sua alegria, de 0 a 100: sobe com comida, água, enfeites e
// sossego, e desce com fome, sede e perigo. Quem fica triste trabalha menos, até o reino melhorar. Ninguém vai embora.
import { limita } from './util.js';
import { som } from './som.js';

export const TRISTE = 25; // abaixo disso ela está triste
export const vontadeDe = (v = 60) => (v < TRISTE ? .6 : v < 42 ? .8 : 1);
export const humor = v => (v >= 65 ? ['feliz', 'Está gostando muito do reino'] : v >= 42 ? ['bem', 'Acha o reino bom'] : v >= TRISTE ? ['meio', 'Está desanimada e trabalha um pouco menos'] : ['triste', 'Está triste e trabalha bem menos']);

export const Conforto = {
  // os motivos, do jeito que aparecem na tela: [conta, texto, o que fazer]
  get motivos() {
    if (this._tMo > performance.now()) return this._mo; this._tMo = performance.now() + 500;
    const J = this.J, l = [], c = J.comida / this.capComida, p = (n, t, d = '') => l.push([n, t, d]);
    J.comida <= 0 ? p(-45, 'Não tem comida', 'Mande formigas buscarem comida.') : J.comida < 20 ? p(-10, 'Tem pouca comida', 'Mande mais formigas buscarem comida.') : p(c > .5 ? 18 : 12, c > .5 ? 'Tem muita comida' : 'Tem comida');
    J.agua <= 0 ? p(-26, 'Não tem água', 'Faça uma Fonte de água ou busque gotas.') : J.agua < 10 ? p(-6, 'Tem pouca água', 'Faça uma Fonte de água.') : p(8, 'Tem água');
    const g = Math.min(26, this.gosto * 1.2 + this.soma('festa') * 3); g >= 4 ? p(Math.round(g), 'A toca é bonita e confortável') : p(0, 'A toca tem poucos enfeites', 'Ponha enfeites para ficar confortável.');
    if (this.invasores.length) p(-12, 'Tem inimigo atacando', 'Defenda a toca.'); if (this._luto > 0) p(-10, 'Uma amiga morreu na luta', 'Mande só quem está forte para lutar.');
    if (J.vida < 40) p(-10, 'A rainha está fraquinha', 'Proteja e alimente a rainha.'); if (this.est.neve && !(J.quente > 0)) p(-4, 'Está frio'); { const k = this.clima; if (k.xp) p(8, 'Apareceu um arco-íris'); if (k.sede) p(-5, 'Está muito quente', 'Junte bastante água.'); if (k.raio) p(-4, 'Tem trovão lá fora'); } return (this._mo = l);
  },
  get alegria() { const l = this.J.formigas; return l.length ? l.reduce((s, f) => s + (f.alegria ?? 60), 0) / l.length : 60; },
  // cada uma é de um jeito: umas reclamam mais, outras menos; quem está machucada ou cansada também fica mais tristinha
  querido(f) { return limita(40 + this.motivos.reduce((s, m) => s + m[0], 0) + (f.id * 7 % 15) - 7 - (f.tonta ? 8 : f.vida < .4 ? 6 : 0), 0, 100); },
  vidaConforto(dt) {
    const J = this.J, n = J.marcas.perdas || 0; if (n > (this._perdas ?? n)) this._luto = 90; this._perdas = n; this._luto = Math.max(0, (this._luto || 0) - dt); this._tAvisa = Math.max(0, (this._tAvisa || 0) - dt);
    let triste = null; for (const f of J.formigas) { f.alegria ??= 60; const q = this.querido(f), d = q - f.alegria; f.alegria += Math.sign(d) * Math.min(Math.abs(d), dt * (d > 0 ? .9 : .5)); if (f.alegria >= TRISTE + 6) f._pensa = 0; else if (f.alegria < TRISTE) { f._pensa = (f._pensa || 0) + dt; if (!triste || f._pensa > triste._pensa) triste = f; } }
    // só avisa de vez em quando, e nunca no meio de um ataque
    if (triste && !this.invasores.length && triste._pensa > 3 && !this._tAvisa) { this._tAvisa = 90; som('nao'); this.fala('triste', triste, this.pior()); }
    if (J.longe?.length) this.voltaPraCasa();
  },
  // triste trabalha bem menos; desanimada, um pouco menos. Na hora da luta todo mundo dá o seu melhor
  vontade(f) { return f.missao === 'atacar' || this.invasores.length ? 1 : vontadeDe(f.alegria); },
  pior() { return [...this.motivos].filter(m => m[2]).sort((a, b) => a[0] - b[0])[0] || [0, '', 'Ponha enfeites para ficar confortável.']; },
  // numa versão antiga as formigas tristes iam embora: quem saiu volta para o reino
  voltaPraCasa() {
    const J = this.J; for (const f of J.longe) { Object.assign(f, { missao: 'livre', tonta: false, vida: Math.max(.6, f.vida), alegria: 60 }); J.formigas.push(f); this.corpo(f); } J.longe = []; this.salva();
  },
};
