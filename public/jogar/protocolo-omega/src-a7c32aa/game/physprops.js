// Objetos soltos com física: caixas, caixotes e barris que você empurra andando, segura com as mãos,
// joga longe e quebra com soco, faca, coronhada, tiro ou explosão. Nas áreas seguras (refúgios) tem
// uma bancada de trabalho para fabricar coisas, melhorar armas com sucata e construir defesas.
import * as THREE from 'three';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { clamp, RNG } from '../core/utils.js';
import { G, Bus, noise } from './ctx.js';
import { ITEMS, RARITY, WEAPONS, magSize } from './items.js';

const KINDS = {
  caixa: { name: 'caixa de madeira', hx: 0.36, hy: 0.36, hp: 30, mass: 1, carry: true, mat: 'wood', loot: 0.45 },
  caixote: { name: 'caixote', hx: 0.24, hy: 0.22, hp: 18, mass: 0.6, carry: true, mat: 'wood', loot: 0.3 },
  barril: { name: 'barril', hx: 0.3, hy: 0.45, hp: 70, mass: 2.6, carry: false, mat: 'metal', loot: 0.25, round: true },
  tambor: { name: 'tambor de combustível', hx: 0.3, hy: 0.45, hp: 40, mass: 2.4, carry: false, mat: 'red', loot: 0, round: true, boom: true },
};
// o que dá para construir na área segura (custo em sucata e peças)
export const BUILDS = [
  { id: 'barricada', name: 'Barricada de madeira', cost: { sucata: 12 }, hx: 1.3, hz: 0.18, h: 1.3 },
  { id: 'sacos', name: 'Muro de sacos de areia', cost: { sucata: 18 }, hx: 1.2, hz: 0.4, h: 0.95 },
  { id: 'holofote', name: 'Holofote', cost: { sucata: 15, bateria: 1 }, hx: 0.3, hz: 0.3, h: 2.6 },
  { id: 'torreta', name: 'Torreta automática', cost: { sucata: 40, eletronicos: 3 }, hx: 0.45, hz: 0.45, h: 1.3 },
  { id: 'caixa', name: 'Caixa de madeira', cost: { sucata: 4 }, prop: true },
];
const CRAFTS = [
  { id: 'leve', n: 20, name: '20 balas leves', cost: { sucata: 8 } },
  { id: 'cartucho', n: 8, name: '8 cartuchos', cost: { sucata: 10 } },
  { id: 'fuzil', n: 20, name: '20 balas de fuzil', cost: { sucata: 12 } },
  { id: 'bandagem', n: 2, name: '2 bandagens', cost: { sucata: 6 } },
  { id: 'granada', n: 1, name: '1 granada', cost: { sucata: 14, eletronicos: 1 } },
  { id: 'bolinha', n: 3, name: '3 bolinhas de distração', cost: { sucata: 3 } },
];
const SAFE_R = 34;

export class PhysProps {
  constructor(scene, world, plan, fx) {
    this.scene = scene; this.world = world; this.plan = plan; this.fx = fx; this.list = []; this.built = []; this.carry = null;
    const M = world.M;
    this.mats = {
      wood: new THREE.MeshStandardMaterial({ map: M.wood?.map || null, color: 0xb08a5a, roughness: 0.8, vertexColors: true }),
      metal: new THREE.MeshStandardMaterial({ color: 0x5b6a72, roughness: 0.45, metalness: 0.7, map: M.metal?.map || null, vertexColors: true }),
      red: new THREE.MeshStandardMaterial({ color: 0x9c2a1e, roughness: 0.5, metalness: 0.5, vertexColors: true }),
    };
    this.plain = { wood: new THREE.MeshStandardMaterial({ map: M.wood?.map || null, color: 0x9a7448, roughness: 0.85 }), metal: new THREE.MeshStandardMaterial({ color: 0x55606a, roughness: 0.45, metalness: 0.7 }) };
    this.geo = {
      caixa: crateGeo(0.72), caixote: crateGeo(0.48, 0.44), barril: barrelGeo(), tambor: barrelGeo(),
    };
    this.chipGeo = new THREE.BoxGeometry(0.12, 0.04, 0.22);
    this.chips = [];
    const rng = new RNG(4242);
    // espalha pelas ruas e calçadas (mais nos refúgios, para construir e treinar)
    const spots = [];
    for (const b of plan.blocks) {
      if (b.dk === 'X' || b.dk === 'T' || b.dk === 'W') continue;
      const L = b.lot; const n = rng.int(0, 2); L.w = L.d = L.s;
      for (let k = 0; k < n; k++) { const side = rng.int(0, 3); const t = rng.range(-0.45, 0.45); const hw = (L.w || 60) / 2 + 2.2, hd = (L.d || 60) / 2 + 2.2;
        const x = L.cx + (side < 2 ? t * hw * 2 : (side === 2 ? -hw : hw)), z = L.cz + (side < 2 ? (side === 0 ? -hd : hd) : t * hd * 2); spots.push([x, z]); }
    }
    for (const r of plan.special.refuges || []) for (let k = 0; k < 6; k++) spots.push([r.x + rng.range(-14, 14), r.z + rng.range(-14, 14)]);
    for (const [x, z] of spots) {
      if (!world.nav.isFree(x, z)) continue;
      const kind = rng.weighted([['caixa', 5], ['caixote', 3], ['barril', 2], ['tambor', 1]]);
      const g = world.groundBase(x, z); if (g > 30) continue;
      const n = kind === 'caixa' && rng.chance(0.3) ? 2 : 1;
      for (let s = 0; s < n; s++) this.spawn(kind, x + (s ? rng.range(-0.1, 0.1) : 0), g + s * 0.73, z + (s ? rng.range(-0.1, 0.1) : 0), rng.range(0, 6.28));
    }
    this.combat = null; this.player = null; this.aliens = null;
    // bancadas de trabalho nos refúgios
    this.benches = [];
    for (const r of plan.special.refuges || []) { const x = r.x - 6, z = r.z - 6; this.benches.push({ x, z, refuge: r }); this.addBench(x, z); }
    this.turrets = []; this.n0 = this.list.length;
  }
  spawn(kind, x, y, z, yaw) {
    const K = KINDS[kind];
    const mesh = new THREE.Mesh(this.geo[kind], this.mats[K.mat]); mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.position.set(x, y + K.hy, z); mesh.rotation.y = yaw; this.scene.add(mesh);
    const o = { kind, K, mesh, p: new THREE.Vector3(x, y, z), vel: new THREE.Vector3(), yaw, spin: 0, hp: K.hp, alive: true, sleep: true, r: Math.max(K.hx, K.hy) + 0.1 };
    o.box = this.world.col.add({ x, z, hx: K.hx, hz: K.hx, rot: yaw, y0: y, y1: y + K.hy * 2, kind: 'prop', phys: o });
    o.pos = new THREE.Vector3(x, y + K.hy, z); // alvo de tiro (combate)
    o.hit = (d, at, by) => this.damage(o, d, at, by);
    o.npc = false; o.prop = true;
    this.list.push(o); if (this.combat) this.combat.targets.push(o);
    return o;
  }
  register(combat) { this.combat = combat; for (const o of this.list) combat.targets.push(o); }
  // ---------- dano e quebra ----------
  damage(o, d, at, by) {
    if (!o.alive) return; o.hp -= d;
    if (at) { const push = new THREE.Vector3(o.p.x - at.x, 0, o.p.z - at.z); if (push.lengthSq() > 1e-4) push.normalize(); o.vel.addScaledVector(push, clamp(d / (8 * o.K.mass), 0, 6)); o.vel.y += clamp(d / 30, 0, 2.5) / o.K.mass; o.sleep = false; }
    Audio.play(o.K.mat === 'wood' ? 'hitHard' : 'hitHard', { pos: o.p, vol: 0.5 });
    if (o.hp <= 0) this.breakObj(o, by);
  }
  breakObj(o, by) {
    o.alive = false; if (this.carry === o) this.drop(true);
    this.world.col.remove(o.box); this.scene.remove(o.mesh);
    const c = o.mesh.position;
    // lascas de madeira / pedaços de metal voando
    for (let k = 0; k < (o.K.mat === 'wood' ? 14 : 8); k++) {
      const m = new THREE.Mesh(this.chipGeo, this.plain[o.K.mat] || this.plain.metal); m.position.set(c.x + (Math.random() - 0.5) * o.K.hx, c.y + (Math.random() - 0.5) * o.K.hy, c.z + (Math.random() - 0.5) * o.K.hx);
      m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); m.castShadow = true; this.scene.add(m);
      this.chips.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 6, 2 + Math.random() * 4, (Math.random() - 0.5) * 6), t: 0, spin: (Math.random() - 0.5) * 12 });
    }
    this.fx?.impact?.(c.clone(), new THREE.Vector3(0, 1, 0), 'hard');
    Audio.play('hitHard', { pos: c, vol: 1 });
    noise(c.x, c.y, c.z, 9, 'quebra');
    if (o.K.boom && this.combat) { setTimeout(() => this.combat.explode(c.clone(), 5.5, 110, by === 'player' ? 'player' : 'alien', 'um tambor de combustível'), 60); return; }
    // pode ter coisas dentro
    const inv = this.inv;
    if (by === 'player' && inv && Math.random() < o.K.loot) {
      const r = Math.random(); const got = r < 0.45 ? { sucata: 2 + Math.floor(Math.random() * 6) } : r < 0.65 ? { id: 'leve', n: 8 + Math.floor(Math.random() * 10) } : r < 0.8 ? { id: 'comida', n: 1 } : r < 0.9 ? { id: 'bandagem', n: 1 } : { id: 'eletronicos', n: 1 };
      if (got.sucata) { inv.sucata += got.sucata; inv.changed(); Bus.toast('Dentro da ' + o.K.name + ': ' + got.sucata + ' de sucata'); }
      else if (inv.add({ id: got.id, n: got.n }) === 0) Bus.toast('Dentro da ' + o.K.name + ': ' + (ITEMS[got.id]?.name || got.id) + (got.n > 1 ? ' x' + got.n : ''));
    }
  }
  // corpo a corpo: soco, chute, faca ou coronhada acertam o objeto na frente
  meleeTarget(p, yaw, R) {
    let best = null, bd = R; const fx = Math.cos(yaw), fz = -Math.sin(yaw);
    // atenção: o jogador olha para (-sin yaw, -cos yaw)
    const ax = -Math.sin(yaw), az = -Math.cos(yaw); void fx; void fz;
    for (const o of this.list) { if (!o.alive || o === this.carry) continue; const dx = o.p.x - p.x, dz = o.p.z - p.z; const d = Math.hypot(dx, dz) - o.K.hx; if (d > bd || Math.abs(o.p.y - p.y) > 1.6) continue; if ((dx * ax + dz * az) / Math.max(0.01, Math.hypot(dx, dz)) < 0.45) continue; bd = d; best = o; }
    return best;
  }
  // ---------- segurar, soltar e jogar ----------
  pick(o, P) { if (!o.alive || !o.K.carry) return; this.carry = o; this.world.col.remove(o.box); o.sleep = false; P.carry = o; Audio.play('pickup', { pos: o.p, vol: 0.5 }); Bus.hint('Segurando a ' + o.K.name + '. [E] soltar · [clique] jogar longe.', 4); }
  drop(silent, throwIt) {
    const o = this.carry; if (!o) return; const P = this.player; this.carry = null; if (P) P.carry = null;
    if (o.alive) {
      if (throwIt && P) { const sp = 9 / o.K.mass; o.vel.set(-Math.sin(P.yaw) * Math.cos(P.pitch) * sp, Math.sin(P.pitch) * sp + 2.5, -Math.cos(P.yaw) * Math.cos(P.pitch) * sp); o.thrown = true; Audio.play('whoosh', { pos: o.p, vol: 0.6 }); }
      else o.vel.set(0, 0, 0);
      o.sleep = false; this.world.col.move(o.box, o.p.x, o.p.z, o.p.y, o.p.y + o.K.hy * 2, o.yaw);
    }
    if (!silent) Audio.play('pickup', { pos: o.p, vol: 0.3 });
  }
  interactables(P) {
    const out = [];
    if (P.level) return out;
    if (this.carry) { out.push({ id: 'soltar', x: P.p.x, z: P.p.z, r: 5, label: 'Soltar a ' + this.carry.K.name, action: () => this.drop() }); return out; }
    if (P.mode === 'walk') for (const o of this.list) { if (!o.alive || !o.K.carry) continue; const d = Math.hypot(o.p.x - P.p.x, o.p.z - P.p.z); if (d < 1.6 && Math.abs(o.p.y - P.p.y) < 1.2) out.push({ id: 'pegar', x: o.p.x, z: o.p.z, y: o.p.y, r: 1.6, label: 'Segurar a ' + o.K.name, action: () => this.pick(o, P) }); }
    for (const b of this.benches) out.push({ id: 'bancada', x: b.x, z: b.z, r: 2.4, label: 'Usar a bancada de trabalho', action: () => this.openBench(b) });
    return out;
  }
  // ---------- física ----------
  update(dt, P) {
    this.player = P;
    const col = this.world.col; const px = P.p.x, pz = P.p.z;
    // segurando: a caixa fica na frente do peito
    if (this.carry) {
      const o = this.carry; const ax = -Math.sin(P.yaw), az = -Math.cos(P.yaw);
      o.p.set(P.p.x + ax * 0.62, P.p.y + 0.95 - o.K.hy, P.p.z + az * 0.62); o.yaw = P.yaw;
      if (P.mode !== 'walk' || P.level) this.drop();
      else if (Input.pressed('fire') && !this.ui?.open) this.drop(false, true);
    }
    // empurrar andando: o jogador encosta e anda na direção da caixa
    const mi = Input.move(); const mv = (Math.abs(mi.x) + Math.abs(mi.y) > 0.2) ? { x: Math.cos(P.yaw) * mi.x - Math.sin(P.yaw) * mi.y, z: -Math.sin(P.yaw) * mi.x - Math.cos(P.yaw) * mi.y } : null; const pushSp = Input.down('sprint') ? 3.2 : 2.2;
    for (const o of this.list) {
      if (!o.alive) continue;
      const dx = o.p.x - px, dz = o.p.z - pz; const d2 = dx * dx + dz * dz; o.mesh.visible = d2 < 85 * 85; // longe não aparece: não gasta desenho
      if (o === this.carry) { o.mesh.position.set(o.p.x, o.p.y + o.K.hy, o.p.z); o.mesh.rotation.set(0, o.yaw, 0); o.pos.copy(o.mesh.position); continue; }
      if (d2 > 60 * 60) continue;
      if (!P.level && P.mode === 'walk' && d2 < (o.K.hx + 0.75) ** 2 && Math.abs(o.p.y - P.p.y) < 0.8) {
        const d = Math.sqrt(d2) || 0.01; const wx = mv ? mv.x : 0, wz = mv ? mv.z : 0; const wl = Math.hypot(wx, wz);
        if (wl > 0.1 && (dx * wx + dz * wz) / (d * wl) > 0.55) { const sp = clamp(pushSp, 1.2, 3.2) / o.K.mass; o.vel.x = wx / wl * sp; o.vel.z = wz / wl * sp; o.sleep = false; o.pushT = 0.15; if ((this.pushSnd = (this.pushSnd || 0) - dt) <= 0) { this.pushSnd = 0.5; Audio.play('step', { pos: o.p, vol: 0.4 }); } P.pushing = 0.2; }
      }
      if (o.sleep) continue;
      o.vel.y -= 18 * dt;
      col.remove(o.box);
      o.p.x += o.vel.x * dt; o.p.z += o.vel.z * dt; o.p.y += o.vel.y * dt;
      const base = this.world.groundBase(o.p.x, o.p.z);
      const g = col.resolve(o.p, o.K.hx * 0.95, o.K.hy * 2, 0.25, base);
      if (col.lastHitWall && o.thrown) { const s = Math.hypot(o.vel.x, o.vel.z); if (s > 5) this.damage(o, s * 2.5, null, 'player'); o.vel.x *= -0.3; o.vel.z *= -0.3; }
      if (o.p.y <= g) {
        if (o.vel.y < -7 && o.thrown) this.damage(o, -o.vel.y * 2, null, 'player');
        o.p.y = g; o.vel.y = Math.abs(o.vel.y) > 3 ? -o.vel.y * 0.25 : 0; o.thrown = o.vel.y > 0 && o.thrown;
        const f = o.pushT > 0 ? 0 : 7; o.vel.x -= o.vel.x * Math.min(1, f * dt); o.vel.z -= o.vel.z * Math.min(1, f * dt);
      }
      o.pushT = (o.pushT || 0) - dt;
      if (o.K.round) o.spin += Math.hypot(o.vel.x, o.vel.z) * dt * 0.5; else o.yaw += (o.vel.x * 0.07 - o.vel.z * 0.05) * dt;
      // caixas jogadas acertam aliens
      if (o.thrown && this.aliens) for (const a of this.aliens.list) { if (!a.alive || a.level) continue; if (a.p.distanceTo(o.p) < a.def.radius + o.r + 0.3) { this.aliens.damage(a, 35 * o.K.mass, { part: 'body', from: P.p, kind: 'melee', knock: 4 }); Bus.dmgNum(a.p.clone().setY(a.p.y + 1.5), 35 * o.K.mass, false); this.damage(o, 40, null, 'player'); o.thrown = false; break; } }
      if (o.alive) col.move(o.box, o.p.x, o.p.z, o.p.y, o.p.y + o.K.hy * 2, o.yaw);
      o.mesh.position.set(o.p.x, o.p.y + o.K.hy, o.p.z); o.mesh.rotation.set(o.K.round ? 0 : 0, o.yaw, 0);
      o.pos.copy(o.mesh.position);
      if (Math.abs(o.vel.x) + Math.abs(o.vel.z) + Math.abs(o.vel.y) < 0.03 && o.p.y - g < 0.01) o.sleep = true;
    }
    // lascas
    for (let i = this.chips.length - 1; i >= 0; i--) {
      const c = this.chips[i]; c.t += dt; c.v.y -= 15 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.spin * dt; c.m.rotation.z += c.spin * 0.7 * dt;
      const g = this.world.groundBase(c.m.position.x, c.m.position.z); if (c.m.position.y < g + 0.02) { c.m.position.y = g + 0.02; c.v.multiplyScalar(0.3); c.spin *= 0.3; }
      if (c.t > 8) { this.scene.remove(c.m); this.chips.splice(i, 1); }
    }
    this.updateTurrets(dt);
  }
  // ---------- bancada de trabalho ----------
  addBench(x, z) {
    const g = new THREE.Group(); const w = this.plain.wood, m = this.plain.metal;
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.9), w); top.position.y = 0.92; g.add(top);
    for (const [lx, lz] of [[-1, -0.38], [1, -0.38], [-1, 0.38], [1, 0.38]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), m); l.position.set(lx, 0.45, lz); g.add(l); }
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.05, 0.8), w); shelf.position.y = 0.3; g.add(shelf);
    const vise = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.18, 0.2), m); vise.position.set(0.8, 1.06, 0.2); g.add(vise);
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 0.05), w); board.position.set(0, 1.55, -0.45); g.add(board);
    for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.35, 0.03), m); t.position.set(-0.8 + k * 0.35, 1.6, -0.41); t.rotation.z = (k % 2 ? 0.3 : -0.2); g.add(t); }
    const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 10), m); gear.rotation.x = Math.PI / 2; gear.position.set(-0.6, 1.02, 0.1); g.add(gear);
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const y = this.world.groundBase(x, z); g.position.set(x, y, z); this.scene.add(g);
    this.world.col.add({ x, z, hx: 1.1, hz: 0.45, rot: 0, y0: y, y1: y + 0.97, kind: 'prop' });
  }
  has(cost) { const inv = this.inv; return Object.entries(cost).every(([k, v]) => k === 'sucata' ? inv.sucata >= v : inv.count(k) >= v); }
  pay(cost) { const inv = this.inv; for (const [k, v] of Object.entries(cost)) { if (k === 'sucata') inv.sucata -= v; else inv.remove(k, v); } inv.changed(); }
  costText(cost) { return Object.entries(cost).map(([k, v]) => v + ' ' + (k === 'sucata' ? 'sucata' : (ITEMS[k]?.name || k).toLowerCase())).join(', '); }
  inSafe(x, z) { return (this.plan.special.refuges || []).some((r) => Math.hypot(r.x - x, r.z - z) < SAFE_R); }
  openBench(b) {
    const ui = this.ui; if (!ui) return; const inv = this.inv;
    const say = (text, opts) => ({ text, opts: opts.filter(Boolean) });
    const bye = { t: 'Fechar a bancada.' };
    const self = this;
    const main = () => say('Bancada de trabalho. Você tem ' + inv.sucata + ' de sucata. Aqui você fabrica coisas, melhora armas e constrói defesas no refúgio.', [
      { t: 'Melhorar uma arma', act: () => upg() },
      { t: 'Fabricar itens', act: () => craft() },
      { t: 'Construir no refúgio', act: () => build() },
      bye,
    ]);
    const upg = () => {
      const ws = ['primary', 'secondary'].map((s) => inv.equip[s]).filter((w) => w && WEAPONS[w.id]);
      if (!ws.length) return say('Você não está com nenhuma arma de fogo equipada.', [{ t: 'Voltar', act: main }, bye]);
      return say('Escolha a arma. Cada melhoria aumenta o dano e o pente.', [...ws.map((w) => {
        const r = w.r || 0; if (r >= RARITY.length - 1) return { t: ITEMS[w.id].name + ' (já está no máximo)', act: () => upg() };
        const cost = { sucata: 20 + r * 18, eletronicos: r }; if (!cost.eletronicos) delete cost.eletronicos;
        return { t: ITEMS[w.id].name + ': ' + RARITY[r].name + ' → ' + RARITY[r + 1].name + ' (' + self.costText(cost) + ')', act: () => { if (!self.has(cost)) return say('Falta material: precisa de ' + self.costText(cost) + '.', [{ t: 'Voltar', act: upg }, bye]); self.pay(cost); w.r = r + 1; w.mag = Math.min(w.mag || 0, magSize(w)); inv.changed(); Audio.play('pickup'); Bus.notify(ITEMS[w.id].name + ' melhorada: ' + RARITY[w.r].name, 'ok'); self.player.refreshGear?.(self.combat?.slot); return say('Pronto! A ' + ITEMS[w.id].name + ' agora é ' + RARITY[w.r].name + '.', [{ t: 'Melhorar mais', act: upg }, { t: 'Voltar', act: main }, bye]); } };
      }), { t: 'Voltar', act: main }]);
    };
    const craft = () => say('O que fabricar?', [...CRAFTS.map((c) => ({ t: c.name + ' (' + self.costText(c.cost) + ')', act: () => {
      if (!self.has(c.cost)) return say('Falta material: precisa de ' + self.costText(c.cost) + '.', [{ t: 'Voltar', act: craft }, bye]);
      const isAmmo = ITEMS[c.id]?.type === 'ammo';
      if (!isAmmo && inv.add({ id: c.id, n: c.n }) > 0) return say('Inventário cheio.', [{ t: 'Voltar', act: craft }, bye]);
      self.pay(c.cost); if (isAmmo) { inv.ammo[c.id] = (inv.ammo[c.id] || 0) + c.n; inv.changed(); }
      Audio.play('pickup'); Bus.toast('Fabricado: ' + c.name); return craft();
    } })), { t: 'Voltar', act: main }]);
    const build = () => say('Escolha o que construir. Vai aparecer na sua frente, aqui dentro do refúgio.', [...BUILDS.map((s) => ({ t: s.name + ' (' + self.costText(s.cost) + ')', act: () => {
      if (!self.has(s.cost)) return say('Falta material: precisa de ' + self.costText(s.cost) + '.', [{ t: 'Voltar', act: build }, bye]);
      const P = self.player; const ax = -Math.sin(P.yaw), az = -Math.cos(P.yaw); const x = P.p.x + ax * 2.4, z = P.p.z + az * 2.4;
      if (!self.inSafe(x, z)) return say('Só dá para construir dentro da área segura do refúgio.', [bye]);
      self.pay(s.cost); self.place(s.id, x, z, P.yaw); Audio.play('pickup'); Bus.toast('Construído: ' + s.name);
      return say('Construído! Quer construir mais alguma coisa?', [{ t: 'Construir mais', act: build }, { t: 'Voltar', act: main }, bye]);
    } })), { t: 'Voltar', act: main }]);
    ui.openPanelDialogue({ name: 'Bancada de trabalho', def: { role: 'área segura' } }, main());
  }
  // ---------- construções ----------
  place(id, x, z, yaw, fromSave) {
    const s = BUILDS.find((b) => b.id === id); if (!s) return;
    const y = this.world.groundBase(x, z);
    if (s.prop) { this.spawn('caixa', x, y, z, yaw); if (!fromSave) this.built.push({ id, x, z, yaw }); return; }
    const g = new THREE.Group(); const w = this.plain.wood, m = this.plain.metal;
    if (id === 'barricada') { for (let k = 0; k < 4; k++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.07), w); pl.position.set(0, 0.25 + k * 0.32, 0); pl.rotation.z = (k % 2 ? 0.04 : -0.05); g.add(pl); } for (const sx of [-1.15, 1.15]) { const po = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), w); po.position.set(sx, 0.7, -0.08); g.add(po); } const x1 = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 0.05), w); x1.position.set(0, 0.7, 0.07); x1.rotation.z = 0.45; g.add(x1); }
    else if (id === 'sacos') { const sm = new THREE.MeshStandardMaterial({ color: 0x9a8a62, roughness: 0.95 }); for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - (r % 2); k++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.4, 4, 8), sm); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 1.6); b.position.set(-0.9 + k * 0.6 + (r % 2) * 0.3, 0.16 + r * 0.29, 0); g.add(b); } }
    else if (id === 'holofote') { const po = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.5, 8), m); po.position.y = 1.25; g.add(po); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.3, 12), m); hd.rotation.x = 1.2; hd.position.set(0, 2.5, -0.1); g.add(hd); const lens = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), new THREE.MeshBasicMaterial({ color: 0xfff4d0 })); lens.position.set(0, 2.44, -0.25); lens.rotation.x = 1.2 - Math.PI / 2; g.add(lens); const L = new THREE.SpotLight(0xfff0d0, 60, 30, 0.6, 0.5, 1.5); L.position.set(0, 2.5, 0); L.target.position.set(0, 0, -8); g.add(L); g.add(L.target); }
    else if (id === 'torreta') { const base = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 0.5, 10), m); base.position.y = 0.25; g.add(base); const head = new THREE.Group(); head.position.y = 0.85; const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.6), m); head.add(body); const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.7, 8), m); barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, -0.6); head.add(barrel); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3020 })); eye.position.set(0, 0.1, -0.31); head.add(eye); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 8), m); leg.position.y = 0.6; g.add(leg); g.add(head); this.turrets.push({ x, z, y: y + 0.85, head, cd: 0 }); }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.position.set(x, y, z); g.rotation.y = yaw; this.scene.add(g);
    this.world.col.add({ x, z, hx: s.hx, hz: s.hz, rot: yaw, y0: y, y1: y + s.h, kind: 'prop' });
    if (!fromSave) this.built.push({ id, x, z, yaw });
  }
  updateTurrets(dt) {
    if (!this.turrets.length || !this.aliens || !this.combat) return;
    for (const t of this.turrets) {
      t.cd -= dt; let best = null, bd = 26;
      for (const a of this.aliens.list) { if (!a.alive || a.level) continue; const d = Math.hypot(a.p.x - t.x, a.p.z - t.z); if (d < bd) { bd = d; best = a; } }
      if (!best) { t.head.rotation.y += dt * 0.4; continue; }
      const want = Math.atan2(-(best.p.x - t.x), -(best.p.z - t.z)); t.head.rotation.y = want - (t.head.parent?.rotation.y || 0);
      if (t.cd <= 0) { t.cd = 0.35; const from = new THREE.Vector3(t.x, t.y, t.z); const to = best.p.clone().setY(best.p.y + best.def.height * 0.6); this.fx?.tracer?.(from, to, 0xffd890, 0.035, 0.07, 0, 6); this.aliens.damage(best, 9, { part: 'body', from, kind: 'bullet', point: to }); Audio.play('pistol', { pos: from, vol: 0.5 }); }
    }
  }
  save() { return { built: this.built, broken: this.list.slice(0, this.n0 ?? this.list.length).map((o, i) => (o.alive ? 0 : i + 1)).filter(Boolean) }; }
  load(s) {
    if (!s) return;
    for (const b of s.built || []) { this.place(b.id, b.x, b.z, b.yaw, true); this.built.push(b); }
    for (const i of s.broken || []) { const o = this.list[i - 1]; if (o && o.alive) { o.alive = false; this.world.col.remove(o.box); this.scene.remove(o.mesh); } }
  }
}

function crateGeo(s, h) {
  h = h || s; const g = new THREE.BoxGeometry(s, h, s, 1, 1, 1);
  // tábuas em relevo: chanfro nas bordas com cores de vértice (madeira mais escura nas quinas)
  const pos = g.attributes.position; const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0.85 + Math.random() * 0.15; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const frame = []; const t = 0.05; const w = s + 0.01;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const e = new THREE.BoxGeometry(t, h + 0.01, t); e.translate(sx * (s / 2 - t / 2 + 0.005), 0, sz * (s / 2 - t / 2 + 0.005)); frame.push(e); }
  for (const sy of [1, -1]) for (const r of [0, 1]) { const e = new THREE.BoxGeometry(r ? t : w, t, r ? w : t); e.translate(0, sy * (h / 2 - t / 2 + 0.005), 0); if (r) { const a = e.clone(); a.translate(s / 2 - t / 2, 0, 0); const b = e.clone(); b.translate(-s / 2 + t / 2, 0, 0); frame.push(a, b); } else { const a = e.clone(); a.translate(0, 0, s / 2 - t / 2); const b = e.clone(); b.translate(0, 0, -s / 2 + t / 2); frame.push(a, b); } }
  for (const e of frame) { const n = e.attributes.position.count; const c = new Float32Array(n * 3).fill(0.6); e.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  const out = mergeGeos([g.toNonIndexed(), ...frame.map((e) => e.toNonIndexed())]);
  return out;
}
function barrelGeo() {
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; const y = -0.45 + t * 0.9; const r = 0.27 + Math.sin(t * Math.PI) * 0.035 + ((i === 3 || i === 9) ? 0.012 : 0); pts.push(new THREE.Vector2(r, y)); }
  pts.unshift(new THREE.Vector2(0, -0.45)); pts.push(new THREE.Vector2(0, 0.45));
  const g = new THREE.LatheGeometry(pts, 18); g.computeVertexNormals();
  const n = g.attributes.position.count; const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i); const k = 0.8 + 0.2 * Math.abs(Math.sin(y * 9)); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
function mergeGeos(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
  for (const g of list) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); if (g.attributes.color) C.set(g.attributes.color.array, o * 3); else C.fill(1, o * 3, (o + c) * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2); o += c; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); out.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  return out;
}
