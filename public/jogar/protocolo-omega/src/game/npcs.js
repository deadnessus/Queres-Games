// Refugiados e aliados: modelos, animações, posições e o grupo (até 4 aliados que lutam com você).
import * as THREE from 'three';
import { Audio } from '../core/audio.js';
import { damp, dampAngle, angDiff, clamp, RNG } from '../core/utils.js';
import { G, Bus } from './ctx.js';
import { buildHuman, animateHuman, buildGun } from './humans.js';
import { POI } from '../world/layout.js';

export const NPC_DEF = {
  marta: { name: 'Marta', role: 'líder do acampamento', look: { female: true, shirt: [0.55, 0.25, 0.2], pants: [0.2, 0.22, 0.3], hair: [0.12, 0.08, 0.06], longHair: true, skin: [0.55, 0.38, 0.28] } },
  rafa: { name: 'Rafa', role: 'técnico de rádio', look: { shirt: [0.2, 0.35, 0.55], pants: [0.25, 0.25, 0.28], cap: [0.8, 0.3, 0.1], skin: [0.8, 0.62, 0.5] } },
  caio: { name: 'Dr. Caio', role: 'médico', look: { shirt: [0.86, 0.86, 0.83], pants: [0.3, 0.3, 0.33], hair: [0.45, 0.45, 0.45], beard: true, skin: [0.7, 0.52, 0.4] } },
  tonico: { name: 'Seu Tonico', role: 'comerciante', look: { shirt: [0.5, 0.42, 0.3], pants: [0.3, 0.27, 0.22], hair: [0.6, 0.6, 0.6], beard: true, cap: [0.3, 0.25, 0.2], skin: [0.45, 0.32, 0.24] } },
  joana: { name: 'Joana', role: 'mãe da Lia', look: { female: true, shirt: [0.35, 0.5, 0.35], pants: [0.25, 0.22, 0.3], hair: [0.06, 0.05, 0.04], longHair: true, skin: [0.42, 0.28, 0.2] } },
  bruno: { name: 'Bruno', role: 'ex-sargento de demolição', look: { shirt: [0.3, 0.32, 0.25], pants: [0.25, 0.27, 0.2], hair: [0.08, 0.06, 0.05], skin: [0.6, 0.42, 0.3], vest: [0.25, 0.27, 0.2] }, gun: 'rifle', recruit: true, dmg: 9 },
  lia: { name: 'Lia', role: 'menina perdida', child: true, look: { female: true, shirt: [0.9, 0.5, 0.6], pants: [0.3, 0.3, 0.5], longHair: true, hair: [0.25, 0.14, 0.07], skin: [0.62, 0.45, 0.34] } },
  vieira: { name: 'Cabo Vieira', role: 'soldado ferido', look: { shirt: [0.32, 0.35, 0.26], pants: [0.28, 0.3, 0.22], helmet: [0.3, 0.33, 0.25], vest: [0.28, 0.3, 0.22], skin: [0.7, 0.5, 0.38] }, gun: 'rifle', recruit: true, dmg: 8 },
  sobrevivente1: { name: 'Dona Célia', role: 'sobrevivente', look: { female: true, shirt: [0.6, 0.4, 0.55], pants: [0.3, 0.28, 0.3], hair: [0.75, 0.75, 0.75], skin: [0.75, 0.58, 0.46] } },
  sobrevivente2: { name: 'Ícaro', role: 'policial', look: { shirt: [0.15, 0.2, 0.35], pants: [0.12, 0.14, 0.2], cap: [0.1, 0.12, 0.2], skin: [0.35, 0.24, 0.18], vest: [0.1, 0.1, 0.12] }, gun: 'pistol', recruit: true, dmg: 7 },
  sobrevivente3: { name: 'Pedro', role: 'sobrevivente', look: { shirt: [0.7, 0.6, 0.3], pants: [0.2, 0.25, 0.4], hair: [0.2, 0.12, 0.05], skin: [0.85, 0.66, 0.54] } },
  sobrevivente4: { name: 'Sr. Almeida', role: 'sobrevivente', look: { shirt: [0.4, 0.4, 0.45], pants: [0.25, 0.22, 0.2], hair: [0.55, 0.55, 0.55], beard: true, skin: [0.6, 0.45, 0.35] } },
  tuca: { name: 'Tuca', role: 'sobrevivente dos túneis', look: { shirt: [0.45, 0.2, 0.15], pants: [0.2, 0.2, 0.22], hair: [0.05, 0.04, 0.04], beard: true, skin: [0.38, 0.26, 0.2] }, gun: 'shotgun', recruit: true, dmg: 10 },
  nilza: { name: 'Nilza', role: 'enfermeira', look: { female: true, shirt: [0.3, 0.55, 0.6], pants: [0.3, 0.55, 0.6], hair: [0.15, 0.08, 0.05], longHair: true, skin: [0.6, 0.42, 0.32] }, gun: 'pistol', recruit: true, dmg: 6, medic: true },
};
const CAMP_SPOTS = [[-8, 14], [10, 12], [-16, -4], [16, 2], [-2, -16], [6, 18], [-12, 20], [20, -12], [0, 10], [-20, 10]];

export class NPCs {
  constructor(scene, world, plan, levels) {
    this.scene = scene; this.world = world; this.list = []; this.party = []; this.rng = new RNG(31);
    const camp = plan.special.camp;
    this.camp = camp;
    const all = plan.npcs.map((n) => ({ ...n, level: null })).concat(levels.caveNpcs.map((n) => ({ ...n, level: 'metro' })));
    for (const n of all) {
      const def = NPC_DEF[n.id]; if (!def) continue;
      const h = buildHuman(def.look); if (def.child) h.root.scale.setScalar(0.72);
      h.root.visible = false; scene.add(h.root);
      let gun = null; if (def.gun) { gun = buildGun(def.gun === 'shotgun' ? 'shotgun' : def.gun === 'pistol' ? 'pistol' : 'rifle'); h.gunMount.add(gun); gun.visible = false; }
      const y = n.level ? n.y : world.groundBase(n.x, n.z);
      this.list.push({ id: n.id, def, name: def.name, h, gun, p: new THREE.Vector3(n.x, y, n.z), yaw: n.rot || 0, home: { x: n.x, y, z: n.z, yaw: n.rot || 0, level: n.level, sitting: n.sitting }, level: n.level, sitting: !!n.sitting, present: !n.hidden || true, mode: 'idle', hp: 100, downT: 0, talkT: 0, cd: 0, path: null, pathT: 0, vel: new THREE.Vector3(), speed: 0, loc: 'home' });
    }
    this.aliens = null; this.combat = null; this.player = null;
  }
  get(id) { return this.list.find((n) => n.id === id); }
  // muda o local de um NPC: 'home', 'camp' ou 'party'
  setLoc(id, loc) {
    const n = this.get(id); if (!n) return;
    n.loc = loc;
    if (loc === 'camp') { const k = this.list.filter((x) => x.loc === 'camp' && x.campSpot !== undefined).length; const s = CAMP_SPOTS[(n.campSpot ?? k) % CAMP_SPOTS.length]; n.campSpot = n.campSpot ?? k; n.p.set(this.camp.x + s[0], this.world.groundBase(this.camp.x + s[0], this.camp.z + s[1]), this.camp.z + s[1]); n.level = null; n.sitting = false; n.mode = 'idle'; this.party = this.party.filter((x) => x !== n); }
    else if (loc === 'home') { n.p.set(n.home.x, n.home.y, n.home.z); n.level = n.home.level; n.sitting = !!n.home.sitting; n.mode = 'idle'; this.party = this.party.filter((x) => x !== n); }
    else if (loc === 'party') { if (!this.party.includes(n)) this.party.push(n); n.mode = 'follow'; n.sitting = false; }
  }
  canRecruit() { return this.party.length < 4; }
  active() { return this.party.filter((n) => n.mode !== 'down' && n.level === this.player?.level); }
  nearest(P, R) {
    let best = null, bd = R;
    for (const n of this.list) { if (!n.present || n.level !== P.level) continue; const d = n.p.distanceTo(P.p); if (d < bd) { bd = d; best = n; } }
    return best;
  }
  explosion(pos, R, dmg) { for (const n of this.active()) { const d = n.p.distanceTo(pos); if (d < R) n.damage(dmg * 0.3 * (1 - d / R)); } }
  teleportParty(P) {
    this.party.forEach((n, i) => { const a = P.yaw + Math.PI + (i - 1.5) * 0.5; n.p.set(P.p.x + Math.sin(a) * 2.5, P.p.y, P.p.z + Math.cos(a) * 2.5); if (!P.level) { const f = this.world.nav.nearestFree(n.p.x, n.p.z, 5); if (f) { n.p.x = f.x; n.p.z = f.z; } n.p.y = this.world.groundBase(n.p.x, n.p.z); } n.level = P.level; n.path = null; });
  }
  update(dt, P) {
    this.player = P;
    for (const n of this.list) {
      if (!n.damage) n.damage = (d) => { if (n.mode === 'down' || n.loc !== 'party') return; n.hp -= d; if (n.hp <= 0) { n.mode = 'down'; n.downT = 25; n.hp = 0; Bus.notify(n.name + ' foi ferido e está se recuperando!', 'bad'); } };
      const near = n.level === P.level && n.p.distanceTo(P.p) < 90;
      n.h.root.visible = n.present && near && !(P.mode === 'drive' && n.loc === 'party');
      if (n.loc === 'party') this.updateCompanion(n, dt, P);
      if (!n.h.root.visible) continue;
      // virar para o jogador quando perto
      const d = n.p.distanceTo(P.p);
      if (n.mode === 'idle') {
        if (d < 5) n.yaw = dampAngle(n.yaw, Math.atan2(-(P.p.x - n.p.x), -(P.p.z - n.p.z)), 3, dt);
        else n.yaw = dampAngle(n.yaw, n.home.yaw, 1, dt);
      }
      n.talkT = Math.max(0, n.talkT - dt);
      n.h.root.position.copy(n.p); n.h.root.rotation.y = n.yaw + Math.PI;
      const armed = n.loc === 'party' && n.gun && n.mode !== 'down';
      if (n.gun) n.gun.visible = armed;
      animateHuman(n.h, { speed: n.speed, sit: n.sitting || n.mode === 'down', gun: armed ? (n.def.gun === 'pistol' ? 'pistol' : 'rifle') : null, aim: n.aiming ? 1 : 0, talk: n.talkT > 0 ? 'speak' : n.listen ? 'listen' : false, wave: d < 14 && d > 6 && n.mode === 'idle' && !n.sitting && Math.sin(G.time * 0.5 + n.p.x) > 0.6, recoil: n.recoil || 0, crouch: n.loc === 'party' && P.crouch, pitch: 0 }, dt);
      n.recoil = Math.max(0, (n.recoil || 0) - dt * 6);
    }
  }
  updateCompanion(n, dt, P) {
    if (n.level !== P.level) { this.teleportParty(P); }
    if (n.mode === 'down') { n.downT -= dt; n.speed = 0; if (n.downT <= 0) { n.mode = 'follow'; n.hp = 60; Bus.notify(n.name + ' voltou a lutar.', 'ok'); } return; }
    const idx = this.party.indexOf(n);
    const back = P.yaw + Math.PI + (idx - (this.party.length - 1) / 2) * 0.55;
    const gx = P.p.x + Math.sin(back) * (2.6 + (idx % 2) * 1.2), gz = P.p.z + Math.cos(back) * (2.6 + (idx % 2) * 1.2);
    const d = Math.hypot(gx - n.p.x, gz - n.p.z);
    const dp = n.p.distanceTo(P.p);
    if (dp > 70 && P.mode !== 'drive') { this.teleportParty(P); return; }
    // combate: procura alien alerta visível
    n.cd -= dt; n.aiming = false;
    let tgt = null, td = 30;
    if (this.aliens) for (const a of this.aliens.list) { if (!a.alive || a.level !== n.level) continue; if (a.state !== 'alert' && !(P.anim && this.combat?.firing)) continue; const ad = a.p.distanceTo(n.p); if (ad < td) { td = ad; tgt = a; } }
    let speed = 0;
    if (tgt && this.world.col.segmentClear({ x: n.p.x, y: n.p.y + 1.5, z: n.p.z }, { x: tgt.p.x, y: tgt.p.y + tgt.def.height * 0.6, z: tgt.p.z })) {
      n.aiming = true; n.yaw = dampAngle(n.yaw, Math.atan2(-(tgt.p.x - n.p.x), -(tgt.p.z - n.p.z)), 8, dt);
      if (n.cd <= 0) {
        n.cd = n.def.gun === 'shotgun' ? 1.6 : 0.7 + this.rng.range(0, 0.7);
        const hit = this.rng.chance(clamp(0.75 - td / 50, 0.25, 0.7));
        const from = n.gun ? n.gun.userData.muzzle.getWorldPosition(new THREE.Vector3()) : n.p.clone().setY(n.p.y + 1.4);
        const to = tgt.p.clone().setY(tgt.p.y + tgt.def.height * 0.6); if (!hit) to.add(new THREE.Vector3(this.rng.range(-2, 2), this.rng.range(-1, 1.5), this.rng.range(-2, 2)));
        this.combat.fx.tracer(from, to, 0xffd890, 0.035, 0.07, 0); this.combat.fx.muzzle(from, to.clone().sub(from).normalize(), 0xffc070, 0.7);
        Audio.play(n.def.gun === 'shotgun' ? 'shotgun' : n.def.gun === 'pistol' ? 'pistol' : 'rifle', { pos: from, vol: 0.6 });
        if (hit) this.aliens.damage(tgt, n.def.dmg * (n.def.gun === 'shotgun' ? 2.5 : 1), { part: 'body', from: n.p, kind: 'bullet', point: to });
        n.recoil = 1;
      }
      if (d > 8) speed = 3.5;
    } else if (d > 1.5) speed = d > 10 ? 6.5 : d > 4 ? 4.2 : 2.2;
    // cura da enfermeira
    if (n.def.medic && P.hp < 50 && dp < 6) { n.healCd = (n.healCd || 0) - dt; if (n.healCd <= 0) { n.healCd = 30; P.heal(25); Bus.notify(n.name + ' cuidou dos seus ferimentos (+25)', 'ok'); } }
    if (speed > 0) {
      let tx = gx, tz = gz;
      if (!n.level) {
        n.pathT -= dt;
        if (!this.world.nav.lineFree(n.p.x, n.p.z, gx, gz)) { if (!n.path || n.pathT <= 0) { n.path = this.world.nav.findPath(n.p.x, n.p.z, gx, gz, 3000); n.pathT = 1; } if (n.path && n.path.length) { if (Math.hypot(n.path[0].x - n.p.x, n.path[0].z - n.p.z) < 0.8) n.path.shift(); if (n.path.length) { tx = n.path[0].x; tz = n.path[0].z; } } }
        else n.path = null;
      }
      const dx = tx - n.p.x, dz = tz - n.p.z; const L = Math.hypot(dx, dz) || 1;
      if (!n.aiming) n.yaw = dampAngle(n.yaw, Math.atan2(-dx, -dz), 8, dt);
      n.vel.x = damp(n.vel.x, dx / L * speed, 8, dt); n.vel.z = damp(n.vel.z, dz / L * speed, 8, dt);
    } else { n.vel.x = damp(n.vel.x, 0, 8, dt); n.vel.z = damp(n.vel.z, 0, 8, dt); if (!n.aiming) n.yaw = dampAngle(n.yaw, P.yaw, 2, dt); }
    n.p.x += n.vel.x * dt; n.p.z += n.vel.z * dt;
    const g = this.world.col.resolve(n.p, 0.33, 1.8, 0.5, n.level ? n.p.y - 30 : 0);
    n.p.y = damp(n.p.y, g, 12, dt);
    if (P.mode === 'swim' && !n.level) { n.p.z = Math.min(n.p.z, 499); }
    n.speed = Math.hypot(n.vel.x, n.vel.z);
  }
  save() { return this.list.map((n) => ({ id: n.id, loc: n.loc, present: n.present })); }
  load(s) { if (!s) return; for (const d of s) { const n = this.get(d.id); if (!n) continue; n.present = d.present; this.setLoc(d.id, d.loc); } }
}
