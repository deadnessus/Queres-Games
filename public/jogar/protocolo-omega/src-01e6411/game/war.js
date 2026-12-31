// A guerra na cidade: os aliens atacam os refugiados, e eles lutam, fogem, se escondem e pedem ajuda.
// Também cuida dos ataques aos refúgios, dos pedidos de socorro na rua, das cápsulas e do que cai do céu.
import * as THREE from 'three';
import { G, Bus } from './ctx.js';
import { Audio } from '../core/audio.js';
import { clamp, dampAngle, RNG } from '../core/utils.js';
import { REFUGES, inRefuge, MAP } from '../world/layout.js';
import { CAMP_SPOTS, NPC_DEF } from './npcs.js';
import { itemDef } from './items.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const LINES = {
  fear: ['Corre!', 'Eles estão aqui!', 'Me ajuda!', 'Se esconde!', 'Ai, não, não, não!'],
  fight: ['Vem, bicho feio!', 'Eu cubro esse lado!', 'Aqui vocês não entram!', 'Atirando!', 'Tem mais um ali!'],
  ouch: ['Ai!', 'Me acertou!', 'Socorro!'],
  help: ['Aqui! Me ajuda!', 'Não consigo levantar...', 'Minha perna!', 'Soldado! Aqui!'],
  thanks: ['Obrigado! Achei que era o meu fim.', 'Você salvou a minha vida!', 'Valeu, soldado! Já estou de pé.', 'Eu te devo uma!'],
  win: ['Conseguimos!', 'Eles fugiram!', 'Viva o soldado!', 'Acabou! Acabou!'],
  rise: ['Ufa... já consigo andar.', 'Foi só um susto.'],
};
const CIV_NAMES = [['Renata', 1], ['Osvaldo', 0], ['Tainá', 1], ['Cláudio', 0], ['Neide', 1], ['Gil', 0], ['Mirela', 1], ['Rui', 0], ['Nelson', 0], ['Clarice', 1], ['Ivo', 0]]; // os três últimos são da caravana
const CIV_ROLE = ['professora', 'padeiro', 'motorista de ônibus', 'eletricista', 'costureira', 'carteiro', 'estudante', 'jardineiro', 'marceneiro', 'violinista', 'pescador'];
const SKINS = [[0.85, 0.66, 0.54], [0.6, 0.42, 0.32], [0.42, 0.28, 0.2], [0.7, 0.52, 0.4], [0.34, 0.23, 0.17]];
const GUN = { pistol: { d: 7, cd: 0.8 }, rifle: { d: 8, cd: 0.6 }, shotgun: { d: 20, cd: 1.6 } };
// ondas dos ataques, por força
const WAVES = [
  [['rastejador', 'rastejador', 'rastejador'], ['rastejador', 'rastejador', 'cuspidor', 'rastejador'], ['sentinela', 'rastejador', 'rastejador', 'cuspidor']],
  [['rastejador', 'rastejador', 'retalhador', 'rastejador'], ['sentinela', 'sentinela', 'ferrao', 'ferrao'], ['ceifador', 'rastejador', 'rastejador', 'cuspidor', 'sentinela']],
  [['retalhador', 'retalhador', 'rastejador', 'rastejador'], ['incendiario', 'criogenico', 'sentinela', 'ferrao', 'ferrao'], ['colosso', 'ceifador', 'peconhento', 'rastejador', 'rastejador']],
];
const NAMED = Object.keys(NPC_DEF); // refugiados com nome: a mesma ordem em todos os aparelhos
const clock = () => performance.now() / 1000;
const _a = new THREE.Vector3(), _b = new THREE.Vector3();

export class War {
  constructor(c) {
    this.c = c; this.npcs = c.npcs; this.aliens = c.aliens; this.fx = c.fx; this.world = c.world; this.combat = c.combat; this.rng = new RNG(907);
    this.npcs.war = this; this.npcs.victims = []; this.posts = []; this.pods = []; this.strikes = []; this.crates = []; this.timers = []; this.raid = null; this.rescue = null;
    this.vT = 0; this.raidT = 260; this.resT = 50; this.crateT = 420; this.talkT = 25; this.civs = new Map();
    this.build();
  }
  get F() { return this.c.missions.flags; }
  get P() { return this.c.player; }
  online() { const c = this.c.missions?.c.coop; return !!(c && c.on); }
  // só um aparelho da sala comanda os ataques (os aliens são os mesmos para todos)
  leads() { const c = this.c.missions?.c.coop; return !c || !c.on || c.leads(); }
  later(t, f) { this.timers.push({ t, f }); }
  say(n, t, d = 2.8) { n.say = t; n.sayT = d; n.talkT = Math.min(d, 2); }
  // ---------- modelos (feitos uma vez e reaproveitados) ----------
  build() {
    const dark = this.world.M.plain, glow = this.glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.6, 2.2), fog: true });
    const paint = (g, c, v = 0.1) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 1 + (Math.sin(i * 12.9898) * 43758.5 % 1) * v; a[i * 3] = c[0] * k; a[i * 3 + 1] = c[1] * k; a[i * 3 + 2] = c[2] * k; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
    // cápsula alienígena: casca de chitina que se abre em 5 pétalas
    const N = 5, w = Math.PI * 2 / N; const shell = (r, t0, t1, ph, len) => { const g = new THREE.SphereGeometry(r, 9, 9, ph, len, t0, t1 - t0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), k = 1 + 0.05 * Math.sin(y * 9 + a * 5) + 0.05 * Math.abs(Math.sin(a * N / 2 * 2)); p.setXYZ(i, x * k, y * 1.45, z * k); } g.computeVertexNormals(); return g; };
    this.podG = { base: paint(shell(1.12, Math.PI * 0.5, Math.PI, 0, Math.PI * 2), [0.09, 0.08, 0.11], 0.5), petal: paint(shell(1.12, 0.02, Math.PI * 0.52, -w / 2 + 0.03, w - 0.06), [0.12, 0.1, 0.15], 0.5), core: new THREE.SphereGeometry(0.98, 18, 14) }; this.podG.core.scale(1, 1.32, 1); this.podG.petal.translate(0, 0, 0);
    this.podM = dark; this.podPool = []; for (let k = 0; k < 6; k++) this.podPool.push(this.makePod(N, w));
    // raio da nave-mãe
    this.beamM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.7, 3.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.3, 260, 20, 1, true), this.beamM); this.beam.geometry.translate(0, 130, 0); this.beam.visible = false; this.beam.frustumCulled = false; this.c.scene.add(this.beam);
    this.aimM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.4, 1.8), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }); this.aim = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48), this.aimM); this.aim.rotation.x = -Math.PI / 2; this.aim.visible = false; this.c.scene.add(this.aim);
    // caixa de ajuda com paraquedas
    this.crateG = paint(new THREE.BoxGeometry(1.5, 1.05, 1.05), [0.3, 0.33, 0.24], 0.08); this.bandG = paint(new THREE.BoxGeometry(1.54, 0.12, 1.09), [0.85, 0.42, 0.08], 0.05);
    const ch = new THREE.SphereGeometry(2.6, 20, 7, 0, Math.PI * 2, 0, Math.PI * 0.42), cp = ch.attributes.position; for (let i = 0; i < cp.count; i++) { const a = Math.atan2(cp.getZ(i), cp.getX(i)); cp.setY(i, cp.getY(i) * 0.8 - Math.abs(Math.sin(a * 6)) * 0.18 * (1 - cp.getY(i) / 2.6)); } ch.computeVertexNormals(); this.chuteG = paint(ch, [0.82, 0.4, 0.12], 0.06); this.clothM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
    this.crateObj = this.makeCrate(); this.crateObj.visible = false;
  }
  makePod(N, w) {
    const g = new THREE.Group(); const add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = m !== this.glow; return o; };
    const base = add(this.podG.base, this.podM), core = add(this.podG.core, this.glow); g.add(base, core); const pet = [];
    for (let k = 0; k < N; k++) { const a = k * w; const piv = new THREE.Group(); piv.rotation.y = -a; const h = new THREE.Group(); h.position.set(1.08, 0, 0); const m = add(this.podG.petal, this.podM); m.position.set(-1.08, 0, 0); h.add(m); piv.add(h); g.add(piv); pet.push(h); }
    // a pétala nasce virada para +X (fase 0 da esfera aponta para -X no three: gira meia volta)
    for (const p of pet) p.children[0].rotation.y = Math.PI, p.children[0].position.x = -1.08;
    g.visible = false; this.c.scene.add(g); return { g, core, pet, busy: false };
  }
  makeCrate() { const g = new THREE.Group(); const a = new THREE.Mesh(this.crateG, this.podM), b = new THREE.Mesh(this.bandG, this.podM); a.position.y = b.position.y = 0.53; a.castShadow = true; const s = new THREE.Mesh(this.chuteG, this.clothM); s.position.y = 5.2; s.castShadow = true; g.add(a, b, s); g.userData.chute = s; this.c.scene.add(g); return g; }
  // ---------- quem os aliens podem caçar ----------
  refresh(P) {
    const L = this.npcs.victims; L.length = 0;
    for (const n of this.npcs.list) if (n.present && !n.spec && !n.hostile && n.loc !== 'party' && !n.def.child && (!n.def.safe || n.victim) && !n.away && (n.level || null) === (P.level || null) && n.mode !== 'ko' && n.mode !== 'hurt' && n.p.distanceTo(P.p) < 110) L.push(n);
    for (const p of this.posts) if (p.hp > 0 && (p.level || null) === (P.level || null)) L.push(p);
  }
  spot(n) {
    if (n.postAt) return n.postAt; if (n.loc === 'camp') { const s = CAMP_SPOTS[(n.campSpot || 0) % CAMP_SPOTS.length]; return { x: this.npcs.camp.x + s[0], z: this.npcs.camp.z + s[1], yaw: n.home.yaw }; }
    return n.home;
  }
  threat(n) {
    const gun = !!this.npcs.weapon(n), R = gun ? 34 : 21; let b = null, bd = R;
    for (const a of this.aliens.list) {
      if (!a.alive || a.remove || (a.level || null) !== (n.level || null)) continue; const d = a.p.distanceTo(n.p); if (d >= bd) continue;
      if (a.state === 'alert' ? (a.prey || d < 18) : d < 8) { bd = d; b = a; }
    }
    n.thD = bd; return b;
  }
  // ---------- o que cada refugiado faz ----------
  npc(n, dt, P, near) {
    if (n.cheer > 0) n.cheer -= dt;
    if (n.mode === 'hurt') {
      n.speed = 0; n.vel.set(0, 0, 0); n.hurtT -= dt; n.cower = false; n.cryT = (n.cryT ?? 1) - dt;
      if (n.cryT <= 0 && near) { n.cryT = 4 + Math.random() * 4; this.say(n, pick(LINES.help)); }
      if (n.hurtT <= 0) { this.rise(n); this.say(n, pick(LINES.rise)); } return;
    }
    if (n.mode !== 'idle') return;
    if (n.script) { n.script(n, dt, P); return; }
    if (!near) { if (n.war) this.settle(n, dt, true); return; }
    this.react(n, dt, P);
  }
  react(n, dt, P) {
    n.thT = (n.thT ?? Math.random() * 0.4) - dt; if (n.thT <= 0) { n.thT = 0.3 + Math.random() * 0.2; n.threat = this.aliens.list.length ? this.threat(n) : null; }
    const a = n.threat && n.threat.alive && !n.threat.remove ? n.threat : null; if (!a) { n.threat = null; n.calmT = (n.calmT || 0) + dt; } else n.calmT = 0;
    if (a) {
      const gun = !n.def.child && this.npcs.weapon(n); if (!n.war) { n.sitting = false; this.say(n, pick(gun ? LINES.fight : LINES.fear), 2); }
      n.war = gun ? 'fight' : 'flee'; if (gun) this.fight(n, a, dt); else this.flee(n, a, dt); return true;
    }
    if (n.hp < 100) n.hp = Math.min(100, n.hp + dt * 5); n.aiming = false;
    if (n.war) { n.cower = n.war === 'flee' && n.calmT < 2.5; if (n.calmT > 2.5) this.settle(n, dt); else { this.npcs.moveTo(n, n.p.x, n.p.z, 0, dt); } return true; }
    return false;
  }
  settle(n, dt, now) {
    const s = this.spot(n), d = Math.hypot(s.x - n.p.x, s.z - n.p.z);
    if (now || d < 0.7 || (n.backT = (n.backT || 0) + dt) > 25) { if (now || d >= 0.7) { n.p.set(s.x, s.y ?? this.world.groundBase(s.x, s.z), s.z); } n.war = null; n.cower = false; n.backT = 0; n.speed = 0; n.vel.set(0, 0, 0); n.sitting = !!s.sitting; n.path = null; return true; }
    this.npcs.moveTo(n, s.x, s.z, 2.6, dt); return false;
  }
  fight(n, a, dt) {
    const N = this.npcs, d = Math.max(0.1, a.p.distanceTo(n.p)), s = this.spot(n), hs = Math.hypot(s.x - n.p.x, s.z - n.p.z); n.cower = false;
    n.losT = (n.losT || 0) - dt; if (n.losT <= 0) { n.losT = 0.25; n.los = this.world.col.segmentClear({ x: n.p.x, y: n.p.y + 1.5, z: n.p.z }, { x: a.p.x, y: a.p.y + a.def.height * 0.6, z: a.p.z }); }
    let gx = n.p.x, gz = n.p.z, sp = 0;
    if (d < 5) { gx = n.p.x - (a.p.x - n.p.x) / d * 4; gz = n.p.z - (a.p.z - n.p.z) / d * 4; sp = 3; } else if (!n.los && hs < 16) { gx = a.p.x; gz = a.p.z; sp = 3.4; } else if (hs > 14) { gx = s.x; gz = s.z; sp = 3; }
    n.aiming = n.los && d < 34; N.moveTo(n, gx, gz, sp, dt, !n.aiming);
    if (n.aiming) { n.yaw = dampAngle(n.yaw, Math.atan2(-(a.p.x - n.p.x), -(a.p.z - n.p.z)), 9, dt); this.shoot(n, a, d, dt); }
  }
  shoot(n, a, d, dt) {
    n.cd = (n.cd || 0) - dt; if (n.cd > 0) return; const w = this.npcs.weapon(n), g = GUN[w] || GUN.pistol; n.cd = g.cd + Math.random() * 0.6;
    const hit = Math.random() < clamp(0.78 - d / 48, 0.2, 0.7); const from = n.gun ? n.gun.userData.muzzle.getWorldPosition(new THREE.Vector3()) : n.p.clone().setY(n.p.y + 1.4);
    const to = a.p.clone().setY(a.p.y + a.def.height * 0.6); if (!hit) to.add(new THREE.Vector3((Math.random() - 0.5) * 3.4, Math.random() * 2 - 0.8, (Math.random() - 0.5) * 3.4));
    this.fx.tracer(from, to, 0xffd890, 0.035, 0.07, 0); this.fx.muzzle(from, _a.copy(to).sub(from).normalize(), 0xffc070, 0.7);
    Audio.play(w === 'shotgun' ? 'shotgun' : w === 'pistol' ? 'pistol' : 'rifle', { pos: from, vol: 0.5 }); n.recoil = 1;
    if (hit && !a.net) this.aliens.damage(a, g.d * (w === 'shotgun' && d > 14 ? 0.4 : 1), { part: 'body', from: n.p, kind: 'bullet', point: to, npc: n });
  }
  // procura um canto longe dos aliens e se encolhe lá
  flee(n, a, dt) {
    n.hideT = (n.hideT || 0) - dt; const d = a.p.distanceTo(n.p);
    if (!n.hide || n.hideT <= 0 || Math.hypot(a.p.x - n.hide.x, a.p.z - n.hide.z) < 6) {
      n.hideT = 3.5 + Math.random() * 2; const s = this.raid && this.raid.people.includes(n) ? { x: this.raid.x, z: this.raid.z } : this.spot(n); let bs = -1e9, bh = null;
      if (n.level) bh = { x: n.p.x, z: n.p.z }; else for (let k = 0; k < 12; k++) {
        const t = k / 12 * 6.283 + Math.random() * 0.4, r = 5 + Math.random() * 11, x = s.x + Math.cos(t) * r, z = s.z + Math.sin(t) * r; if (!this.world.nav.isFree(x, z)) continue;
        let m = 26; for (const q of this.aliens.list) if (q.alive && !q.level) m = Math.min(m, Math.hypot(q.p.x - x, q.p.z - z)); const sc = m * 1.4 - Math.hypot(x - n.p.x, z - n.p.z) * 0.6; if (sc > bs) { bs = sc; bh = { x, z }; }
      }
      n.hide = bh || { x: n.p.x, z: n.p.z };
    }
    const hd = Math.hypot(n.hide.x - n.p.x, n.hide.z - n.p.z); n.aiming = false; n.cower = hd < 0.9 && d > 2.2;
    this.npcs.moveTo(n, n.hide.x, n.hide.z, n.cower ? 0 : hd < 0.9 ? 0 : 5, dt); if (hd < 0.9) n.cower = true;
  }
  hurt(n, d, o) {
    if (n.def.child || n.def.safe && !n.victim || n.mode === 'hurt' || n.mode === 'ko' || !n.present || n.away) return;
    n.hp -= d * (this.raid ? 0.42 : 0.5) * (n.soft || 1); n.hitT = 0.35; if (Math.random() < 0.35) this.say(n, pick(LINES.ouch), 1.4); if (n.hp <= 0) this.fall(n);
  }
  fall(n) {
    n.hp = 0; n.mode = 'hurt'; n.hurtT = this.raid || n.keepDown ? 999 : 60; n.war = null; n.cower = false; n.aiming = false; n.threat = null; n.speed = 0; n.cryT = 0.6; Audio.play('hurt'); if (this.raid && this.raid.people.includes(n)) this.raid.fell++;
    if (n.p.distanceTo(this.P.p) < 70) Bus.notify(n.name + ' caiu! Chegue perto e segure ' + (G.padHold || 'E') + ' para ajudar.', 'bad'); n.onFall?.(n);
  }
  rise(n) { n.mode = 'idle'; n.hp = 100; n.hurtT = 0; n.war = 'flee'; n.calmT = 1; n.sitting = false; }
  lift(n) {
    this.rise(n); n.cheer = 1.4; n.yaw = Math.atan2(-(this.P.p.x - n.p.x), -(this.P.p.z - n.p.z)); this.say(n, pick(LINES.thanks), 3.2); G.stats.lifts = (G.stats.lifts || 0) + 1; this.F.ajudas = (this.F.ajudas || 0) + 1; Bus.notify('Você levantou ' + n.name + '.', 'ok'); Audio.play('objective'); n.onLift?.(n); this.c.missions.onEvent('lift', { n }); n.rfall = 0; n.liftT = clock(); if (NAMED.includes(n.id) && this.coop?.on) this.coop.sendLift(NAMED.indexOf(n.id));
  }
  // ---------- pontos de interação ----------
  interactables(P) {
    const out = []; if (P.dead) return out;
    for (const n of this.npcs.list) if (n.mode === 'hurt' && n.present && (n.level || null) === (P.level || null) && n.p.distanceTo(P.p) < 6) out.push({ id: 'lift_' + n.id, x: n.p.x, z: n.p.z, y: n.p.y, r: 2.7, hold: 1.8, label: 'Levantar ' + n.name, action: () => this.lift(n) });
    if (!P.level) for (const c of this.crates) if (c.down && !c.open) out.push({ id: 'crate' + c.id, x: c.x, z: c.z, r: 2.6, hold: 1.2, label: 'Abrir a caixa que caiu do céu', action: () => this.openCrate(c) });
    for (const p of this.posts) if (p.fix && p.hp < p.max && (p.level || null) === (P.level || null)) out.push({ id: 'fix_' + p.id, x: p.p.x, z: p.p.z, y: p.p.y, r: p.r || 3, hold: 2.4, label: p.hp <= 0 ? 'Consertar ' + p.name + ' (parou!)' : 'Consertar ' + p.name, action: () => { p.hp = Math.min(p.max, Math.max(p.hp, 0) + p.max * 0.6); Audio.play('unlock'); Bus.notify('Consertado: ' + p.name, 'ok'); this.fx.ring(p.p, 3, 0x66ddff, 0.5); } });
    return out;
  }
  // coisa que os aliens atacam (o transmissor da torre, a Fênix...)
  addPost(o) { const p = { post: true, max: o.hp, vel: new THREE.Vector3(), damage: (d) => { if (p.hp <= 0) return; p.hp -= d * 0.6; this.fx.impact(_a.copy(p.p).setY(p.p.y + 1.2), null, 'hard'); if (p.hp <= 0) { p.hp = 0; Bus.notify(p.name + ' parou de funcionar!', 'bad'); Audio.play('alert'); p.onBreak?.(); } }, ...o }; this.posts.push(p); this.vT = 0; return p; }
  dropPost(p) { this.posts = this.posts.filter((q) => q !== p); p.hp = 0; }
  // ---------- cápsula que cai do céu com aliens dentro ----------
  pod(x, z, species, opts = {}, cb) {
    const f = this.world.nav.nearestFree(x, z, 8) || { x, z }, e = this.podPool.find((p) => !p.busy); const y = this.world.groundBase(f.x, f.z);
    if (!e || opts.level) { const g = this.aliens.wave(species, f.x, f.z, opts); cb && cb(g); return; }
    e.busy = true; const a = Math.random() * 6.28; Object.assign(e, { x: f.x, y, z: f.z, t: 0, st: 0, open: 0, species, opts, cb, ax: Math.cos(a) * 46, az: Math.sin(a) * 46 }); e.g.visible = true; e.g.scale.setScalar(1.15 + Math.min(0.5, species.length * 0.08)); e.g.rotation.set(0, Math.random() * 6, 0); for (const p of e.pet) p.rotation.z = 0; e.core.visible = true; e.core.scale.setScalar(1);
    this.pods.push(e); Audio.play('podFall', { pos: _a.set(f.x, y + 20, f.z) });
  }
  updatePods(dt, P) {
    for (let i = this.pods.length - 1; i >= 0; i--) {
      const e = this.pods[i]; e.t += dt; const g = e.g;
      if (e.st === 0) {
        const k = Math.min(1, e.t / 1.7), u = 1 - k; g.position.set(e.x + e.ax * u, e.y + 105 * u * (0.6 + 0.4 * u) + 0.5, e.z + e.az * u); g.rotation.z = u * 0.5 * Math.sign(e.ax); g.rotation.x = u * 0.4;
        for (let n = 0; n < 2; n++) { const q = Math.random(); this.fx.add.spawn(g.position.x + e.ax * q * 0.03, g.position.y + q * 3, g.position.z + e.az * q * 0.03, (Math.random() - 0.5) * 2, 3, (Math.random() - 0.5) * 2, 0.5, 1.7, 0.3, 2.4, 1.0, 0.35, 0.9); } this.fx.smoke.spawn(g.position.x, g.position.y + 1.5, g.position.z, 0, 0.5, 0, 1.8, 1.2, 3.6, 0.2, 0.19, 0.2, 0.55, -0.1, 0.5);
        if (k >= 1) {
          e.st = 1; e.t = 0; g.position.set(e.x, e.y + 0.35, e.z); g.rotation.x = 0.12; g.rotation.z = -0.1; const at = _a.set(e.x, e.y + 0.05, e.z).clone(); this.fx.dustBurst(at, 5); this.fx.ring(at, 7, 0x66ffe0, 0.6); this.fx.decal('scorch', at, new THREE.Vector3(0, 1, 0), 5.5); this.fx.flash(e.x, e.y + 1.5, e.z, 0x66ffe0, 220, 18, 0.35); Audio.play('slam', { pos: at });
          const d = P.p.distanceTo(at); G.fxShake = Math.max(G.fxShake || 0, clamp(1 - d / 45, 0, 1) * 0.9); if (d < 2.6 && !P.level) P.damage(22, { from: at, who: 'uma cápsula alienígena' }); for (const n of this.npcs.victims) if (n.p.distanceTo(at) < 2.4) n.damage?.(20, { from: at });
        }
      } else if (e.st === 1) { // racha e abre
        g.position.x = e.x + (e.t < 0.7 ? Math.sin(e.t * 60) * 0.03 : 0); if (e.t > 0.7) { e.open = Math.min(1, e.open + dt * 3.4); const o = 1 - Math.pow(1 - e.open, 3); for (const p of e.pet) p.rotation.z = -o * 1.75; e.core.scale.setScalar(Math.max(0.02, 1 - o)); if (e.open >= 1) { e.core.visible = false; e.st = 2; e.t = 0; Audio.play('spit', { pos: g.position, vol: 0.8 }); this.fx.acidSplash(_a.set(e.x, e.y + 0.6, e.z).clone()); const gr = this.aliens.wave(e.species, e.x, e.z, e.opts); e.cb && e.cb(gr); } }
      } else if (e.t > 16) { const k = Math.min(1, (e.t - 16) / 4); g.position.y = e.y + 0.35 - k * 2.4; if (k >= 1) { g.visible = false; e.busy = false; this.pods.splice(i, 1); } }
    }
  }
  // ---------- raio da nave-mãe: o círculo avisa, depois o raio cai ----------
  strike(x, z, o = {}) { this.strikes.push({ x, z, y: this.world.groundBase(x, z), t: 0, warn: o.warn || 1.35, R: o.R || 5.5, dmg: o.dmg || 75, done: false }); }
  updateStrikes(dt, P) {
    const s = this.strikes[0]; if (!s) { if (this.beam.visible || this.aim.visible) this.beam.visible = this.aim.visible = false; return; } s.t += dt; const k = s.t / s.warn;
    if (!s.done) { this.aim.visible = true; this.aim.position.set(s.x, s.y + 0.12, s.z); this.aim.scale.setScalar(s.R * (1.6 - 0.6 * Math.min(1, k))); this.aimM.opacity = 0.35 + 0.65 * k; this.beam.visible = true; this.beam.position.set(s.x, s.y, s.z); this.beam.scale.set(0.12, 1, 0.12); this.beamM.opacity = 0.25 * k; if (!s.beep) { s.beep = 1; Audio.play('laserCharge', { pos: _a.set(s.x, s.y + 1, s.z), vol: 0.9 }); }
      if (k >= 1) { s.done = true; s.t = 0; this.aim.visible = false; const at = new THREE.Vector3(s.x, s.y + 0.4, s.z); this.combat.explode(at, s.R, s.dmg, 'alien', 'o raio da nave-mãe'); this.fx.ring(at, s.R * 1.6, 0xc060ff, 0.7); this.fx.flash(s.x, s.y + 4, s.z, 0xc070ff, 700, 40, 0.5); if (P.p.distanceTo(at) < s.R) this.hitByBeam = (this.hitByBeam || 0) + 1; } }
    else { const f = 1 - s.t / 0.55; this.beam.scale.set(0.5 + f * 0.8, 1, 0.5 + f * 0.8); this.beamM.opacity = Math.max(0, f) * 0.9; if (f <= 0) { this.beam.visible = false; this.strikes.shift(); } }
  }
  // ---------- caixa de ajuda ----------
  crate(x, z, o = {}) {
    if (this.crates.some((c) => !c.open)) return; const f = this.world.nav.nearestFree(x, z, 10); if (!f) return; const g = this.crateObj; g.visible = true; g.userData.chute.visible = true; g.userData.chute.scale.setScalar(1); g.rotation.set(0, Math.random() * 6, 0);
    this.crates = [{ id: Math.random().toString(36).slice(2, 6), x: f.x, z: f.z, y: this.world.groundBase(f.x, f.z), h: 75, t: 0, g, tier: o.tier ?? 1, down: false, open: false }]; if (!o.quiet) Bus.radio('Rafa', this.F.caixa ? 'Outra caixa caindo do céu! Está marcada no seu mapa.' : 'Olha pra cima! Alguém jogou uma caixa de ajuda com paraquedas! Mas... quem, se não sobrou nenhum exército?', 6);
  }
  updateCrates(dt, P) {
    for (const c of this.crates) {
      c.t += dt; const g = c.g; if (!c.down) { c.h = Math.max(0, c.h - dt * 7.5); g.position.set(c.x + Math.sin(c.t * 0.8) * Math.min(3, c.h * 0.1), c.y + c.h, c.z); g.rotation.z = Math.sin(c.t * 1.3) * 0.09 * Math.min(1, c.h / 6); if (c.h <= 0) { c.down = true; c.t = 0; g.rotation.z = 0; Audio.play('wood', { pos: g.position, vol: 1 }); this.fx.dustBurst(g.position.clone(), 2.5); } }
      else { const s = g.userData.chute; if (s.visible) { const k = Math.min(1, c.t / 1.6); s.scale.set(1 + k * 0.2, Math.max(0.05, 1 - k), 1 + k * 0.2); s.position.y = 5.2 * (1 - k) + 0.5; if (k >= 1) { s.visible = false; s.position.y = 5.2; } } if (!c.open && Math.random() < 0.35 && P.p.distanceTo(g.position) < 220) this.fx.smoke.spawn(c.x + (Math.random() - 0.5) * 0.4, c.y + 1.2, c.z + (Math.random() - 0.5) * 0.4, 0.4, 2.2, 0.2, 5, 0.6, 3.6, 0.95, 0.42, 0.08, 0.6, -0.12, 0.25); }
      if (c.open && c.t > 14 || P.p.distanceTo(_a.set(c.x, c.y, c.z)) > 420) { g.visible = false; c.gone = true; }
    }
    if (this.crates.some((c) => c.gone)) this.crates = this.crates.filter((c) => !c.gone);
  }
  openCrate(c) {
    c.open = true; c.t = 0; Audio.play('open', { pos: c.g.position }); const M = this.c.missions, t = this.level(); const L = [['kit', 1], ['bandagem', 3], [pick(['leve', 'fuzil', 'cartucho']), 30], ['granada', 2]]; for (const [id, n] of L) if (itemDef(id)) M.give(id, n);
    const g = pick([['colete_tatico', 1 + t], ['capacete_tatico', 1 + t], ['ar7', 1 + t], ['espingarda', 1 + t]].filter(([id]) => itemDef(id))); if (g) M.give(g[0], 1, Math.min(4, g[1])); this.c.inv.sucata += 25 + t * 15; this.c.inv.changed();
    if (!this.F.caixa) { this.F.caixa = 1; this.later(0.9, () => Bus.radio('Você', 'Tem um símbolo na tampa: um V laranja. "Corporação Vértice". Nunca vi esse nome por aqui...', 6)); M.onEvent('caixa', {}); }
  }
  // ---------- força dos ataques conforme a história ----------
  level() { const M = this.c.missions; return M.isDone('m6') || M.isDone('m5') ? 2 : M.isDone('m3') ? 1 : 0; }
  // ---------- ataque a um refúgio ----------
  people(k) { const id = REFUGES[k].id; return this.npcs.list.filter((n) => n.present && !n.def.child && !n.spec && !n.level && !n.hostile && n.loc !== 'party' && n.mode !== 'ko' && !(n.def.safe && !n.victim) && (k === 0 && n.loc === 'camp' || n.loc === 'home' && n.refuge === id && Math.hypot(n.home.x - REFUGES[k].x, n.home.z - REFUGES[k].z) < 45)); }
  // ---------- o mesmo ataque para a sala inteira ----------
  get coop() { return this.c.missions?.c.coop; }
  // ataque que o aparelho de um amigo está comandando neste refúgio (null se não tem)
  remote(k) { const q = this.rem; return q && q.k === k && q.st < 2 && clock() - q.at < 5 ? q : null; }
  onRemote(m, q) {
    if (!REFUGES[q.k]) return; const r = this.raid, was = this.rem; q.id = m.id; q.name = m.name; q.at = clock();
    if (r && !r.guest && q.st < 2) { // os dois chamaram o ataque: vale o que já começou ou o do amigo de número menor
      if (r.k !== q.k || r.st !== 'warn' || (r.main && !q.main) || !(q.st === 1 || m.id < this.coop.room.id || (q.main && !r.main))) return; this.follow(r, q);
    } else if (was && was.id !== q.id && was.id < q.id && q.st < 2 && this.remote(was.k)) return; // já sigo outro amigo
    if (q.st >= 2 && !(r && r.guest && r.host === m.id)) { if (was && was.id === m.id) this.rem = null; return; }
    this.rem = q;
  }
  follow(r, q) { r.guest = true; r.host = q.id; r.st = q.st ? 'fight' : 'warn'; r.wave = q.wave; r.n = q.n; r.t = q.t; r.groups = []; r.pend = 0; r.left = q.alive; r.seen = -1; }
  // quem não comanda: copia a contagem, as ondas e quem caiu
  updateGuest(r, dt) {
    const q = this.rem, d = this.P.level ? 999 : Math.hypot(this.P.p.x - r.x, this.P.p.z - r.z), mine = q && q.id === r.host && q.k === r.k; r.t += r.st === 'fight' ? dt : -dt;
    if (!mine || clock() - q.at > 5) { // o amigo saiu ou dormiu: eu assumo da onda em que parou
      this.rem = null; if (!r.main) { this.raid = null; G.timerText = null; for (const n of r.people) { n.hide = null; if (n.mode === 'hurt') n.hurtT = 30; } return; }
      r.guest = false; r.wave = Math.max(0, r.wave - 1); r.n = r.W.length; r.st = 'warn'; r.t = 5; r.groups = []; r.pend = 0; Bus.notify('Agora é você que segura o ataque!', 'warn'); return;
    }
    if (!r.main && d > 200) { this.raid = null; G.timerText = null; return; }
    if (r.seen !== q.at) { r.seen = q.at; r.t = q.t; r.left = q.alive; r.n = q.n; this.mirror(r, q.down); }
    if (q.wave > r.wave) { r.wave = q.wave; r.st = 'fight'; r.people = this.people(r.k); if (d < 200) { Bus.banner('Onda ' + r.wave + ' de ' + r.n, r.name); Audio.play('siren', { pos: _a.set(r.x, 6, r.z) }); Audio.play('alert'); } r.onWave?.(r.wave); } if (q.st === 1) r.st = 'fight';
    if (q.st >= 2) { this.rem = null; this.endRaid(q.st === 2, q.st === 3); return; }
    G.timerText = r.st === 'warn' ? 'O ataque chega em ' + Math.max(1, Math.ceil(r.t)) + ' s' : this.count(r);
  }
  count(r) { return 'Onda ' + r.wave + '/' + r.n + ' · aliens: ' + (r.guest ? r.left : this.raidAlive()) + ' · de pé: ' + this.standing() + '/' + r.people.length; }
  // as mesmas pessoas caem e levantam nos dois aparelhos
  who(i) { return this.npcs.get(NAMED[i]); }
  mirror(r, down) { for (const i of down) { const n = this.who(i); if (n && r.people.includes(n) && n.mode !== 'hurt' && clock() - (n.liftT || -9) > 2) { n.rfall = 1; this.fall(n); } } for (const n of r.people) if (n.rfall && n.mode === 'hurt' && !down.includes(NAMED.indexOf(n.id))) { n.rfall = 0; this.rise(n); } }
  onLifted(m, i) { const n = this.who(i); if (!n || n.mode !== 'hurt') return; n.rfall = 0; n.liftT = clock(); this.rise(n); n.cheer = 1.4; if (n.p.distanceTo(this.P.p) < 80) Bus.notify(m.name + ' levantou ' + n.name + '.', 'ok'); }
  tell(st) { const r = this.raid, c = this.coop; if (!r || r.guest || !c || !c.on || c.alone) return; const down = []; for (const n of r.people) if (n.mode === 'hurt' && NAMED.includes(n.id)) down.push(NAMED.indexOf(n.id)); c.sendRaid({ k: r.k, st: st ?? (r.st === 'fight' ? 1 : 0), wave: r.wave, n: r.n, alive: this.raidAlive(), t: r.t, main: r.main, down }); r.telT = 0.5; }
  startRaid(o) {
    const q = this.remote(o.k); if (this.raid && !(this.raid.guest && !this.raid.main && o.main)) return this.raid; const R = REFUGES[o.k]; const W = o.waves || WAVES[this.level()];
    this.raid = { ...o, x: R.x, z: R.z, name: R.name, W, n: W.length, wave: (o.from || 1) - 1, t: o.warn ?? 12, st: 'warn', groups: [], pend: 0, fell: 0, people: this.people(o.k), t0: G.time };
    if (q && (!o.main || q.main)) { this.follow(this.raid, q); return this.raid; }
    Audio.play('siren', { pos: _a.set(R.x, 6, R.z) }); return this.raid;
  }
  standing() { const r = this.raid; return r ? r.people.filter((n) => n.mode !== 'hurt').length : 0; }
  raidAlive() { const r = this.raid; return r.pend + this.aliens.list.filter((a) => a.alive && !a.remove && r.groups.includes(a.group)).length; }
  sendWave(r) {
    const more = this.coop?.helpers(r.x, r.z, 150) || 0; // com amigos por perto vem mais alien e o chefe aguenta mais
    const L = r.W[r.wave].slice(), boss = r.boss && r.wave === r.n - 1 ? { ...r.boss, hp: r.boss.hp * (1 + more * 0.6) } : null; for (let i = 0; i < more * 2; i++) L.push(i % 2 ? r.W[r.wave][1] : 'rastejador'); r.wave++; r.st = 'fight'; r.t = 0; r.people = this.people(r.k); Bus.banner('Onda ' + r.wave + ' de ' + r.n, r.name); Audio.play('siren', { pos: _a.set(r.x, 6, r.z) }); Audio.play('alert');
    const sides = r.wave % 2 ? [1, -1] : [-1, 1], per = Math.ceil(L.length / 2);
    for (let s = 0; s < 2; s++) { const sp = L.slice(s * per, s * per + per); if (!sp.length) continue; r.pend += sp.length; const z = r.z + this.rng.range(-14, 14), x = r.x + sides[s] * this.rng.range(47, 54); this.later(s * 1.6 + 0.2, () => { if (this.raid !== r) return; this.pod(x, z, sp, { raid: r.k + 1, hpk: 0.8 }, (g) => { r.pend -= sp.length; r.groups.push(g); }); }); }
    if (boss) { r.pend++; this.later(3, () => { if (this.raid !== r) return; const g = this.aliens.wave([boss.sp], r.x + 55, r.z, { raid: r.k + 1, boss }); r.pend--; r.groups.push(g); r.bossG = g; Bus.banner(boss.name, boss.sub || 'O líder do ataque'); Audio.play('roar', { pos: _a.set(r.x + 55, 2, r.z) }); }); }
  }
  updateRaid(dt, P) {
    const r = this.raid; if (!r) { this.offer(P); return; } if (r.guest) { this.updateGuest(r, dt); return; } r.telT = (r.telT || 0) - dt; if (r.telT <= 0) this.tell(); const d = P.level ? 999 : Math.hypot(P.p.x - r.x, P.p.z - r.z); r.t += r.st === 'fight' ? dt : -dt;
    if (P.dead) return;
    if (d > 170) { r.farT = (r.farT || 0) + dt; if (!r.main && r.farT > (r.wave ? 25 : 80)) { this.endRaid(false, true); return; } if (r.main && !r.told && r.farT > 12) { r.told = 1; r.farT = 0; Bus.radio('Marta', 'Soldado, cadê você? Precisamos de você no acampamento!', 4); } } else { r.farT = 0; r.told = 0; }
    r.sirT = (r.sirT || 0) - dt; if (r.sirT <= 0 && (r.st === 'warn' || r.t < 9)) { r.sirT = 6; Audio.play('siren', { pos: _a.set(r.x, 6, r.z) }); }
    if (r.st === 'warn') { G.timerText = d > 75 ? 'Ataque: ' + r.name + ' · ' + Math.round(d) + ' m' : 'O ataque chega em ' + Math.max(1, Math.ceil(r.t)) + ' s'; if (d > 75 && !r.main) { r.t = Math.max(r.t, 6); } else if (d > 90) r.t = Math.max(r.t, 5); if (r.t <= 0) this.sendWave(r); return; }
    if (r.st === 'fight') {
      const n = this.raidAlive(); G.timerText = this.count(r);
      if (r.t > 5 && r.wave < r.n && (n <= 1 || r.t > 55)) { this.sendWave(r); r.onWave?.(r.wave); return; }
      if (r.t > 6 && n === 0) { this.endRaid(true); return; }
      if (r.t > 95) for (const a of this.aliens.list) if (a.alive && r.groups.includes(a.group) && !a.legend && (a.p.distanceTo(P.p) > 60 || Math.hypot(a.p.x - r.x, a.p.z - r.z) > 50)) { a.remove = true; a.alive = false; } // perdido longe do refúgio
    }
  }
  // o amigo está defendendo um refúgio perto daqui: entro na defesa sem precisar da missão
  offer(P) {
    const q = this.rem; if (!q || q.st >= 2 || P.level || clock() - q.at > 3) return; const R = REFUGES[q.k]; if (Math.hypot(P.p.x - R.x, P.p.z - R.z) > 160) return;
    this.startRaid({ k: q.k }); Bus.notify(q.name + ' está defendendo: ' + R.name + '. Ajude!', 'warn');
  }
  endRaid(win, away) {
    if (this.raid && !this.raid.guest) this.tell(win ? 2 : 3); const r = this.raid; this.raid = null; G.timerText = null; for (const n of r.people) { n.hide = null; if (n.mode === 'hurt') n.hurtT = 60; }
    if (away) { for (const a of this.aliens.list) if (r.groups.includes(a.group)) { a.alive = false; a.remove = true; } for (const n of r.people) if (n.mode === 'hurt') this.rise(n); Bus.radio('Rafa', r.name + ' se defendeu sem você. Ninguém se machucou de verdade, mas eles perderam comida e remédio.', 6); r.onEnd?.(false, r); return; }
    const up = r.people.filter((n) => n.mode !== 'hurt').length, k = r.people.length ? up / r.people.length : 1, stars = 1 + (k >= 0.6 ? 1 : 0) + (k >= 1 ? 1 : 0); for (const n of r.people) if (n.mode !== 'hurt') { n.cheer = 4 + Math.random() * 2; this.say(n, pick(LINES.win), 3); }
    this.F.defesas = this.F.defesas || {}; this.F.defesas[REFUGES[r.k].id] = (this.F.defesas[REFUGES[r.k].id] || 0) + 1; G.stats.raids = (G.stats.raids || 0) + 1; r.up = up; r.stars = stars; Audio.play('objective');
    if (!r.main) { const c = this.c.missions.c; c.inv.sucata += 30 + stars * 20; c.inv.changed(); this.c.missions.quests?.card({ sub: 'Refúgio defendido', title: r.name, stars, lines: [['De pé no fim', up + ' de ' + r.people.length], ['Tempo', mmss(G.time - r.t0)], ['Recompensa', (30 + stars * 20) + ' sucata' + (stars === 3 ? ' e uma caixa de ajuda' : '')]] }); if (stars === 3) this.later(7, () => this.crate(r.x + this.rng.range(-12, 12), r.z + this.rng.range(-12, 12))); }
    r.onEnd?.(true, r); this.raidT = 540 + Math.random() * 240; G.save?.('auto');
  }
  // ---------- gente comum pedindo socorro na rua ----------
  civDef(i) { const r = new RNG(4000 + i * 77), [name, f] = CIV_NAMES[i % CIV_NAMES.length]; const c = () => [r.range(0.15, 0.8), r.range(0.15, 0.7), r.range(0.15, 0.7)]; return { name, role: CIV_ROLE[i % CIV_ROLE.length], civ: true, look: { female: !!f, shirt: c(), pants: [r.range(0.15, 0.35), r.range(0.15, 0.32), r.range(0.18, 0.42)], hair: [r.range(0.04, 0.5), r.range(0.03, 0.3), r.range(0.02, 0.15)], longHair: !!f && r.chance(0.7), beard: !f && r.chance(0.4), skin: SKINS[Math.floor(r.range(0, SKINS.length))] } }; }
  civ(i, x, z) { let n = this.civs.get(i); if (!n) { n = this.npcs.make({ id: 'civ' + i, x, z, level: null }, this.civDef(i)); n.civ = i; n.refuge = null; this.civs.set(i, n); } n.p.set(x, this.world.groundBase(x, z), z); n.home = { x, y: n.p.y, z, yaw: Math.random() * 6, level: null }; n.present = true; n.mode = 'idle'; n.hp = 100; n.war = null; n.hide = null; n.script = null; n.threat = null; n.sitting = false; n.path = null; return n; }
  // morador novo num refúgio (gente que você salvou)
  settleCiv(i, k) { const R = REFUGES[k], s = this.residents().filter((r) => r.k === k).length, a = s * 1.3 + 0.7 + k, f = this.world.nav.nearestFree(R.x + Math.cos(a) * (8 + s % 3 * 2.5), R.z + Math.sin(a) * (8 + s % 3 * 2.5), 6) || { x: R.x, z: R.z + 6 }; const n = this.civ(i, f.x, f.z); n.home.yaw = Math.atan2(-(R.x - f.x), -(R.z - f.z)); n.yaw = n.home.yaw; n.refuge = R.id; n.resident = true; return n; }
  residents() { return this.F.moradores || (this.F.moradores = []); }
  freeCiv() { const used = new Set(this.residents().map((r) => r.i)); return CIV_NAMES.map((_, i) => i).filter((i) => i < 8 && !used.has(i)); }
  callForHelp(P) {
    if (this.rescue) return; const nav = this.world.nav; let at = null; const f = Math.random() < 0.7 ? P.yaw : Math.random() * 6.28;
    for (let k = 0; k < 14 && !at; k++) { const a = f + (Math.random() - 0.5) * 2.2, d = 42 + Math.random() * 26, x = P.p.x - Math.sin(a) * d, z = P.p.z - Math.cos(a) * d; if (Math.abs(x) > MAP.HALF - 25 || z < -MAP.HALF + 25 || z > MAP.COAST - 25 || inRefuge(x, z, 70) || !nav.isFree(x, z)) continue; if (this.aliens.list.some((q) => q.alive && Math.hypot(q.p.x - x, q.p.z - z) < 24)) continue; if (this.world.groundBase(x, z) > 1.2) continue; const p = nav.findPath(P.p.x, P.p.z, x, z, 1800); if (p && p.length) at = { x, z }; }
    if (!at) { this.resT = 20; return; }
    const free = this.freeCiv(), L = free.length ? free : [0, 1, 2, 3]; const ids = [...L].sort(() => Math.random() - 0.5).slice(0, 2); const t = this.level();
    const pp = ids.map((i, k) => { const q = nav.nearestFree(at.x + (k ? 2.4 : -1.5), at.z + (k ? 1.2 : -1), 5) || at; const n = this.civ(i, q.x, q.z); n.away = false; n.keepDown = true; n.hp = 130; return n; });
    const sp = [['rastejador', 'rastejador'], ['rastejador', 'cuspidor', 'rastejador'], ['retalhador', 'sentinela', 'rastejador']][t]; const a = Math.atan2(at.x - P.p.x, at.z - P.p.z) + (Math.random() - 0.5); const g = this.aliens.wave(sp, at.x + Math.sin(a) * 15, at.z + Math.cos(a) * 15, { prey: pp[0] });
    this.rescue = { pp, g, x: at.x, z: at.z, st: 'fight', t: 0, far: 0 }; this.vT = 0; Audio.play('cry', { pos: pp[0].p }); Bus.notify('Alguém está pedindo socorro perto daqui!', 'bad'); this.say(pp[0], 'SOCORRO! ALGUÉM AJUDA!', 5); if (!this.F.socorro) { this.F.socorro = 1; Bus.hint('Siga o sinal SOS laranja e derrote os aliens antes que machuquem as pessoas.', 7); }
  }
  updateRescue(dt, P) {
    const r = this.rescue; if (!r) return; r.t += dt; const d = P.p.distanceTo(r.pp[0].p); if (P.level || d > 150) r.far += dt; else r.far = 0;
    const end = () => { for (const n of r.pp) { n.keepDown = false; if (!n.resident) { n.present = false; n.h.root.visible = false; n.away = true; n.script = null; } } this.rescue = null; this.resT = 170 + Math.random() * 150; };
    if (r.far > 15 || P.dead) { for (const a of this.aliens.list) if (a.group === r.g && a.alive) a.prey = null; end(); return; }
    if (r.st === 'fight') {
      if (r.t > 1 && !this.aliens.list.some((a) => a.alive && a.group === r.g)) { r.st = 'help'; r.t = 0; this.say(r.pp[0], 'Eles se foram? Foi você?!', 3); }
    } else if (r.st === 'help') {
      if (r.pp.every((n) => n.mode !== 'hurt') && r.t > 1.5) {
        r.st = 'thanks'; r.t = 0; const M = this.c.missions; for (const n of r.pp) { n.script = (q, dt2) => { const e = P.p.distanceTo(q.p); this.npcs.moveTo(q, P.p.x, P.p.z, e > 3 ? 3.4 : 0, dt2); if (e <= 3) q.yaw = dampAngle(q.yaw, Math.atan2(-(P.p.x - q.p.x), -(P.p.z - q.p.z)), 6, dt2); }; n.war = null; n.cower = false; }
        this.later(1.2, () => { if (this.rescue !== r) return; this.say(r.pp[0], pick(['Você salvou a gente! Toma, é tudo o que eu tenho.', 'Eu já tinha perdido a esperança. Fica com isto!', 'Obrigado, soldado! Isso aqui vai te ajudar mais do que a mim.']), 4); const it = pick([['kit', 1], ['granada', 2], ['bandagem', 2], ['comida', 2], ['eletronicos', 2]].filter(([id]) => itemDef(id))); M.give(it[0], it[1]); this.c.inv.sucata += 15; this.c.inv.changed(); });
        this.F.salvos = (this.F.salvos || 0) + r.pp.length; G.stats.saved = (G.stats.saved || 0) + r.pp.length; M.onEvent('salvos', { n: r.pp.length });
      }
    } else if (r.st === 'thanks' && r.t > 7) {
      r.st = 'go'; r.t = 0; let k = 0, bd = 1e9; REFUGES.forEach((q, i) => { const e = Math.hypot(q.x - r.x, q.z - r.z); if (e < bd) { bd = e; k = i; } }); r.k = k; this.say(r.pp[0], 'A gente vai para ' + REFUGES[k].name + '. Aparece lá!', 4); for (const n of r.pp) n.script = (q, dt2) => this.npcs.moveTo(q, REFUGES[k].x, REFUGES[k].z, 4.4, dt2);
    } else if (r.st === 'go' && (r.t > 22 || r.pp.every((n) => n.p.distanceTo(P.p) > 60))) {
      const res = this.residents(); for (const n of r.pp) if (res.length < 6 && !res.some((q) => q.i === n.civ)) { res.push({ i: n.civ, k: r.k }); n.keepDown = false; this.settleCiv(n.civ, r.k); n.away = false; } end(); G.save?.('auto');
    }
  }
  civTalk(n) {
    const say = (text, opts) => ({ text, opts }); const bye = { t: 'Se cuida!' };
    return say(pick(['Aqui eu durmo sem medo. Isso é por sua causa.', 'Eu conto para todo mundo como você apareceu do nada e salvou a gente!', 'Aprendi a cozinhar para trinta pessoas com uma panela só. Quer sopa?', 'Hoje de manhã um passarinho cantou. Fazia dias que eu não ouvia um.', 'Se a sirene tocar, eu me escondo atrás da fogueira. E você?']), [{ t: 'Como estão as coisas aqui?', act: () => say(this.F.defesas ? 'Melhor! Depois que você ajudou a defender os refúgios, os aliens pensam duas vezes antes de vir.' : 'Dá medo à noite. A gente ouve eles andando do lado de fora.', [bye]) }, { t: 'Você viu alguma coisa estranha?', act: () => say(pick(['As caixas que caem do céu. Quem manda ajuda não aparece para dizer oi?', 'Os aliens só ficam bravos perto da nave e das pessoas com arma. Esquisito, não é?', 'A lua. Eu juro que a lua daqui é diferente da que eu lembro de criança.']), [bye]) }, bye]);
  }
  // ---------- conversa solta entre as pessoas do refúgio e do grupo ----------
  chatter(dt, P) {
    this.talkT -= dt; if (this.talkT > 0 || this.raid || P.level && P.level !== 'metro' || this.aliens.alertLevel() > 1) return; this.talkT = 14 + Math.random() * 14;
    const L = this.npcs.list.filter((n) => n.present && n.h.root.visible && !n.hostile && !n.spec && n.mode === 'idle' && !n.script && !n.war && n.loc !== 'party' && n.p.distanceTo(P.p) < 16 && n.p.distanceTo(P.p) > 3.4), party = this.npcs.party.filter((n) => n.mode === 'follow'); const T = this.c.missions.quests?.gossip?.(P) || {};
    if (L.length) { const n = pick(L); const own = T.own?.[n.id]; this.say(n, pick(own && Math.random() < 0.6 ? own : T.camp || ['...']), 4.2); } else if (party.length) { const n = pick(party); const own = T.party?.[n.id]; this.say(n, pick(own && Math.random() < 0.5 ? own : T.walk || ['...']), 4.5); this.talkT += 12; }
  }
  // ---------- marcas na tela ----------
  marks(P) {
    const o = []; const L = P.level || null;
    for (const n of this.npcs.list) if (n.mode === 'hurt' && n.present && (n.level || null) === L && n.p.distanceTo(P.p) < 110) o.push({ k: n.id, x: n.p.x, y: n.p.y + 1.6, z: n.p.z, i: '✚', c: 'help' });
    if (!L) { if (this.raid) { const d = Math.hypot(P.p.x - this.raid.x, P.p.z - this.raid.z); if (d > 42) o.push({ k: 'raid', x: this.raid.x, y: 7, z: this.raid.z, i: '⚠', c: 'raid', t: Math.round(d) + ' m' }); } const r = this.rescue; if (r && (r.st === 'fight' || r.st === 'help')) { const n = r.pp[0], d = n.p.distanceTo(P.p); if (d > 9) o.push({ k: 'sos', x: n.p.x, y: n.p.y + 2.6, z: n.p.z, i: 'SOS', c: 'sos', t: Math.round(d) + ' m' }); } for (const c of this.crates) if (!c.open) { const d = Math.hypot(P.p.x - c.x, P.p.z - c.z); if (d < 260) o.push({ k: 'crate', x: c.x, y: c.y + c.h + 2.4, z: c.z, i: '▣', c: 'crate', t: Math.round(d) + ' m' }); } }
    for (const p of this.posts) if ((p.level || null) === L && p.hp < p.max * 0.5 && p.p.distanceTo(P.p) < 90) o.push({ k: p.id, x: p.p.x, y: p.p.y + 2.8, z: p.p.z, i: '🔧', c: 'help' });
    return o;
  }
  // ---------- tudo junto ----------
  update(dt) {
    const P = this.P; this.vT -= dt; if (this.vT <= 0) { this.vT = 0.3; this.refresh(P); }
    for (let i = this.timers.length - 1; i >= 0; i--) { const q = this.timers[i]; if ((q.t -= dt) <= 0) { this.timers.splice(i, 1); q.f(); } }
    this.updatePods(dt, P); this.updateStrikes(dt, P); this.updateCrates(dt, P); this.updateRaid(dt, P); this.updateRescue(dt, P); this.chatter(dt, P);
    const M = this.c.missions; if (P.level || P.dead || M.ending || M.defense || this.raid || !M.isDone('m1') || M.quests?.busy()) return;
    if (!this.rescue && this.leads()) { this.resT -= dt; if (this.resT <= 0 && !inRefuge(P.p.x, P.p.z, 60) && P.mode === 'walk' && this.aliens.alertLevel() === 0) this.callForHelp(P); }
    if (M.isDone('m3')) { this.crateT -= dt; if (this.crateT <= 0) { this.crateT = 480 + Math.random() * 240; const a = Math.random() * 6.28; this.crate(P.p.x + Math.cos(a) * 45, P.p.z + Math.sin(a) * 45); } }
    if (M.isDone('mc') && this.leads() && !this.rescue) { this.raidT -= dt; if (this.raidT <= 0) { let b = -1, bd = 330; REFUGES.forEach((R, k) => { const d = Math.hypot(P.p.x - R.x, P.p.z - R.z); if (d < bd && this.people(k).length >= 2) { bd = d; b = k; } }); if (b < 0) this.raidT = 60; else { this.startRaid({ k: b, warn: 14 }); const who = this.raid.people[0]; Bus.radio(who ? who.name : 'Rádio', 'Atenção, todo mundo! Os aliens estão vindo para ' + REFUGES[b].name + '! Soldado, se puder, venha ajudar!', 7); if (!this.F.dicaRaid) { this.F.dicaRaid = 1; this.later(3.5, () => Bus.hint('Ajude quem quiser e quando quiser. Quem estiver de pé no fim conta para as estrelas.', 7)); } } } }
  }
  // depois de carregar um jogo salvo
  sync() { for (const r of this.residents()) { const n = this.settleCiv(r.i, r.k); n.away = false; } }
}
export function mmss(t) { t = Math.max(0, Math.round(t)); return t < 60 ? t + ' s' : Math.floor(t / 60) + ' min ' + String(t % 60).padStart(2, '0') + ' s'; }
