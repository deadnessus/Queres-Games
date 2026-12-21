// Sons feitos na hora pelo navegador (sem arquivos de áudio).

let ctx = null;
let saida = null;
let bufRuido = null;
let fogoNos = null;
let ligado = true;
try { ligado = localStorage.getItem('dragao-som') !== '0'; } catch (e) { /* sem armazenamento */ }

export function iniciarSom() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      saida = ctx.createGain();
      saida.gain.value = ligado ? 0.55 : 0;
      saida.connect(comp);
      comp.connect(ctx.destination);
      const n = ctx.sampleRate;
      bufRuido = ctx.createBuffer(1, n, n);
      const d = bufRuido.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch (e) {
    ctx = null;
  }
}

export const somLigado = () => ligado;

export function alternarSom() {
  ligado = !ligado;
  if (saida) saida.gain.value = ligado ? 0.55 : 0;
  if (!ligado) somFogo(false);
  try { localStorage.setItem('dragao-som', ligado ? '1' : '0'); } catch (e) { /* ok */ }
  return ligado;
}

function envelope(g, t, ataque, duracao, volume) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + ataque + duracao);
}

function tom(f0, f1, dur, tipo, vol, atraso = 0) {
  const t = ctx.currentTime + atraso;
  const o = ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain();
  envelope(g, t, 0.01, dur, vol);
  o.connect(g);
  g.connect(saida);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function chiado(dur, f0, f1, vol, filtro = 'bandpass', q = 1, atraso = 0) {
  const t = ctx.currentTime + atraso;
  const s = ctx.createBufferSource();
  s.buffer = bufRuido;
  const f = ctx.createBiquadFilter();
  f.type = filtro;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain();
  envelope(g, t, 0.005, dur, vol);
  s.connect(f);
  f.connect(g);
  g.connect(saida);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.05);
}

export function som(nome) {
  if (!ctx || !ligado) return;
  switch (nome) {
    case 'garra': chiado(0.16, 3200, 700, 0.5, 'bandpass', 2); break;
    case 'acerto': tom(190, 70, 0.14, 'triangle', 0.45); chiado(0.08, 1600, 400, 0.25); break;
    case 'dano': tom(440, 110, 0.32, 'square', 0.16); break;
    case 'esquiva': chiado(0.2, 600, 2600, 0.25, 'bandpass', 1.5); break;
    case 'sombra': chiado(0.45, 1300, 180, 0.35, 'lowpass', 1); tom(300, 60, 0.4, 'sawtooth', 0.07); break;
    case 'surgir': chiado(0.6, 200, 900, 0.18, 'bandpass', 2); break;
    case 'pegar': [660, 880, 1320].forEach((f, i) => tom(f, f, 0.15, 'triangle', 0.22, i * 0.07)); break;
    case 'coracao': [523, 659, 784, 1046].forEach((f, i) => tom(f, f, 0.24, 'sine', 0.26, i * 0.08)); break;
    case 'porta': tom(90, 40, 1.4, 'sawtooth', 0.1); chiado(1.4, 300, 80, 0.3, 'lowpass', 1); break;
    case 'pisao': tom(80, 30, 0.6, 'sine', 0.8); chiado(0.6, 400, 60, 0.6, 'lowpass', 1); break;
    case 'rugidoHeroi': tom(240, 95, 0.75, 'sawtooth', 0.2); tom(360, 150, 0.6, 'square', 0.07); chiado(0.8, 1100, 260, 0.35, 'bandpass', 0.9); break;
    case 'rugido': tom(110, 65, 1.3, 'sawtooth', 0.18); chiado(1.3, 500, 180, 0.4, 'bandpass', 0.8); break;
    case 'investida': chiado(0.5, 200, 900, 0.3, 'bandpass', 1); break;
    case 'bolaFogo': chiado(0.25, 800, 2500, 0.16, 'bandpass', 2); break;
    case 'agua': chiado(0.3, 1800, 500, 0.16, 'bandpass', 1.5); [880, 1175].forEach((f, i) => tom(f, f * 1.3, 0.08, 'sine', 0.1, i * 0.06)); break;
    case 'quebra': chiado(0.35, 2600, 500, 0.4, 'highpass', 1); tom(900, 300, 0.2, 'square', 0.07); break;
    case 'pedra': chiado(0.3, 900, 120, 0.4, 'lowpass', 1); break;
    case 'silvo': chiado(1.2, 5200, 3000, 0.3, 'bandpass', 2.5); chiado(1.0, 2600, 1800, 0.12, 'bandpass', 3, 0.1); break;
    case 'madeira': tom(240, 130, 0.18, 'triangle', 0.3); chiado(0.2, 1600, 500, 0.3, 'bandpass', 2.5); break;
    case 'vitoria': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tom(f, f, 0.3, 'triangle', 0.24, i * 0.14)); break;
    case 'caiu': [392, 330, 262].forEach((f, i) => tom(f, f * 0.98, 0.35, 'triangle', 0.24, i * 0.22)); break;
    case 'pulo': tom(260, 520, 0.16, 'sine', 0.22); chiado(0.12, 500, 1500, 0.12, 'bandpass', 1.5); break;
    case 'voar': chiado(0.45, 300, 1800, 0.3, 'bandpass', 1.2); [523, 784].forEach((f, i) => tom(f, f, 0.2, 'triangle', 0.16, i * 0.08)); break;
    case 'asa': chiado(0.14, 900, 250, 0.14, 'lowpass', 1); break;
    case 'aterrissar': chiado(0.18, 500, 90, 0.3, 'lowpass', 1); break;
    case 'dialogo': tom(880, 880, 0.05, 'sine', 0.07); break;
    case 'espada': chiado(0.18, 5200, 1400, 0.4, 'highpass', 1); tom(1400, 900, 0.12, 'triangle', 0.08); break;
    case 'troca': tom(700, 1050, 0.1, 'triangle', 0.18); chiado(0.1, 4000, 2500, 0.12, 'highpass', 1); break;
    case 'forja': [0, 0.28, 0.56].forEach((d) => { tom(1800, 1200, 0.2, 'triangle', 0.22, d); chiado(0.15, 6000, 2500, 0.25, 'highpass', 1, d); }); break;
    case 'lava': chiado(0.4, 1800, 300, 0.3, 'bandpass', 0.8); tom(160, 60, 0.3, 'sine', 0.25); break;
    case 'queimou': chiado(0.5, 3000, 600, 0.35, 'highpass', 1); tom(300, 120, 0.3, 'square', 0.1); break;
    case 'vulcao': tom(60, 35, 1.2, 'sawtooth', 0.14); chiado(1.1, 300, 90, 0.4, 'lowpass', 1); break;
    case 'salamandra': chiado(0.5, 2400, 300, 0.35, 'bandpass', 1.2); tom(220, 70, 0.35, 'sawtooth', 0.08); break;
    case 'selo': chiado(0.6, 3000, 400, 0.4, 'highpass', 1); [784, 587, 392].forEach((f, i) => tom(f, f * 0.9, 0.25, 'square', 0.08, i * 0.08)); break;
    case 'portal': chiado(0.9, 200, 2400, 0.3, 'bandpass', 2); [392, 523, 784].forEach((f, i) => tom(f, f * 1.5, 0.4, 'sine', 0.16, i * 0.1)); break;
    case 'amizade': [392, 523, 659, 784].forEach((f, i) => tom(f, f, 0.3, 'sine', 0.22, i * 0.12)); break;
    default: break;
  }
}

// O sopro de fogo é um som contínuo enquanto o botão está apertado.
export function somFogo(ativo) {
  if (!ctx) return;
  if (ativo && !fogoNos && ligado) {
    const s = ctx.createBufferSource();
    s.buffer = bufRuido;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1100;
    const f2 = ctx.createBiquadFilter();
    f2.type = 'highpass';
    f2.frequency.value = 150;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.45, ctx.currentTime + 0.08);
    s.connect(f);
    f.connect(f2);
    f2.connect(g);
    g.connect(saida);
    s.start();
    fogoNos = { s, g };
  } else if (!ativo && fogoNos) {
    const { s, g } = fogoNos;
    const t = ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    s.stop(t + 0.2);
    fogoNos = null;
  }
}
