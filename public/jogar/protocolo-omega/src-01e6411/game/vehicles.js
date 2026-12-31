// Veículos que funcionam (os queimados não andam): dirigir, atropelar aliens, quebrar e explodir.
import * as THREE from 'three';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { clamp, damp, dampAngle, RNG } from '../core/utils.js';
import { G, Bus, noise } from './ctx.js';
import { buildProp } from '../world/props.js';
import { merge } from '../world/geom.js';
import { MAP, roadX, POI, CRATER_R, terrainG, seabedY } from '../world/layout.js';

// peso (kg) e meio-tamanho (largura, comprimento) de cada veículo, para as batidas
const SPEC = { moto: { m: 230, hx: 0.38, hz: 1.05 }, car: { m: 1300, hx: 0.95, hz: 2.2 }, policeCar: { m: 1500, hx: 0.97, hz: 2.3 }, van: { m: 2300, hx: 1.05, hz: 2.6 }, lancha: { m: 900, hx: 0.9, hz: 2.6 } };
// peso dos carros queimados parados na rua (não se mexem, mas a batida depende do peso deles)
const WRECK = { car: 1200, policeCar: 1400, van: 2200, truck: 9000, bus: 11000, moto: 200 };
// colisão entre duas caixas giradas (teste dos eixos separadores, 2D)
function obb(a, b) {
  const ax = [[Math.cos(a.yaw), -Math.sin(a.yaw)], [Math.sin(a.yaw), Math.cos(a.yaw)]], bx = [[Math.cos(b.yaw), -Math.sin(b.yaw)], [Math.sin(b.yaw), Math.cos(b.yaw)]];
  const dx = b.x - a.x, dz = b.z - a.z; let best = 1e9, n = null;
  for (const u of [...ax, ...bx]) {
    const ra = a.hx * Math.abs(u[0] * ax[0][0] + u[1] * ax[0][1]) + a.hz * Math.abs(u[0] * ax[1][0] + u[1] * ax[1][1]);
    const rb = b.hx * Math.abs(u[0] * bx[0][0] + u[1] * bx[0][1]) + b.hz * Math.abs(u[0] * bx[1][0] + u[1] * bx[1][1]);
    const d = dx * u[0] + dz * u[1]; const o = ra + rb - Math.abs(d);
    if (o <= 0) return null;
    if (o < best) { best = o; n = d < 0 ? [-u[0], -u[1]] : [u[0], u[1]]; }
  }
  return { depth: best, nx: n[0], nz: n[1] };
}

const NAMES = { lancha: 'a lancha', car: 'o carro', policeCar: 'a viatura', van: 'a van', moto: 'a moto' };

export class Vehicles {
  constructor(scene, world, plan, houseXZ) {
    this.scene = scene; this.world = world; this.list = []; this.cur = null;
    this.broken = plan.props.filter((p) => (p.type === 'car' || p.type === 'van' || p.type === 'truck' || p.type === 'bus' || p.type === 'policeCar' || p.type === 'moto') && p.burned);
    const rng = new RNG(5150);
    const spots = [];
    const nearRoad = (x, z) => { const k = Math.round((x + MAP.ORG) / MAP.B); const rx = roadX(clamp(k, 1, 9)); return { x: rx + 3.5, z }; };
    if (houseXZ) spots.push({ ...nearRoad(houseXZ.x, houseXZ.z), type: 'car' });
    spots.push({ x: POI.camp.x + 40 + 3.5, z: POI.camp.z - 10, type: 'van' });
    spots.push({ x: roadX(2) + 3.5, z: POI.start.z - 20, type: 'policeCar' });
    spots.push({ x: roadX(2) - 3.5, z: POI.start.z - 8, type: 'moto' }); spots.push({ x: POI.camp.x + 40 - 3.5, z: POI.camp.z + 6, type: 'moto' });
    for (let n = 0; n < 60 && spots.length < 17; n++) {
      const k = rng.int(1, 9), along = rng.range(-MAP.ORG + 40, MAP.COAST - 30); const horiz = rng.chance(0.5);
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
    for (let k = 0; k + 3 < fs.length; k += 4) this.list.push(this.make('lancha', fs[k].x + 8.2 - 12, MAP.COAST + 46, Math.PI, 2));
    for (const [x, z] of [[-150, MAP.COAST + 75], [190, MAP.COAST + 80], [350, MAP.COAST + 100]]) this.list.push(this.make('lancha', x, z, rng.range(0, 6.28), 3));
    // nas estradas da mata e dos sítios (no fim da lista: os jogos salvos guardam os veículos pela ordem)
    for (const [x, z, r, t] of [[-396.5, -60, 0, 'moto'], [396.5, 150, 0, 'van'], [-90, -403.5, Math.PI / 2, 'car'], [250, -396.5, Math.PI / 2, 'moto']]) for (let q = 0; q < 14; q++) { const zz = z + (r ? 0 : q * 5), xx = x + (r ? q * 5 : 0); if (this.free(xx, zz)) { this.list.push(this.make(t, xx, zz, r, q % 8)); break; } }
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
    for (const v of this.list) { if (v.mate) continue; const d = Math.hypot(v.p.x - P.p.x, v.p.z - P.p.z) - (v.type === 'lancha' ? 1.8 : 1.2); if (d < bd && Math.abs(P.p.y - v.p.y) < (v.type === 'lancha' ? 3.2 : 2)) { bd = d; best = v; } }
    if (!best && !P.level) for (const p of this.broken) { const d = Math.hypot(p.x - P.p.x, p.z - P.p.z) - 1.4; if (d < Math.min(bd, 1.6)) { bd = d; best = { broken: true, name: p.type === 'bus' ? 'Ônibus' : p.type === 'truck' ? 'Caminhão' : p.type === 'moto' ? 'Moto' : 'Carro', p: new THREE.Vector3(p.x, 0, p.z) }; } }
    return best;
  }
  driven() { return this.cur; }
  // farol: usa a mesma luz da lanterna do soldado (acender uma luz a mais fazia o jogo travar para refazer os materiais)
  headlight(P, v, fx, fz) {
    const f = P.flash; if (!f) return;
    if (!v) { if (this.hl) { this.hl = false; f.position.set(0.25, -0.15, 0); f.target.position.set(0, -0.2, -10); f.angle = 0.42; f.penumbra = 0.45; f.decay = 1.3; } return; }
    this.hl = true; const c = f.parent; c.updateWorldMatrix(true, false); f.intensity = 220; f.distance = 60; f.angle = 0.55; f.penumbra = 0.5; f.decay = 1.2; if (f.castShadow) f.shadow.autoUpdate = true;
    c.worldToLocal(f.position.set(v.p.x + fx * 2.3, v.p.y + 1.0, v.p.z + fz * 2.3)); c.worldToLocal(f.target.position.set(v.p.x + fx * 20, v.p.y - 1, v.p.z + fz * 20));
  }
  exitTarget(P) { return { kind: 'exitVehicle', label: 'Sair do veículo', s: 0 }; }
  enter(v, P) {
    if (v.broken || v.mate) return;
    this.cur = v; v.driver = P; this.removeBox(v); v.loose = false; v.vel = null; v.fallen = false; v.tilt = 0; v.spin = 0; v.slide = null;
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
    v.driver = null; v.v = 0; this.cur = null; this.addBox(v); Audio.engine(false); this.headlight(P, null);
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
    this.updateLoose(dt);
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
      this.bump(v, dt, P);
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
      // fumaça do escapamento (sai de trás, sobe e se espalha; mais forte acelerando)
      { const fxs = this.world.fx; const acc = Math.abs(m.y) > 0.1 ? 1 : 0.35; this.exT = (this.exT || 0) - dt * (moto ? 14 : 10) * acc;
        if (fxs?.smoke && this.exT <= 0) { this.exT = 1; const bk = moto ? 1.0 : 2.35, sd = moto ? 0.15 : 0.45; const ex = v.p.x - fx * bk + rx * sd, ez = v.p.z - fz * bk + rz * sd;
          fxs.smoke.spawn(ex, v.p.y + 0.35, ez, -fx * 0.6 + (Math.random() - 0.5) * 0.4, 0.5 + Math.random() * 0.3, -fz * 0.6 + (Math.random() - 0.5) * 0.4, 1.4 + Math.random(), 0.15, 1.1 + acc * 0.6, 0.42, 0.42, 0.44, 0.22 * acc + 0.08, -0.1, 0.8, (Math.random() - 0.5) * 1.5); } }
      Audio.engine(true, clamp(Math.abs(v.v) / max, 0, 1));
      this.noiseT -= dt; if (this.noiseT <= 0) { this.noiseT = 0.5; noise(v.p.x, v.p.y, v.p.z, 18 + Math.abs(v.v) * 1.5, 'motor'); }
      const night = G.night || 0; this.headlight(P, night > 0.35 ? v : null, fx, fz);
      Audio.setListener(v.p, v.yaw);
    }
  }
  // batidas com outros veículos: cada um tem peso e formato; o mais leve é jogado mais longe e gira
  bump(v, dt, P) {
    const sa = SPEC[v.type]; const A = { x: v.p.x, z: v.p.z, yaw: v.yaw, hx: sa.hx, hz: sa.hz };
    const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw);
    let vax = fx * v.v + (v.slide?.x || 0), vaz = fz * v.v + (v.slide?.z || 0);
    const others = [];
    for (const o of this.list) if (o !== v && o.type !== 'lancha' && Math.abs(o.p.x - v.p.x) < 7 && Math.abs(o.p.z - v.p.z) < 7 && Math.abs(o.p.y - v.p.y) < 2) others.push({ o, s: SPEC[o.type], m: SPEC[o.type].m });
    for (const p of this.broken) if (Math.abs(p.x - v.p.x) < 9 && Math.abs(p.z - v.p.z) < 9) { const big = p.type === 'bus' || p.type === 'truck'; others.push({ w: p, s: { hx: big ? 1.3 : p.type === 'moto' ? 0.38 : 1.0, hz: p.type === 'bus' ? 6 : p.type === 'truck' ? 4.2 : p.type === 'moto' ? 1.05 : p.type === 'van' ? 2.6 : 2.2 }, m: WRECK[p.type] || 1500 }); }
    for (const it of others) {
      const B = it.o ? { x: it.o.p.x, z: it.o.p.z, yaw: it.o.yaw, hx: it.s.hx, hz: it.s.hz } : { x: it.w.x, z: it.w.z, yaw: it.w.rot || 0, hx: it.s.hx, hz: it.s.hz };
      const c = obb(A, B); if (!c) continue;
      const ma = sa.m, mb = it.o && !it.o.broken ? it.m : it.m * 6; // carros quebrados quase não se mexem
      const ia = 1 / ma, ib = 1 / mb;
      // separa proporcional ao peso
      v.p.x -= c.nx * c.depth * ia / (ia + ib); v.p.z -= c.nz * c.depth * ia / (ia + ib);
      const ov = it.o ? (it.o.vel ||= { x: 0, z: 0 }) : { x: 0, z: 0 };
      if (it.o) { it.o.p.x += c.nx * c.depth * ib / (ia + ib); it.o.p.z += c.nz * c.depth * ib / (ia + ib); }
      const rel = (vax - ov.x) * c.nx + (vaz - ov.z) * c.nz; if (rel <= 0) continue;
      const e = 0.25; const j = (1 + e) * rel / (ia + ib);
      vax -= j * ia * c.nx; vaz -= j * ia * c.nz;
      if (it.o) {
        ov.x += j * ib * c.nx; ov.z += j * ib * c.nz;
        // giro: batida fora do centro faz o outro rodar
        const lx = A.x - B.x, lz = A.z - B.z; const arm = lx * -c.nz + lz * c.nx; it.o.spin = (it.o.spin || 0) + clamp(arm * j * ib * 0.25, -3, 3);
        it.o.loose = true;
      }
      // giro do seu carro também
      v.spin = (v.spin || 0) + clamp(((B.x - A.x) * -c.nz + (B.z - A.z) * c.nx) * j * ia * -0.12, -2, 2);
      const dv = j * ia; const hit = j / 1000;
      if (dv > 2.5 || hit > 6) {
        this.damageV(v, dv * 6 + hit * 0.8); if (it.o) this.damageV(it.o, j * ib * 6 + hit * 0.8);
        if (dv > 5) P.damage(dv * 1.2, { who: 'uma batida de carro' });
        Audio.play('hitHard', { pos: v.p, vol: clamp(hit / 12, 0.4, 1) }); G.fxShake = Math.min(1.5, dv / 8);
        noise(v.p.x, v.p.y, v.p.z, 30, 'batida');
      }
    }
    // volta para velocidade ao longo do carro + um pouco de derrapagem de lado
    const fwd = vax * fx + vaz * fz; v.v = fwd;
    const sx = vax - fx * fwd, sz = vaz - fz * fwd; v.slide = { x: sx, z: sz };
  }
  // veículos parados que levaram uma batida deslizam, giram e param pelo atrito
  updateLoose(dt) {
    for (const o of this.list) {
      if (o === this.cur) {
        if (o.slide) { o.p.x += o.slide.x * dt; o.p.z += o.slide.z * dt; const k = Math.exp(-3 * dt); o.slide.x *= k; o.slide.z *= k; }
        if (o.spin) { o.yaw += o.spin * dt; o.spin *= Math.exp(-3 * dt); if (Math.abs(o.spin) < 0.01) o.spin = 0; }
        continue;
      }
      if (!o.loose) continue;
      const vel = o.vel || { x: 0, z: 0 }; const sp = Math.hypot(vel.x, vel.z);
      o.p.x += vel.x * dt; o.p.z += vel.z * dt; o.yaw += (o.spin || 0) * dt;
      const fr = Math.exp(-(o.type === 'moto' ? 1.6 : 2.4) * dt); vel.x *= fr; vel.z *= fr; o.spin = (o.spin || 0) * Math.exp(-2.5 * dt);
      if (o.box) this.world.col.remove(o.box);
      const q = new THREE.Vector3(o.p.x, o.p.y, o.p.z); const g = this.world.col.resolve(q, o.type === 'moto' ? 0.5 : 1.15, 1.4, 0.5, terrainG(o.p.x, o.p.z));
      if (this.world.col.lastHitWall) { vel.x *= -0.2; vel.z *= -0.2; }
      o.p.x = q.x; o.p.z = q.z; o.p.y = g;
      if (o.type === 'moto' && sp > 5 && !o.fallen) { o.fallen = true; o.tilt = 1.35; }
      o.root.position.copy(o.p); o.root.rotation.set(0, o.yaw + Math.PI, o.tilt || 0);
      const sp2 = Math.hypot(vel.x, vel.z);
      if (o.box) this.world.col.move(o.box, o.p.x, o.p.z, undefined, undefined, o.yaw); else this.addBox(o);
      if (sp2 < 0.05 && Math.abs(o.spin) < 0.02) { o.loose = false; vel.x = vel.z = 0; o.spin = 0; }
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
    const shore = v.p.z < MAP.COAST + 3 || seabedY(v.p.x, v.p.z) > -1.8 || Math.abs(v.p.x) > MAP.HALF - 10 || v.p.z > MAP.COAST + 250;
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
