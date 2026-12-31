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
  creak(o) { const t = now(), dst = out(o.pos, o.vol ?? 0.5, 5, 45, sfxBus, 0.6); if (!dst) return; const q = osc('sawtooth', 330 + Math.random() * 90, t, 0.4); q.frequency.linearRampToValueAtTime(520 + Math.random() * 160, t + 0.32); const f = filt('bandpass', 1400, 9), g = gainEnv(t, 0.06, 0.35, 0.34); q.connect(f); f.connect(g); g.connect(dst); },
  rustle(o) { const t = now(), dst = out(o.pos, o.vol ?? 0.5, 4, 40, sfxBus, 0.5); if (!dst) return; for (let k = 0; k < 3; k++) { const a = t + k * 0.07 + Math.random() * 0.03, n = noise(a, 0.12), f = filt('bandpass', 3000 + Math.random() * 2200, 0.8), g = gainEnv(a, 0.02, 0.4, 0.11); n.connect(f); f.connect(g); g.connect(dst); } },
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
  hurtHeavy(o) { // pancada forte em você: baque grave, placa amassando e um zumbido fino no ouvido
    const t = now(); const dst = out(null, 0.95, 1, 1, sfxBus, 0.5); if (!dst) return;
    const s = osc('sine', 128, t, 0.4); s.frequency.exponentialRampToValueAtTime(30, t + 0.3); const g = gainEnv(t, 0.002, 1.3, 0.34); s.connect(g); g.connect(dst);
    const n = noise(t, 0.2); const f = filt('lowpass', 1500, 0.8); f.frequency.exponentialRampToValueAtTime(220, t + 0.18); const g2 = gainEnv(t, 0.001, 1.0, 0.17); n.connect(f); f.connect(g2); g2.connect(dst);
    if (o.metal) [[690, 0.16, 0.3], [1830, 0.1, 0.2], [3300, 0.05, 0.12]].forEach(([h, v, d]) => { const m = osc('sine', h * (0.95 + Math.random() * 0.1), t, d + 0.04); const mg = gainEnv(t, 0.001, v, d); m.connect(mg); mg.connect(dst); });
    if ((o.k || 0) > 0.8) { const r = osc('sine', 5200, t + 0.05, 1.3); const rg = gainEnv(t + 0.05, 0.05, 0.035, 1.2); r.connect(rg); rg.connect(dst); }
  },
  impactBig(o) { // seu golpe muito forte acertando: estalo seco + soco grave + estilhaços
    const t = now(); const dst = out(o.pos, o.vol ?? 1.1, 10, 90, sfxBus, 0.6); if (!dst) return; const p = 0.92 + Math.random() * 0.16;
    const s = osc('sine', 165 * p, t, 0.42); s.frequency.exponentialRampToValueAtTime(32, t + 0.3); const g = gainEnv(t, 0.001, 1.6, 0.36); s.connect(g); g.connect(dst);
    const n = noise(t, 0.05); const f = filt('highpass', 1500); const g2 = gainEnv(t, 0.0005, 1.2, 0.04); n.connect(f); f.connect(g2); g2.connect(dst);
    const n2 = noise(t, 0.3); const f2 = filt('lowpass', 3200, 0.9); f2.frequency.exponentialRampToValueAtTime(240, t + 0.22); const g3 = gainEnv(t, 0.001, 1.1, 0.24); n2.connect(f2); f2.connect(g3); g3.connect(dst);
    for (let k = 0; k < 5; k++) { const d = 0.05 + Math.random() * 0.25; const n3 = noise(t + d, 0.03); const f3 = filt('bandpass', 1800 + Math.random() * 2600, 4); const g4 = gainEnv(t + d, 0.001, 0.22, 0.03); n3.connect(f3); f3.connect(g4); g4.connect(dst); }
  },
  alienVoice(o) { // o.kind
    const VMAP = { robo: 'vigia', drone: 'vigia', tita: 'colosso', peconhento: 'cuspidor', retalhador: 'espectro', ferrao: 'rastejador', incendiario: 'colosso', criogenico: 'vigia', estrangulador: 'cuspidor', bombardeiro: 'rastejador', ceifador: 'colosso' };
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
  siren(o) { // sirene de manivela do refúgio: sobe, segura e desce
    const t = now(); const dst = out(o.pos, o.vol ?? 1.1, 40, 420, sfxBus, 4.6); if (!dst) return;
    for (const [k, v] of [[1, 0.3], [1.5, 0.12], [2.01, 0.06]]) { const s = osc('sawtooth', 150 * k, t, 4.4); s.frequency.setValueAtTime(150 * k, t); s.frequency.exponentialRampToValueAtTime(520 * k, t + 1.5); s.frequency.setValueAtTime(520 * k, t + 2.6); s.frequency.exponentialRampToValueAtTime(170 * k, t + 4.3); const f = filt('lowpass', 1500, 0.8), g = gainEnv(t, 0.4, v, 3.9); s.connect(f); f.connect(g); g.connect(dst); }
  },
  podFall(o) { // cápsula rasgando o ar
    const t = now(); const dst = out(o.pos, o.vol ?? 1, 30, 300, sfxBus, 2); if (!dst) return;
    const s = osc('sine', 1500, t, 1.8); s.frequency.exponentialRampToValueAtTime(260, t + 1.7); const g = gainEnv(t, 0.5, 0.16, 1.2); s.connect(g); g.connect(dst);
    const n = noise(t, 1.8), f = filt('bandpass', 900, 0.9); f.frequency.exponentialRampToValueAtTime(260, t + 1.7); const g2 = gainEnv(t, 1.2, 0.7, 0.5); n.connect(f); f.connect(g2); g2.connect(dst);
  },
  cry(o) { // alguém gritando por ajuda, ao longe
    const t = now(); const dst = out(o.pos, o.vol ?? 0.8, 18, 150, sfxBus, 1.4); if (!dst) return;
    for (const [a, f0, f1, d] of [[0, 420, 610, 0.32], [0.42, 470, 660, 0.55]]) { const s = osc('sawtooth', f0, t + a, d + 0.1); s.frequency.linearRampToValueAtTime(f1, t + a + d * 0.45); s.frequency.linearRampToValueAtTime(f0 * 0.9, t + a + d); const f = filt('bandpass', 1050, 3), f2 = filt('lowpass', 2600), g = gainEnv(t + a, 0.05, 0.5, d); s.connect(f); f.connect(f2); f2.connect(g); g.connect(dst); }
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
  boomFar(o) { // explosão bem longe: só o grave
    const t = now(), dst = out(null, o.vol ?? 0.2, 1, 1, sfxBus, 2.6); if (!dst) return; const n = noise(t, 2.4), f = filt('lowpass', 160, 0.7); f.frequency.exponentialRampToValueAtTime(50, t + 2.2); const g = gainEnv(t, 0.12, 1.4, 2.2); n.connect(f); f.connect(g); g.connect(dst);
  },
  musicBox(o) { // valsinha de carrossel, meio desafinada
    const t = now(), dst = out(o.pos, o.vol ?? 0.5, 9, 75, sfxBus, 9.4); if (!dst) return; const B = 0.39, mel = [[0, 67], [1, 71], [2, 74], [3, 76], [4, 74], [5, 71], [6, 72], [7, 76], [8, 79], [9, 77], [11, 74], [12, 71], [13, 74], [14, 72], [15, 69], [16, 66], [17, 69], [18, 67], [20, 71], [21, 67]], bas = [43, 48, 48, 43, 43, 50, 50, 43];
    const nt = (m, a, d, v, ty) => { const s = osc(ty, 440 * 2 ** ((m - 69) / 12) * (1 + (Math.random() - 0.5) * 0.007), a, d), g = gainEnv(a, 0.008, v, d); s.connect(g); g.connect(dst); };
    for (const [k, m] of mel) { nt(m + 12, t + k * B, 0.7, 0.2, 'triangle'); nt(m + 24, t + k * B, 0.4, 0.06, 'sine'); } bas.forEach((m, i) => { nt(m, t + i * 3 * B, 0.35, 0.16, 'triangle'); for (const k of [1, 2]) for (const q of [12, 16, 19]) nt(m + q, t + (i * 3 + k) * B, 0.16, 0.035, 'square'); });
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
  glass(o) { // vidro quebrando: estouro agudo e cacos tilintando no chão
    const t = now(); const dst = out(o.pos, o.vol ?? 0.8, 8, 90, sfxBus, 0.35); if (!dst) return;
    const n = noise(t, 0.35), f = filt('highpass', 2600), g = gainEnv(t, 0.002, 0.75, 0.28); n.connect(f); f.connect(g); g.connect(dst);
    const n2 = noise(t, 0.12), f2 = filt('bandpass', 1500, 1.2), g2 = gainEnv(t, 0.001, 0.6, 0.1); n2.connect(f2); f2.connect(g2); g2.connect(dst);
    for (let k = 0; k < 9; k++) { const q = t + 0.03 + Math.random() * 0.55, s = osc('sine', 2600 + Math.random() * 4600, q, 0.16), e = gainEnv(q, 0.001, 0.05 + Math.random() * 0.09, 0.05 + Math.random() * 0.1); s.connect(e); e.connect(dst); }
  },
  splash(o) {
    const t = now(); const dst = out(o.pos, 0.5, 6, 60, sfxBus, 0.5); if (!dst) return;
    const n = noise(t, 0.4); const f = filt('lowpass', 1400); const g = gainEnv(t, 0.005, 0.5, 0.4); n.connect(f); f.connect(g); g.connect(dst);
  },
  roar(o) { S.alienVoice({ ...o, kind: 'colosso', vol: 1 }); },
  slam(o) { S.explosion({ ...o, vol: 0.7 }); },
  // ----- luta corpo a corpo -----
  swing(o) { // vento do soco ou da faca
    const t = now(); const dst = out(o.pos, o.vol ?? 0.6, 5, 40, sfxBus, 0.3); if (!dst) return;
    const n = noise(t, 0.2); const f = filt('bandpass', 700, 1.4); f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(2600, t + 0.09); f.frequency.exponentialRampToValueAtTime(700, t + 0.19);
    const g = gainEnv(t, 0.07, 0.7, 0.12); n.connect(f); f.connect(g); g.connect(dst);
  },
  swingHeavy(o) { // ferramenta pesada cortando o ar
    const t = now(); const dst = out(o.pos, o.vol ?? 0.8, 6, 50, sfxBus, 0.5); if (!dst) return;
    const n = noise(t, 0.4); const f = filt('bandpass', 300, 1.1); f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(1300, t + 0.2); f.frequency.exponentialRampToValueAtTime(280, t + 0.38);
    const g = gainEnv(t, 0.16, 1.0, 0.22); n.connect(f); f.connect(g); g.connect(dst);
  },
  punch(o) { // soco: estalo + batida grave
    const t = now(); const dst = out(o.pos, o.vol ?? 0.9, 7, 60, sfxBus, 0.3); if (!dst) return;
    const s = osc('sine', 190, t, 0.16); s.frequency.exponentialRampToValueAtTime(55, t + 0.12); const g = gainEnv(t, 0.002, 1.1, 0.14); s.connect(g); g.connect(dst);
    const n = noise(t, 0.08); const f = filt('bandpass', 1500 + Math.random() * 500, 0.9); const g2 = gainEnv(t, 0.001, 0.8, 0.06); n.connect(f); f.connect(g2); g2.connect(dst);
  },
  punchHeavy(o) { // chute e coronhada
    const t = now(); const dst = out(o.pos, o.vol ?? 1, 8, 70, sfxBus, 0.4); if (!dst) return;
    const s = osc('sine', 140, t, 0.26); s.frequency.exponentialRampToValueAtTime(38, t + 0.2); const g = gainEnv(t, 0.002, 1.3, 0.22); s.connect(g); g.connect(dst);
    const n = noise(t, 0.14); const f = filt('lowpass', 1900, 1); const g2 = gainEnv(t, 0.001, 0.9, 0.11); n.connect(f); f.connect(g2); g2.connect(dst);
  },
  cut(o) { // lâmina
    const t = now(); const dst = out(o.pos, o.vol ?? 0.8, 6, 50, sfxBus, 0.3); if (!dst) return;
    const n = noise(t, 0.16); const f = filt('highpass', 2600); const g = gainEnv(t, 0.004, 0.55, 0.13); n.connect(f); f.connect(g); g.connect(dst);
    const n2 = noise(t + 0.02, 0.09); const f2 = filt('lowpass', 900, 2); const g2 = gainEnv(t + 0.02, 0.002, 0.7, 0.09); n2.connect(f2); f2.connect(g2); g2.connect(dst);
    [3400, 5200].forEach((h, i) => { const s = osc('sine', h, t, 0.2); const g3 = gainEnv(t, 0.001, 0.07 - i * 0.03, 0.18); s.connect(g3); g3.connect(dst); });
  },
  chop(o) { S.punchHeavy(o); S.cut({ ...o, vol: (o.vol ?? 1) * 0.7 }); },
  bonk(o) { // madeira
    const t = now(); const dst = out(o.pos, o.vol ?? 0.95, 7, 60, sfxBus, 0.35); if (!dst) return;
    [[420, 0.7, 0.1], [760, 0.35, 0.07], [1180, 0.18, 0.05]].forEach(([h, v, d]) => { const s = osc('triangle', h, t, d + 0.03); s.frequency.exponentialRampToValueAtTime(h * 0.86, t + d); const g = gainEnv(t, 0.001, v, d); s.connect(g); g.connect(dst); });
    const n = noise(t, 0.05); const f = filt('lowpass', 1500, 1); const g2 = gainEnv(t, 0.001, 0.9, 0.05); n.connect(f); f.connect(g2); g2.connect(dst);
  },
  wood(o) { S.bonk({ ...o, vol: (o.vol ?? 0.6) * 0.8 }); },
  clang(o) { // metal batendo: parciais que não combinam, como um sino amassado
    const t = now(); const dst = out(o.pos, o.vol ?? 0.85, 8, 80, sfxBus, 0.9); if (!dst) return; const b = 520 + Math.random() * 90;
    [[1, 0.32, 0.55], [2.76, 0.24, 0.42], [5.4, 0.14, 0.28], [8.9, 0.07, 0.16]].forEach(([k, v, d]) => { const s = osc('sine', b * k, t, d + 0.05); const g = gainEnv(t, 0.001, v, d); s.connect(g); g.connect(dst); });
    const n = noise(t, 0.05); const f = filt('highpass', 1800); const g2 = gainEnv(t, 0.001, 0.8, 0.04); n.connect(f); f.connect(g2); g2.connect(dst);
    const s = osc('sine', 150, t, 0.14); s.frequency.exponentialRampToValueAtTime(50, t + 0.12); const g3 = gainEnv(t, 0.002, 0.8, 0.12); s.connect(g3); g3.connect(dst);
  },
  smash(o) { // golpe caindo do pulo: estrondo grave, pedras e poeira
    const t = now(); const dst = out(o.pos, o.vol ?? 1.2, 14, 160, sfxBus, 1.6); if (!dst) return;
    const s = osc('sine', 115, t, 0.7); s.frequency.exponentialRampToValueAtTime(26, t + 0.5); const g = gainEnv(t, 0.002, 1.6, 0.6); s.connect(g); g.connect(dst);
    const n = noise(t, 0.6); const f = filt('lowpass', 2600, 0.8); f.frequency.exponentialRampToValueAtTime(160, t + 0.5); const g2 = gainEnv(t, 0.002, 1.3, 0.5); n.connect(f); f.connect(g2); g2.connect(dst);
    for (let k = 0; k < 7; k++) { const d = 0.12 + Math.random() * 0.7; const n2 = noise(t + d, 0.05); const f2 = filt('bandpass', 700 + Math.random() * 2200, 3); const g3 = gainEnv(t + d, 0.001, 0.28 * (1 - d * 0.8), 0.04); n2.connect(f2); f2.connect(g3); g3.connect(dst); }
    if (o.metal) S.clang({ pos: o.pos, vol: 0.7 });
  },
};

// ---------- Ambiente e música ----------
let rainS = null, wind = null, hum = null, musicState = 0, musicStep = 0, nextNote = 0, chordIdx = 0;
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
  // Chuva: chiado das gotas
  const rn = ctx.createBufferSource(); rn.buffer = noiseBuf; rn.loop = true; rn.playbackRate.value = 1.15; const rf = filt('highpass', 900, 0.4), rl = filt('lowpass', 7000, 0.4), rg = ctx.createGain(); rg.gain.value = 0; rn.connect(rf); rf.connect(rl); rl.connect(rg); rg.connect(ambBus); rn.start(); rainS = { g: rg, l: rl };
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
  // Celular e computador só liberam o som depois de um toque, clique ou tecla; no iPhone o som também pode ser
  // cortado por uma ligação ou ao trocar de aplicativo. Isto liga (ou religa) o som em qualquer toque.
  unlock() {
    if (ctx && ctx.state === 'running' && this._un) return;
    this.init(); if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (this._un) { this._el?.play?.().catch(() => {}); return; } this._un = true;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* só existe no Safari novo */ }
    try { const b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, 22050); b.connect(ctx.destination); b.start(0); } catch (e) { /* ignora */ }
    // iPhone com a chave de silêncio ligada: um áudio mudo tocando em volta faz o jogo contar como "mídia" e o som sair
    if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      try {
        const n = 4000, a = new Uint8Array(44 + n), w = (o, s) => { for (let i = 0; i < s.length; i++) a[o + i] = s.charCodeAt(i); }, v = new DataView(a.buffer);
        w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); a.fill(128, 44);
        const el = document.createElement('audio'); el.setAttribute('playsinline', ''); el.loop = true; el.src = URL.createObjectURL(new Blob([a], { type: 'audio/wav' })); el.play().catch(() => {}); this._el = el;
      } catch (e) { /* ignora */ }
    }
  },
  get state() { return ctx ? ctx.state : 'none'; },
  get ctx() { return ctx; }, get output() { return comp; },
  setHidden(h) { if (!ctx) return; if (h) { ctx.suspend().catch(() => {}); this._el?.pause?.(); } else { ctx.resume().catch(() => {}); this._el?.play?.().catch(() => {}); } },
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
    if (rainS) { const k = st.rain || 0; rainS.g.gain.value = k * (st.indoor ? 0.07 : 0.24); rainS.l.frequency.value = st.indoor ? 1500 : 7000; }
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
