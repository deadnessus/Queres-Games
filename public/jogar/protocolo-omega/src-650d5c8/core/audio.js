// Áudio 100% procedural com WebAudio: efeitos, ambiente e música dinâmica.
import { clamp, lerp } from './utils.js';

let ctx = null, master, sfxBus, musicBus, ambBus, noiseBuf, comp;
let voices = 0;
const L = { x: 0, y: 0, z: 0, rx: 1, rz: 0 };

function now() { return ctx.currentTime; }
function rampTo(param, v, t, dur) { param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(v, t + dur); }

function makeNoise() {
  const len = ctx.sampleRate * 2;
  const b = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function noise(t, dur) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf; s.loop = true;
  s.start(t, Math.random() * 1.8); s.stop(t + dur + 0.05);
  return s;
}
function osc(type, f, t, dur) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
  o.start(t); o.stop(t + dur + 0.05); return o;
}
function gainEnv(t, a, peak, d) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  return g;
}
function filt(type, f, q = 1) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }

// Saída posicionada: retorna nó de entrada já conectado ao bus.
function out(pos, vol = 1, ref = 8, max = 160, bus = sfxBus, dur = 1) {
  let g = vol, pan = 0, lp = 20000;
  if (pos) {
    const dx = pos.x - L.x, dy = (pos.y || 0) - L.y, dz = pos.z - L.z;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d > max) return null;
    g *= ref / (ref + Math.max(0, d - ref * 0.3));
    g *= 1 - clamp((d - max * 0.6) / (max * 0.4), 0, 1);
    if (d > 0.5) pan = clamp((dx * L.rx + dz * L.rz) / d, -1, 1) * 0.75;
    lp = lerp(18000, 900, clamp(d / max, 0, 1) ** 0.6);
  }
  if (g < 0.003) return null;
  if (voices > 48) return null;
  voices++; setTimeout(() => voices--, (dur + 0.2) * 1000);
  const gn = ctx.createGain(); gn.gain.value = g;
  let node = gn;
  if (pos) {
    const f = filt('lowpass', lp, 0.5);
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    gn.connect(f); f.connect(p); p.connect(bus);
  } else gn.connect(bus);
  return node;
}

// ---------- Geradores de som ----------
const S = {
  shot(o, k) { // k: {lp, dur, thump, vol, crack}
    const t = now(); const dst = out(o.pos, o.vol ?? 1, 14, 260, sfxBus, k.dur + 0.3); if (!dst) return;
    const n = noise(t, k.dur); const f = filt('lowpass', k.lp, 0.7); const g = gainEnv(t, 0.002, k.vol, k.dur);
    n.connect(f); f.connect(g); g.connect(dst);
    if (k.crack) { const n2 = noise(t, 0.05); const hp = filt('highpass', 2500); const g2 = gainEnv(t, 0.001, k.crack, 0.06); n2.connect(hp); hp.connect(g2); g2.connect(dst); }
    if (k.thump) {
      const o1 = osc('sine', k.thump, t, 0.25); o1.frequency.exponentialRampToValueAtTime(35, t + 0.18);
      const g3 = gainEnv(t, 0.003, k.vol * 0.9, 0.2); o1.connect(g3); g3.connect(dst);
    }
  },
  pistol(o) { S.shot(o, { lp: 5200, dur: 0.18, thump: 150, vol: 0.9, crack: 0.5 }); },
  smg(o) { S.shot(o, { lp: 4800, dur: 0.12, thump: 130, vol: 0.75, crack: 0.35 }); },
  rifle(o) { S.shot(o, { lp: 4200, dur: 0.24, thump: 110, vol: 1.0, crack: 0.6 }); },
  shotgun(o) { S.shot(o, { lp: 2600, dur: 0.42, thump: 80, vol: 1.2, crack: 0.4 }); },
  sniper(o) { S.shot(o, { lp: 3600, dur: 0.7, thump: 70, vol: 1.3, crack: 1.0 }); },
  silenced(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 1, 4, 60, sfxBus, 0.2); if (!dst) return;
    const n = noise(t, 0.09); const f = filt('bandpass', 1400, 0.8); const g = gainEnv(t, 0.002, 0.5, 0.08);
    n.connect(f); f.connect(g); g.connect(dst);
    const c = osc('square', 900, t, 0.03); const gc = gainEnv(t, 0.001, 0.06, 0.03); c.connect(gc); gc.connect(dst);
  },
  plasma(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 1, 10, 200, sfxBus, 0.35); if (!dst) return;
    const s = osc('sawtooth', 1400, t, 0.3); s.frequency.exponentialRampToValueAtTime(180, t + 0.25);
    const f = filt('lowpass', 3000, 6); const g = gainEnv(t, 0.002, 0.35, 0.28);
    s.connect(f); f.connect(g); g.connect(dst);
    const s2 = osc('square', 2200, t, 0.12); s2.frequency.exponentialRampToValueAtTime(400, t + 0.1);
    const g2 = gainEnv(t, 0.001, 0.08, 0.1); s2.connect(g2); g2.connect(dst);
  },
  alienPlasma(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.8, 10, 180, sfxBus, 0.35); if (!dst) return;
    const s = osc('sawtooth', 600, t, 0.3); s.frequency.exponentialRampToValueAtTime(1600, t + 0.05); s.frequency.exponentialRampToValueAtTime(140, t + 0.28);
    const f = filt('bandpass', 1100, 3); const g = gainEnv(t, 0.002, 0.45, 0.28);
    s.connect(f); f.connect(g); g.connect(dst);
  },
  launcher(o) { S.shot(o, { lp: 1500, dur: 0.3, thump: 90, vol: 0.9, crack: 0.1 }); },
  click(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.5, 4, 30, sfxBus, 0.1); if (!dst) return;
    const s = osc('square', o.f || 1800, t, 0.03); const g = gainEnv(t, 0.001, 0.15, 0.03); s.connect(g); g.connect(dst);
  },
  reload(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.6, 4, 30, sfxBus, 1.2); if (!dst) return;
    [0, 0.35, 0.8].forEach((dt, i) => {
      const n = noise(t + dt, 0.05); const f = filt('bandpass', [900, 2500, 1600][i], 3); const g = gainEnv(t + dt, 0.001, 0.5, 0.05);
      n.connect(f); f.connect(g); g.connect(dst);
    });
  },
  step(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.3, 3, 40, sfxBus, 0.15); if (!dst) return;
    const n = noise(t, 0.09); const f = filt('lowpass', o.lp || 700, 1); const g = gainEnv(t, 0.004, 0.5, 0.08);
    n.connect(f); f.connect(g); g.connect(dst);
  },
  heavyStep(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.8, 10, 90, sfxBus, 0.4); if (!dst) return;
    const s = osc('sine', 70, t, 0.3); s.frequency.exponentialRampToValueAtTime(30, t + 0.25);
    const g = gainEnv(t, 0.005, 0.9, 0.28); s.connect(g); g.connect(dst);
    const n = noise(t, 0.15); const f = filt('lowpass', 300); const g2 = gainEnv(t, 0.004, 0.5, 0.15); n.connect(f); f.connect(g2); g2.connect(dst);
  },
  hitFlesh(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.6, 6, 60, sfxBus, 0.2); if (!dst) return;
    const n = noise(t, 0.1); const f = filt('lowpass', 900, 2); const g = gainEnv(t, 0.002, 0.7, 0.1);
    n.connect(f); f.connect(g); g.connect(dst);
    const s = osc('sine', 300, t, 0.1); s.frequency.exponentialRampToValueAtTime(90, t + 0.08); const g2 = gainEnv(t, 0.002, 0.3, 0.08); s.connect(g2); g2.connect(dst);
  },
  hitHard(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.35, 5, 50, sfxBus, 0.15); if (!dst) return;
    const n = noise(t, 0.06); const f = filt('highpass', 1800); const g = gainEnv(t, 0.001, 0.4, 0.06);
    n.connect(f); f.connect(g); g.connect(dst);
    if (Math.random() < 0.25) { const s = osc('sine', 2600 + Math.random() * 1500, t, 0.25); s.frequency.exponentialRampToValueAtTime(900, t + 0.22); const g2 = gainEnv(t, 0.002, 0.05, 0.22); s.connect(g2); g2.connect(dst); }
  },
  hurt() {
    const t = now(); const dst = out(null, 0.7, 1, 1, sfxBus, 0.4); if (!dst) return;
    const s = osc('triangle', 180, t, 0.3); s.frequency.exponentialRampToValueAtTime(90, t + 0.25);
    const f = filt('lowpass', 600); const g = gainEnv(t, 0.01, 0.5, 0.25); s.connect(f); f.connect(g); g.connect(dst);
    const n = noise(t, 0.2); const f2 = filt('bandpass', 500, 1); const g2 = gainEnv(t, 0.005, 0.4, 0.18); n.connect(f2); f2.connect(g2); g2.connect(dst);
  },
  alienVoice(o) { // o.kind
    const VMAP = { peconhento: 'cuspidor', retalhador: 'espectro', ferrao: 'rastejador', incendiario: 'colosso', criogenico: 'vigia', estrangulador: 'cuspidor', bombardeiro: 'rastejador', ceifador: 'colosso' };
    const t = now(); const k = VMAP[o.kind] || o.kind; const dst = out(o.pos, o.vol ?? 0.7, k === 'colosso' ? 18 : 8, 120, sfxBus, 1.3); if (!dst) return;
    if (k === 'rastejador') {
      for (let i = 0; i < 6; i++) { const tt = t + i * 0.045; const s = osc('square', 900 + Math.random() * 900, tt, 0.03); const g = gainEnv(tt, 0.001, 0.15, 0.03); const f = filt('bandpass', 2200, 4); s.connect(f); f.connect(g); g.connect(dst); }
    } else if (k === 'sentinela') {
      const s = osc('sawtooth', 110, t, 0.6); s.frequency.linearRampToValueAtTime(80, t + 0.5);
      const m = osc('sine', 33, t, 0.6); const mg = ctx.createGain(); mg.gain.value = 60; m.connect(mg); mg.connect(s.frequency);
      const f = filt('bandpass', 700, 5); const g = gainEnv(t, 0.05, 0.4, 0.5); s.connect(f); f.connect(g); g.connect(dst);
    } else if (k === 'colosso') {
      const s = osc('sawtooth', 55, t, 1.2); s.frequency.linearRampToValueAtTime(42, t + 1.1);
      const s2 = osc('square', 82, t, 1.2); s2.frequency.linearRampToValueAtTime(60, t + 1.1);
      const f = filt('lowpass', 500, 3); const g = gainEnv(t, 0.08, 0.7, 1.1);
      s.connect(f); s2.connect(f); f.connect(g); g.connect(dst);
      const n = noise(t, 1.0); const fn = filt('bandpass', 300, 1); const gn = gainEnv(t, 0.1, 0.3, 0.9); n.connect(fn); fn.connect(gn); gn.connect(dst);
    } else if (k === 'espectro') {
      const n = noise(t, 1.0); const f = filt('bandpass', 2800, 8); f.frequency.linearRampToValueAtTime(1500, t + 0.9);
      const g = gainEnv(t, 0.3, 0.35, 0.7); n.connect(f); f.connect(g); g.connect(dst);
    } else if (k === 'vigia') {
      [0, 0.18].forEach((dt) => { const s = osc('sine', 1700, t + dt, 0.12); const g = gainEnv(t + dt, 0.005, 0.18, 0.1); s.connect(g); g.connect(dst); });
    } else if (k === 'cuspidor') {
      const s = osc('sine', 140, t, 0.7); const m = osc('sine', 14, t, 0.7); const mg = ctx.createGain(); mg.gain.value = 50; m.connect(mg); mg.connect(s.frequency);
      const g = gainEnv(t, 0.05, 0.4, 0.6); s.connect(g); g.connect(dst);
    }
  },
  alienDeath(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.8, 10, 120, sfxBus, 1); if (!dst) return;
    const s = osc('sawtooth', o.big ? 120 : 420, t, 0.9); s.frequency.exponentialRampToValueAtTime(o.big ? 30 : 60, t + 0.8);
    const f = filt('lowpass', 1200, 2); const g = gainEnv(t, 0.01, 0.45, 0.8); s.connect(f); f.connect(g); g.connect(dst);
  },
  alert() { // "!" estilo alarme
    const t = now(); const dst = out(null, 0.55, 1, 1, sfxBus, 0.5); if (!dst) return;
    [[1046, 0], [1568, 0.07]].forEach(([f, dt]) => {
      const s = osc('square', f, t + dt, 0.22); const g = gainEnv(t + dt, 0.002, 0.25, 0.2); const fl = filt('lowpass', 4000); s.connect(fl); fl.connect(g); g.connect(dst);
    });
  },
  suspicious() {
    const t = now(); const dst = out(null, 0.3, 1, 1, sfxBus, 0.5); if (!dst) return;
    const s = osc('triangle', 520, t, 0.4); s.frequency.linearRampToValueAtTime(780, t + 0.35);
    const g = gainEnv(t, 0.03, 0.25, 0.35); s.connect(g); g.connect(dst);
  },
  bounce(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.5, 6, 60, sfxBus, 0.1); if (!dst) return;
    const s = osc('sine', 600 + Math.random() * 200, t, 0.06); const g = gainEnv(t, 0.001, 0.4, 0.06); s.connect(g); g.connect(dst);
  },
  beep(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.5, 8, 80, sfxBus, 0.15); if (!dst) return;
    const s = osc('square', o.f || 2100, t, 0.08); const f = filt('lowpass', 5000); const g = gainEnv(t, 0.002, 0.25, 0.07); s.connect(f); f.connect(g); g.connect(dst);
  },
  pant(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.35, 3, 20, sfxBus, 0.45); if (!dst) return;
    const inh = o.inhale; const n = noise(t, 0.38); const f = filt('bandpass', inh ? 1700 : 950, inh ? 2.2 : 1.6);
    f.frequency.linearRampToValueAtTime(inh ? 2300 : 700, t + 0.3);
    const lp = filt('lowpass', 2600); const g = gainEnv(t, inh ? 0.06 : 0.025, inh ? 0.22 : 0.32, 0.3); n.connect(f); f.connect(lp); lp.connect(g); g.connect(dst);
  },
  // sons de animais
  bark(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.5, 4, 45, sfxBus, 0.4); if (!dst) return;
    for (let k = 0; k < (o.n || 2); k++) { const t0 = t + k * 0.26; const s = osc('sawtooth', 340 + Math.random() * 60, t0, 0.14); s.frequency.exponentialRampToValueAtTime(190, t0 + 0.12);
      const f = filt('bandpass', 900, 1.2); const g = gainEnv(t0, 0.008, 0.16, 0.1); const n = noise(t0, 0.12); const nf = filt('bandpass', 1500, 1); const ng = gainEnv(t0, 0.004, 0.06, 0.06);
      s.connect(f); f.connect(g); g.connect(dst); n.connect(nf); nf.connect(ng); ng.connect(dst); }
  },
  meow(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.35, 3, 30, sfxBus, 0.4); if (!dst) return;
    const s = osc('triangle', 620, t, 0.6); s.frequency.linearRampToValueAtTime(900, t + 0.2); s.frequency.linearRampToValueAtTime(520, t + 0.55);
    const f = filt('bandpass', 1100, 2); const g = gainEnv(t, 0.05, 0.25, 0.4); s.connect(f); f.connect(g); g.connect(dst);
  },
  flap(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.4, 3, 30, sfxBus, 0.4); if (!dst) return;
    for (let k = 0; k < 6; k++) { const t0 = t + k * 0.07; const n = noise(t0, 0.06); const f = filt('bandpass', 700 + Math.random() * 400, 1.4); const g = gainEnv(t0, 0.005, 0.2, 0.05); n.connect(f); f.connect(g); g.connect(dst); }
  },
  squeak(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.25, 2, 18, sfxBus, 0.4); if (!dst) return;
    const s = osc('sine', 3200, t, 0.12); s.frequency.linearRampToValueAtTime(4200, t + 0.08); const g = gainEnv(t, 0.005, 0.12, 0.08); s.connect(g); g.connect(dst);
  },
  coo(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.25, 2, 20, sfxBus, 0.4); if (!dst) return;
    const s = osc('sine', 420, t, 0.5); s.frequency.linearRampToValueAtTime(360, t + 0.45); const lfo = osc('sine', 18, t, 0.5); const lg = gainEnv(t, 0.01, 40, 0.4); lfo.connect(lg); lg.connect(s.frequency);
    const g = gainEnv(t, 0.06, 0.18, 0.3); s.connect(g); g.connect(dst);
  },
  whoosh(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.4, 3, 30, sfxBus, 0.35); if (!dst) return;
    const n = noise(t, 0.3); const f = filt('bandpass', 600, 1.5); f.frequency.exponentialRampToValueAtTime(2000, t + 0.25);
    const g = gainEnv(t, 0.05, 0.4, 0.25); n.connect(f); f.connect(g); g.connect(dst);
  },
  explosion(o) {
    const t = now(); const big = o.big ? 1.6 : 1; const dst = out(o.pos, (o.vol ?? 1.2) * big, 30, 600, sfxBus, 2.6); if (!dst) return;
    const n = noise(t, 2.2 * big); const f = filt('lowpass', 2400, 0.7); f.frequency.exponentialRampToValueAtTime(120, t + 1.8 * big);
    const g = gainEnv(t, 0.005, 1.2, 2.0 * big); n.connect(f); f.connect(g); g.connect(dst);
    const s = osc('sine', 90, t, 1.2); s.frequency.exponentialRampToValueAtTime(25, t + 1.0);
    const g2 = gainEnv(t, 0.005, 1.2, 1.0); s.connect(g2); g2.connect(dst);
  },
  emp(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 1, 12, 140, sfxBus, 1); if (!dst) return;
    const s = osc('sawtooth', 2400, t, 0.8); s.frequency.exponentialRampToValueAtTime(60, t + 0.7);
    const f = filt('bandpass', 1200, 2); const g = gainEnv(t, 0.002, 0.5, 0.7); s.connect(f); f.connect(g); g.connect(dst);
    const n = noise(t, 0.6); const f2 = filt('highpass', 3000); const g2 = gainEnv(t, 0.002, 0.3, 0.5); n.connect(f2); f2.connect(g2); g2.connect(dst);
  },
  pickup() {
    const t = now(); const dst = out(null, 0.35, 1, 1, sfxBus, 0.4); if (!dst) return;
    [[880, 0], [1320, 0.06]].forEach(([f, dt]) => { const s = osc('triangle', f, t + dt, 0.15); const g = gainEnv(t + dt, 0.005, 0.3, 0.14); s.connect(g); g.connect(dst); });
  },
  open(o) {
    const t = now(); const dst = out(o.pos, o.vol ?? 0.5, 4, 30, sfxBus, 0.5); if (!dst) return;
    const s = osc('sawtooth', 160, t, 0.35); s.frequency.linearRampToValueAtTime(240, t + 0.3);
    const f = filt('bandpass', 800, 6); const g = gainEnv(t, 0.02, 0.15, 0.3); s.connect(f); f.connect(g); g.connect(dst);
    const n = noise(t + 0.3, 0.08); const g2 = gainEnv(t + 0.3, 0.002, 0.3, 0.07); const f2 = filt('lowpass', 1200); n.connect(f2); f2.connect(g2); g2.connect(dst);
  },
  ui() {
    const t = now(); const dst = out(null, 0.25, 1, 1, sfxBus, 0.1); if (!dst) return;
    const s = osc('sine', 1200, t, 0.05); const g = gainEnv(t, 0.002, 0.2, 0.05); s.connect(g); g.connect(dst);
  },
  objective() {
    const t = now(); const dst = out(null, 0.5, 1, 1, sfxBus, 1.2); if (!dst) return;
    [[523, 0], [659, 0.12], [784, 0.24]].forEach(([f, dt]) => { const s = osc('triangle', f, t + dt, 0.6); const g = gainEnv(t + dt, 0.01, 0.25, 0.6); s.connect(g); g.connect(dst); });
  },
  mission() {
    const t = now(); const dst = out(null, 0.6, 1, 1, sfxBus, 2.5); if (!dst) return;
    [[392, 0], [523, 0.15], [659, 0.3], [784, 0.45], [1046, 0.6]].forEach(([f, dt]) => {
      const s = osc('triangle', f, t + dt, 1.4); const g = gainEnv(t + dt, 0.01, 0.22, 1.4); s.connect(g); g.connect(dst);
      const s2 = osc('sine', f / 2, t + dt, 1.4); const g2 = gainEnv(t + dt, 0.01, 0.15, 1.4); s2.connect(g2); g2.connect(dst);
    });
  },
  takedown(o) {
    const t = now(); const dst = out(o.pos, 0.6, 3, 20, sfxBus, 0.4); if (!dst) return;
    const n = noise(t, 0.12); const f = filt('highpass', 2000); const g = gainEnv(t, 0.002, 0.4, 0.1); n.connect(f); f.connect(g); g.connect(dst);
    const s = osc('sine', 120, t + 0.05, 0.2); s.frequency.exponentialRampToValueAtTime(40, t + 0.2); const g2 = gainEnv(t + 0.05, 0.002, 0.6, 0.18); s.connect(g2); g2.connect(dst);
  },
  shield(o) {
    const t = now(); const dst = out(null, 0.4, 1, 1, sfxBus, 0.3); if (!dst) return;
    const s = osc('sine', 300, t, 0.25); s.frequency.exponentialRampToValueAtTime(900, t + 0.2); const g = gainEnv(t, 0.002, 0.25, 0.2); s.connect(g); g.connect(dst);
  },
  heartbeat() {
    const t = now(); const dst = out(null, 0.6, 1, 1, sfxBus, 0.6); if (!dst) return;
    [0, 0.22].forEach((dt, i) => { const s = osc('sine', 60, t + dt, 0.15); s.frequency.exponentialRampToValueAtTime(35, t + dt + 0.12); const g = gainEnv(t + dt, 0.005, i ? 0.4 : 0.6, 0.12); s.connect(g); g.connect(dst); });
  },
  laserCharge(o) {
    const t = now(); const dst = out(o.pos, 0.4, 8, 90, sfxBus, 1.1); if (!dst) return;
    const s = osc('sine', 300, t, 1.0); s.frequency.exponentialRampToValueAtTime(1800, t + 0.95); const g = gainEnv(t, 0.3, 0.2, 0.7); s.connect(g); g.connect(dst);
  },
  laser(o) {
    const t = now(); const dst = out(o.pos, 0.6, 10, 120, sfxBus, 0.5); if (!dst) return;
    const s = osc('sawtooth', 220, t, 0.45); const f = filt('lowpass', 1800, 8); const g = gainEnv(t, 0.005, 0.4, 0.4); s.connect(f); f.connect(g); g.connect(dst);
  },
  spit(o) {
    const t = now(); const dst = out(o.pos, 0.6, 8, 90, sfxBus, 0.4); if (!dst) return;
    const n = noise(t, 0.25); const f = filt('bandpass', 400, 2); f.frequency.exponentialRampToValueAtTime(1500, t + 0.2); const g = gainEnv(t, 0.01, 0.6, 0.22); n.connect(f); f.connect(g); g.connect(dst);
  },
  splash(o) {
    const t = now(); const dst = out(o.pos, 0.5, 6, 60, sfxBus, 0.5); if (!dst) return;
    const n = noise(t, 0.4); const f = filt('lowpass', 1400); const g = gainEnv(t, 0.005, 0.5, 0.4); n.connect(f); f.connect(g); g.connect(dst);
  },
  roar(o) { S.alienVoice({ ...o, kind: 'colosso', vol: 1 }); },
  slam(o) { S.explosion({ ...o, vol: 0.7 }); },
};

// ---------- Ambiente e música ----------
let wind = null, hum = null, musicState = 0, musicStep = 0, nextNote = 0, chordIdx = 0;
const layer = { calm: null, tension: null, combat: null };
const CHORDS = [[38, 45, 53], [34, 41, 50], [41, 48, 57], [36, 43, 52]]; // Dm, Bb, F, C (midi)
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

function startAmbience() {
  // Vento
  const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true;
  const f = filt('bandpass', 380, 0.6); const g = ctx.createGain(); g.gain.value = 0.12;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 180; lfo.connect(lg); lg.connect(f.frequency);
  n.connect(f); f.connect(g); g.connect(ambBus); n.start(); lfo.start();
  wind = { g, f };
  // Zumbido da nave-mãe
  const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 41;
  const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = 41.7;
  const hf = filt('lowpass', 140, 2); const hg = ctx.createGain(); hg.gain.value = 0;
  o1.connect(hf); o2.connect(hf); hf.connect(hg); hg.connect(ambBus); o1.start(); o2.start();
  hum = { g: hg };
  // Camadas da música
  for (const k of ['calm', 'tension', 'combat']) { const gg = ctx.createGain(); gg.gain.value = 0; gg.connect(musicBus); layer[k] = gg; }
}

function scheduleMusic() {
  const t0 = ctx.currentTime;
  if (nextNote < t0) nextNote = t0 + 0.05;
  const stepDur = 0.25; // 120 bpm em colcheias
  while (nextNote < t0 + 0.3) {
    const t = nextNote;
    const bar = Math.floor(musicStep / 16);
    if (musicStep % 32 === 0) {
      chordIdx = (bar / 2) % CHORDS.length | 0;
      const ch = CHORDS[chordIdx];
      for (const m of ch) { // pad
        for (const det of [-4, 4]) {
          const o = osc('triangle', mtof(m + 12), t, 8.5); o.detune.value = det;
          const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 2.5); g.gain.linearRampToValueAtTime(0.0001, t + 8.4);
          const f = filt('lowpass', 900); o.connect(f); f.connect(g); g.connect(layer.calm);
        }
      }
      const b = osc('sine', mtof(CHORDS[chordIdx][0]), t, 8.5); const bg = ctx.createGain(); bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(0.09, t + 1); bg.gain.linearRampToValueAtTime(0.0001, t + 8.4); b.connect(bg); bg.connect(layer.calm);
    }
    const ch = CHORDS[chordIdx];
    // Tensão: pulso agudo trêmulo
    if (musicStep % 4 === 0) {
      const o = osc('sine', mtof(ch[2] + 24), t, 0.9); const g = gainEnv(t, 0.02, 0.045, 0.8); o.connect(g); g.connect(layer.tension);
    }
    if (musicStep % 8 === 0) { const o = osc('sine', 55, t, 0.3); o.frequency.exponentialRampToValueAtTime(40, t + 0.25); const g = gainEnv(t, 0.005, 0.25, 0.25); o.connect(g); g.connect(layer.tension); }
    // Combate: baixo pulsante, chimbal, tambores
    {
      const pat = [0, 0, 12, 0, 0, 7, 0, 10];
      const o = osc('sawtooth', mtof(ch[0] + pat[musicStep % 8]), t, 0.22); const f = filt('lowpass', 900, 4);
      f.frequency.setValueAtTime(1600, t); f.frequency.exponentialRampToValueAtTime(200, t + 0.2);
      const g = gainEnv(t, 0.005, 0.12, 0.2); o.connect(f); f.connect(g); g.connect(layer.combat);
      if (musicStep % 2 === 1) { const n = noise(t, 0.04); const hp = filt('highpass', 7000); const gh = gainEnv(t, 0.001, 0.06, 0.04); n.connect(hp); hp.connect(gh); gh.connect(layer.combat); }
      if (musicStep % 4 === 0 || musicStep % 16 === 14) { const k = osc('sine', 120, t, 0.3); k.frequency.exponentialRampToValueAtTime(45, t + 0.2); const gk = gainEnv(t, 0.002, 0.35, 0.25); k.connect(gk); gk.connect(layer.combat); }
      if (musicStep % 8 === 4) { const n = noise(t, 0.18); const bp = filt('bandpass', 1800, 0.8); const gs = gainEnv(t, 0.002, 0.18, 0.15); n.connect(bp); bp.connect(gs); gs.connect(layer.combat); }
    }
    musicStep++; nextNote += stepDur;
  }
}

export const Audio = {
  ready: false,
  vol: { master: 0.8, music: 0.5 },
  setHidden(h) { if (!ctx) return; if (h) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); },
  init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { return; }
    master = ctx.createGain(); master.gain.value = this.vol.master;
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = this.vol.music; musicBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = 0.9; ambBus.connect(master);
    noiseBuf = makeNoise();
    startAmbience();
    this.ready = true;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  },
  setVolumes(m, mu) {
    this.vol.master = m; this.vol.music = mu;
    if (!ctx) return;
    master.gain.value = m; musicBus.gain.value = mu;
  },
  // Convenção do jogo: frente = (-sen(yaw), 0, -cos(yaw)), direita = (cos(yaw), 0, -sen(yaw)).
  setListener(pos, yaw) { L.x = pos.x; L.y = pos.y; L.z = pos.z; L.rx = Math.cos(yaw); L.rz = -Math.sin(yaw); },
  play(name, o = {}) {
    if (!this.ready || !S[name]) return;
    try { S[name](o); } catch (e) { /* ignora */ }
  },
  // motor de veículo (contínuo)
  engine(on, rpm = 0) {
    if (!this.ready) return;
    if (!this._eng) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 40;
      const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = 20;
      const f = filt('lowpass', 500, 3); const g = ctx.createGain(); g.gain.value = 0;
      o.connect(f); o2.connect(f); f.connect(g); g.connect(sfxBus); o.start(); o2.start();
      this._eng = { o, o2, f, g };
    }
    const e = this._eng; const t = ctx.currentTime;
    e.o.frequency.setTargetAtTime(38 + rpm * 90, t, 0.08); e.o2.frequency.setTargetAtTime(19 + rpm * 45, t, 0.08);
    e.f.frequency.setTargetAtTime(300 + rpm * 900, t, 0.1); e.g.gain.setTargetAtTime(on ? 0.12 + rpm * 0.08 : 0, t, 0.15);
  },
  // intensidade: 0 calmo, 1 tensão, 2 combate
  update(dt, st) {
    if (!this.ready) return;
    const t = ctx.currentTime;
    scheduleMusic();
    const lv = st.music;
    const tgt = { calm: lv === 0 ? 1 : 0.5, tension: lv === 1 ? 1 : 0, combat: lv === 2 ? 1 : 0 };
    if (st.menu) { tgt.calm = 1; tgt.tension = 0; tgt.combat = 0; }
    for (const k in tgt) { const g = layer[k].gain; g.value += (tgt[k] - g.value) * Math.min(1, dt * (tgt[k] > g.value ? 2.5 : 0.6)); }
    if (wind) wind.g.gain.value = (st.indoor ? 0.04 : 0.11) + (st.night ? 0.03 : 0);
    if (hum) hum.g.gain.value = clamp(1 - st.shipDist / 420, 0, 1) * 0.35;
    // Explosões distantes ocasionais
    this._rumble = (this._rumble || 8) - dt;
    if (this._rumble < 0 && !st.menu && !st.inside) {
      this._rumble = 18 + Math.random() * 30;
      const a = Math.random() * Math.PI * 2;
      S.explosion({ pos: { x: L.x + Math.cos(a) * 350, y: 0, z: L.z + Math.sin(a) * 350 }, vol: 0.5 });
    }
  },
};
