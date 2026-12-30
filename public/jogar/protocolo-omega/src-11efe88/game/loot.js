// Interação (tecla E): contêineres, itens no chão, escadas, portais, NPCs, veículos e pontos de missão.
import * as THREE from 'three';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { hashStr } from '../core/utils.js';
import { G, Bus, noise } from './ctx.js';
import { rollLoot, rollGroundItem, itemDef, itemName, RARITY } from './items.js';
import { CONTAINER_INFO } from '../world/props.js';

const LOW_CONT = new Set(['caixa', 'caixa_militar', 'cofre', 'corpo', 'mochila', 'entulho', 'capsula', 'suprimento', 'carga', 'coronel', 'ogiva', 'ferramentas', 'remedios']);
const HOLD = { gaveta: 0.5, armario: 0.8, caixa: 0.8, caixa_militar: 1.2, cofre: 2.2, corpo: 1.0, mochila: 0.6, entulho: 1.6, porta_malas: 1.2, capsula: 1.5, geladeira: 0.6, ferramentas: 0.8, arquivo: 0.8, armario_armas: 1.1, armario_medico: 0.8, suprimento: 1.0, carga: 1.0, coronel: 1.0, ogiva: 2.0, remedios: 0.8 };
const VERB = { entulho: 'Revirar', corpo: 'Revistar', mochila: 'Revistar', porta_malas: 'Abrir', capsula: 'Abrir' };

export class Loot {
  constructor(scene, world, levels, inv, plan) {
    this.scene = scene; this.world = world; this.levels = levels; this.inv = inv;
    this.containers = world.containers.filter((c) => !c.removed);
    this.byId = new Map(this.containers.map((c) => [c.id, c]));
    this.opened = {}; // id -> {items, sucata}
    this.ground = [];
    for (const g of plan.ground) { const it = rollGroundItem(hashStr('g' + G.seed + g.id), g.tier); if (it) this.ground.push({ id: g.id, x: g.x, y: world.groundBase(g.x, g.z), z: g.z, item: it, level: null }); }
    this.dropped = []; this.target = null; this.hold = 0; this.npcs = null; this.vehicles = null; this.missions = null; this.onRest = null; this.onOpen = null;
    const geo = new THREE.BoxGeometry(0.34, 0.2, 0.26); geo.translate(0, 0.1, 0);
    this.pickMeshes = []; for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x6b6250, emissive: 0xffd060, emissiveIntensity: 0.6, roughness: 0.6 })); m.visible = false; m.castShadow = true; scene.add(m); this.pickMeshes.push(m); }
    this.camp = plan.special.camp; this.refuges = plan.special.refuges || [{ fire: { x: this.camp.x, z: this.camp.z + 2 } }];
    this.t = 0;
  }
  allGround() { return this.ground.concat(this.dropped); }
  dropItems(pos, items, level = null) {
    for (const it of items) { const a = Math.random() * 6.28, r = Math.random() * 0.8; this.dropped.push({ id: 'd' + Math.random().toString(36).slice(2, 8), x: pos.x + Math.cos(a) * r, y: level ? pos.y : this.world.groundBase(pos.x, pos.z), z: pos.z + Math.sin(a) * r, item: it, level }); }
  }
  contents(c) {
    if (!this.opened[c.id]) { this.opened[c.id] = rollLoot(c, hashStr(G.seed + ':' + c.id)); G.stats.containers++; Bus.event('open', { id: c.id, type: c.type }); }
    return this.opened[c.id];
  }
  isEmpty(c) { const o = this.opened[c.id]; return !!o && o.items.length === 0 && !o.sucata; }
  take(c, idx) {
    const o = this.contents(c); const e = o.items[idx]; if (!e) return false;
    const left = this.inv.add({ ...e });
    if (left === e.n) { Bus.toast('Inventário cheio!'); return false; }
    Audio.play('pickup');
    if (left > 0) { e.n = left; Bus.toast('Inventário cheio — pegou só uma parte.'); } else o.items.splice(idx, 1);
    Bus.event('item', { id: e.id, n: e.n - left });
    Bus.notify('+ ' + itemName(e) + (e.n - left > 1 ? ' ×' + (e.n - left) : ''), 'item', e.r);
    return true;
  }
  takeSucata(c) { const o = this.contents(c); if (o.sucata) { this.inv.sucata += o.sucata; Bus.notify('+ ' + o.sucata + ' sucata', 'item'); o.sucata = 0; this.inv.changed(); Audio.play('pickup'); } }
  takeAll(c) { this.takeSucata(c); const o = this.contents(c); for (let i = o.items.length - 1; i >= 0; i--) this.take(c, i); }
  pickup(g) {
    const left = this.inv.add({ ...g.item });
    if (left === (g.item.n || 1)) { Bus.toast('Inventário cheio!'); return; }
    Audio.play('pickup'); Bus.notify('+ ' + itemName(g.item) + ((g.item.n || 1) - left > 1 ? ' ×' + ((g.item.n || 1) - left) : ''), 'item', g.item.r);
    Bus.event('item', { id: g.item.id, n: (g.item.n || 1) - left });
    if (left > 0) g.item.n = left; else { g.taken = true; this.ground = this.ground.filter((x) => x !== g); this.dropped = this.dropped.filter((x) => x !== g); }
  }
  dropFromBag(idx, P) {
    const e = this.inv.bag[idx]; if (!e) return;
    this.inv.bag.splice(idx, 1); this.inv.changed();
    const f = P.forward(); this.dropped.push({ id: 'd' + Math.random().toString(36).slice(2, 8), x: P.p.x + f.x * 0.9, y: P.p.y, z: P.p.z + f.z * 0.9, item: e, level: P.level });
  }
  // ---------- busca do alvo de interação ----------
  findTarget(P) {
    const fallen = this.coop && !P.dead && P.mode === 'walk' ? this.coop.fallen(P) : null; if (fallen) return { kind: 'mate', mate: fallen, label: 'Levantar ' + fallen.name, hold: 2.2, s: -9 };
    if (P.dead || P.mode === 'drive') return P.mode === 'drive' && this.vehicles ? this.vehicles.exitTarget(P) : null;
    const cands = [];
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    const score = (x, z, d) => { const dx = x - P.p.x, dz = z - P.p.z; const L = Math.hypot(dx, dz) || 1; return d - (dx * fx + dz * fz) / L * 0.6; };
    if (this.npcs) { const n = this.npcs.nearest(P, 2.8); if (n) cands.push({ kind: 'npc', npc: n, label: 'Falar com ' + n.name, s: score(n.p.x, n.p.z, n.p.distanceTo(P.p)) - 1 }); }
    if (this.vehicles && (P.mode === 'walk' || P.mode === 'swim')) { const v = this.vehicles.nearest(P, 3.2); if (v) cands.push({ kind: 'vehicle', v, label: v.broken ? v.name + ' (quebrado)' : 'Dirigir ' + v.name, s: score(v.p.x, v.p.z, v.p.distanceTo(P.p)) + 0.3, disabled: v.broken }); }
    if (this.missions) for (const m of this.missions.interactables(P)) { const d = Math.hypot(m.x - P.p.x, m.z - P.p.z); if (d < (m.r || 2.2) && Math.abs((m.y ?? P.p.y) - P.p.y) < 2.5) cands.push({ kind: 'mission', m, label: m.label, hold: m.hold || 0, s: score(m.x, m.z, d) - 0.5 - (m.pri || 0), disabled: m.disabled }); }
    if (P.mode === 'walk' || P.mode === 'swim') {
      for (const c of this.containers) {
        if ((c.level || null) !== P.level) continue;
        const dx = c.x - P.p.x, dz = c.z - P.p.z; if (Math.abs(dx) > 2.4 || Math.abs(dz) > 2.4) continue;
        const d = Math.hypot(dx, dz); const cy = c.y ?? 0.15; if (d > 2.0 || Math.abs(cy - P.p.y) > 1.7) continue;
        const name = c.name || CONTAINER_INFO[c.type]?.name || 'Caixa';
        const empty = this.isEmpty(c);
        cands.push({ kind: 'container', c, label: empty ? name + ' (vazio)' : (this.opened[c.id] ? 'Ver ' : (VERB[c.type] || 'Abrir') + ' ') + name.toLowerCase(), hold: this.opened[c.id] ? 0 : HOLD[c.type] || 0.8, s: score(c.x, c.z, d), disabled: empty });
      }
      for (const g of this.allGround()) {
        if ((g.level || null) !== P.level) continue;
        const dx = g.x - P.p.x, dz = g.z - P.p.z; if (Math.abs(dx) > 2 || Math.abs(dz) > 2) continue; const d = Math.hypot(dx, dz); if (d > 1.8 || Math.abs(g.y - P.p.y) > 1.7) continue;
        cands.push({ kind: 'ground', g, label: 'Pegar ' + itemName(g.item) + ((g.item.n || 1) > 1 ? ' ×' + g.item.n : ''), s: score(g.x, g.z, d) - 0.2 });
      }
      if (!P.level) for (const l of this.levels.ladders) {
        const bx = l.x + l.nx * 0.6, bz = l.z + l.nz * 0.6;
        if (Math.abs(bx - P.p.x) < 1.4 && Math.abs(bz - P.p.z) < 1.4 && P.p.y < 1.2) cands.push({ kind: 'ladder', l, top: false, label: 'Subir a escada', s: score(bx, bz, Math.hypot(bx - P.p.x, bz - P.p.z)) });
        if (Math.abs(P.p.y - l.top) < 0.6 && Math.hypot(l.rx - P.p.x, l.rz - P.p.z) < 1.5) cands.push({ kind: 'ladder', l, top: true, label: 'Descer a escada', s: 0 });
      }
      if (P.mode === 'walk' && P.onGround && !P.level && this.windows) { const w = this.windows.reach(P, 1.35); if (w) cands.push({ kind: 'window', w, label: w.o.broken ? 'Pular a janela' : 'Pular quebrando o vidro', s: w.dist + 0.55 }); }
      for (const p of this.levels.portals) { if (p.level !== P.level || (p.locked && p.locked())) continue; const d = Math.hypot(p.x - P.p.x, p.z - P.p.z); if (d < p.r && Math.abs(p.y - P.p.y) < 2.2) cands.push({ kind: 'portal', p, label: p.label, s: score(p.x, p.z, d) - 0.4 }); }
      if (this.camp && !P.level) for (const rf of this.refuges) { const fxp = rf.fire.x, fzp = rf.fire.z; const d = Math.hypot(fxp - P.p.x, fzp - P.p.z); if (d < 3.2) cands.push({ kind: 'rest', label: 'Descansar na fogueira (recupera e salva)', hold: 0.6, s: score(fxp, fzp, d) }); }
    }
    if (!cands.length) return null;
    cands.sort((a, b) => a.s - b.s);
    return cands[0];
  }
  update(dt, P, inp, ui) {
    this.t += dt;
    const t = inp ? this.findTarget(P) : null;
    const same = t && this.target && t.kind === this.target.kind && (t.c === this.target.c && t.g === this.target.g && t.npc === this.target.npc && t.m?.id === this.target.m?.id && t.l === this.target.l && t.p === this.target.p && t.mate === this.target.mate && t.v === this.target.v);
    if (!same) this.hold = 0;
    this.target = t;
    if (t && !t.disabled && inp) {
      const held = Input.down('interact');
      if (t.hold > 0) {
        if (held) { this.hold += dt; this.animWork(t, P); if (t.m && t.m.fish) { P.fishT = 0.2; P.fishDir = t.m.fish; P.anim.face = { x: t.m.fish.x + t.m.fish.fx * 4, z: t.m.fish.z + t.m.fish.fz * 4 }; P.anim.workLow = false; } if (this.hold >= t.hold) { this.hold = 0; this.activate(t, P, ui); } }
        else this.hold = 0;
      } else if (Input.pressed('interact')) this.activate(t, P, ui);
    } else if (t && t.disabled && inp && Input.pressed('interact') && t.kind === 'vehicle') Bus.toast('Este veículo está destruído. Procure um que não esteja queimado.');
    this.updatePickMeshes(P);
  }
  // animação do jogador: mexer no objeto enquanto segura, e pegar/puxar quando abre
  animSpot(t) { const o = t.c || t.g || t.m || t.v || t.npc?.p || t.mate?.p; return o ? { x: o.x, z: o.z } : null; }
  animLow(t) { return t.kind === 'ground' || (t.kind === 'container' && LOW_CONT.has(t.c.type)); }
  animWork(t, P) { if (t.kind !== 'mate' && t.kind !== 'container' && t.kind !== 'mission' && t.kind !== 'rest') return; P.anim.work = 0.15; P.anim.workLow = t.kind === 'mate' || t.kind === 'rest' || this.animLow(t); P.anim.face = this.animSpot(t); }
  activate(t, P, ui) {
    if (t.kind === 'container' || t.kind === 'ground') { P.anim.pick = 0.7; P.anim.pickLow = this.animLow(t); P.anim.face = this.animSpot(t); }
    switch (t.kind) {
      case 'container': { const o = this.contents(t.c); Audio.play('open', { pos: P.p }); noise(P.p.x, P.p.y, P.p.z, 5, 'abrir'); ui.openLoot(t.c, o); if (this.onOpen) this.onOpen(t.c); break; }
      case 'ground': this.pickup(t.g); break;
      case 'npc': ui.openDialogue(t.npc); break;
      case 'mate': this.coop.revive(t.mate); break;
      case 'ladder': P.startClimb(t.l, t.top); break;
      case 'window': P.startVault(t.w); break;
      case 'portal': if (this.onPortal) this.onPortal(t.p); break;
      case 'vehicle': this.vehicles.enter(t.v, P); break;
      case 'exitVehicle': this.vehicles.exit(P); break;
      case 'mission': t.m.action(P); break;
      case 'rest': if (this.onRest) this.onRest(); break;
    }
  }
  updatePickMeshes(P) {
    const list = this.allGround().filter((g) => (g.level || null) === P.level && Math.abs(g.x - P.p.x) < 60 && Math.abs(g.z - P.p.z) < 60);
    list.sort((a, b) => Math.hypot(a.x - P.p.x, a.z - P.p.z) - Math.hypot(b.x - P.p.x, b.z - P.p.z));
    for (let i = 0; i < this.pickMeshes.length; i++) {
      const m = this.pickMeshes[i]; const g = list[i];
      if (!g) { m.visible = false; continue; }
      m.visible = true; m.position.set(g.x, g.y + 0.02, g.z); m.rotation.y = (hashStr(g.id) % 628) / 100;
      const r = g.item.r || 0; m.material.emissive.set(r ? RARITY[r].color : '#ffd060'); m.material.emissiveIntensity = 0.35 + Math.sin(this.t * 3 + i) * 0.25 + r * 0.15;
    }
  }
  save() { return { opened: this.opened, groundTaken: Object.keys(this._takenIds || {}), taken: this.ground.length, dropped: this.dropped, groundIds: this.ground.map((g) => g.id) }; }
  load(s, plan) {
    if (!s) return; this.opened = s.opened || {};
    if (s.groundIds) { const keep = new Set(s.groundIds); this.ground = this.ground.filter((g) => keep.has(g.id)); }
    this.dropped = s.dropped || [];
  }
}
export { itemDef };
