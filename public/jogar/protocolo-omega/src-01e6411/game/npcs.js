// Refugiados e aliados: modelos, animações, posições e o grupo (até 4 aliados que lutam com você).
import * as THREE from 'three';
import { collectParts, partLod } from '../gfx/partlod.js';
import { Audio } from '../core/audio.js';
import { damp, dampAngle, angDiff, clamp, RNG } from '../core/utils.js';
import { G, Bus } from './ctx.js';
import { buildHuman, animateHuman, buildGun } from './humans.js';
import { POI, MAP } from '../world/layout.js';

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
  teo: { name: 'Téo', role: 'entregador', look: { shirt: [0.85, 0.42, 0.1], pants: [0.16, 0.18, 0.24], hair: [0.07, 0.05, 0.04], skin: [0.5, 0.34, 0.25] } },
  // Refúgio da Capela
  padre: { name: 'Padre Mateus', role: 'cuida do Refúgio da Capela', look: { shirt: [0.1, 0.1, 0.11], pants: [0.1, 0.1, 0.11], hair: [0.5, 0.5, 0.5], skin: [0.72, 0.55, 0.43] } },
  ines: { name: 'Inês', role: 'vigia da capela', look: { female: true, shirt: [0.55, 0.45, 0.3], pants: [0.2, 0.25, 0.35], hair: [0.35, 0.2, 0.1], longHair: true, skin: [0.8, 0.62, 0.5] }, foe: 'pistol' },
  beto: { name: 'Beto', role: 'ex-bombeiro', look: { shirt: [0.6, 0.15, 0.1], pants: [0.2, 0.2, 0.22], hair: [0.1, 0.07, 0.05], beard: true, skin: [0.5, 0.35, 0.26], vest: [0.7, 0.6, 0.2] }, gun: 'rifle', recruit: true, dmg: 8 },
  zuleide: { name: 'Dona Zuleide', role: 'cozinheira', look: { female: true, shirt: [0.75, 0.55, 0.3], pants: [0.35, 0.25, 0.3], hair: [0.8, 0.8, 0.8], skin: [0.4, 0.27, 0.2] } },
  // Refúgio da Fábrica
  rosa: { name: 'Rosa', role: 'mecânica', look: { female: true, shirt: [0.25, 0.35, 0.5], pants: [0.25, 0.35, 0.5], hair: [0.08, 0.05, 0.04], longHair: true, cap: [0.6, 0.2, 0.15], skin: [0.55, 0.38, 0.28] }, foe: 'shotgun' },
  kenji: { name: 'Kenji', role: 'engenheiro', look: { shirt: [0.8, 0.8, 0.78], pants: [0.25, 0.25, 0.3], hair: [0.04, 0.04, 0.05], skin: [0.85, 0.7, 0.55] }, foe: 'pistol' },
  luiza: { name: 'Luíza', role: 'atiradora', look: { female: true, shirt: [0.35, 0.36, 0.28], pants: [0.28, 0.3, 0.24], hair: [0.6, 0.35, 0.15], longHair: true, skin: [0.88, 0.7, 0.58], vest: [0.3, 0.32, 0.25] }, gun: 'rifle', recruit: true, dmg: 9 },
  // Refúgio do Porto
  iara: { name: 'Iara', role: 'comerciante do porto', look: { female: true, shirt: [0.2, 0.5, 0.5], pants: [0.3, 0.25, 0.2], hair: [0.05, 0.04, 0.04], longHair: true, skin: [0.6, 0.42, 0.3] }, foe: 'pistol' },
  zeca: { name: 'Zeca', role: 'pescador', look: { shirt: [0.75, 0.7, 0.55], pants: [0.2, 0.3, 0.4], hair: [0.4, 0.4, 0.4], beard: true, cap: [0.8, 0.75, 0.6], skin: [0.55, 0.38, 0.27] } },
  dante: { name: 'Dante', role: 'estivador', look: { shirt: [0.3, 0.3, 0.32], pants: [0.18, 0.2, 0.25], hair: [0.06, 0.05, 0.05], skin: [0.32, 0.22, 0.16], vest: [0.9, 0.5, 0.1] }, gun: 'shotgun', recruit: true, dmg: 10 },
  // gente do navio Esperança
  ze: { name: 'Zé', safe: true, role: 'pescador, irmão do Seu Tonico', look: { shirt: [0.3, 0.45, 0.6], pants: [0.3, 0.28, 0.24], hair: [0.5, 0.5, 0.5], beard: true, cap: [0.75, 0.7, 0.55], skin: [0.45, 0.32, 0.24] } },
  nando: { name: 'Nando', safe: true, role: 'cozinheiro do navio', look: { shirt: [0.9, 0.9, 0.88], pants: [0.2, 0.22, 0.26], hair: [0.1, 0.07, 0.05], cap: [0.95, 0.95, 0.93], skin: [0.52, 0.36, 0.27] } },
  yara: { name: 'Dra. Yara', safe: true, role: 'médica de bordo', look: { female: true, shirt: [0.88, 0.9, 0.9], pants: [0.25, 0.4, 0.45], hair: [0.05, 0.04, 0.04], longHair: true, skin: [0.62, 0.43, 0.31] } },
  sofia: { name: 'Sofia', safe: true, role: 'engenheira da Fênix', look: { female: true, shirt: [0.9, 0.5, 0.12], pants: [0.25, 0.28, 0.33], hair: [0.45, 0.2, 0.1], longHair: true, skin: [0.84, 0.66, 0.54], vest: [0.3, 0.32, 0.35] } },
  helena: { name: 'Capitã Helena', safe: true, role: 'capitã do Esperança', look: { female: true, shirt: [0.92, 0.92, 0.94], pants: [0.1, 0.12, 0.2], hair: [0.65, 0.65, 0.66], cap: [0.1, 0.12, 0.22], skin: [0.4, 0.27, 0.2] } },
  // na Terra
  nina: { name: 'Nina', safe: true, role: 'dona do Café Bom Dia', look: { female: true, shirt: [0.75, 0.38, 0.25], pants: [0.2, 0.2, 0.24], hair: [0.1, 0.06, 0.05], longHair: true, skin: [0.5, 0.34, 0.25] } },
  otavio: { name: 'Guarda Otávio', safe: true, role: 'guarda municipal', look: { shirt: [0.2, 0.3, 0.48], pants: [0.12, 0.15, 0.24], cap: [0.12, 0.17, 0.3], hair: [0.3, 0.3, 0.3], skin: [0.62, 0.45, 0.34], vest: [0.14, 0.18, 0.28] } },
  bia: { name: 'Bia', safe: true, role: 'jornalista', look: { female: true, shirt: [0.85, 0.78, 0.45], pants: [0.2, 0.25, 0.38], hair: [0.5, 0.24, 0.12], longHair: true, skin: [0.88, 0.7, 0.58] } },
  waldir: { name: 'Seu Waldir', safe: true, role: 'dono do mercado', look: { shirt: [0.3, 0.46, 0.34], pants: [0.26, 0.24, 0.22], hair: [0.72, 0.72, 0.72], beard: true, skin: [0.4, 0.27, 0.2] } },
  vera: { name: 'Vera', safe: true, role: 'mãe do Davi', look: { female: true, shirt: [0.42, 0.34, 0.56], pants: [0.22, 0.2, 0.26], hair: [0.35, 0.33, 0.33], longHair: true, skin: [0.58, 0.41, 0.3] } },
  falcao: { name: 'Diretor Falcão', safe: true, role: 'dono da Corporação Vértice', look: { shirt: [0.12, 0.13, 0.17], pants: [0.1, 0.1, 0.13], hair: [0.7, 0.7, 0.72], skin: [0.86, 0.68, 0.57] } },
  vovo: { name: 'Vó Cida', role: 'contadora de histórias', look: { female: true, shirt: [0.5, 0.35, 0.5], pants: [0.3, 0.3, 0.32], hair: [0.85, 0.85, 0.85], skin: [0.7, 0.52, 0.4] } },
};
// arma que cada um usa se ficar contra você (sem arma: briga no soco)
const FOE = { marta: 'pistol', rafa: 'pistol', tonico: 'shotgun', sobrevivente2: 'pistol', sobrevivente4: 'shotgun', nilza: 'pistol' };
for (const [k, v] of Object.entries(FOE)) NPC_DEF[k].foe = v;
export const CAMP_SPOTS = [[-8, 14], [10, 12], [-16, -4], [16, 2], [-2, -16], [6, 18], [-12, 20], [20, -12], [0, 10], [-20, 10], [13, 7], [-13, 8], [8, -14], [-9, -13], [18, 12], [-19, 3]];

export class NPCs {
  constructor(scene, world, plan, levels) {
    this.scene = scene; this.world = world; this.list = []; this.party = []; this.rng = new RNG(31);
    const camp = plan.special.camp;
    this.camp = camp;
    const all = plan.npcs.map((n) => ({ ...n, level: null })).concat(levels.caveNpcs.map((n) => ({ ...n, level: 'metro' })), levels.extraNpcs || []);
    for (const n of all) {
      const def = NPC_DEF[n.id]; if (!def) continue; this.make(n, def);
    }
    for (const n of this.list) n.refuge = all.find((a) => a.id === n.id)?.refuge || (n.level ? null : 'aurora');
    this.aliens = null; this.combat = null; this.player = null; this._tgtOn = false; this._msgT = 0;
  }
  // cria uma pessoa (modelo, arma e alvo) e põe na lista
  make(n, def) {
      const { scene, world } = this; const h = buildHuman(def.look); if (def.child) h.root.scale.setScalar(0.72);
      h.root.visible = false; scene.add(h.root);
      const wk = def.gun || def.foe; let gun = null; if (wk) { gun = buildGun(wk === 'shotgun' ? 'shotgun' : wk === 'pistol' ? 'pistol' : 'rifle'); h.gunMount.add(gun); gun.visible = false; }
      const y = n.level ? n.y : world.groundBase(n.x, n.z);
      const q = { id: n.id, def, name: def.name, h, gun, p: new THREE.Vector3(n.x, y, n.z), yaw: n.rot || 0, home: { x: n.x, y, z: n.z, yaw: n.rot || 0, level: n.level, sitting: n.sitting }, level: n.level, sitting: !!n.sitting, present: !n.hidden || true, mode: 'idle', hp: 100, downT: 0, talkT: 0, cd: 0, path: null, pathT: 0, vel: new THREE.Vector3(), speed: 0, loc: 'home' };
      // alvo para os tiros, socos e explosões do jogador
      q.tgt = { alive: false, pos: new THREE.Vector3(), r: def.child ? 0.35 : 0.5, npc: q, hit: (d, pt, owner) => this.provoke(q, d, pt, owner) };
      this.list.push(q); if (this._tgtOn) this.combat.targets.push(q.tgt); return q;
  }
  // tira de vez uma pessoa criada por make()
  drop(n) { this.list = this.list.filter((x) => x !== n); n.tgt.alive = false; if (this.combat) this.combat.targets = this.combat.targets.filter((t) => t !== n.tgt); this.scene.remove(n.h.root); n.h.root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); }
  weapon(n) { return n.def.gun || n.def.foe || null; }
  // o jogador acertou um refugiado: ele (e quem estiver perto) fica contra você
  provoke(n, dmg, pt, owner) {
    if (n.spec) { if (!owner || owner === 'player' || owner === 'ally') this.gente.hit(n, dmg, pt, owner); return; }
    if (owner && owner !== 'player') return;
    if (n.def.child || n.def.safe || n.mode === 'ko' || !n.present) return; // pessoas da história não brigam com você
    if (n.loc === 'party' && !n.hostile) {
      n.ffHits = (n.ffT > 0 ? n.ffHits : 0) + 1; n.ffT = 20;
      if (n.ffHits < 2) { n.talkT = 2; Bus.notify(n.name + ': Ei! Cuidado com esse tiro!', 'bad'); return; }
      this.party = this.party.filter((x) => x !== n); n.loc = 'camp'; n.wasParty = true;
      Bus.notify(n.name + ' saiu do seu grupo!', 'bad');
    }
    if (!n.hostile) {
      n.hp = this.weapon(n) ? 130 : 100;
      this.makeHostile(n);
      for (const m of this.list) {
        if (m === n || m.hostile || m.mode === 'ko' || !m.present || m.def.child || m.loc === 'party' || m.level !== n.level) continue;
        if (m.p.distanceTo(n.p) < 35) { m.hp = this.weapon(m) ? 130 : 100; this.makeHostile(m); }
      }
      Audio.play('alert', { vol: 0.7 });
    }
    n.hp -= dmg; n.hitT = 0.35;
    Bus.dmgNum(pt || n.p.clone().setY(n.p.y + 1.4), dmg, false);
    Audio.play('hitFlesh', { pos: n.p, vol: 0.6 });
    if (n.hp <= 0) this.knockOut(n);
  }
  makeHostile(n) {
    if (!n.base) n.base = { x: n.p.x, y: n.p.y, z: n.p.z, yaw: n.yaw, level: n.level, sitting: n.sitting };
    n.hostile = true; n.mode = 'hostile'; n.sitting = false; n.farT = 0; n.cd = 0.8 + this.rng.range(0, 0.8); n.path = null; n.pathT = 0;
    if (!n.vel) n.vel = new THREE.Vector3();
    const now = G.time; if (now - this._msgT > 1.5) { this._msgT = now; Bus.notify(n.name + ' ficou contra você!', 'bad'); } else Bus.notify(n.name + ' também!', 'bad');
    n.talkT = 1.5;
  }
  knockOut(n) {
    n.hostile = false; n.mode = 'ko'; n.koT = 40; n.koAnim = 0; n.speed = 0; n.aiming = false; n.stray = true;
    Bus.notify(n.name + ' desmaiou.', 'ok');
  }
  calm(n) { if (!n.hostile) return; n.hostile = false; n.mode = 'idle'; n.aiming = false; n.stray = true; n.speed = 0; }
  hostiles() { return this.list.filter((n) => n.hostile); }
  // anda até (gx, gz) desviando dos prédios (mesma lógica dos aliados)
  moveTo(n, gx, gz, speed, dt, face = true) {
    if (!n.vel) n.vel = new THREE.Vector3();
    let tx = gx, tz = gz;
    if (speed > 0) {
      if (!n.level) {
        n.pathT = (n.pathT || 0) - dt;
        if (!this.world.nav.lineFree(n.p.x, n.p.z, gx, gz)) {
          if (!n.path || n.pathT <= 0) { n.path = this.world.nav.findPath(n.p.x, n.p.z, gx, gz, 3000); n.pathT = 1; }
          if (n.path && n.path.length) { if (Math.hypot(n.path[0].x - n.p.x, n.path[0].z - n.p.z) < 1.2) n.path.shift(); if (n.path.length) { tx = n.path[0].x; tz = n.path[0].z; } }
        } else n.path = null;
      } else if (this.guide && n.hostile && !n.los) { const q = this.guide.step(n.p); if (q) { tx = q.x; tz = q.z; } }
      const dx = tx - n.p.x, dz = tz - n.p.z; const L = Math.hypot(dx, dz) || 1;
      if (face) n.yaw = dampAngle(n.yaw, Math.atan2(-dx, -dz), 8, dt);
      n.vel.x = damp(n.vel.x, dx / L * speed, 8, dt); n.vel.z = damp(n.vel.z, dz / L * speed, 8, dt);
    } else { n.vel.x = damp(n.vel.x, 0, 8, dt); n.vel.z = damp(n.vel.z, 0, 8, dt); }
    n.p.x += n.vel.x * dt; n.p.z += n.vel.z * dt;
    const g = this.world.col.resolve(n.p, 0.33, 1.8, 0.5, n.level ? n.p.y - 30 : 0);
    n.p.y = damp(n.p.y, g, 12, dt);
    n.speed = Math.hypot(n.vel.x, n.vel.z);
  }
  updateHostile(n, dt, P) {
    const w = this.weapon(n); const d = n.p.distanceTo(P.p);
    if (n.spec ? P.dead : P.dead || d > 110) { n.farT += dt; if (P.dead || n.farT > 6) { this.calm(n); return; } } else n.farT = 0;
    const eye = { x: n.p.x, y: n.p.y + 1.5, z: n.p.z }, pe = { x: P.p.x, y: P.p.y + 1.3, z: P.p.z };
    n.losT = (n.losT || 0) - dt; if (n.losT <= 0) { n.losT = 0.25; n.los = this.world.col.segmentClear(eye, pe); }
    const range = !w ? 1.2 : w === 'shotgun' ? 6 : w === 'rifle' ? 15 : 9;
    let speed = 0;
    if (!n.los || d > range) speed = d > 12 ? 5.2 : 4.2;
    else if (w && d < range * 0.4) speed = 0; // perto o bastante: para e atira
    n.aiming = !!w && n.los && d < 38;
    if (n.aiming || (!w && d < 3)) { this.moveTo(n, P.p.x, P.p.z, speed, dt, false); n.yaw = dampAngle(n.yaw, Math.atan2(-(P.p.x - n.p.x), -(P.p.z - n.p.z)), 9, dt); }
    else this.moveTo(n, P.p.x, P.p.z, speed, dt, true);
    n.cd -= dt;
    if (n.cd > 0 || P.dead) return;
    if (n.spec && w) { if (!n.aiming || G.time - (this.volleyT || 0) < 0.3) return; this.volleyT = G.time; } // não atiram todos ao mesmo tempo
    if (!w) {
      if (d < 1.7 && Math.abs(P.p.y - n.p.y) < 1.4) {
        n.cd = 0.95 + this.rng.range(0, 0.4); n.punch = 0.01; n.punchSide = this.rng.chance(0.5) ? 1 : -1;
        setTimeout(() => { if (n.hostile && n.p.distanceTo(P.p) < 2.1) { P.damage(9, { from: n.p, who: n.name, melee: true }); Audio.play('hitFlesh', { pos: P.p, vol: 0.7 }); } }, 180);
        Audio.play('whoosh', { pos: n.p, vol: 0.4 });
      }
      return;
    }
    if (!n.aiming) return;
    n.cd = w === 'shotgun' ? 1.7 : w === 'rifle' ? 0.55 + this.rng.range(0, 0.5) : 0.9 + this.rng.range(0, 0.5);
    const hitP = clamp(0.72 - d / 45, 0.18, 0.66) * (P.crouch ? 0.8 : 1) * (P.roll ? 0.3 : 1);
    const hit = this.rng.chance(hitP);
    const from = n.gun ? n.gun.userData.muzzle.getWorldPosition(new THREE.Vector3()) : n.p.clone().setY(n.p.y + 1.4);
    const to = P.p.clone().setY(P.p.y + 1.2); if (!hit) to.add(new THREE.Vector3(this.rng.range(-1.6, 1.6), this.rng.range(-0.6, 1.4), this.rng.range(-1.6, 1.6)));
    this.combat.fx.tracer(from, to, 0xffd890, 0.035, 0.07, 0); this.combat.fx.muzzle(from, to.clone().sub(from).normalize(), 0xffc070, 0.7);
    Audio.play(w === 'shotgun' ? 'shotgun' : w === 'pistol' ? 'pistol' : 'rifle', { pos: from, vol: 0.7 });
    if (hit) { const dmg = w === 'shotgun' ? (d < 10 ? 16 : 6) : w === 'rifle' ? 8 : 7; P.damage(dmg, { from: n.p, who: n.name }); }
    n.recoil = 1;
  }
  // soco do jogador: refugiado na frente dele
  meleeTarget(p, yaw, R) {
    let best = null, bd = R;
    for (const n of this.list) {
      if (!n.tgt.alive) continue; const dx = n.p.x - p.x, dz = n.p.z - p.z; const dd = Math.hypot(dx, dz); if (dd > bd || Math.abs(n.p.y - p.y) > 1.5) continue;
      if (Math.abs(angDiff(yaw, Math.atan2(-dx, -dz))) > 0.9) continue; bd = dd; best = n;
    }
    return best;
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
  hittable() { const a = this.active(); return this.victims && this.victims.length ? a.concat(this.victims) : a; }
  active() { return this.party.filter((n) => n.mode !== 'down' && n.level === this.player?.level); }
  nearest(P, R) {
    let best = null, bd = R;
    for (const n of this.list) { if (!n.present || n.level !== P.level || n.hostile || n.foe || n.mode === 'ko' || n.mode === 'hurt' || n.mode === 'down' || n.war) continue; const d = n.p.distanceTo(P.p); if (d < bd) { bd = d; best = n; } }
    return best;
  }
  explosion(pos, R, dmg, owner) { for (const n of owner === 'alien' ? this.hittable() : this.active()) { const d = n.p.distanceTo(pos); if (d < R) n.damage(dmg * 0.3 * (1 - d / R)); } }
  teleportParty(P) {
    this.party.forEach((n, i) => { const a = P.yaw + Math.PI + (i - 1.5) * 0.5; n.p.set(P.p.x + Math.sin(a) * 2.5, P.p.y, P.p.z + Math.cos(a) * 2.5); if (!P.level) { const f = this.world.nav.nearestFree(n.p.x, n.p.z, 5); if (f) { n.p.x = f.x; n.p.z = f.z; } n.p.y = this.world.groundBase(n.p.x, n.p.z); } n.level = P.level; n.path = null; });
  }
  update(dt, P) {
    this.player = P;
    if (!this._tgtOn && this.combat) { this._tgtOn = true; for (const n of this.list) this.combat.targets.push(n.tgt); }
    for (const n of this.list) {
      if (!n.damage) n.damage = (d, o) => { if (n.loc !== 'party') { this.war && this.war.hurt(n, d, o); return; } if (n.mode === 'down') return; n.hp -= d; if (n.hp <= 0) { n.mode = 'down'; n.downT = 25; n.hp = 0; Bus.notify(n.name + ' foi ferido e está se recuperando!', 'bad'); } };
      const near = n.level === P.level && n.p.distanceTo(P.p) < 90;
      n.h.root.visible = n.present && near && !(P.mode === 'drive' && n.loc === 'party');
      n.ffT = Math.max(0, (n.ffT || 0) - dt); n.hitT = Math.max(0, (n.hitT || 0) - dt);
      if (n.punch > 0) { n.punch += dt; if (n.punch > 0.8) n.punch = 0; }
      if (n.spec && n.mode !== 'ko') this.gente.think(n, dt, P);
      else if (n.hostile) this.updateHostile(n, dt, P);
      else if (n.mode === 'ko') { n.koT -= dt; n.koAnim += dt; if (n.koT <= 0 && n.spec) this.gente.wake(n); else if (n.koT <= 0) { n.mode = 'idle'; n.hp = 100; if (near) Bus.notify(n.name + ' acordou e não quer mais brigar.', 'ok'); } }
      else if (n.loc === 'party') this.updateCompanion(n, dt, P);
      else if (this.war && n.present && !n.spec) this.war.npc(n, dt, P, near);
      if (n.sayT > 0) n.sayT -= dt;
      // longe do jogador: quem brigou volta para o seu lugar
      if (n.stray && !n.spec && !n.hostile && n.mode !== 'ko' && n.p.distanceTo(P.p) > 95) {
        n.stray = false;
        if (n.wasParty) { n.wasParty = false; this.setLoc(n.id, 'camp'); }
        else if (n.base) { n.p.set(n.base.x, n.base.y, n.base.z); n.yaw = n.base.yaw; n.level = n.base.level; n.sitting = !!n.base.sitting; }
        n.base = null;
      }
      n.tgt.alive = n.h.root.visible && !n.def.child && n.mode !== 'ko' && n.mode !== 'hurt' && n.level === P.level;
      if (n.tgt.alive) n.tgt.pos.set(n.p.x, n.p.y + (n.sitting ? 0.8 : 1.15), n.p.z);
      if (!n.h.root.visible) continue;
      if (this.camera && (n.lodT = (n.lodT || 0) - 1) <= 0) { n.lodT = 7; if (!n.parts || n.partsN !== n.h.root.children.length) { n.parts = collectParts(n.h.root); n.partsN = n.h.root.children.length; } partLod(n.parts, this.camera.position.distanceTo(n.p) / Math.max(1, 60 / this.camera.fov)); }
      // virar para o jogador quando perto
      const d = n.p.distanceTo(P.p);
      if (n.mode === 'idle' && !n.stray && !n.spec && !n.war && !n.script) {
        if (d < 5) n.yaw = dampAngle(n.yaw, Math.atan2(-(P.p.x - n.p.x), -(P.p.z - n.p.z)), 3, dt);
        else n.yaw = dampAngle(n.yaw, n.home.yaw, 1, dt);
      }
      n.talkT = Math.max(0, n.talkT - dt);
      n.h.root.position.copy(n.p); n.h.root.rotation.y = n.yaw + Math.PI;
      // a arma só aparece quando ele está bravo com você (você atacou) ou lutando de verdade ao seu lado; no resto do tempo fica guardada
      n.armedT = n.aiming ? 4 : Math.max(0, (n.armedT || 0) - dt); // guarda a arma uns segundos depois da luta
      const armed = (n.hostile || ((n.loc === 'party' || n.war === 'fight') && n.mode !== 'down' && n.mode !== 'hurt' && n.armedT > 0)) && n.gun;
      if (n.gun) n.gun.visible = !!armed;
      const wk = this.weapon(n);
      animateHuman(n.h, { speed: n.speed, sit: (n.sitting || n.mode === 'down' || n.mode === 'hurt') && n.mode !== 'ko', crouch: !!n.cower, cower: !!n.cower, hurt: n.mode === 'hurt' || n.mode === 'down', cheer: n.cheer > 0, dead: n.mode === 'ko', deadT: n.koAnim || 0, punch: n.punch || 0, punchSide: n.punchSide || 1, hit: n.hitT > 0 ? n.hitT / 0.35 : 0, gun: armed ? (wk === 'pistol' ? 'pistol' : 'rifle') : null, aim: n.aiming ? 1 : 0, talk: n.talkT > 0 ? 'speak' : n.listen ? 'listen' : false, wave: d < 14 && d > 6 && !n.foe && n.mode === 'idle' && !n.sitting && Math.sin(G.time * 0.5 + n.p.x) > 0.6, recoil: n.recoil || 0, crouch: n.loc === 'party' && P.crouch, pitch: 0 }, dt);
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
    if (this.gente && n.level === 'terra') for (const a of this.gente.list) if (a.foe && a.alive && a.team === 'vertice' && a.state === 'alert') { const ad = a.p.distanceTo(n.p); if (ad < td) { td = ad; tgt = a; } }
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
        if (hit && tgt.spec) this.gente.hit(tgt, n.def.dmg * (n.def.gun === 'shotgun' ? 2.5 : 1), to, 'ally'); else if (hit) this.aliens.damage(tgt, n.def.dmg * (n.def.gun === 'shotgun' ? 2.5 : 1), { part: 'body', from: n.p, kind: 'bullet', point: to });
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
    if (P.mode === 'swim' && !n.level) { n.p.z = Math.min(n.p.z, MAP.COAST - 1); }
    n.speed = Math.hypot(n.vel.x, n.vel.z);
  }
  save() { return this.list.filter((n) => !n.spec && !n.def.civ).map((n) => ({ id: n.id, loc: n.loc, present: n.present })); }
  load(s) { if (!s) return; for (const d of s) { const n = this.get(d.id); if (!n) continue; n.present = d.present; this.setLoc(d.id, d.loc); } }
}
