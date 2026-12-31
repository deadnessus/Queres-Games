// Jogar com amigos: mostra os soldados da sala e divide os aliens entre os aparelhos.
// Cada aparelho cuida do próprio soldado (vida, itens, missões). Cada grupo de aliens é controlado por UM aparelho,
// que manda a posição deles; nos outros eles são "bonecos" que copiam. Dano e mortes viajam como acontecimentos.
// Só números são enviados: listas aqui embaixo dizem o que cada número significa (as duas pontas usam as mesmas).
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { G, Bus } from './ctx.js';
import { Audio } from '../core/audio.js';
import { clamp, damp, lerp, dampAngle, angDiff } from '../core/utils.js';
import { WEAPONS, ITEMS } from './items.js';
import { SPECIES, BOSSES } from './aliens.js';
import { buildHuman, animateHuman, buildGun, setGear } from './humans.js';
import { attachSkin } from './skin.js';
import { FPMelee, SWING } from './fpmelee.js';
import { isTool } from './tools.js';

const LEVELS = [null, 'basement', 'metro', 'caverna', 'abrigo', 'ship', 'espaco', 'naveaberta', 'subsolo', 'navio', 'terra'];
const MODES = ['walk', 'climb', 'hang', 'mantle', 'swim', 'para', 'drive', 'ride', 'vault'];
const STATES = ['patrol', 'suspicious', 'search', 'alert'];
const ACTS = ['bite', 'charge', 'claws', 'dive', 'flame', 'flee', 'fuse', 'gas', 'laser', 'nova', 'retreat', 'slam', 'slash', 'squeeze', 'stab', 'strafe', 'swipe', 'whip'];
const XK = ['pounce', 'tail', 'acid', 'roar', 'spines'], XDUR = [1.2, 0.75, 0.55, 1.1, 0.7];
const STYLES = ['jab', 'stab', 'swing', 'overhead', 'butt'], PARTS = ['body', 'head', 'weak'], KINDS = ['bullet', 'melee', 'explosion', 'plasma'], FX = ['poison', 'bleed', 'burn', 'frost'], THROWS = ['bolinha', 'granada', 'pem'];
const WID = Object.keys(WEAPONS), ARMOR = Object.keys(ITEMS).filter((k) => ['body', 'head', 'legs'].includes(ITEMS[k].type)), TOOLS = Object.keys(ITEMS).filter(isTool), SP = Object.keys(SPECIES);
const E = { HURT: 1, HIT: 2, KILL: 3, PROJ: 4, THROW: 5, STUN: 6, TAKE: 7, SIGNAL: 8, REVIVE: 9, GAS: 10, GEN: 11, RAID: 12, LIFT: 13 };
export const SIGNALS = ['👋 Oi!', '🏃 Vem comigo!', '🆘 Socorro!', '👽 Alien aqui!', '🤫 Fica quieto!', '👍 Valeu!'];
const F = { crouch: 1, sprint: 2, ground: 4, aim: 8, dead: 16, block: 32, light: 64, away: 128, slide: 256, reload: 512, tired: 1024, heal: 2048, under: 4096, work: 8192, noGun: 16384 };
const COLORS = ['#6fd3ff', '#ffb35c', '#b98cff', '#7dff9a', '#ff8fb8', '#ffe066'];
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, num = (v, d = 0) => (typeof v === 'number' && isFinite(v) ? v : d);
const fin = (l) => { for (let i = 0; i < l.length; i++) if (!Number.isFinite(l[i])) l[i] = 0; return l; }; // o servidor recusa a mensagem inteira se um número vier estragado
const now = () => performance.now() / 1000;
const V3 = (x, y, z) => new THREE.Vector3(num(x), num(y), num(z));
const GROUP_R = 240, SHOW_R = 150; // até onde os aliens são mandados / desenhados

// ---------- um amigo ----------
class Mate {
  constructor(c, id, name) {
    this.c = c; this.id = id; this.name = name; this.remote = true; this.color = COLORS[(id - 1) % COLORS.length];
    this.p = new THREE.Vector3(); this.level = undefined; this.s = null; this.buf = []; this.t = -1e9; this.hp = 100; this.dead = false; this.deadT = 0; this.away = false; this.crouch = false; this.indoor = false; this.vis = 1; this.mode = 'walk'; this.yaw = 0; this.bodyYaw = 0; this.fxs = {}; this.vehicle = null; this.shots = []; this.gap = 0.15;
    this.anim = { recoil: 0, riseT: 0, punch: 0, kick: 0, throwT: 0, roll: 0, hit: 0, reload: 0, heal: 0 }; this.cnt = null; this.footT = 0;
  }
  get asleep() { return now() - this.t > 4; }
  build() {
    const src = this.c.src; const h = this.model = buildHuman({ shirt: 0x56603f, pants: 0x3c4032, skin: 0xb07a55, hair: 0x20160f, boots: 0x1d1a16, gloves: 0x24241f }); setGear(h, { body: null, head: null, backpack: null });
    if (src) { try { this.skin = attachSkin(h, { scene: SkeletonUtils.clone(src.scene), animations: src.animations }, { mate: this.c.mateMats(), quality: 0 }); } catch (e) { window.__err?.push('amigo: ' + (e && e.stack || e)); } }
    h.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.noPick = true; } }); this.c.scene.add(h.root);
    this.hold = new THREE.Group(); this.c.scene.add(this.hold); this.holdId = null; this.P = this; // ferramenta na mão (mesmo código do seu soldado)
    const d = this.tag = document.createElement('div'); d.className = 'nt mateTag'; d.style.color = this.color; const el = document.getElementById('indicators'); el && el.appendChild(d);
  }
  show(on) { if (this.model) { this.model.root.visible = on; if (!on) { this.hold.visible = false; this.tag.style.display = 'none'; } } }
  dispose() {
    this.gone = true; this.freeCar(); if (!this.model) return; this.c.scene.remove(this.model.root, this.hold); this.tag.remove();
    this.model.root.traverse((o) => { if (o.isSkinnedMesh) { o.skeleton?.dispose?.(); } }); this.model = null;
  }
  freeCar() { const v = this.vehicle; if (!v) return; v.mate = null; v.v = 0; if (!v.box) this.c.vehicles.addBox(v); this.vehicle = null; }
  // chegou uma mensagem com o estado dele
  state(s) {
    const t = now(); if (!Array.isArray(s) || s.length < 38) return; for (let i = 0; i < s.length; i++) if (typeof s[i] !== 'number') return;
    if (s[0] !== this.c.version) { this.other = true; return; } this.other = false;
    const old = this.s; if (old) this.gap = lerp(this.gap, clamp(t - this.t, 0.06, 0.5), 0.2); this.t = t; this.s = s;
    const lv = LEVELS[s[1]] === undefined ? null : LEVELS[s[1]], f = s[9];
    if (lv !== this.level || !old || Math.hypot(s[2] - this.p.x, s[4] - this.p.z) > 25) { this.buf.length = 0; this.p.set(s[2], s[3], s[4]); this.level = lv; this.bodyYaw = s[6]; this.yaw = s[5]; }
    this.buf.push({ t, x: s[2], y: s[3], z: s[4], yaw: s[5], by: s[6], pitch: s[7] }); if (this.buf.length > 8) this.buf.shift();
    this.mode = MODES[s[8]] || 'walk'; this.crouch = !!(f & F.crouch); this.away = !!(f & F.away); this.block = !!(f & F.block); this.hp = s[18]; this.vis = clamp(s[24], 0.1, 3);
    const dead = !!(f & F.dead); if (dead && !this.dead) { this.deadT = 0; Bus.notify(this.name + ' caiu! Chegue perto e segure [E] para levantar.', 'bad'); } if (!dead && this.dead) Bus.notify(this.name + ' está de pé de novo!', 'ok'); this.dead = dead;
    // contadores: quantos tiros, golpes, rolamentos e arremessos desde a última mensagem
    const n = { shot: s[25], punch: s[29], thr: s[32], roll: s[33], hurt: s[35] }, o = this.cnt; this.cnt = n;
    if (o) {
      const k = Math.min(5, n.shot - o.shot); if (k > 0) { const w = WEAPONS[WID[s[11] - 1]], step = w ? Math.min(0.1, 60 / w.rpm) : 0.08; for (let i = 0; i < k; i++) this.shots.push({ t: t + i * step, at: V3(s[26], s[27], s[28]) }); }
      const A = this.anim; if (n.punch > o.punch) { A.punchStyle = STYLES[s[30]] || 'jab'; A.punchSide = s[31]; if (s[31] === 2) A.kick = 0.01; else A.punch = 0.01; }
      if (n.thr > o.thr) A.throwT = 0.01; if (n.roll > o.roll) { A.roll = 0.01; A.rollSide = s[34] === 2 ? 'flip' : s[34]; A.rollT = 0; } if (n.hurt > o.hurt) { A.hit = 1; A.hitDir = 0; A.hitFront = true; A.hitKind = 'melee'; }
    }
  }
  // aliens: o golpe do alien que eu controlo acertou o amigo → aviso o aparelho dele, que desconta a vida
  damage(amt, o = {}) { if (!o.direct || this.dead || this.away) return; this.c.ev(E.HURT, this.id, r1(amt), SP.indexOf(o.sp) + 1, ...xyz(o.from), o.melee ? 1 : 0, ...fxNum(o.effect)); this.anim.hit = 1; this.anim.hitFront = true; }
  hitFlash() {}
  gear() {
    const s = this.s, id = s[11] ? s[11] + ':' + s[12] : null;
    if (id !== this.gunId) { this.gunId = id; if (this.gun) { this.model.gunMount.remove(this.gun); this.gun.traverse((o) => o.isMesh && o.geometry.dispose?.()); this.gun = null; } const w = WEAPONS[WID[s[11] - 1]]; if (w) { this.gun = buildGun(w.model, s[12]); this.gun.traverse((o) => { if (o.isMesh) o.castShadow = true; }); this.model.gunMount.add(this.gun); this.kind = w.model; } else this.kind = null; }
    const ak = s[13] + '|' + s[14] + '|' + s[15]; if (ak !== this.armKey) { this.armKey = ak; const I = (n) => ARMOR[n - 1], b = I(s[13]), hd = I(s[14]), l = I(s[15]), nb = [0.5, 0.54, 0.48]; const bt = ITEMS[b]?.tint || nb; this.skin?.setArmor(bt, ITEMS[hd]?.tint || bt, 1, ITEMS[l]?.tint || nb, { body: b, head: hd, legs: l }); }
  }
  update(dt) {
    if (!this.s) return; const c = this.c, P = c.player, s = this.s, t = now(), A = this.anim; const same = this.level === P.level && !this.other;
    // posição: mostra o amigo um tiquinho atrasado, entre as duas últimas mensagens, para andar liso
    const at = t - this.gap * 1.35, B = this.buf; let a = B[0], b = B[B.length - 1]; for (let i = B.length - 1; i > 0; i--) if (B[i - 1].t <= at) { a = B[i - 1]; b = B[i]; break; }
    const k = b === a ? 1 : clamp((at - a.t) / Math.max(0.02, b.t - a.t), 0, 1.25); const ox = this.p.x, oz = this.p.z, oy = this.p.y;
    this.p.set(lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k)); this.bodyYaw = a.by + angDiff(a.by, b.by) * Math.min(1, k); this.yaw = a.yaw + angDiff(a.yaw, b.yaw) * Math.min(1, k); this.pitch = lerp(a.pitch, b.pitch, Math.min(1, k));
    const vx = (this.p.x - ox) / dt, vz = (this.p.z - oz) / dt, vy = (this.p.y - oy) / dt; this.vx = damp(this.vx || 0, clamp(vx, -40, 40), 12, dt); this.vz = damp(this.vz || 0, clamp(vz, -40, 40), 12, dt); this.vy = damp(this.vy || 0, clamp(vy, -30, 30), 14, dt); this.speedNow = damp(this.speedNow || 0, s[10], 10, dt); if (this.dead) this.deadT += dt;
    this.drive(dt, same);
    const f = s[9], d = this.p.distanceTo(P.p), vis = same && d < 260 && this.level !== 'espaco';
    A.recoil = Math.max(0, A.recoil - dt * 6); A.punch = A.punch > 0 ? A.punch + dt * (SWING[A.punchStyle] || SWING.jab).rate : 0; if (A.punch > 1) A.punch = 0; A.kick = A.kick > 0 ? A.kick + dt * 1.5 : 0; if (A.kick > 1) A.kick = 0; A.throwT = A.throwT > 0 ? A.throwT + dt * 1.8 : 0; if (A.throwT > 1) A.throwT = 0; A.hit = Math.max(0, A.hit - dt * 3);
    if (A.roll > 0) { A.rollT += dt; A.roll = A.rollT / (A.rollSide === 'flip' ? 0.72 : 0.6); if (A.roll >= 1) A.roll = 0; } A.reload = f & F.reload ? ((A.reload || 0) + dt * 0.5) % 1 : 0; A.heal = f & F.heal ? ((A.heal || 0) + dt * 0.7) % 1 : 0;
    if (!vis) { this.show(false); this.shots.length = 0; return; }
    if (!this.model) { if (!c.canBuild()) return; this.build(); } this.show(true); this.gear(); this.pose(dt, f, d); this.fire(t, d);
    // aliens que eu controlo escutam os passos do amigo
    this.footT -= dt; if (this.footT <= 0 && this.speedNow > 3.6 && !this.crouch && this.mode === 'walk') { this.footT = 0.45; c.hear(this, f & F.sprint ? 13 : 7, 'passos'); if (d < 25) Audio.play('step', { pos: this.p, vol: 0.35 }); }
    if (this.mode === 'drive' && this.vehicle && Math.abs(this.vehicle.v) > 3 && this.footT <= 0) { this.footT = 0.5; c.hear(this, 38, 'motor'); }
  }
  drive(dt, same) {
    const s = this.s, V = this.c.vehicles, v = this.mode === 'drive' && s[19] >= 0 ? V.list[s[19]] : null;
    if (v !== this.vehicle) { this.freeCar(); if (v && V.cur !== v && !v.mate) { v.mate = this; V.removeBox(v); v.loose = false; v.vel = null; v.slide = null; v.spin = 0; this.vehicle = v; } }
    const w = this.vehicle; if (!w) return; w.v = s[20]; w.steer = s[21]; w.lean = damp(w.lean || 0, s[22], 6, dt); const moto = w.type === 'moto';
    w.p.set(this.p.x, this.p.y - (moto ? 0.32 : 0.12), this.p.z); w.yaw = this.bodyYaw; w.root.visible = same || this.level === null; w.root.position.copy(w.p); w.root.rotation.set(0, w.yaw + Math.PI, moto ? -(w.lean || 0) : 0);
  }
  pose(dt, f, d) {
    const m = this.model, A = this.anim, s = this.s, walk = this.mode === 'walk'; m.root.position.copy(this.p); m.root.rotation.set(0, this.bodyYaw + Math.PI, 0);
    if (this.vehicle) { const w = this.vehicle, L = Math.sin(w.lean || 0) * 0.4, rx = Math.cos(w.yaw), rz = -Math.sin(w.yaw), fx = -Math.sin(w.yaw), fz = -Math.cos(w.yaw); if (w.type === 'moto') { m.root.position.x += -fx * 0.3 + rx * L; m.root.position.z += -fz * 0.3 + rz * L; m.root.rotation.z = -(w.lean || 0); } else { m.root.position.x -= rx * 0.4 + fx * 0.25; m.root.position.z -= rz * 0.4 + fz * 0.25; } } // sentado no banco do motorista
    const swim = this.mode === 'swim', drive = this.mode === 'drive', busy = !walk || (f & F.noGun) || A.throwT > 0, gun = this.gun && !busy && !(A.punch > 0 && s[16]) ? this.kind : null; if (this.gun) this.gun.visible = !!gun;
    const aim = this.aim = damp(this.aim || 0, f & F.aim ? 1 : 0, 10, dt), ground = !!(f & F.ground), sp = walk ? this.speedNow : 0;
    const o = { speed: swim ? 0 : this.speedNow, crouch: this.crouch, gun, aim, pitch: this.pitch, recoil: A.recoil, rise: A.riseT = Math.max(0, A.riseT - dt * 4), reload: A.reload, lower: gun && (f & F.sprint) && aim < 0.2 ? 1 : 0, punch: A.punch, punchSide: A.punchSide || 1, punchStyle: A.punchStyle || 'jab', punchHit: (SWING[A.punchStyle] || SWING.jab).hit, twoHand: false, smash: 0, smashLand: 0, kick: A.kick, throwT: A.throwT, heal: A.heal, healKind: 'bandagem', block: this.block, roll: A.roll, rollSide: A.rollSide, air: !ground && walk && Math.abs(this.vy) > 0.8, vy: this.vy, land: 0, slide: f & F.slide ? 1 : 0, pick: 0, work: !!(f & F.work), workLow: false, para: this.mode === 'para', swim, talk: null, sit: drive, drive, moto: drive && this.vehicle?.type === 'moto', steer: drive ? s[21] : 0, climb: this.mode === 'climb' ? (this.clT = (this.clT || 0) + Math.abs(this.vy) * dt * 2) : null, hit: A.hit, hitDir: A.hitDir || 0, hitKind: A.hitKind || 'melee', hitFront: A.hitFront, frostK: 0, close: 0, pant: f & F.tired ? 0.8 : 0, pantPh: (this.pp = (this.pp || 0) + dt * 5), tired: !!(f & F.tired), idleT: 0, turn: 0, swimSp: swim ? this.speedNow : 0, swimDive: 0, swimUnder: !!(f & F.under), lookYaw: walk ? clamp(angDiff(this.bodyYaw, this.yaw), -0.9, 0.9) : 0 };
    if (this.mode === 'hang') o.hang = 1;
    if (this.mode === 'vault') { if (!(this.vaT >= 0)) { this.vaT = 0; this.vaD = this.speedNow > 5; const W = this.c.world && this.c.world.windows; if (W && !this.level) W.blast({ x: this.p.x, y: this.p.y + 1.2, z: this.p.z }, -2.2); } this.vaT = Math.min(0.98, this.vaT + dt / 0.85); o.vault = this.vaT; o.vaultDive = this.vaD; o.gun = null; o.air = false; } else this.vaT = -1;
    if (this.dead) Object.assign(o, { dead: true, deadT: this.deadT, deathKind: 'back', deathSide: 1, deadAir: false, gun: null });
    const every = d > 90 ? 3 : d > 45 ? 2 : 1; this.fr = (this.fr || 0) + 1; this.adt = (this.adt || 0) + dt; if (this.fr % every) return; const ad = Math.min(0.1, this.adt); this.adt = 0; // longe: mexe em menos quadros
    animateHuman(m, o, ad); if (!this.skin) return;
    this.skin.grip = damp(this.skin.grip, gun || A.punch > 0 || drive || this.block || s[16] ? 1 : 0.35, 12, ad);
    let on = walk && ground && !this.dead && !this.crouch && !(A.punch > 0 && sp < 1.2) && !(A.roll > 0) && !o.slide && !o.work && !A.kick && !(A.hit > 0.15), back = false; if (on && sp > 0.5) { const q = Math.abs(angDiff(this.bodyYaw, Math.atan2(-this.vx, -this.vz))); if (q > 2.3) back = true; else if (q > 0.9) on = false; } if (o.tired && sp < 0.4) on = false;
    const upper = !gun && !(A.punch > 0) && !(A.throwT > 0) && !(A.heal > 0) && !this.block && !(A.hit > 0.1) && !o.tired; let gripR = null, gripL = null;
    if (m.gripOn && gun) { m.torso.updateMatrixWorld(true); gripR = (this._gR ||= new THREE.Vector3()).copy(m.gripR); m.torso.localToWorld(gripR); if (m.gripLon && m.gripL) { gripL = (this._gL ||= new THREE.Vector3()).copy(m.gripL); m.torso.localToWorld(gripL); } }
    this.skin.update({ gripR, gripL, on, speed: sp, back, upper, dt: ad, snap: A.roll > 0 && ground, lift: ground && walk && !(A.roll > 0) && (this.crouch || o.slide), run: !!(f & F.sprint), tired: o.tired });
    const tool = s[16] ? TOOLS[s[16] - 1] : null; FPMelee.prototype.updateHeld.call(this, tool, !!tool && !gun && walk && !this.dead);
  }
  // tiros dele: risco da bala, clarão e som (e os aliens que eu controlo escutam)
  fire(t, d) {
    while (this.shots.length && this.shots[0].t <= t) {
      const q = this.shots.shift(), w = WEAPONS[WID[this.s[11] - 1]]; if (!w) continue; this.anim.recoil = Math.min(1.5, this.anim.recoil + 0.8); this.anim.riseT = Math.min(1.2, this.anim.riseT + (w.auto ? 0.3 : 0.9));
      const mz = this.p.clone().setY(this.p.y + 1.4); if (this.gun && this.gun.visible) { this.gun.updateWorldMatrix(true, false); this.gun.userData.muzzle?.getWorldPosition(mz); }
      const L = mz.distanceTo(q.at), sh = w.shot || { c: 0xffd890, w: 0.04, v: 0, len: 7, fl: 1 }; if (!w.projectile) { for (let i = 0; i < Math.min(4, w.pellets || 1); i++) { const e = q.at.clone(); if (i) e.add(V3((Math.random() - 0.5) * L * 0.08, (Math.random() - 0.5) * L * 0.08, (Math.random() - 0.5) * L * 0.08)); this.c.fx.tracer(mz, e, sh.c, sh.w, sh.v ? L / sh.v + 0.05 : 0.07, sh.v, sh.len); } if (L < w.range * 0.98) this.c.fx.impact(q.at, null, 'hard'); }
      if (d < 120) this.c.fx.muzzle(mz, q.at.clone().sub(mz).normalize(), w.projectile ? w.projectile.color : 0xffc070, w.shot ? w.shot.fl : 1); Audio.play(w.sound, { pos: mz }); this.c.hear(this, w.noise, 'tiro');
    }
  }
}
const xyz = (v) => (v ? [r1(v.x), r1(v.y || 0), r1(v.z)] : [0, 0, 0]);
const fxNum = (e) => (e ? [FX.indexOf(e.kind) + 1, r2(e.dur || 0), r2(e.dps || 0), r2(e.amt || 0), r2(e.freeze || 0)] : [0, 0, 0, 0, 0]);
const fxObj = (a, i) => { const k = FX[a[i] - 1]; if (!k) return undefined; const e = { kind: k }; if (a[i + 1]) e.dur = Math.min(12, a[i + 1]); if (a[i + 2]) e.dps = Math.min(20, a[i + 2]); if (a[i + 3]) e.amt = Math.min(3, a[i + 3]); if (a[i + 4]) e.freeze = Math.min(3, a[i + 4]); return e; };

// ---------- a sala dentro do jogo ----------
export class Coop {
  constructor(c, room) {
    Object.assign(this, c); this.room = room; this.mates = new Map(); this.near = []; this.evs = []; this.hits = new Map(); this.sendT = 0; this.tmpN = 0; this.last = ''; this.spawned = 0; this.lastFrame = now(); this.built = 0; this.dirty = false;
    this.n = { shot: 0, punch: 0, thr: 0, roll: 0, hurt: 0 }; this.hitAt = new THREE.Vector3(); this.prev = { punch: 0, kick: 0, thr: 0, roll: null };
    this.version = 1e4 + this.aliens.groups.length * 10 + 2; // muda quando a cidade muda: versões diferentes do jogo não se misturam
    this.aliens.coop = this; this.combat.coop = this; this.loot.coop = this; this.hud.c.coop = this; this.ui.c.coop = this;
    // os aliens também enxergam os amigos da sala
    const me = this, base = this.npcs, wrap = Object.create(base); wrap.active = () => (me.near.length ? base.active().concat(me.near.filter((m) => !m.dead)) : base.active()); wrap.explosion = (...a) => base.explosion(...a); wrap.meleeTarget = (...a) => base.meleeTarget(...a); this.aliens.companions = wrap; this.combat.companions = wrap;
    if (this.ship.damageGenerator) { const f = this.ship.damageGenerator.bind(this.ship); this.ship.damageGenerator = (k, n) => { if (me.on && !me.remoteGen) me.ev(E.GEN, 0, k, r1(n)); return f(k, n); }; }
    room.onMsg = (id, d) => this.receive(id, d); room.onLeave = (p, quiet) => this.leave(p, quiet); room.onJoin = (m) => { this.sendT = 0; this.last = ''; Bus.notify(m.name + ' entrou na sala!', 'ok'); Audio.play('objective'); }; room.onWelcome = () => { this.last = ''; this.sendT = 0; };
    this.list = document.createElement('div'); this.list.id = 'mates'; document.getElementById('hud')?.appendChild(this.list);
  }
  get on() { return this.room.on; }
  get alone() { return this.room.players.size < 2; }
  mateMats() {
    if (this._mm) return this._mm; const sk = this.player.skin, b = sk.meshes.find((m) => !/visor/i.test(m.name)), bm = Array.isArray(b.material) ? b.material[0] : b.material;
    return this._mm = { paint: sk.paint, body: new THREE.MeshStandardMaterial({ map: bm.map, normalMap: bm.normalMap, roughness: 0.62, metalness: 0.28, vertexColors: true }), visor: new THREE.MeshStandardMaterial({ color: 0x0c1418, roughness: 0.14, metalness: 0.85 }) };
  }
  canBuild() { const t = now(); if (t - this.built < 0.4) return false; this.built = t; return true; }
  leave(p, quiet) { const m = this.mates.get(p.id); if (m) { m.dispose(); this.mates.delete(p.id); } if (!quiet) Bus.notify(p.name + ' saiu da sala.', 'warn'); }
  ev(...a) { if (this.on && !this.alone && this.evs.length < 60) this.evs.push(a.map((v) => num(v))); }
  // quem puxa as coisas de todos (hora do dia, caçadores da noite): o soldado acordado com o menor número
  leads() { if (!this.on) return true; for (const m of this.mates.values()) if (m.id < this.room.id && m.s && !m.asleep && !m.other && (m.level === this.player.level)) return false; return true; }
  // tem um amigo de número menor perto deste lugar? (é o aparelho dele que chama os aliens das missões)
  senior(x, z, r) { if (!this.on) return null; for (const m of this.mates.values()) if (m.id < this.room.id && this.around(m, x, z, r)) return m; return null; }
  around(m, x, z, r) { return !!m.s && !m.asleep && !m.other && m.level === null && Math.hypot(m.p.x - x, m.p.z - z) < r; }
  helpers(x, z, r) { let n = 0; if (this.on) for (const m of this.mates.values()) if (this.around(m, x, z, r)) n++; return n; }
  // o ataque a um refúgio é um só para a sala: quem comanda conta aos outros como ele está
  sendRaid(q) { this.ev(E.RAID, 0, q.k, q.st, q.wave, q.n, q.alive, r1(q.t), q.main ? 1 : 0, ...q.down.slice(0, 24)); }
  sendLift(i) { this.ev(E.LIFT, 0, i); }
  hear(m, r, kind) { const n = { x: m.p.x, y: m.p.y, z: m.p.z, r, kind, src: null, mate: m, t: G.time }; this.heard = this.heard || []; this.heard.push(n); }
  shot(at) { if (this.shotF !== this.frame) { this.shotF = this.frame; this.n.shot++; } this.hitAt.copy(at); this.dirty = true; }
  // ---------- mandar ----------
  sendHit(a, dmg, o) {
    const from = o.from || this.player.p, key = a.net.id + '|' + (o.part || 'body') + '|' + (o.kind || ''); const h = this.hits.get(key);
    if (h) { h[3] = r1(h[3] + dmg); h[9] = Math.max(h[9], o.knock || 0); return; }
    const e = [E.HIT, a.net.owner, a.net.id, r1(dmg), Math.max(0, PARTS.indexOf(o.part)), Math.max(0, KINDS.indexOf(o.kind)), ...xyz(from), r1(o.knock || 0), o.heavy ? 1 : 0, ...xyz(o.point || a.p)]; this.hits.set(key, e); if (this.on) this.evs.push(e);
  }
  sendTake(a) { this.ev(E.TAKE, a.net.owner, a.net.id); }
  sendStun(a, t, emp) { this.ev(E.STUN, a.net.owner, a.net.id, r1(t), emp ? 1 : 0); }
  sendKill(a, o) { this.ev(E.KILL, 0, this.idOf(a), SP.indexOf(a.species), o.silent ? 1 : 0, r1(a.p.x), r1(a.p.y), r1(a.p.z), o.mate ? o.mate.id : this.room.id); }
  sendProj(o) { if (!this.on || this.alone) return; const c = typeof o.color === 'number' ? o.color : new THREE.Color(o.color || 0x55ffcc).getHex(); this.ev(E.PROJ, 0, c, r2(o.pos.x), r2(o.pos.y), r2(o.pos.z), r2(o.vel.x), r2(o.vel.y), r2(o.vel.z), r1(o.dmg), r2(o.size || 0.2), num(o.grav), r1(o.life || 3), o.acid ? 1 : 0, num(o.dps), num(o.explode), this.whoSp(o.who), ...fxNum(o.effect), o.owner === 'player' ? 1 : 0); }
  whoSp(w) { for (let i = 0; i < SP.length; i++) if (SPECIES[SP[i]].who === w) return i + 1; return 0; }
  sendThrow(id, pos, vel) { this.ev(E.THROW, 0, THROWS.indexOf(id), r2(pos.x), r2(pos.y), r2(pos.z), r2(vel.x), r2(vel.y), r2(vel.z)); }
  sendGas(pos, sp) { this.ev(E.GAS, 0, r1(pos.x), r1(pos.y), r1(pos.z), SP.indexOf(sp) + 1); }
  signal(n) { if (this.sigT && now() - this.sigT < 1.2) return; this.sigT = now(); this.ev(E.SIGNAL, 0, n); Bus.notify('Você: ' + SIGNALS[n], 'ok'); }
  revive(m) { this.ev(E.REVIVE, m.id); m.reviveT = now(); Bus.notify('Você levantou ' + m.name + '!', 'ok'); Audio.play('objective'); }
  idOf(a) { if (a.net) return a.net.id; if (a.group.nid) return a.group.nid * 20 + a.idx; return a.tid ||= this.room.id * 1e6 + (++this.tmpN % 1e6); }
  pack() {
    const P = this.player, A = P.anim, n = this.n, V = this.vehicles, v = V.driven(), e = P.inv.equip, w = P.gunMesh ? e[P.curSlot] : null;
    const I = (l, id) => (id ? l.indexOf(id) + 1 : 0), y = P.model.root.position.y;
    const f = (P.crouch ? F.crouch : 0) | (P.sprint ? F.sprint : 0) | (P.onGround ? F.ground : 0) | (P.aim > 0.5 ? F.aim : 0) | (P.dead ? F.dead : 0) | (A.block ? F.block : 0) | (P.light ? F.light : 0) | (P.away ? F.away : 0) | (P.slide ? F.slide : 0) | (A.reload > 0 ? F.reload : 0) | (P.tired ? F.tired : 0) | (A.heal > 0 ? F.heal : 0) | (P.under ? F.under : 0) | (A.work > 0 ? F.work : 0) | (P.carry || P.fishT > 0 || A.talk ? F.noGun : 0);
    return fin([this.version, Math.max(0, LEVELS.indexOf(P.level || null)), r2(P.p.x), r2(y), r2(P.p.z), r2(P.yaw), r2(P.bodyYaw), r2(P.pitch || 0), Math.max(0, MODES.indexOf(P.mode)), f, r1(P.speedNow || 0), w ? I(WID, w.id) : 0, w ? w.r || 0 : 0, I(ARMOR, e.body?.id), I(ARMOR, e.head?.id), I(ARMOR, e.legs?.id), P.toolShown() || (P.toolQuick() ? P.toolId : null) ? I(TOOLS, P.toolId) : 0, 0, Math.max(0, Math.round(P.hp / P.maxHp * 100)), v ? V.list.indexOf(v) : -1, v ? r1(v.v) : 0, v ? r2(v.steer || 0) : 0, v ? r2(v.lean || 0) : 0, r2(this.sky.time), r2(clamp(P.vis ?? 1, 0.1, 3)), n.shot, r1(this.hitAt.x), r1(this.hitAt.y), r1(this.hitAt.z), n.punch, Math.max(0, STYLES.indexOf(A.punchStyle)), n.kick ? 2 : num(A.punchSide, 1), n.thr, n.roll, P.roll ? (P.roll.side === 'flip' ? 2 : num(P.roll.side)) : 0, n.hurt, 0, 0]);
  }
  // conta golpes, rolamentos e pancadas olhando a animação do soldado
  watch() {
    const P = this.player, A = P.anim, q = this.prev, n = this.n; const up = (k, v) => { const r = v > 0 && (!(q[k] > 0) || v < q[k]); q[k] = v; return r; };
    if (up('punch', A.punch)) { n.punch++; n.kick = 0; this.dirty = true; } if (up('kick', A.kick)) { n.punch++; n.kick = 1; this.dirty = true; } if (up('thr', A.throwT)) { n.thr++; this.dirty = true; } if (P.roll && P.roll !== q.roll) { n.roll++; this.dirty = true; } q.roll = P.roll; if (P.hp < (q.hp ?? 100) - 1.5) n.hurt++; q.hp = P.hp;
  }
  rows() {
    const P = this.player, out = []; if (!this.near.length && !this.nearAny) return out;
    for (const a of this.aliens.list) {
      if (!a.alive || a.net || a.remove || (a.level || null) !== (P.level || null)) continue; let ok = false; for (const m of this.near) if (Math.hypot(m.p.x - a.p.x, m.p.z - a.p.z) < GROUP_R) { ok = true; break; } if (!ok) continue;
      const tg = a.state === 'alert' ? (a.tgt === P ? this.room.id : a.tgt && a.tgt.remote ? a.tgt.id : 0) : 0;
      out.push(fin([this.idOf(a), SP.indexOf(a.species), r2(a.p.x), r2(a.p.y), r2(a.p.z), r2(a.yaw), Math.max(0, STATES.indexOf(a.state)), a.act ? ACTS.indexOf(a.act) + 1 : 0, r2(a.actT || 0), Math.round(a.hp), r1(Math.max(0, a.stun)), a.x ? XK.indexOf(a.x.k) + 1 : 0, a.x ? r2(a.x.t) : 0, tg, r2(a.aw), a.bossN || 0]));
      if (out.length >= 60) break;
    }
    return out;
  }
  flush(dt) {
    this.sendT -= dt; if (!this.on) { this.evs.length = 0; this.hits.clear(); return; } if (this.alone) { this.evs.length = 0; this.hits.clear(); if (this.sendT <= 0) { this.sendT = 20; this.room.send([this.pack(), [], []]); } return; }
    const urgent = this.evs.length || this.dirty; if (this.sendT > (urgent ? 0.03 : 0)) return;
    const p = this.pack(), rows = this.rows(); const key = p.slice(1, 23).join() + p.slice(25).join(); const still = key === this.last;
    if (still && !rows.length && !urgent && this.stillT < 1) { this.stillT += 0.125; this.sendT = 0.125; return; }
    if (!this.room.send([p, rows, this.evs.splice(0)])) return; this.hits.clear(); this.dirty = false; this.last = key; this.stillT = 0;
    this.sendT = !this.near.length ? 0.6 : rows.length && still ? 0.18 : 0.13; // longe ou em outro lugar: manda bem menos
  }
  // ---------- receber ----------
  receive(id, d) {
    let m = this.mates.get(id); const pl = this.room.players.get(id); if (!pl) return; if (!m) { m = new Mate(this, id, pl.name); this.mates.set(id, m); }
    const [s, rows, evs] = d; if (Array.isArray(s) && s.length) { const first = !m.s; m.state(s); if (m.other) { if (!m.told) { m.told = true; Bus.notify(m.name + ' está com outra versão do jogo. Recarreguem a página, os dois.', 'warn'); } return; } if (first) this.last = ''; } if (m.other || !m.s) return;
    if (Array.isArray(rows)) this.onRows(m, rows); if (Array.isArray(evs)) for (const e of evs) if (Array.isArray(e) && e.every((v) => typeof v === 'number') && (!e[1] || e[1] === this.room.id)) this.onEvent(m, e);
  }
  groupOf(id) { if (!this.byNid) { this.byNid = new Map(); for (const g of this.aliens.groups) if (g.nid) this.byNid.set(g.nid, g); } return id < 1e6 ? this.byNid.get(Math.floor(id / 20)) : null; }
  find(id) { for (const a of this.aliens.list) if (a.alive && !a.remove && (a.net ? a.net.id === id : a.tid === id || (a.group.nid && a.group.nid * 20 + a.idx === id))) return a; return null; }
  // este grupo já está sendo controlado por um amigo?
  holds(g) { return !!g.nid && now() - (g.remT || -99) < 2.6; }
  onRows(m, rows) {
    const A = this.aliens, P = this.player, t = now(); if (m.level !== P.level) return; const idx = new Map(); for (const a of A.list) if (a.alive && !a.remove) idx.set(this.idOf(a), a);
    for (const r of rows) {
      if (!Array.isArray(r) || r.length < 15 || !r.every((v) => typeof v === 'number')) continue; const id = r[0], sp = SP[r[1]]; if (!sp) continue; const g = this.groupOf(id); let a = idx.get(id);
      if (id < 1e6 && !g) continue;
      if (a && !a.net) { if (m.id > this.room.id) continue; g.active = false; for (const b of A.list) if (b.group === g && b.alive && !b.net) this.puppetize(b, m.id, t); } // os dois controlavam: fica com quem tem o menor número
      if (a && a.net && a.net.owner !== m.id && a.net.owner && a.net.owner < m.id && t - a.net.t < 1.5) continue;
      if (g) g.remT = t;
      if (!a) {
        if (Math.hypot(r[2] - P.p.x, r[4] - P.p.z) > SHOW_R || this.spawned >= 2 || A.list.length > 44) continue; this.spawned++;
        const ix = g ? id % 20 : 0, gr = g || { id: 'r' + id, temp: true, members: [{ alive: true }], x: r[2], z: r[4], y: r[3], r: 6, level: P.level, species: [sp] }; if (g && !g.members[ix]) continue; g && (g.members[ix].alive = true);
        a = A.spawn(sp, r[2], r[4], gr, ix); a.p.set(r[2], r[3], r[4]); a.yaw = r[5]; if (BOSSES[r[15] - 1]) { const o = BOSSES[r[15] - 1]; A.makeBoss(a, o); a.maxHp = Math.max(a.maxHp, r[9]); if (this.met !== o.name || t - this.metT > 60) { Bus.banner(o.name, o.sub || 'Um chefe apareceu'); Audio.play('roar', { pos: a.p }); } this.met = o.name; this.metT = t; } this.puppetize(a, m.id, t); a.net.id = id;
      }
      const n = a.net, gap = clamp(t - n.t, 0.05, 0.6); n.owner = m.id; n.vx = clamp((r[2] - n.x) / gap, -30, 30); n.vy = clamp((r[3] - n.y) / gap, -20, 20); n.vz = clamp((r[4] - n.z) / gap, -30, 30); n.x = r[2]; n.y = r[3]; n.z = r[4]; n.yaw = r[5]; n.t = t;
      const st = STATES[r[6]] || 'patrol'; if (st === 'alert' && a.state !== 'alert') { a.pop = 0.4; Audio.play('alienVoice', { kind: a.species, pos: a.p }); } a.state = st; a.aw = r[14];
      const act = ACTS[r[7] - 1] || null; if (act !== a.act) { a.act = act; a.actT = r[8]; if (act === 'slam' || act === 'charge') Audio.play('roar', { pos: a.p }); } else if (Math.abs(a.actT - r[8]) > 0.3) a.actT = r[8];
      a.hp = r[9]; a.stun = r[10]; const xk = XK[r[11] - 1]; if (!xk) a.x = null; else if (!a.x || a.x.k !== xk) a.x = { k: xk, t: r[12], dur: XDUR[r[11] - 1], air: true }; n.tg = r[13];
    }
  }
  puppetize(a, owner, t) { const id = this.idOf(a); a.net = { id, owner, t, x: a.p.x, y: a.p.y, z: a.p.z, vx: 0, vy: 0, vz: 0, yaw: a.yaw, tg: 0 }; if (a.act === 'squeeze') this.aliens.releaseGrab(a); a.act = null; a.x = null; a.leap = null; a.path = null; }
  // boneco de alien: copia o que o aparelho do amigo mandou. false = pode sumir
  puppet(a, dt) {
    const n = a.net, age = now() - n.t, P = this.player; a.t += dt; a.hitT = Math.max(0, a.hitT - dt); a.pop = Math.max(0, a.pop - dt); a.reveal = Math.max(0, a.reveal - dt); a.stun = Math.max(0, a.stun - dt); if (a.B.shieldMat) a.B.shieldMat.opacity = Math.max(0, a.B.shieldMat.opacity - dt * 1.5);
    if ((a.level || null) !== (P.level || null)) return false; const far = Math.hypot(a.p.x - P.p.x, a.p.z - P.p.z);
    if (age > (this.on ? 2.4 : 0.2)) { // o dono parou de mandar (saiu, dormiu ou foi embora): eu assumo os aliens que são da cidade
      if (!a.group.nid || far > 170) return false; a.net = null; a.group.active = true; a.group.remT = -99; a.act = null; a.x = null; a.cd = 1; a.seenT = 0; a.path = null; if (a.hp <= 0) a.hp = 1; a.home = { x: a.group.x, z: a.group.z }; return true;
    }
    if (far > SHOW_R + 25) return false;
    const e = Math.min(age, 0.25), tx = n.x + n.vx * e, ty = n.y + n.vy * e, tz = n.z + n.vz * e; if (Math.hypot(tx - a.p.x, tz - a.p.z) > 12) a.p.set(tx, ty, tz); const ox = a.p.x, oz = a.p.z;
    a.p.x = damp(a.p.x, tx, 11, dt); a.p.y = damp(a.p.y, ty, 13, dt); a.p.z = damp(a.p.z, tz, 11, dt); a.yaw = dampAngle(a.yaw, n.yaw, 10, dt); a.vel.set((a.p.x - ox) / dt, 0, (a.p.z - oz) / dt); a.speedNow = damp(a.speedNow || 0, Math.min(16, Math.hypot(a.vel.x, a.vel.z)), 10, dt);
    if (a.act && a.act !== 'claws') a.actT = Math.max(0.01, a.actT - dt); else if (a.act) a.actT += dt; if (a.x) { a.x.t += dt; if (a.x.t >= a.x.dur) a.x = null; }
    if (a.act === 'flame' && far < 90) { const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw); this.aliens.flameFX(new THREE.Vector3(a.p.x + fx * 0.9, a.p.y + a.def.height * 0.7, a.p.z + fz * 0.9), fx, fz); }
    if (a.act === 'laser') { const T = n.tg === this.room.id ? P : this.mates.get(n.tg); if (T) this.fx.tracer(V3(a.p.x, a.p.y, a.p.z), V3(T.p.x, T.p.y + 1.2, T.p.z), 0xff2a20, a.actT < 0.06 ? 0.12 : 0.012, 0.03, 0); }
    return true;
  }
  onEvent(m, e) {
    const P = this.player, A = this.aliens, C = this.combat, same = m.level === P.level;
    switch (e[0]) {
      case E.HURT: { if (P.dead) return; const sp = SPECIES[SP[e[3] - 1]], from = V3(e[4], e[5], e[6]), am = clamp(e[2], 0, 160); P.damage(am, { from, who: sp ? sp.who : 'um alien', melee: !!e[7], effect: fxObj(e, 8) }); if (e[7]) { Audio.play('hitFlesh', { pos: P.p }); if (am > 22) { const dx = P.p.x - from.x, dz = P.p.z - from.z, L = Math.hypot(dx, dz) || 1; P.vel.x += dx / L * 6; P.vel.z += dz / L * 6; P.vel.y = Math.max(P.vel.y, 3); P.onGround = false; } } break; }
      case E.HIT: { const a = this.find(e[2]); if (!a || a.net) return; const h = A.damage(a, clamp(e[3], 0, 2500), { part: PARTS[e[4]] || 'body', kind: KINDS[e[5]] || 'bullet', from: V3(e[6], e[7], e[8]), knock: clamp(e[9], 0, 16) || undefined, heavy: !!e[10], point: V3(e[11], e[12], e[13]), mate: m }); if (h && h.kill && a.p.distanceTo(P.p) < 60) this.killMsg(m, a); break; }
      case E.TAKE: { const a = this.find(e[2]); if (a && !a.net) { a.hp = 0; A.kill(a, { silent: true, from: m.p, mate: m }); } break; }
      case E.STUN: { const a = this.find(e[2]); if (a && !a.net) A.stun(a, clamp(e[3], 0, 6), !!e[4]); break; }
      case E.KILL: { const id = e[2], g = this.groupOf(id), a = this.find(id); if (a && a.net) { A.kill(a, { silent: !!e[4], net: true }); if (e[8] === m.id && a.p.distanceTo(P.p) < 60) this.killMsg(m, a); } else if (g && !a) { const ix = id % 20; if (g.members[ix]) { g.members[ix].alive = false; A.dead.add(g.id + ':' + ix); } } break; }
      case E.PROJ: { if (!same || V3(e[3], e[4], e[5]).distanceTo(P.p) > 200) return; const sp = SPECIES[SP[e[16] - 1]]; C.spawnProjectile({ net: true, owner: e[22] ? 'mate' : 'alien', color: e[2], pos: V3(e[3], e[4], e[5]), vel: V3(e[6], e[7], e[8]), dmg: clamp(e[9], 0, 200), size: clamp(e[10], 0.03, 1), grav: e[11], life: clamp(e[12], 0.2, 6), acid: !!e[13], dps: clamp(e[14], 0, 30), explode: clamp(e[15], 0, 12), who: sp ? sp.who : 'um tiro alienígena', effect: fxObj(e, 17) }); if (e[22]) { m.anim.recoil = 1; const w = WEAPONS[WID[m.s[11] - 1]]; if (w) Audio.play(w.sound, { pos: m.p }); this.hear(m, w ? w.noise : 40, 'tiro'); } else Audio.play('spit', { pos: V3(e[3], e[4], e[5]), vol: 0.5 }); break; }
      case E.THROW: if (same && THROWS[e[2]]) C.mateThrow(THROWS[e[2]], V3(e[3], e[4], e[5]), V3(clamp(e[6], -30, 30), clamp(e[7], -30, 30), clamp(e[8], -30, 30))); break;
      case E.GAS: { const sp = SPECIES[SP[e[5] - 1]]; if (same && sp) { A.gas(V3(e[2], e[3], e[4]), sp.who); Audio.play('spit', { pos: V3(e[2], e[3], e[4]) }); } break; }
      case E.SIGNAL: if (SIGNALS[e[2]]) { m.sig = SIGNALS[e[2]]; m.sigT = now(); Bus.notify(m.name + ': ' + m.sig, 'ok'); Audio.play('beep', { vol: 0.5 }); } break;
      case E.REVIVE: if (P.dead) { this.respawn(P.p.x, P.p.y, P.p.z, P.level, 45); Bus.notify(m.name + ' levantou você!', 'ok'); } break;
      case E.GEN: if (this.ship.gens && this.ship.gens[e[2]]) { this.remoteGen = true; try { this.ship.damageGenerator(e[2], clamp(e[3], 0, 2000)); } finally { this.remoteGen = false; } } break;
      case E.RAID: this.war?.onRemote(m, { k: e[2], st: e[3], wave: e[4], n: e[5], alive: e[6], t: e[7], main: !!e[8], down: e.slice(9, 33) }); break;
      case E.LIFT: this.war?.onLifted(m, e[2]); break;
      default:
    }
  }
  killMsg(m, a) { Bus.notify(m.name + ' derrotou ' + a.def.who.replace(/^.*\b(uma? )/, '$1'), 'ok'); }
  // voltar para a luta: perto de um amigo que esteja de pé, ou no acampamento
  comeBack() {
    const m = [...this.mates.values()].find((x) => x.s && !x.dead && !x.asleep && !x.other && x.level === null && (x.mode === 'walk' || x.mode === 'drive')); if (m) return this.besides(m, 60); const c = this.plan.special.camp; this.respawn(c.x + 2, 0.2, c.z + 7, null, 70);
  }
  besides(m, hp) {
    let x = m.p.x + 1.6, z = m.p.z + 1.6, y = m.p.y; if (y < 1.2) for (let k = 0; k < 10; k++) { const a = k * 2.4, r = 1.8 + k * 0.5, px = m.p.x + Math.cos(a) * r, pz = m.p.z + Math.sin(a) * r; if (this.world.nav.isFree(px, pz)) { x = px; z = pz; y = this.world.groundBase(px, pz); break; } }
    else { x = m.p.x + 0.7; z = m.p.z; } this.respawn(x, y + 0.1, z, null, hp);
  }
  // ir até o amigo (menu "Jogar com amigos")
  canGo(m) { const P = this.player; return m.s && !m.asleep && !m.other && m.level === null && m.mode !== 'swim' && m.mode !== 'para' && !P.dead && !['ship', 'espaco', 'naveaberta'].includes(P.level) && P.mode === 'walk'; }
  goTo(m) { if (!this.canGo(m)) return false; const was = this.player.level; this.fade(() => { this.besides(m, 0); if (was === 'basement') Bus.event('portal', { id: 'porao_sair' }); this.npcs.teleportParty(this.player); Bus.notify('Você chegou perto de ' + m.name, 'ok'); }); return true; }
  // ---------- a cada quadro ----------
  update(dt) {
    const P = this.player, t = now(), slept = t - this.lastFrame > 2.4; this.lastFrame = t; this.frame = (this.frame || 0) + 1; this.spawned = 0;
    if (slept && this.on) for (const a of this.aliens.list) if (a.alive && !a.net && a.group.nid && this.mates.size) { a.group.active = false; this.puppetize(a, 0, t); } // a aba dormiu: antes de mandar, espera para ver se um amigo já assumiu
    this.near.length = 0; let hour = null, low = this.room.id;
    for (const m of this.mates.values()) { m.update(dt); if (!m.s || m.other || m.asleep || m.level !== P.level || m.level === 'espaco') continue; if (Math.hypot(m.p.x - P.p.x, m.p.z - P.p.z) < 420) this.near.push(m); }
    for (const m of this.mates.values()) if (m.s && !m.other && !m.asleep && m.id < low) { low = m.id; hour = m.s[23]; }
    if (this.on && hour !== null) { let d = hour - this.sky.time; if (d > 12) d -= 24; if (d < -12) d += 24; if (Math.abs(d) > 0.04) this.sky.time = (this.sky.time + d * Math.min(1, dt * (Math.abs(d) > 1 ? 2 : 0.6)) + 24) % 24; } // a hora do dia é a mesma para todos
    if (this.heard && this.heard.length) { for (const n of this.heard) G.noises.push(n); this.heard.length = 0; }
    this.watch(); this.flush(dt); this.marks(dt);
  }
  // nomes em cima dos amigos e a lista com a vida de cada um
  marks(dt) {
    const P = this.player, cam = this.camera, W = innerWidth, H = innerHeight, v = this._v ||= new THREE.Vector3(), t = now();
    for (const m of this.mates.values()) { if (!m.model || !m.model.root.visible) continue; const d = m.p.distanceTo(P.p); v.set(m.p.x, m.p.y + (m.dead ? 0.9 : m.mode === 'swim' ? 2.3 : m.crouch ? 1.75 : 2.15), m.p.z).project(cam); const T = m.tag; if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) { T.style.display = 'none'; continue; }
      const sig = m.sig && t - m.sigT < 4 ? m.sig : ''; const txt = (sig ? sig + ' ' : '') + m.name + (m.dead ? ' (caído)' : m.away ? ' (pausa)' : '') + (d > 12 ? ' · ' + Math.round(d) + ' m' : ''); if (T._t !== txt) { T._t = txt; T.textContent = txt; } T.style.display = ''; T.style.transform = `translate(${(v.x * 0.5 + 0.5) * W}px,${(-v.y * 0.5 + 0.5) * H}px) translate(-50%,-100%)`; }
    this.lt = (this.lt || 0) - dt; if (this.lt > 0) return; this.lt = 0.4; const L = this.list, rows = []; if (this.room.state !== 'off') { if (this.room.state !== 'on') rows.push(['Voltando para a sala…', null, '#ffd23f']); else { rows.push(['Sala ' + this.room.code, null, '#d9d2c0']); for (const p of this.room.players.values()) { if (p.id === this.room.id) continue; const m = this.mates.get(p.id); rows.push([p.name + (!m || !m.s ? ' · entrando' : m.other ? ' · outra versão' : m.dead ? ' · caído' : m.asleep ? ' · fora' : m.level !== P.level ? ' · em outro lugar' : ''), m && m.s ? m.hp : 0, m ? m.color : '#aaa']); } } }
    const key = JSON.stringify(rows); if (key === this.lk) return; this.lk = key; L.textContent = ''; for (const [a, hp, c] of rows) { const r = document.createElement('div'), n = document.createElement('span'); n.textContent = a; n.style.color = c; r.append(n); if (hp !== null) { const b = document.createElement('i'), q = document.createElement('u'); q.style.width = clamp(hp, 0, 100) + '%'; q.style.background = hp < 30 ? '#ff5a4f' : c; b.append(q); r.append(b); } L.append(r); }
  }
  // tem algum amigo nesse lugar? (dentro da nave os aliens de quem chegou primeiro valem para todos)
  at(level) { if (!this.on) return false; for (const m of this.mates.values()) if (m.s && !m.asleep && !m.other && m.level === level) return true; return false; }
  // amigo caído perto: segurar [E] levanta
  fallen(P) { for (const m of this.near) if (m.dead && m.deadT > 0.8 && now() - (m.reviveT || -9) > 4 && m.p.distanceTo(P.p) < 2.6) return m; return null; }
}
