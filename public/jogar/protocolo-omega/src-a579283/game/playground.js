// Brincar no parquinho: escorregadores (é só subir e pisar na boca deles), balanços, gangorra, gira-gira e cavalinhos.
import * as THREE from 'three';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { Bus } from './ctx.js';
import { clamp, damp } from '../core/utils.js';
import { PY, DECK, TA, TB, SWING, SEESAW, CARO, HORSES, straightPath, spiralPath, movingParts } from '../world/playset.js';

const PATHS = [straightPath(), spiralPath()].map((P) => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); return { P, S, L: S[S.length - 1] }; });
const at = (R, s) => { let k = 0; while (k < R.S.length - 2 && R.S[k + 1] < s) k++; const f = clamp((s - R.S[k]) / (R.S[k + 1] - R.S[k]), 0, 1), a = R.P[k], b = R.P[k + 1]; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, z: a[2] + (b[2] - a[2]) * f, dx: b[0] - a[0], dy: b[1] - a[1], dz: b[2] - a[2] }; };
const W2 = Math.sqrt(9.8 / SWING.L);

export class Playgrounds {
  constructor(scene, world, plan) {
    this.list = []; this.t = 0; this.cool = 0; const mp = movingParts(); const M = world.M;
    for (const p of plan.playgrounds || []) {
      const g = new THREE.Group(); g.position.set(p.x, PY, p.z); g.rotation.y = p.rot || 0; g.visible = false; scene.add(g);
      const part = (geo, x, y, z, ry = 0) => { const o = new THREE.Group(); o.rotation.order = 'YXZ'; o.position.set(x, y, z); o.rotation.y = ry; for (const k of ['chrome', 'paint']) { const m = new THREE.Mesh(geo[k], M[k]); m.castShadow = m.receiveShadow = true; o.add(m); } g.add(o); return o; };
      const e = { p, g, C: Math.cos(p.rot || 0), S: Math.sin(p.rot || 0), rot: p.rot || 0, swings: SWING.seats.map((sx, i) => ({ sx, o: part(mp.swing, SWING.x + sx, SWING.y, SWING.z), a: 0.05, ph: i * 1.7 })), see: { o: part(mp.seesaw, SEESAW.x, SEESAW.y, SEESAW.z), a: 0.26 }, caro: { o: part(mp.caro, CARO.x, 0, CARO.z), a: 0, w: 0 }, horses: HORSES.map((h) => ({ h, o: part(mp.horse, h.x, 0.46, h.z, h.r), k: 0 })) };
      this.list.push(e); const lc = (x, z, r, y1, kind) => { for (const q of [0, Math.PI / 4]) world.col.add({ x: p.x + x * e.C + z * e.S, z: p.z - x * e.S + z * e.C, hx: r * 0.75, hz: r * 0.75, rot: (p.rot || 0) + q + 1e-5, y0: 0, y1: PY + y1, kind }); }; lc(CARO.x, CARO.z, CARO.r, 0.23, 'ground'); for (const h of HORSES) lc(h.x, h.z, 0.4, 0.8, 'prop');
    }
  }
  toWorld(e, x, y, z) { return { x: e.p.x + x * e.C + z * e.S, y: PY + y, z: e.p.z - x * e.S + z * e.C }; }
  toLocal(e, x, z) { const dx = x - e.p.x, dz = z - e.p.z; return { x: dx * e.C - dz * e.S, z: dx * e.S + dz * e.C }; }
  interactables(P) {
    const out = []; if (P.level) return out;
    if (P.mode === 'ride') { if (!P.ride.slide) out.push({ id: 'descer', x: P.p.x, y: P.p.y, z: P.p.z, r: 9, label: 'Descer do brinquedo', action: () => this.stop(P) }); return out; }
    if (P.mode !== 'walk' || P.carry) return out;
    for (const e of this.list) { if (Math.abs(e.p.x - P.p.x) + Math.abs(e.p.z - P.p.z) > 30) continue;
      const add = (id, x, y, z, r, label, fn) => { const w = this.toWorld(e, x, y, z); out.push({ id: id + e.p.x, ...w, r, label, action: fn }); };
      if (P.p.y < 1) { e.swings.forEach((s, i) => add('bal' + i, SWING.x + s.sx, 0, SWING.z, 1.2, 'Brincar no balanço', () => this.start(P, e, { swing: s })));
        for (const q of [-1, 1]) add('gan' + q, SEESAW.x + q * (SEESAW.len / 2 - 0.3), 0, SEESAW.z, 1.0, 'Brincar na gangorra', () => this.start(P, e, { see: q }));
        add('gira', CARO.x, 0, CARO.z, 1.9, 'Brincar no gira-gira', () => this.start(P, e, { caro: true })); e.horses.forEach((h, i) => add('cav' + i, h.h.x, 0, h.h.z, 1.2, 'Montar no cavalinho', () => this.start(P, e, { horse: h }))); }
      else { add('esc0', TA.x, DECK, TA.z + 0.8, 1.15, 'Escorregar', () => this.start(P, e, { slide: 0 })); add('esc1', TB.x + 0.8, DECK, TB.z, 1.15, 'Escorregar no caracol', () => this.start(P, e, { slide: 1 })); } }
    return out;
  }
  start(P, e, o) {
    if (P.mode !== 'walk' || P.dead) return; const isSlide = o.slide !== undefined; P.crouch = false; P.crouchToggle = false; P.slide = null; P.roll = null; P.vel.set(0, 0, 0); P.ride = { ...o, e, t: 0, slide: isSlide, sid: o.slide, s: 0.15, v: 1.2 }; P.mode = 'ride';
    if (o.swing) { o.swing.a = Math.max(0.12, o.swing.a); P.yaw = e.rot + Math.PI; P.pitch = -0.1; } if (o.see) P.yaw = e.rot + (o.see > 0 ? Math.PI / 2 : -Math.PI / 2); if (o.horse) P.yaw = e.rot + o.horse.h.r - Math.PI / 2; if (isSlide) { const q = at(PATHS[o.slide], 0.3), w = this.dir(e, q.dx, q.dz); P.yaw = Math.atan2(-w.x, -w.z); Audio.play('whoosh', { pos: P.p, vol: 0.5 }); }
    if (!this.told) { this.told = true; if (!isSlide) Bus.hint(Input.touchMode ? 'Empurre o controle para a frente para ir mais rápido. Toque em Usar para descer.' : 'Segure [W] para ir mais rápido e [S] para ir mais devagar. Aperte [E] para descer.', 7); }
  }
  dir(e, x, z) { return { x: x * e.C + z * e.S, z: -x * e.S + z * e.C }; }
  stop(P, throwV = null) {
    const r = P.ride; if (!r) return; const e = r.e; P.ride = null; P.mode = 'walk'; this.cool = 0.8; P.model.root.rotation.x = 0; P.model.root.rotation.z = 0; P.onGround = false; P.fallStart = P.p.y;
    let q = null; if (r.swing) { if (!throwV) q = [SWING.x + r.swing.sx, SWING.z + 1.1]; r.swing.a *= 0.7; } else if (r.see) q = [SEESAW.x + r.see * (SEESAW.len / 2 - 0.2), SEESAW.z + 0.8]; else if (r.caro) q = [CARO.x - 1.9, CARO.z]; else if (r.horse) q = [r.horse.h.x, r.horse.h.z + 0.8];
    if (q) { const w = this.toWorld(e, q[0], 0.02, q[1]); P.p.set(w.x, w.y, w.z); P.onGround = true; P.fallStart = w.y; } if (throwV) P.vel.set(throwV.x, throwV.y, throwV.z); }
  // chamada pelo jogador enquanto ele está no brinquedo
  step(dt, P, inp) {
    const r = P.ride, e = r.e; r.t += dt; const mv = inp ? Input.move() : { x: 0, y: 0 }, fwd = -mv.y; const A = P.model.root; A.rotation.order = 'YXZ'; let tiltX = 0, tiltZ = 0, pose = {};
    const seat = (x, y, z, yaw, rx = 0, rz = 0, dn = 0.43) => { const w = this.toWorld(e, x, y, z); P.bodyYaw = yaw; tiltX = rx; tiltZ = rz; const up = new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(rx, yaw + Math.PI, rz, 'YXZ')); P.p.set(w.x - up.x * dn, w.y - up.y * dn, w.z - up.z * dn); };
    if (r.slide) {
      const R = PATHS[r.sid]; const q0 = at(R, r.s); const L = Math.hypot(q0.dx, q0.dy, q0.dz) || 1; r.v += (-q0.dy / L * 9.8 - r.v * (r.sid ? 0.75 : 0.42)) * dt; r.v = clamp(r.v, 0.9, 7); r.s += r.v * dt; const q = at(R, Math.min(r.s, R.L)), w = this.dir(e, q.dx, q.dz); const H = Math.hypot(q.dx, q.dz) || 1; const slope = Math.atan2(-q.dy, H); r.sl = damp(r.sl ?? slope, slope, 10, dt);
      const yaw = Math.atan2(-w.x, -w.z); const dy = Math.atan2(Math.sin(yaw - (r.py ?? yaw)), Math.cos(yaw - (r.py ?? yaw))); r.py = yaw; P.yaw += dy; if (r.sid && Math.random() < dt * 2) Audio.play('creak', { pos: P.p, vol: 0.25 });
      seat(q.x, q.y + 0.1, q.z, yaw, r.sl * 0.75, r.sid ? -0.16 : 0, 0.43); pose = { ride: 'slide', rideK: clamp(r.v / 4, 0, 1) };
      if (r.s >= R.L) { this.stop(P, { x: w.x / H * Math.min(3.4, r.v), y: 0.7, z: w.z / H * Math.min(3.4, r.v) }); return; }
    } else if (r.swing) {
      const s = r.swing; const want = fwd > 0.2 ? 1.08 : fwd < -0.2 ? 0.08 : 0.62; s.a = damp(s.a, want, want > s.a ? 0.32 : 0.6, dt); const th = s.a * Math.sin(this.t * W2 + s.ph); s.o.rotation.x = -th; seat(SWING.x + s.sx, SWING.y - SWING.L * Math.cos(th) + 0.02, SWING.z + SWING.L * Math.sin(th), e.rot + Math.PI, -th * 0.95); pose = { ride: 'swing', rideK: Math.cos(this.t * W2 + s.ph) * clamp(s.a * 1.4, 0, 1) };
      if (Math.abs(Math.cos(this.t * W2 + s.ph)) < 0.06 && (r.ck || 0) < this.t) { r.ck = this.t + 0.8; Audio.play('creak', { pos: P.p, vol: 0.3 + s.a * 0.3 }); }
      if (inp && Input.pressed('jump') && r.t > 0.4) { const v = s.a * W2 * SWING.L * Math.cos(this.t * W2 + s.ph), d = this.dir(e, 0, 1); this.stop(P, { x: d.x * v * Math.cos(th) * 1.15, y: Math.max(2.4, v * Math.sin(th) + 2.8), z: d.z * v * Math.cos(th) * 1.15 }); Audio.play('whoosh', { pos: P.p, vol: 0.5 }); return; } // salta do balanço no ar
    } else if (r.see) {
      const sp = 1.9 + Math.max(0, fwd) * 1.3; r.f = (r.f || 0) + dt * sp; const an = 0.27 * Math.sin(r.f) * r.see; e.see.a = an; const h = SEESAW.len / 2 - 0.25; seat(SEESAW.x + Math.cos(an) * h * r.see, SEESAW.y + Math.sin(an) * h * r.see + 0.12, SEESAW.z, e.rot + (r.see > 0 ? Math.PI / 2 : -Math.PI / 2), -an * r.see * 0.7); pose = { ride: 'see' }; if (Math.sin(r.f) < -0.97 && (r.ck || 0) < this.t) { r.ck = this.t + 0.6; Audio.play('creak', { pos: P.p, vol: 0.5 }); }
    } else if (r.caro) {
      e.caro.w = damp(e.caro.w, fwd > 0.2 ? 3.6 : fwd < -0.2 ? 0.3 : 1.7, 0.7, dt); const a = -e.caro.a; seat(CARO.x + Math.cos(a) * CARO.r * 0.62, 0.36, CARO.z + Math.sin(a) * CARO.r * 0.62, e.rot + Math.atan2(-Math.cos(a) * -1, -Math.sin(a) * -1) + 0, 0, 0, 0.36); P.yaw += e.caro.w * dt; pose = { ride: 'caro' };
    } else if (r.horse) {
      const h = r.horse; h.k = damp(h.k, fwd > 0.2 ? 0.42 : fwd < -0.2 ? 0.08 : 0.24, 2, dt); const an = h.k * Math.sin(this.t * 4.2); const yaw = e.rot + h.h.r - Math.PI / 2; const c = Math.cos(h.h.r), s2 = Math.sin(h.h.r), off = -0.12, y = 0.42; const lx = off * Math.cos(an) - y * Math.sin(an), ly = off * Math.sin(an) + y * Math.cos(an); seat(h.h.x + lx * c, 0.46 + ly, h.h.z - lx * s2, yaw, an * -1); pose = { ride: 'see', rideWide: true }; if (Math.abs(Math.sin(this.t * 4.2)) > 0.98 && (r.ck || 0) < this.t) { r.ck = this.t + 0.7; Audio.play('creak', { pos: P.p, vol: 0.25 }); }
    }
    P.vel.set(0, 0, 0); P.speedNow = 0; P.onGround = true; P.groundY = P.p.y; P.fallStart = P.p.y; P.updateModel(dt, { sit: true, drive: false, gun: null, ...pose }); A.rotation.x = tiltX; A.rotation.z = tiltZ; P.updateCamera(dt);
  }
  update(dt, P) {
    this.t += dt; this.cool = Math.max(0, this.cool - dt); if (P.ride && P.dead) { P.ride = null; P.mode = 'walk'; P.model.root.rotation.x = P.model.root.rotation.z = 0; P.onGround = false; } if (P.mode !== 'ride' && P.ride) P.ride = null;
    for (const e of this.list) {
      const d = Math.abs(e.p.x - P.p.x) + Math.abs(e.p.z - P.p.z), vis = !P.level && d < 120; if (e.g.visible !== vis) e.g.visible = vis; if (!vis) continue; const r = P.ride && P.ride.e === e ? P.ride : null;
      for (const s of e.swings) { if (!r || r.swing !== s) { s.a = damp(s.a, 0.045, 0.25, dt); s.o.rotation.x = -s.a * Math.sin(this.t * W2 + s.ph); if (d < 26) { const w = this.toLocal(e, P.p.x, P.p.z), dx = w.x - SWING.x - s.sx, dz = w.z - SWING.z; if (P.mode === 'walk' && P.p.y < 0.6 && Math.abs(dx) < 0.45 && Math.abs(dz) < 0.45 && (P.speedNow || 0) > 0.8) { s.a = Math.max(s.a, 0.4); s.ph = -this.t * W2 + (dz < 0 ? 0 : Math.PI); } } } } // passar pelo balanço empurra ele
      if (!r || !r.see) e.see.a = damp(e.see.a, 0.27, 1.5, dt); e.see.o.rotation.z = e.see.a; if (!r || !r.caro) e.caro.w = damp(e.caro.w, 0.04, 0.35, dt); e.caro.a += e.caro.w * dt; e.caro.o.rotation.y = e.caro.a; for (const h of e.horses) { if (!r || r.horse !== h) h.k = damp(h.k, 0.015, 1, dt); h.o.rotation.z = h.k * Math.sin(this.t * 4.2); }
      // pisou na boca do escorregador: desce sozinho
      if (!r && P.mode === 'walk' && !P.dead && this.cool <= 0 && d < 30 && Math.abs(P.p.y - PY - DECK) < 0.45) { const w = this.toLocal(e, P.p.x, P.p.z); if (Math.abs(w.x - TA.x) < 0.42 && w.z > TA.z + 1.0 && w.z < TA.z + 2) this.start(P, e, { slide: 0 }); else if (Math.abs(w.z - TB.z) < 0.6 && w.x > TB.x + 1.0 && w.x < TB.x + 2) this.start(P, e, { slide: 1 }); }
    }
  }
}
