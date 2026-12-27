// Veículos que funcionam (os queimados não andam): dirigir, atropelar aliens, quebrar e explodir.
import * as THREE from 'three';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { clamp, damp, dampAngle, RNG } from '../core/utils.js';
import { G, Bus, noise } from './ctx.js';
import { buildProp } from '../world/props.js';
import { merge } from '../world/geom.js';
import { MAP, roadX, POI, CRATER_R, terrainG, seabedY } from '../world/layout.js';

const NAMES = { lancha: 'a lancha', car: 'o carro', policeCar: 'a viatura', van: 'a van', moto: 'a moto' };

export class Vehicles {
  constructor(scene, world, plan, houseXZ) {
    this.scene = scene; this.world = world; this.list = []; this.cur = null;
    this.broken = plan.props.filter((p) => (p.type === 'car' || p.type === 'van' || p.type === 'truck' || p.type === 'bus' || p.type === 'policeCar' || p.type === 'moto') && p.burned);
    const rng = new RNG(5150);
    const spots = [];
    const nearRoad = (x, z) => { const k = Math.round((x + MAP.HALF) / MAP.B); const rx = roadX(clamp(k, 1, 13)); return { x: rx + 3.5, z }; };
    if (houseXZ) spots.push({ ...nearRoad(houseXZ.x, houseXZ.z), type: 'car' });
    spots.push({ x: POI.camp.x + 40 + 3.5, z: POI.camp.z - 10, type: 'van' });
    spots.push({ x: roadX(2) + 3.5, z: POI.start.z - 20, type: 'policeCar' });
    spots.push({ x: roadX(2) - 3.5, z: POI.start.z - 8, type: 'moto' }); spots.push({ x: POI.camp.x + 40 - 3.5, z: POI.camp.z + 6, type: 'moto' });
    for (let n = 0; n < 60 && spots.length < 22; n++) {
      const k = rng.int(1, 13), along = rng.range(-520, 470); const horiz = rng.chance(0.5);
      const x = horiz ? along : roadX(k) + rng.pick([-3.5, 3.5]), z = horiz ? roadX(k) + rng.pick([-3.5, 3.5]) : along;
      if (Math.hypot(x, z) < CRATER_R + 20) continue;
      spots.push({ x, z, type: rng.weighted([['car', 6], ['van', 2], ['policeCar', 1], ['moto', 4]]), rot: horiz ? Math.PI / 2 : 0 });
    }
    for (const s of spots) {
      let ok = null; for (let k = 0; k < 12; k++) { const x = s.x + (k ? rng.range(-10, 10) : 0), z = s.z + (k ? rng.range(-10, 10) : 0); if (this.free(x, z)) { ok = { x, z }; break; } }
      if (!ok) continue;
      this.list.push(this.make(s.type, ok.x, ok.z, (s.rot || 0) + (rng.chance(0.5) ? Math.PI : 0) + rng.range(-0.2, 0.2), rng.int(0, 7)));
    }
    // lanchas no mar: uma do lado de cada píer de pesca e outras perto da orla
    const fs = plan.fishSpots || [];
    for (let k = 0; k + 3 < fs.length; k += 4) this.list.push(this.make('lancha', fs[k].x + 8.2 - 12, 546, Math.PI, 2));
    for (const [x, z] of [[-150, 575], [260, 580], [520, 600]]) this.list.push(this.make('lancha', x, z, rng.range(0, 6.28), 3));
    this.light = new THREE.SpotLight(0xfff0d0, 0, 60, 0.55, 0.5, 1.2); this.light.visible = false; scene.add(this.light); scene.add(this.light.target);
    this.combat = null; this.aliens = null; this.noiseT = 0;
  }
  free(x, z) { const nav = this.world.nav; for (const [dx, dz] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 2.5], [0, -2.5]]) if (!nav.isFree(x + dx, z + dz)) return false; return true; }
  make(type, x, z, yaw, color) {
    const buckets = {};
    const X = { rng: new RNG(color + 7), add: (mat, g) => (buckets[mat] ||= []).push(g), col: () => {}, decal: () => {}, sign: () => {} };
    buildProp(type === 'lancha' ? { type: 'boat', small: true, x: 0, z: 0, rot: 0, drive: true } : { type, x: 0, z: 0, rot: 0, burned: false, color, drive: true }, X);
    const root = new THREE.Group();
    for (const [mat, list] of Object.entries(buckets)) { const m = new THREE.Mesh(merge(list), mat === 'metal' || mat === 'carpaint' ? (this.paint ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.55 })) : (this.world.M[mat] || this.world.M.metal)); m.castShadow = true; m.receiveShadow = true; root.add(m); }
    root.position.set(x, 0, z); root.rotation.y = yaw + Math.PI; this.scene.add(root);
    const v = { type, name: NAMES[type] || 'o veículo', root, p: new THREE.Vector3(x, 0, z), yaw, v: 0, steer: 0, hp: 260, broken: false, box: null };
    v.damage = (d) => this.damageV(v, d);
    this.addBox(v);
    return v;
  }
  addBox(v) { if (v.type === 'lancha') { v.box = this.world.col.add({ x: v.p.x, z: v.p.z, hx: 0.9, hz: 2.6, rot: v.yaw, y0: -3, y1: -0.8, kind: 'prop' }); return; } const m = v.type === 'moto'; v.box = this.world.col.add({ x: v.p.x, z: v.p.z, hx: m ? 0.35 : 0.95, hz: m ? 1.05 : 2.2, rot: v.yaw, y0: 0, y1: m ? 1.1 : 1.45, kind: 'prop' }); }
  removeBox(v) { if (v.box) { this.world.col.remove(v.box); v.box = null; } }
  nearest(P, R) {
    let best = null, bd = R;
    for (const v of this.list) { const d = Math.hypot(v.p.x - P.p.x, v.p.z - P.p.z) - (v.type === 'lancha' ? 1.8 : 1.2); if (d < bd && Math.abs(P.p.y - v.p.y) < (v.type === 'lancha' ? 3.2 : 2)) { bd = d; best = v; } }
    if (!best && !P.level) for (const p of this.broken) { const d = Math.hypot(p.x - P.p.x, p.z - P.p.z) - 1.4; if (d < Math.min(bd, 1.6)) { bd = d; best = { broken: true, name: p.type === 'bus' ? 'Ônibus' : p.type === 'truck' ? 'Caminhão' : p.type === 'moto' ? 'Moto' : 'Carro', p: new THREE.Vector3(p.x, 0, p.z) }; } }
    return best;
  }
  driven() { return this.cur; }
  exitTarget(P) { return { kind: 'exitVehicle', label: 'Sair do veículo', s: 0 }; }
  enter(v, P) {
    if (v.broken) return;
    this.cur = v; v.driver = P; this.removeBox(v);
    P.mode = 'drive'; P.vehicle = this; P.model.root.visible = true; Audio.play('open', { pos: v.p });
    if (P.mode === 'swim') { P.depth = 0; P.under = false; }
    Bus.hint(v.type === 'lancha' ? 'Lancha: W/S acelerar e ré · A/D virar · E sair (você cai na água). Só anda no mar!' : v.type === 'moto' ? 'Moto: W/S acelerar e frear · A/D inclinar e virar · E descer. É rápida, mas cuidado com as batidas!' : 'W/S acelerar e frear · A/D virar · E sair. O motor faz barulho e atrai aliens!', 5);
  }
  exit(P) {
    const v = this.cur; if (!v) return;
    const lx = Math.cos(v.yaw), lz = -Math.sin(v.yaw);
    let placed = false;
    for (const s of [-1, 1]) { const x = v.p.x - lx * 1.8 * s, z = v.p.z - lz * 1.8 * s; P.p.set(x, v.p.y, z); const g = this.world.col.resolve(P.p, 0.35, 1.8, 0.45, 0); if (Math.hypot(P.p.x - x, P.p.z - z) < 0.3) { P.p.y = g; placed = true; break; } }
    if (!placed) P.p.set(v.p.x, v.p.y + 1.6, v.p.z);
    P.mode = 'walk'; P.vehicle = null; P.onGround = false; P.vel.set(0, 0, 0); P.yaw = v.yaw;
    v.driver = null; v.v = 0; this.cur = null; this.addBox(v); Audio.engine(false); this.light.visible = false;
  }
  damageV(v, d) {
    v.hp -= d; if (v.hp <= 0 && !v.broken) {
      v.broken = true; const P = v.driver; if (P) this.exit(P);
      this.combat?.explode(v.p.clone().setY(1), 6, 90, 'alien', 'a explosão de um carro');
      v.root.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.25); } });
      this.world.fx?.addFire?.(v.p.x, 0.9, v.p.z, 0.9, true);
    }
  }
  explosion(pos, R, dmg) { for (const v of this.list) { const d = v.p.distanceTo(pos); if (d < R + 2 && !v.broken) this.damageV(v, dmg * (1 - d / (R + 2))); } }
  update(dt, P, inp) {
    const v = this.cur;
    if (v) {
      const m = inp ? Input.move() : { x: 0, y: 0 };
      const brake = inp && Input.down('jump');
      if (v.type === 'lancha') { this.updateBoat(v, dt, P, m, brake); return; }
      const moto = v.type === 'moto'; const max = v.type === 'van' ? 18 : moto ? 31 : 24;
      if (m.y > 0.1) v.v += (v.v < 0 ? 18 : moto ? 13 : 9) * m.y * dt; else if (m.y < -0.1) v.v += (v.v > 0 ? -18 : -6) * -m.y * dt; else v.v = damp(v.v, 0, 0.8, dt);
      if (brake) v.v = damp(v.v, 0, 4, dt);
      v.v = clamp(v.v, moto ? -3 : -7, max);
      v.steer = damp(v.steer, -m.x, 6, dt);
      v.yaw += v.steer * v.v * dt * (moto ? 0.11 : 0.09) * clamp(1.4 - Math.abs(v.v) / 40, 0.6, 1.2);
      v.lean = damp(v.lean || 0, moto ? clamp(-v.steer * Math.abs(v.v) * 0.028, -0.55, 0.55) : 0, 5, dt);
      const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw);
      v.p.x += fx * v.v * dt; v.p.z += fz * v.v * dt;
      const before = v.p.clone();
      const g = this.world.col.resolve(v.p, moto ? 0.55 : 1.25, 1.4, 0.5, P.level ? v.p.y - 20 : terrainG(v.p.x, v.p.z));
      v.p.y = damp(v.p.y, g, 10, dt);
      if (this.world.col.lastHitWall) { const hit = Math.abs(v.v); if (hit > 6) { this.damageV(v, hit * 1.5); P.damage(hit * 0.6, { who: 'uma batida de carro' }); Audio.play('hitHard', { pos: v.p, vol: 1 }); G.fxShake = Math.min(1.5, hit / 12); } v.v *= 0.35; }
      void before;
      // atropelar aliens
      if (this.aliens && Math.abs(v.v) > 4) for (const a of this.aliens.list) { if (!a.alive || a.def.fly) continue; if (a.p.distanceTo(v.p) < 2.4 + a.def.radius * 0.5) { const dmg = Math.abs(v.v) * (a.species === 'colosso' ? 3 : 7); this.aliens.damage(a, dmg, { part: 'body', from: v.p, kind: 'melee', knock: Math.abs(v.v) * 0.7 }); this.damageV(v, a.species === 'colosso' ? 40 : 8); v.v *= a.species === 'colosso' ? 0.2 : 0.8; Audio.play('hitFlesh', { pos: a.p }); } }
      v.root.position.copy(v.p); v.root.rotation.set(0, v.yaw + Math.PI, moto ? -v.lean : 0);
      P.p.copy(v.p); P.bodyYaw = v.yaw; P.updateModel(dt, moto ? { moto: true, steer: v.steer } : {});
      const rx = Math.cos(v.yaw), rz = -Math.sin(v.yaw);
      if (moto) { P.model.root.position.set(v.p.x - fx * 0.3 + rx * Math.sin(v.lean) * 0.4, v.p.y + 0.32, v.p.z - fz * 0.3 + rz * Math.sin(v.lean) * 0.4); P.model.root.rotation.set(0, v.yaw + Math.PI, -v.lean); }
      else { P.model.root.position.set(v.p.x - rx * 0.4 - fx * 0.25, v.p.y + 0.12, v.p.z - rz * 0.4 - fz * 0.25); P.model.root.rotation.set(0, v.yaw + Math.PI, 0); }
      Audio.engine(true, clamp(Math.abs(v.v) / max, 0, 1));
      this.noiseT -= dt; if (this.noiseT <= 0) { this.noiseT = 0.5; noise(v.p.x, v.p.y, v.p.z, 18 + Math.abs(v.v) * 1.5, 'motor'); }
      const night = G.night || 0; this.light.visible = night > 0.35; if (this.light.visible) { this.light.intensity = 220; this.light.position.set(v.p.x + fx * 2.3, v.p.y + 1.0, v.p.z + fz * 2.3); this.light.target.position.set(v.p.x + fx * 20, v.p.y - 1, v.p.z + fz * 20); }
      Audio.setListener(v.p, v.yaw);
    }
  }
  updateBoat(v, dt, P, m, brake) {
    const max = 22;
    if (m.y > 0.1) v.v += (v.v < 0 ? 12 : 7) * m.y * dt; else if (m.y < -0.1) v.v += (v.v > 0 ? -10 : -4) * -m.y * dt; else v.v = damp(v.v, 0, 0.5, dt);
    if (brake) v.v = damp(v.v, 0, 2, dt);
    v.v = clamp(v.v, -5, max); v.steer = damp(v.steer, -m.x, 4, dt);
    v.yaw += v.steer * dt * clamp(Math.abs(v.v) / 6, 0, 1) * Math.sign(v.v || 1) * 1.1;
    const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw);
    const ox = v.p.x, oz = v.p.z; v.p.x += fx * v.v * dt; v.p.z += fz * v.v * dt;
    // só anda na água: bate no cais, nos píeres e nos barcos
    const q = new THREE.Vector3(v.p.x, -1.3, v.p.z); this.world.col.resolve(q, 1.1, 1.2, 0.05, -12);
    const shore = v.p.z < 503 || seabedY(v.p.x, v.p.z) > -1.8 || Math.abs(v.p.x) > 740 || v.p.z > 750;
    if (this.world.col.lastHitWall || shore) { v.p.x = shore ? ox : q.x; v.p.z = shore ? oz : q.z; const hit = Math.abs(v.v); if (hit > 7) { this.damageV(v, hit); Audio.play('hitHard', { pos: v.p, vol: 0.8 }); G.fxShake = Math.min(1, hit / 15); } v.v *= -0.25; }
    const t = G.time || 0; const bob = Math.sin(t * 1.7 + v.p.x * 0.1) * 0.06 + Math.sin(t * 2.3) * 0.03;
    v.p.y = bob; const pitch = -clamp(v.v / max, -0.3, 1) * 0.12 + Math.sin(t * 1.3) * 0.02, roll = v.steer * clamp(v.v / max, 0, 1) * 0.12 + Math.sin(t * 1.9) * 0.025;
    v.root.position.copy(v.p); v.root.rotation.set(pitch, v.yaw + Math.PI, roll, 'YXZ');
    if (Math.abs(v.v) > 3 && Math.random() < dt * 12) this.world.fx?.splash?.(new THREE.Vector3(v.p.x - fx * 2.4, -1.2, v.p.z - fz * 2.4), 0.4);
    P.p.set(v.p.x, v.p.y - 1.1, v.p.z); P.bodyYaw = v.yaw; P.updateModel(dt, {});
    P.model.root.position.set(v.p.x - fx * 0.55, v.p.y - 1.25, v.p.z - fz * 0.55); P.model.root.rotation.set(0, v.yaw + Math.PI, 0);
    Audio.engine(true, clamp(Math.abs(v.v) / max, 0, 1) * 0.8);
    this.noiseT -= dt; if (this.noiseT <= 0) { this.noiseT = 0.5; noise(v.p.x, v.p.y, v.p.z, 14 + Math.abs(v.v), 'motor'); }
    Audio.setListener(v.p, v.yaw);
  }
  camera(cam, P, dt) {
    const v = this.cur; if (!v) return;
    this.camYaw = dampAngle(this.camYaw ?? v.yaw, Math.abs(v.v) > 2 ? v.yaw : P.yaw, Math.abs(v.v) > 2 ? 3 : 8, dt);
    if (Math.abs(v.v) > 2) P.yaw = dampAngle(P.yaw, v.yaw, 3, dt);
    const yaw = this.camYaw, pitch = clamp(P.pitch, -0.6, 0.3) - 0.15;
    const back = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    const piv = new THREE.Vector3(v.p.x, v.p.y + 1.9, v.p.z);
    const hit = this.world.col.raycast(piv, back, 8);
    const d = hit && hit.box !== 'ground' ? Math.max(1.5, hit.dist - 0.3) : 7.5;
    cam.position.copy(piv).addScaledVector(back, d); if (cam.position.y < v.p.y + 0.4) cam.position.y = v.p.y + 0.4;
    cam.rotation.order = 'YXZ'; cam.rotation.set(pitch, yaw, 0);
    cam.fov += (G.settings.fov + Math.abs(v.v) * 0.4 - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix();
  }
  save() { return this.list.map((v) => ({ x: v.p.x, z: v.p.z, yaw: v.yaw, hp: v.hp, broken: v.broken })); }
  load(s) {
    if (!s) return;
    s.forEach((d, i) => { const v = this.list[i]; if (!v) return; this.removeBox(v); v.p.set(d.x, v.type === 'lancha' ? 0 : this.world.groundBase(d.x, d.z), d.z); v.yaw = d.yaw; v.hp = d.hp; v.root.position.copy(v.p); v.root.rotation.y = v.yaw + Math.PI; if (d.broken && !v.broken) { v.broken = true; v.root.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.25); } }); } this.addBox(v); });
  }
}
