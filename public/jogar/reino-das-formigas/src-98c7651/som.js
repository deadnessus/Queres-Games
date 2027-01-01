// Música calma e sons, tudo tocado por código (sem arquivos de áudio). Só começa depois do primeiro toque.
import { acaso, escolhe } from './util.js';
let c, mestre, musica, efeitos, eco, prox = 0, passo = 0, est = 0, ligado = { musica: true, efeitos: true }, parado = false;
const ESCALA = [[0, 2, 4, 7, 9], [0, 2, 4, 7, 11], [0, 3, 5, 7, 10], [0, 2, 3, 7, 8]], BASE = [261.6, 293.7, 246.9, 220];
const ACORDES = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [-5, -1, 2]], MENOR = [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]];
export function liga() {
  if (c) { if (c.state === 'suspended' && !parado) c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  c = new A(); mestre = c.createGain(); mestre.gain.value = .8; const k = c.createDynamicsCompressor(); mestre.connect(k); k.connect(c.destination); musica = c.createGain(); efeitos = c.createGain(); musica.connect(mestre); efeitos.connect(mestre);
  eco = c.createDelay(1); eco.delayTime.value = .38; const v = c.createGain(); v.gain.value = .36; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; eco.connect(f); f.connect(v); v.connect(eco); v.connect(musica); volumes(); prox = c.currentTime + .3;
}
export function volumes(m = ligado.musica, e = ligado.efeitos) { ligado = { musica: m, efeitos: e }; if (c) { musica.gain.setTargetAtTime(m ? .5 : 0, c.currentTime, .1); efeitos.gain.setTargetAtTime(e ? .8 : 0, c.currentTime, .05); } }
export function pausa(p) { parado = p; if (c) p ? c.suspend() : c.resume(); }
export function estacao(i) { est = i; }
// barulhinho de chuva e de vento, baixinho, enquanto dura o tempo
let chuvaG = null, ventoG = null;
export function tempo(chuva, vento) {
  if (!c || c.state !== 'running') return; if (!chuvaG) { const faz = (tipo, f0, q) => { const n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = tipo; f.frequency.value = f0; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(efeitos); s.start(); return g; }; chuvaG = faz('highpass', 2600, .3); ventoG = faz('bandpass', 380, .8); }
  chuvaG.gain.setTargetAtTime(chuva * .05, c.currentTime, .8); ventoG.gain.setTargetAtTime(vento * (.05 + .03 * Math.sin(c.currentTime * .7)), c.currentTime, .8);
}
function nota(f, t, d, vol, tipo, saida, atq = .01) { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atq); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(saida); if (saida === musica && tipo !== 'sine') g.connect(eco); o.start(t); o.stop(t + d + .05); return o; }
export function toca() { // chamado a cada quadro: vai marcando as próximas notas
  if (!c || c.state !== 'running' || !ligado.musica) { if (c) prox = Math.max(prox, c.currentTime); return; }
  while (prox < c.currentTime + .4) {
    const b = BASE[est], e = ESCALA[est], ac = (est > 1 ? MENOR : ACORDES)[Math.floor(passo / 16) % 4], dur = [.34, .31, .37, .44][est], s = n => b * Math.pow(2, n / 12);
    if (passo % 16 === 0) for (const n of ac) nota(s(n - 12), prox, dur * 17, .055, 'sine', musica, 1.6); if (passo % 8 === 0) nota(s(ac[0] - 24), prox, dur * 6, .13, 'sine', musica, .05);
    if (passo % 2 === 0 ? Math.random() < .55 : Math.random() < .2) nota(s(Math.random() < .5 ? escolhe(ac) + 12 : escolhe(e) + (Math.random() < .3 ? 24 : 12)), prox, 1.3, .05, 'triangle', musica, .008);
    prox += dur; passo++;
  }
}
const sopro = (d, f0, f1, vol, q = 1) => { const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, c.currentTime); f.frequency.exponentialRampToValueAtTime(f1, c.currentTime + d); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(efeitos); s.start(); };
const seq = (l, d, v = .13, tp = 'triangle') => l.forEach((f, i) => nota(f, c.currentTime + i * d, .32, v, tp, efeitos));
const ult = {};
const SONS = {
  clique: () => nota(620, c.currentTime, .07, .09, 'triangle', efeitos), foco: () => nota(440, c.currentTime, .05, .04, 'triangle', efeitos),
  pega: () => seq([acaso(560, 640), 880], .06, .1), come: () => { sopro(.09, 1900, 900, .5, 3); setTimeout(() => sopro(.09, 1700, 800, .45, 3), 110); },
  bate: () => { const o = nota(190, c.currentTime, .13, .22, 'triangle', efeitos); o.frequency.exponentialRampToValueAtTime(90, c.currentTime + .12); }, ai: () => { const o = nota(420, c.currentTime, .16, .1, 'triangle', efeitos); o.frequency.exponentialRampToValueAtTime(240, c.currentTime + .15); },
  cava: () => sopro(.14, 500, 220, .5, 1.4), ovo: () => { const o = nota(300, c.currentTime, .2, .2, 'sine', efeitos); o.frequency.exponentialRampToValueAtTime(720, c.currentTime + .13); },
  nasce: () => seq([523, 659, 784, 1047], .11, .13), vence: () => seq([523, 659, 784, 659, 1047], .1, .13), missao: () => seq([659, 784, 988, 1319], .09, .12), nao: () => seq([260, 210], .11, .1), chama: () => seq([784, 988, 784], .1, .11, 'sine'), manda: () => seq([523, 784], .09, .12),
  trovao: () => { sopro(1.9, 190, 46, .9, .6); sopro(.5, 420, 90, .5, .7); }, vento: () => sopro(1.6, 260, 620, .2, .7),
  estacao: () => seq([392, 523, 659, 784, 1047], .2, .1, 'sine'), corre: () => sopro(.18, 700, 1900, .22, .8), porta: () => seq([330, 440, 523], .07, .09, 'sine'),
};
let ouvido = null; export const ouve = f => { ouvido = f; }; // quem joga com amigos também manda os sons para eles
export function som(n) { ouvido?.(n); if (!c || c.state !== 'running' || !ligado.efeitos) return; const t = c.currentTime; if (t - (ult[n] || -1) < .07) return; ult[n] = t; SONS[n]?.(); }
