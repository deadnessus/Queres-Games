// Combate do jogador: armas, recarga, mira, corpo a corpo, arremessáveis, projéteis, explosões e ácido.
import * as THREE from 'three';
import { MAP } from '../world/layout.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { clamp, RNG } from '../core/utils.js';
import { G, noise, Bus } from './ctx.js';
import { WEAPONS, ITEMS, weaponDmg, magSize } from './items.js';
import { AIM_ZOOM, SCOPE_LEVELS } from './player.js';
import { SWING } from './fpmelee.js';

const _v = new THREE.Vector3(), _n = new THREE.Vector3();
export const CROSS = { pistola: 'pistol', silenciada: 'pistol', smg: 'circle', ar7: 'cross', espingarda: 'shotgun', sniper: 'sniper', rifle_plasma: 'plasma', lancador: 'launcher' };
const THROW_NAMES = { granada: 'Granada', pem: 'Granada PEM' };

export class Combat {
  constructor(scene, camera, player, inv, world, fx) {
    this.scene = scene; this.camera = camera; this.player = player; this.inv = inv; this.world = world; this.fx = fx;
    this.slot = 'secondary'; this.cool = 0; this.reloading = 0; this.reloadT = 0; this.bloom = 0; this.spreadNow = 1;
    this.melee = { cd: 0, combo: 0, comboT: 0 }; this.throwType = 'granada'; this.healing = null; this.gadgetCd = 0;
    this.projectiles = []; this.throws = []; this.acid = []; this.targets = [];
    this.aliens = null; this.ship = null; this.companions = null; this.rng = new RNG(99);
    this.firing = false; this.triggerHeld = false;
    const pg = new THREE.SphereGeometry(1, 8, 6);
    this.pool = []; for (let i = 0; i < 48; i++) { const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.visible = false; m.frustumCulled = false; scene.add(m); this.pool.push(m); }
    this.ballGeo = new THREE.SphereGeometry(0.06, 10, 8); this.grenGeo = new THREE.SphereGeometry(0.08, 10, 8);
    this.ballMat = new THREE.MeshStandardMaterial({ color: 0xff5522, emissive: 0xff3300, emissiveIntensity: 0.5, roughness: 0.4 });
    this.grenMat = new THREE.MeshStandardMaterial({ color: 0x3a4a2c, roughness: 0.6, metalness: 0.4 });
    this.empMat = new THREE.MeshStandardMaterial({ color: 0x2a3a4a, emissive: 0x3399ff, emissiveIntensity: 0.6, roughness: 0.5, metalness: 0.5 });
  }
  get weapon() { return this.slot ? this.inv.equip[this.slot] : null; }
  get def() { const w = this.weapon; return w ? WEAPONS[w.id] : null; }
  crossStyle() { const w = this.weapon; return w ? CROSS[w.id] : 'fist'; }
  selectSlot(s) {
    if (s && !this.inv.equip[s]) return;
    if (s === this.slot) return;
    this.slot = s; this.reloading = 0; this.player.anim.reload = 0; this.cool = 0.35;
    Audio.play('reload', { vol: 0.3 });
  }
  validateSlot() { if (this.slot && !this.inv.equip[this.slot]) this.slot = this.inv.equip.primary ? 'primary' : this.inv.equip.secondary ? 'secondary' : null; }

  update(dt, inp) {
    const P = this.player; const A = P.anim;
    this.validateSlot();
    this.cool -= dt; this.melee.cd -= dt; this.melee.comboT -= dt; this.gadgetCd = Math.max(0, this.gadgetCd - dt);
    A.punch = A.punch > 0 ? A.punch + dt * (SWING[A.punchStyle] || SWING.jab).rate : 0; if (A.punch > 1) A.punch = 0;
    A.kick = A.kick > 0 ? A.kick + dt * 1.5 : 0; if (A.kick > 1) A.kick = 0;
    A.throwT = A.throwT > 0 ? A.throwT + dt * 1.8 : 0; if (A.throwT > 1) A.throwT = 0;
    this.bloom = Math.max(0, this.bloom - dt * 3);
    const busy = P.mode !== 'walk' || P.dead || P.roll;
    const canAct = inp && !busy && !this.healing && !P.gearChange && !P.carry;
    // troca de arma
    if (inp && P.mode === 'walk') {
      if (Input.pressed('w1')) this.selectSlot('primary');
      if (Input.pressed('w2')) this.selectSlot('secondary');
      if (Input.pressed('w3')) this.selectSlot(null);
      const scopedNow = this.def && this.def.scope && P.aim > 0.9;
      if (scopedNow && (Input.wheel || Input.pressed('swap'))) { P.scopeLvl = ((P.scopeLvl || 0) + 1) % SCOPE_LEVELS.length; Audio.play('pickup', { vol: 0.3 }); } // rodinha / troca: muda o zoom da luneta
      else if (Input.pressed('swap') || Input.wheel) { const order = ['primary', 'secondary', null].filter((s) => s === null || this.inv.equip[s]); const i = order.indexOf(this.slot); this.selectSlot(order[(i + (Input.wheel < 0 ? order.length - 1 : 1)) % order.length]); }
    }
    P.curSlot = this.slot;
    P.refreshGear(this.slot);
    const def = this.def, w = this.weapon;
    // bloqueio
    A.block = canAct && Input.down('block');
    // mira
    const wantAim = canAct && Input.down('aim') && !A.block && !!def;
    P.aim = clamp(P.aim + (wantAim ? dt * 7 : -dt * 7), 0, 1);
    P.scope = !!(def && def.scope);
    const baseFov = G.settings.fov + (P.sprint ? 5 : 0);
    const z = def ? (def.scope ? SCOPE_LEVELS[P.scopeLvl || 0] : AIM_ZOOM[w.id] ?? 0.8) : 1;
    // distância até onde a mira aponta (aparece na luneta e na mira do fuzil)
    if (P.aim > 0.6 && def) { this.rangeT = (this.rangeT || 0) - dt; if (this.rangeT <= 0) { this.rangeT = 0.15; const { o, dir } = this.aimRay(0); const nrm = new THREE.Vector3(); const wh = this.world.col.raycast(o, dir, 600, nrm, 'rail'); let d = wh ? wh.dist : 600; const ah = this.aliens && this.aliens.raycast(o, dir, d); if (ah) d = ah.dist; P.aimDist = d < 599 ? d : null; P.aimEnemy = !!ah; } }
    const targetFov = baseFov * (1 - P.aim * (1 - z));
    this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 14); this.camera.updateProjectionMatrix();
    // recarga
    if (this.reloading > 0) {
      this.reloading -= dt; A.reload = 1 - this.reloading / this.reloadT;
      if (this.reloading <= 0) {
        A.reload = 0; const max = magSize(w); const need = max - (w.mag || 0); const k = Math.min(need, this.inv.ammo[def.ammo]);
        this.inv.ammo[def.ammo] -= k; w.mag = (w.mag || 0) + k; this.inv.changed();
      }
    }
    if (canAct && def && Input.pressed('reload')) this.startReload();
    // disparo
    this.firing = false;
    const trig = canAct && Input.down('fire') && !A.block;
    if (def && trig && this.reloading <= 0 && this.cool <= 0 && A.throwT === 0 && P.mode === 'walk') {
      if (!def.auto && this.triggerHeld) { /* precisa soltar */ }
      else if ((w.mag || 0) <= 0) { if (Input.pressed('fire')) { Audio.play('click'); if (this.inv.ammo[def.ammo] > 0) this.startReload(); else Bus.toast('Sem munição: ' + ITEMS[def.ammo].name); } }
      else this.fire(def, w);
    }
    if (!def && canAct && Input.pressed('fire')) this.doMelee();
    this.triggerHeld = trig;
    if (canAct && Input.pressed('melee')) this.doMelee();
    // arremessáveis
    if (canAct && Input.pressed('ball')) this.throwItem('bolinha');
    if (canAct && Input.pressed('cycleThrow')) { this.throwType = this.throwType === 'granada' ? 'pem' : 'granada'; Bus.toast('Arremessável: ' + THROW_NAMES[this.throwType] + ' (' + this.inv.count(this.throwType) + ')'); }
    if (canAct && Input.pressed('grenade')) this.throwItem(this.inv.count(this.throwType) > 0 ? this.throwType : this.throwType === 'granada' ? 'pem' : 'granada');
    // cura
    if (inp && !busy && !this.healing && Input.pressed('heal')) this.startHeal();
    if (this.healing) {
      this.healing.t += dt; A.heal = this.healing.t / this.healing.dur;
      if (this.healing.t >= this.healing.dur) { const d = ITEMS[this.healing.id]; if (this.inv.remove(this.healing.id, 1)) { P.heal(d.heal || 0); { const cure = { bandagem: ['bleed'], kit: ['poison', 'bleed', 'burn', 'frost'], remedios: ['poison'], agua: ['burn'] }[this.healing.id]; if (cure && P.clearEffects) P.clearEffects(cure); } if (d.stamina) P.stamina = 1; Bus.notify('+' + (d.heal || 0) + ' de vida (' + d.name + ')', 'ok'); } this.healing = null; A.heal = 0; }
      else if (P.mode !== 'walk' || P.dead) { this.healing = null; A.heal = 0; }
    }
    // equipamento da segunda mão
    if (canAct && Input.pressed('gadget')) this.useGadget();
    // lanterna / visão noturna
    if (inp && Input.pressed('light')) {
      const nvOk = !!(this.inv.equip.head && ITEMS[this.inv.equip.head.id].nv);
      if (!P.light && !P.nv) P.light = true; else if (P.light && nvOk) { P.light = false; P.nv = true; } else { P.light = false; P.nv = false; }
      Audio.play('click', { vol: 0.4 }); Bus.toast(P.nv ? 'Visão noturna ligada' : P.light ? 'Lanterna ligada' : 'Lanterna desligada');
    }
    if (P.nv && !(this.inv.equip.head && ITEMS[this.inv.equip.head.id].nv)) P.nv = false;
    const strong = this.inv.equip.offhand?.id === 'lanterna' || !!P.gearLamp; // lanterna na mão, no capacete ou no peito
    P.flash.intensity = P.light ? (strong ? 160 : 90) : 0; P.flash.distance = strong ? 75 : 50; if (P.flash.castShadow) P.flash.shadow.autoUpdate = !!P.light;
    // dispersão atual (para a mira)
    if (def) {
      const mv = Math.min(1, (P.speedNow || 0) / 5);
      this.spreadNow = (def.spread * (1 - P.aim) + def.aimSpread * P.aim) * (1 + mv * 0.8 + (P.onGround ? 0 : 1.5)) * (P.crouch ? 0.75 : 1) + this.bloom * def.spread * 0.6;
    } else this.spreadNow = 1;
    this.updateProjectiles(dt); this.updateThrows(dt); this.updateAcid(dt);
  }
  startReload() {
    const def = this.def, w = this.weapon; if (!def || this.reloading > 0) return;
    if ((w.mag || 0) >= magSize(w)) return;
    if (this.inv.ammo[def.ammo] <= 0) { Bus.toast('Sem munição: ' + ITEMS[def.ammo].name); return; }
    this.reloadT = this.reloading = def.reload; Audio.play('reload', { pos: this.player.p });
  }
  startHeal() {
    const id = this.inv.bestMed(this.player.hp); if (!id) { Bus.toast('Você não tem curas nem comida.'); return; }
    if (this.player.hp >= this.player.maxHp && id !== 'agua') { Bus.toast('Sua vida já está cheia.'); return; }
    this.healing = { id, t: 0, dur: ITEMS[id].time || 1.2 }; this.player.anim.healKind = id; this.reloading = 0; this.player.anim.reload = 0;
    Audio.play('pickup');
  }
  // raio da câmera (começando perto do jogador para não acertar coisas atrás dele)
  aimRay(spreadDeg) {
    const cam = this.camera; const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    if (spreadDeg > 0) { const s = spreadDeg * Math.PI / 180; const a = this.rng.range(0, Math.PI * 2), r = Math.sqrt(this.rng.next()) * s; const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion); dir.addScaledVector(rt, Math.cos(a) * Math.tan(r)).addScaledVector(up, Math.sin(a) * Math.tan(r)).normalize(); }
    const head = _v.set(this.player.p.x, this.player.p.y + this.player.eye, this.player.p.z);
    const t = Math.max(0, head.sub(cam.position).dot(dir));
    const o = cam.position.clone().addScaledVector(dir, this.player.fp ? 0 : t);
    return { o, dir };
  }
  // traçado: mundo + aliens + alvos
  trace(o, dir, range, ignoreAliens = false) {
    const nrm = new THREE.Vector3();
    const wh = this.world.col.raycast(o, dir, range, nrm, 'rail');
    let dist = wh ? wh.dist : range; let res = { dist, point: o.clone().addScaledVector(dir, dist), normal: nrm.clone(), box: wh ? wh.box : null };
    if (!ignoreAliens && this.aliens) { const ah = this.aliens.raycast(o, dir, dist); if (ah) res = { dist: ah.dist, point: ah.point, normal: dir.clone().negate(), alien: ah.alien, part: ah.part }; }
    for (const t of this.targets) { if (!t.alive) continue; const hit = raySphere(o, dir, t.pos, t.r); if (hit !== null && hit < res.dist) res = { dist: hit, point: o.clone().addScaledVector(dir, hit), normal: dir.clone().negate(), target: t }; }
    return res;
  }
  fire(def, w) {
    const P = this.player;
    this.cool = 60 / def.rpm; w.mag--; G.stats.shots++;
    const muzzle = this.muzzlePos();
    const pellets = def.pellets || 1; let hitAny = false, killAny = false; this.shotD = 0; this.shotP = null;
    for (let k = 0; k < pellets; k++) {
      const { o, dir } = this.aimRay(this.spreadNow);
      const aim = this.trace(o, dir, def.projectile ? def.range * 1.6 : def.range); // a bala para no alcance da arma
      if (def.projectile) {
        const d = aim.point.clone().sub(muzzle).normalize();
        this.spawnProjectile({ owner: 'player', pos: muzzle.clone(), vel: d.multiplyScalar(def.projectile.speed), grav: def.projectile.grav || 0, dmg: weaponDmg(w), explode: def.projectile.explode || 0, color: def.projectile.color, size: def.projectile.size, life: 4, who: 'Você' });
        continue;
      }
      // obstrução entre o cano e o ponto mirado
      let hit = aim;
      const seg = aim.point.clone().sub(muzzle); const segL = seg.length();
      if (segL > 0.5) { seg.divideScalar(segL); const ob = this.trace(muzzle, seg, segL - 0.05); if (ob.dist < segL - 0.3) hit = ob; }
      const sh = def.shot || { c: 0xffd890, w: 0.04, v: 0, len: 7, fl: 1 }; const tl = hit.point.distanceTo(muzzle);
      this.fx.tracer(muzzle, hit.point, sh.c, sh.w, sh.v ? tl / sh.v + 0.05 : 0.07, sh.v, sh.len);
      if (this.coop) this.coop.shot(hit.point);
      if (!P.level && this.windows) { const q = hit.point.clone().sub(muzzle), ql = q.length(); if (ql > 0.3) this.windows.pierce(muzzle, q.divideScalar(ql), ql); }
      const r = this.applyHit(hit, weaponDmg(w), def, muzzle);
      if (r) { hitAny = true; if (r.kill) killAny = true; }
    }
    if (hitAny) { G.stats.hits++; Bus.hitmarker(killAny); }
    // muitos chumbos de perto ou um tiro de precisão: batida forte
    if (this.shotD >= 62 && this.shotP) this.feel?.heavy(this.shotP, P.p, Math.min(1.1, this.shotD / 150), { shot: true, ground: this.shotG });
    // efeitos
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    this.fx.muzzle(muzzle, fwd, def.projectile ? def.projectile.color : 0xffc070, def.shot ? def.shot.fl : 1);
    Audio.play(def.sound, { pos: muzzle });
    noise(P.p.x, P.p.y, P.p.z, def.noise, 'tiro');
    // coice
    const rk = def.recoil * (P.aim > 0.5 ? 0.6 : 1) * (P.crouch ? 0.8 : 1);
    P.pitch = Math.min(1.2, P.pitch + rk * 0.011); P.yaw += (this.rng.next() - 0.5) * rk * 0.008;
    P.anim.recoil = Math.min(1.5, P.anim.recoil + 0.6 + rk * 0.15);
    { const pst = def.model === 'pistol' || def.model === 'pistolS'; P.anim.riseT = Math.min(1.35, (P.anim.riseT || 0) + (pst ? 0.95 : def.auto ? 0.3 : 1.1)); }
    this.bloom = Math.min(3, this.bloom + 0.35 + rk * 0.1);
    this.firing = true; this.lastFire = G.time;
    if (w.mag === 0 && this.inv.ammo[def.ammo] > 0) setTimeout(() => this.startReload(), 250);
  }
  muzzlePos() {
    const P = this.player;
    if (P.fp && P.vmGun) { P.vmGun.updateWorldMatrix(true, false); return P.vmGun.userData.muzzle.getWorldPosition(new THREE.Vector3()); }
    if (P.gunMesh) { P.gunMesh.updateWorldMatrix(true, false); return P.gunMesh.userData.muzzle.getWorldPosition(new THREE.Vector3()); }
    return new THREE.Vector3(P.p.x, P.p.y + 1.4, P.p.z);
  }
  applyHit(hit, dmg, def, from) {
    const dist = hit.point.distanceTo(from);
    if (def && dist > def.range * 0.5) dmg *= Math.max(0.5, 1 - (dist - def.range * 0.5) / def.range);
    if (hit.alien) {
      this.shotD = (this.shotD || 0) + dmg * (hit.part === 'head' || hit.part === 'weak' ? 1.6 : 1); this.shotP = hit.point; this.shotG = hit.alien.p.y;
      const r = this.aliens.damage(hit.alien, dmg, { part: hit.part, from, kind: def?.projectile ? 'plasma' : 'bullet', point: hit.point });
      this.fx.impact(hit.point, hit.normal, 'alien');
      // tiros fortes (espingarda, precisão, plasma) também dão um tranco curto e faíscas
      if (this.feel) { const pw = Math.min(1, dmg / 70); this.feel.sparks(hit.point, Math.round(3 + pw * 8), null, true); if (dmg >= 28 || (r && r.kill)) { this.feel.stop(0.02 + pw * 0.05); this.feel.shake(0.08 + pw * 0.15); } }
      return r;
    }
    if (hit.target) { hit.target.hit(dmg, hit.point, 'player'); this.fx.impact(hit.point, hit.normal, hit.target.npc ? 'hard' : 'alien'); if (!hit.target.npc) Bus.dmgNum(hit.point, dmg, false); return { kill: !hit.target.alive }; }
    if (hit.box && hit.box !== 'ground') {
      if (hit.box.kind === 'generator' && this.ship) { const mult = def?.projectile ? 1 : 0.35; this.ship.damageGenerator(hit.box.gen, dmg * mult); this.fx.impact(hit.point, hit.normal, 'shield'); Bus.dmgNum(hit.point, dmg * mult, false); return { gen: true }; }
      if (hit.box.kind === 'shield' && this.ship) { this.ship.shieldU.uHit.value = 1; this.fx.impact(hit.point, hit.normal, 'shield'); Audio.play('shield', { pos: hit.point }); return null; }
    }
    if (hit.box) { this.fx.impact(hit.point, hit.normal, 'hard'); this.fx.decal('bullet', hit.point, hit.normal, 0.16); if (Math.random() < 0.3) Audio.play('hitHard', { pos: hit.point, vol: 0.4 }); }
    return null;
  }
  // ---------- corpo a corpo ----------
  doMelee() {
    const P = this.player; if (this.melee.cd > 0 || P.smash || P.anim.smashLand > 0.25) return;
    const tid = P.toolId, tl = tid ? ITEMS[tid].melee : null; const knife = tid === 'faca';
    if (P.canSmash()) { this.startSmash(tid); return; } // pulando: smash
    const reach = tl?.reach || 0; const gun = !!this.def && !tl; const style = tl ? tl.style : gun ? 'butt' : 'jab';
    const tgt = this.aliens ? this.aliens.meleeTarget(P.p, P.yaw, 2.7 + reach) : null;
    const { delay } = SWING[style]; P.anim.punchStyle = style;
    // eliminação silenciosa
    if (tgt && this.aliens.canTakedown(tgt, P)) {
      this.melee.cd = 0.9; P.anim.punch = 0.01; P.anim.punchSide = tl ? 1 : 2;
      this.aliens.takedown(tgt, P); G.stats.takedowns++; Audio.play('takedown', { pos: tgt.p });
      noise(P.p.x, P.p.y, P.p.z, 4, 'abate'); Bus.notify('Eliminação silenciosa', 'ok');
      return;
    }
    const combo = this.melee.comboT > 0 ? this.melee.combo + 1 : 0; this.melee.combo = combo % 4; this.melee.comboT = 0.9 + delay / 1000;
    const c = this.melee.combo; const kick = c === 3 && !gun && !tl;
    const npcT = !tgt && this.companions ? this.companions.meleeTarget(P.p, P.yaw, 2.4 + reach) : null;
    const propT = !tgt && !npcT && this.props ? this.props.meleeTarget(P.p, P.yaw, 1.7 + reach) : null;
    let dmg = gun ? 26 : tl ? [18, 18, 22, 26][c] : [16, 16, 26, 34][c]; if (tl) dmg *= tl.mult;
    const side = gun ? 2 : tl ? [1, -1, 1, -1][c] : [1, -1, 2, 1][c];
    if (kick) { P.anim.kick = 0.01; this.melee.cd = 0.6; } else { P.anim.punch = 0.01; P.anim.punchSide = side; this.melee.cd = gun ? 0.55 : tl ? 0.44 * tl.cd : 0.38; }
    if (P.onGround && !kick) { const f = P.forward(), v = tl ? 2.6 : gun ? 2.2 : 2; P.vel.x += f.x * v; P.vel.z += f.z * v; } // dá um passo para dentro do golpe
    const heavy = tid === 'machado' || tid === 'marreta' || tid === 'taco';
    Audio.play(heavy ? 'swingHeavy' : 'swing', { pos: P.p, vol: heavy ? 0.8 : 0.6 });
    const big = c === 3 || !!tl || gun; setTimeout(() => this.feel?.slash(P.p, P.yaw, kick ? 2 : side, big, tid === 'espada' ? 0x7fdcff : tl ? 0xe8f4ff : undefined), delay * 0.5);
    const snd = tid === 'faca' || tid === 'espada' ? 'cut' : tid === 'machado' ? 'chop' : tid === 'taco' ? 'bonk' : tid ? 'clang' : kick || gun ? 'punchHeavy' : 'punch';
    setTimeout(() => {
      if (npcT && npcT.tgt.alive) { npcT.tgt.hit(dmg * 0.7, npcT.p.clone().setY(npcT.p.y + 1.3), 'player'); Audio.play(tl ? 'bonk' : snd, { pos: npcT.p }); this.feel?.hit(npcT.p.clone().setY(npcT.p.y + 1.3), P.p, 0.4); this.feel?.cam.dealt(0.35, side, {}); Bus.hitmarker(npcT.mode === 'ko'); return; }
      if (propT && propT.alive) { const pt = propT.pos.clone(); Audio.play(tl && tid !== 'taco' ? 'clang' : snd, { pos: pt, vol: 0.5 }); this.props.damage(propT, dmg * (knife ? 0.8 : 1.2), P.p.clone(), 'player'); Bus.dmgNum(pt, dmg, false); this.fx.impact(pt, new THREE.Vector3(0, 1, 0), 'hard'); this.feel?.hit(pt, P.p, 0.35); return; }
      if (!tgt || !tgt.alive) { this.meleeWall(tl, snd, reach); return; }
      const strong = c === 3 || dmg >= 38 || heavy;
      const r = this.aliens.damage(tgt, dmg, { part: 'body', from: P.p, kind: 'melee', point: tgt.p.clone().setY(tgt.p.y + tgt.def.height * 0.6), knock: (c === 3 ? 7.5 : 2.5) * (tl?.knock || 1), heavy: strong });
      Audio.play(snd, { pos: tgt.p }); Bus.hitmarker(r && r.kill);
      this.feel?.hit(tgt.p.clone().setY(tgt.p.y + tgt.def.height * 0.6), P.p, Math.min(1.3, (c === 3 ? 1 : 0.55) + (tl ? (tl.mult - 1) * 0.25 : 0) + (r && r.kill ? 0.3 : 0)));
      const pw = clamp(0.35 + dmg / 90 + (c === 3 ? 0.25 : 0) + (r && r.kill ? 0.2 : 0), 0.35, 1.3), hp = tgt.p.clone().setY(tgt.p.y + tgt.def.height * 0.6).lerp(new THREE.Vector3(P.p.x, tgt.p.y + tgt.def.height * 0.6, P.p.z), 0.3);
      if (strong || (r && r.kill)) { this.feel?.heavy(hp, P.p, pw, { side: kick ? 2 : side, overhead: style === 'overhead', ground: tgt.p.y }); this.feel?.stop(0.06 + pw * 0.05); Audio.play('impactBig', { pos: tgt.p, vol: 0.6 + pw * 0.5 }); } else this.feel?.cam.dealt(0.3, side, {});
      noise(P.p.x, P.p.y, P.p.z, 10, 'luta');
    }, delay);
  }
  // golpe no vazio: se tem parede na frente, a mão ou a ferramenta bate nela
  meleeWall(tl, snd, reach) {
    const P = this.player; if (P.mode !== 'walk') return; const nrm = new THREE.Vector3(); const dir = new THREE.Vector3(-Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(P.yaw) * Math.cos(P.pitch)); const o = new THREE.Vector3(P.p.x, P.p.y + P.eye - 0.12, P.p.z);
    const L = 1.25 + reach; if (this.windows && !this.player.level) this.windows.pierce(o, dir, L); const wh = this.world.col.raycast(o, dir, L, nrm, 'rail'); if (!wh) return; const pt = o.addScaledVector(dir, wh.dist);
    this.fx.impact(pt, nrm, 'hard'); Audio.play(tl ? (snd === 'bonk' ? 'bonk' : 'clang') : 'punch', { pos: pt, vol: 0.45 }); this.feel?.shake(tl ? 0.12 : 0.06); this.feel?.cam.hurt(tl ? 7 : 3, 0, 'melee', { block: true }); noise(P.p.x, P.p.y, P.p.z, tl ? 12 : 5, 'pancada');
  }
  // smash: do alto do pulo, desce com tudo e acerta todo mundo em volta
  startSmash(tid) {
    const P = this.player; P.anim.punchStyle = tid ? ITEMS[tid].melee.style : this.def ? 'butt' : 'jab'; P.startSmash(); P.smash.tid = tid; this.smashTid = tid; this.melee.cd = 0.5; this.reloading = 0; P.anim.reload = 0;
    P.onSmash = (drop) => this.smashHit(drop); Audio.play('swingHeavy', { pos: P.p, vol: 1 });
  }
  smashHit(drop) {
    const P = this.player, tid = this.smashTid, tl = tid ? ITEMS[tid].melee : null; const h = Math.min(drop, 10); this.melee.cd = 0.55; this.melee.comboT = 0;
    const mult = tl ? tl.mult : this.def ? 1.35 : 1; const full = (45 + 6 * h) * mult; const R = Math.min(5.5, 3 + h * 0.18 + (tid === 'marreta' ? 0.7 : 0));
    const at = new THREE.Vector3(P.p.x - Math.sin(P.yaw) * 0.8, P.p.y, P.p.z - Math.cos(P.yaw) * 0.8);
    const fall = (d) => 1 - 0.5 * clamp((d - 1.4) / Math.max(0.1, R - 1.4), 0, 1); let hits = 0, kills = 0;
    for (const a of this.aliens ? this.aliens.inRadius(at, R) : []) {
      if (Math.abs(a.p.y - at.y) > 3) continue; const r = this.aliens.damage(a, full * fall(Math.max(0, a.p.distanceTo(at) - a.def.radius)), { part: 'body', from: P.p, kind: 'melee', point: a.p.clone().setY(a.p.y + a.def.height * 0.7), knock: 8 * (tl?.knock || 1) });
      if (a.alive) this.aliens.stun(a, 0.9); hits++; if (r && r.kill) kills++;
    }
    for (const n of this.companions?.list || []) if (n.hostile && n.tgt.alive && n.p.distanceTo(at) < R) { n.tgt.hit(full * 0.6, n.p.clone().setY(n.p.y + 1.3), 'player'); hits++; }
    for (const o of [...(this.props?.list || [])]) if (o.alive && o !== P.carry && o.p.distanceTo(at) < R * 0.85) { this.props.damage(o, full * 0.9, P.p.clone(), 'player'); hits++; }
    this.fx.ring(at, R, 0xffe2b0, 0.45); this.fx.dustBurst(at, R * 0.75); for (let k = 0; k < 3; k++) this.fx.impact(at.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.05, (Math.random() - 0.5) * 0.8)), new THREE.Vector3(0, 1, 0), 'hard');
    this.fx.decal('scorch', new THREE.Vector3(at.x, at.y + 0.02, at.z), new THREE.Vector3(0, 1, 0), 1.3);
    Audio.play('smash', { pos: P.p, vol: 1, metal: tid && tid !== 'taco' }); this.feel?.shake(0.75); if (hits) { this.feel?.stop(0.09); this.feel?.hit(at.clone().setY(at.y + 0.6), P.p, 1.2); this.feel?.heavy(at.clone().setY(at.y + 0.7), P.p, 1.3, { side: 2, overhead: true, ground: at.y }); Audio.play('impactBig', { pos: P.p, vol: 1 }); Bus.hitmarker(kills > 0); } else this.feel?.cam.dealt(0.8, 2, { overhead: true });
    noise(P.p.x, P.p.y, P.p.z, 26, 'smash');
    if (!this.smashTold) { this.smashTold = true; Bus.hint('SMASH! Bater no ar faz você cair com tudo e acertar todos em volta. Quanto mais alto, mais dano.', 4.5); }
  }
  // ---------- arremessáveis ----------
  throwItem(id) {
    if (this.inv.count(id) <= 0) { Bus.toast(id === 'bolinha' ? 'Você não tem bolinhas.' : 'Você não tem granadas.'); return; }
    const P = this.player; if (P.anim.throwT > 0) return;
    this.inv.remove(id, 1); P.anim.throwT = 0.01;
    setTimeout(() => {
      const cam = this.camera; const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
      const pos = new THREE.Vector3(P.p.x, P.p.y + 1.6, P.p.z).addScaledVector(new THREE.Vector3(Math.cos(P.yaw), 0, -Math.sin(P.yaw)), 0.2);
      const sp = id === 'bolinha' ? 15 : 17;
      const vel = dir.clone().multiplyScalar(sp); vel.y += 3.2;
      const mesh = new THREE.Mesh(id === 'bolinha' ? this.ballGeo : this.grenGeo, id === 'bolinha' ? this.ballMat : id === 'pem' ? this.empMat : this.grenMat);
      mesh.castShadow = true; this.scene.add(mesh); mesh.position.copy(pos);
      this.throws.push({ id, pos, vel, mesh, t: 0, beeps: 0, settled: false, nextBeep: 0 });
      Audio.play('whoosh', { pos, vol: 0.6 }); this.coop?.sendThrow(id, pos, vel);
    }, 220);
  }
  // arremesso de um amigo da sala (mesma bolinha/granada; o dano é contado no aparelho dele)
  mateThrow(id, pos, vel) {
    const mesh = new THREE.Mesh(id === 'bolinha' ? this.ballGeo : this.grenGeo, id === 'bolinha' ? this.ballMat : id === 'pem' ? this.empMat : this.grenMat);
    mesh.castShadow = true; this.scene.add(mesh); mesh.position.copy(pos); this.throws.push({ id, pos, vel, mesh, t: 0, beeps: 0, settled: false, nextBeep: 0, mate: true });
  }
  updateThrows(dt) {
    const col = this.world.col; const nrm = new THREE.Vector3();
    for (let i = this.throws.length - 1; i >= 0; i--) {
      const t = this.throws[i]; t.t += dt;
      if (!t.settled) {
        t.vel.y -= 15 * dt;
        const step = t.vel.length() * dt;
        if (step > 1e-4) {
          const dir = t.vel.clone().normalize();
          if (!this.player.level && this.windows && step > 0.05) this.windows.pierce(t.pos, dir, step + 0.07);
          const h = col.raycast(t.pos, dir, step + 0.07, nrm, 'rail');
          const lowest = this.player.level ? -1e9 : this.player.p.z > MAP.COAST + 0.3 ? -6 : 0;
          if (h) {
            t.pos.addScaledVector(dir, Math.max(0, h.dist - 0.07));
            const vn = t.vel.dot(nrm); t.vel.addScaledVector(nrm, -1.5 * vn); t.vel.multiplyScalar(0.55);
            if (Math.abs(vn) > 2) Audio.play('bounce', { pos: t.pos, vol: Math.min(1, Math.abs(vn) / 10) });
            if (nrm.y > 0.6 && t.vel.length() < 1.2) { t.settled = true; t.vel.set(0, 0, 0); }
          } else t.pos.addScaledVector(t.vel, dt);
          if (t.pos.y < lowest + 0.06) { t.pos.y = lowest + 0.06; t.vel.y = Math.abs(t.vel.y) * 0.4; t.vel.x *= 0.6; t.vel.z *= 0.6; if (t.vel.length() < 1) { t.settled = true; t.vel.set(0, 0, 0); } }
        }
        t.mesh.position.copy(t.pos); t.mesh.rotation.x += dt * 8;
      }
      if (t.id === 'bolinha') {
        if (t.settled || t.t > 1.5) {
          t.nextBeep -= dt;
          if (t.nextBeep <= 0) { t.nextBeep = 0.6; t.beeps++; Audio.play('beep', { pos: t.pos }); noise(t.pos.x, t.pos.y, t.pos.z, 26, 'bolinha', t); this.fx.flash(t.pos.x, t.pos.y + 0.2, t.pos.z, 0xff4422, 6, 4, 0.15); }
          this.ballMat.emissiveIntensity = 0.5 + (t.nextBeep > 0.45 ? 3 : 0);
          if (t.beeps > 14) { this.scene.remove(t.mesh); this.throws.splice(i, 1); }
        }
      } else if (t.t >= (t.id === 'pem' ? 1.6 : 2.6)) {
        this.scene.remove(t.mesh); this.throws.splice(i, 1);
        if (t.id === 'granada') this.explode(t.pos, 7.5, 170, t.mate ? 'mate' : 'player', 'sua própria granada');
        else this.emp(t.pos, 11, t.mate);
      }
    }
  }
  emp(pos, R, mate) {
    this.fx.emp(pos, R); Audio.play('emp', { pos }); noise(pos.x, pos.y, pos.z, 30, 'explosão');
    if (this.aliens && !mate) for (const a of this.aliens.inRadius(pos, R)) this.aliens.stun(a, 5, true);
  }
  // ---------- explosões ----------
  explode(pos, R, dmg, owner = 'player', who = 'uma explosão') {
    this.fx.explosion(pos, R * 0.85, { scale: R / 7 });
    Audio.play('explosion', { pos, vol: 1.2 });
    noise(pos.x, pos.y, pos.z, 110, 'explosão');
    if (this.windows && !this.player.level) this.windows.blast(pos, R);
    if (this.breach && !this.player.level && this.breach.blast(pos, R)) Bus.toast('A parede quebrou!');
    G.fxShake = Math.max(G.fxShake || 0, clamp(1 - pos.distanceTo(this.player.p) / 60, 0, 1) * 1.4);
    if (this.aliens) for (const a of this.aliens.inRadius(pos, R + 1.5)) {
      const d = Math.max(0, a.p.distanceTo(pos) - a.def.radius); const k = Math.pow(clamp(1 - d / R, 0, 1), 0.7); if (k <= 0) continue;
      this.aliens.damage(a, dmg * k * (owner === 'alien' ? 0.3 : 1), { part: 'body', from: pos, kind: 'explosion', point: a.p.clone().setY(a.p.y + 1), knock: 9 * k, by: owner });
    }
    const pd = this.player.p.distanceTo(pos);
    if (owner === 'mate') { if (this.vehicles) this.vehicles.explosion(pos, R, dmg); return; } // granada de amigo não machuca você nem os aliados
    if (pd < R) this.player.damage(dmg * 0.55 * Math.pow(1 - pd / R, 0.8), { from: pos, explosion: true, who });
    if (this.companions) this.companions.explosion(pos, R, dmg, owner);
    if (this.ship) for (const g of this.ship.gens) { if (!g.alive) continue; const d = Math.hypot(g.x - pos.x, g.z - pos.z) - 3.5; if (d < R) { this.ship.damageGenerator(g.k, dmg * 2.6 * (1 - Math.max(0, d) / R)); Bus.dmgNum(new THREE.Vector3(g.x, 8, g.z), dmg * 2.6, true); } }
    for (const t of this.targets) if (t.alive && t.pos.distanceTo(pos) < R + t.r) t.hit(dmg * (t.npc ? 0.6 : 1) * (1 - t.pos.distanceTo(pos) / (R + t.r)), t.pos, owner);
    if (this.vehicles) this.vehicles.explosion(pos, R, dmg);
  }
  // ---------- projéteis (jogador e aliens) ----------
  spawnProjectile(o) {
    if (this.coop && !o.net && o.owner !== 'mate') this.coop.sendProj(o);
    const m = this.pool.find((x) => !x.visible); if (!m) return;
    m.visible = true; m.material.color.set(o.color || 0x55ffcc); m.scale.setScalar(o.size || 0.2); m.position.copy(o.pos);
    this.projectiles.push({ ...o, mesh: m, t: 0, prev: o.pos.clone() });
  }
  updateProjectiles(dt) {
    const col = this.world.col; const nrm = new THREE.Vector3();
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i]; p.t += dt;
      p.prev.copy(p.pos); p.vel.y -= (p.grav || 0) * dt; p.pos.addScaledVector(p.vel, dt);
      const seg = p.pos.clone().sub(p.prev); const L = seg.length(); let done = false; let hitPt = null; let hitN = null;
      if (L > 0) {
        seg.divideScalar(L);
        if (!this.player.level && this.windows) this.windows.pierce(p.prev, seg, L);
        const wh = col.raycast(p.prev, seg, L, nrm, 'rail');
        let best = wh ? wh.dist : Infinity; hitPt = wh ? p.prev.clone().addScaledVector(seg, wh.dist) : null; hitN = wh ? nrm.clone() : null;
        let hitBox = wh ? wh.box : null;
        if (p.owner === 'player') {
          const ah = this.aliens ? this.aliens.raycast(p.prev, seg, Math.min(best, L)) : null;
          if (ah) { best = ah.dist; hitPt = ah.point; hitN = seg.clone().negate(); hitBox = null; if (!p.explode) { this.aliens.damage(ah.alien, p.dmg, { part: ah.part, from: p.prev, kind: 'plasma', point: ah.point }); this.fx.impact(ah.point, hitN, 'alien'); Bus.hitmarker(!ah.alien.alive); } done = true; }
          for (const t of this.targets) { if (!t.alive) continue; const h = raySphere(p.prev, seg, t.pos, t.r); if (h !== null && h < Math.min(best, L)) { best = h; hitPt = p.prev.clone().addScaledVector(seg, h); done = true; if (!p.explode) { t.hit(p.dmg, hitPt); Bus.dmgNum(hitPt, p.dmg, false); } } }
        } else if (p.owner === 'mate') { // tiro de um amigo: aqui é só para ver, o dano é contado no aparelho dele
          const ah = this.aliens ? this.aliens.raycast(p.prev, seg, Math.min(best, L)) : null; if (ah) { best = ah.dist; hitPt = ah.point; hitN = seg.clone().negate(); done = true; if (!p.explode) this.fx.impact(ah.point, hitN, 'alien'); }
        } else {
          // projétil alienígena: jogador e aliados
          const tg = this.actorHit(p.prev, seg, Math.min(best, L));
          if (tg) { best = tg.dist; hitPt = p.prev.clone().addScaledVector(seg, tg.dist); hitN = seg.clone().negate(); done = true; if (!p.explode && !p.acid) tg.actor.damage(p.dmg, { from: p.prev, who: p.who, effect: p.effect }); }
        }
        if (!done && wh && wh.dist <= L) {
          done = true;
          if (!p.explode && !p.acid) {
            if (hitBox && hitBox !== 'ground' && hitBox.kind === 'generator' && p.owner === 'player' && this.ship) { this.ship.damageGenerator(hitBox.gen, p.dmg); Bus.dmgNum(hitPt, p.dmg, false); }
            this.fx.impact(hitPt, hitN, p.owner === 'player' ? 'shield' : 'shield'); this.fx.decal('scorch', hitPt, hitN, 0.4);
          }
        }
      }
      // rastro
      if (Math.random() < 0.7) { const c = new THREE.Color(p.color || 0x55ffcc); this.fx.add.spawn(p.pos.x, p.pos.y, p.pos.z, 0, 0, 0, 0.18, (p.size || 0.2) * 1.4, 0.02, c.r * 2, c.g * 2, c.b * 2, 1); }
      p.mesh.position.copy(p.pos);
      if (done || p.t > (p.life || 3)) {
        const at = hitPt || p.pos;
        if (p.explode) this.explode(at, p.explode, p.dmg, p.owner, p.who);
        if (p.acid) this.spawnAcid(at, p);
        p.mesh.visible = false; this.projectiles.splice(i, 1);
      }
    }
  }
  actorHit(o, dir, maxD) {
    let best = null;
    const test = (actor, x, y0, y1, z, r) => {
      // aproxima com 3 esferas
      for (const yy of [y0 + 0.4, (y0 + y1) / 2, y1 - 0.3]) { const h = raySphere(o, dir, _n.set(x, yy, z), r); if (h !== null && h <= maxD && (!best || h < best.dist)) best = { dist: h, actor }; }
    };
    const P = this.player; if (!P.dead) { const y0 = P.mode === 'swim' ? -2.4 : P.p.y; test(P, P.p.x, y0, y0 + (P.crouch ? 1.2 : 1.8), P.p.z, 0.45); }
    if (this.companions) for (const c of this.companions.hittable()) test(c, c.p.x, c.p.y, c.p.y + 1.8, c.p.z, 0.45);
    if (this.vehicles) { const v = this.vehicles.driven(); if (v) test({ damage: (d, o2) => v.damage(d, o2) }, v.p.x, v.p.y, v.p.y + 1.6, v.p.z, 1.4); }
    return best;
  }
  spawnAcid(pos, p) {
    this.fx.acidSplash(pos); Audio.play('splash', { pos });
    const y = pos.y < 0.5 ? 0.03 : pos.y;
    this.fx.decal('ichor', new THREE.Vector3(pos.x, y, pos.z), new THREE.Vector3(0, 1, 0), 3.4);
    this.acid.push({ pos: pos.clone(), r: p.r || 2.2, t: 0, life: p.life2 || 5, dps: p.dps || 10, who: p.who, effect: p.effect, gas: p.gas });
    // dano direto se caiu perto
    const P = this.player; if (P.p.distanceTo(pos) < 1.8) P.damage(p.dmg, { from: pos, who: p.who });
    if (this.companions) for (const c of this.companions.hittable()) if (c.p.distanceTo(pos) < 1.8) c.damage(p.dmg * 0.6, { from: pos });
  }
  updateAcid(dt) {
    const P = this.player;
    for (let i = this.acid.length - 1; i >= 0; i--) {
      const a = this.acid[i]; a.t += dt;
      if (Math.random() < (a.gas ? 1 : 0.5)) { const rr = a.r * 1.3; if (a.gas) this.fx.smoke.spawn(a.pos.x + (Math.random() - 0.5) * rr, a.pos.y + 0.2 + Math.random() * 1.2, a.pos.z + (Math.random() - 0.5) * rr, 0, 0.3, 0, 1.8, 1.0, 2.4, 0.45, 0.7, 0.15, 0.4, -0.05, 0.5); else this.fx.smoke.spawn(a.pos.x + (Math.random() - 0.5) * 3, a.pos.y + 0.1, a.pos.z + (Math.random() - 0.5) * 3, 0, 0.6, 0, 1.2, 0.3, 0.9, 0.3, 0.85, 0.25, 0.35, -0.2, 1); }
      if (Math.hypot(P.p.x - a.pos.x, P.p.z - a.pos.z) < a.r && Math.abs(P.p.y - a.pos.y) < (a.gas ? 2.5 : 1.5)) { P.damage(a.dps * dt, { who: a.who }); if (a.effect && P.addEffect) P.addEffect(a.effect, a.who); }
      if (a.t > a.life) this.acid.splice(i, 1);
    }
  }
  // ---------- segunda mão ----------
  useGadget() {
    const P = this.player; const off = this.inv.equip.offhand;
    if (!off) { Bus.toast('Nada equipado na segunda mão. Abra o inventário [Tab].'); return; }
    const d = ITEMS[off.id];
    if (!d.cd) { Bus.toast(d.name + ': efeito passivo.'); return; }
    if (this.gadgetCd > 0) { Bus.toast(d.name + ' recarregando (' + Math.ceil(this.gadgetCd) + ' s)'); return; }
    this.gadgetCd = d.cd;
    if (off.id === 'lanterna') {
      this.fx.flash(P.p.x, P.p.y + 1.6, P.p.z, 0xffffff, 600, 25, 0.25); Audio.play('emp', { pos: P.p, vol: 0.5 });
      if (this.aliens) for (const a of this.aliens.inRadius(P.p, 16)) { const dx = a.p.x - P.p.x, dz = a.p.z - P.p.z; const L = Math.hypot(dx, dz) || 1; if ((-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / L > 0.55) this.aliens.stun(a, 3.5, false); }
      Bus.notify('Clarão!', 'ok');
    } else if (off.id === 'detector') {
      if (this.aliens) this.aliens.reveal(9); Audio.play('beep', { vol: 0.6 }); this.fx.ring(P.p, 40, 0x55ddff, 1.0); Bus.notify('Pulso do detector: aliens revelados', 'ok');
    } else if (off.id === 'adrenalina') {
      P.adren = 8; Audio.play('heartbeat'); Bus.notify('Adrenalina! Mais rápido e resistente por 8 s', 'ok');
    }
  }
}

export function raySphere(o, d, c, r) {
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
  const b = ox * d.x + oy * d.y + oz * d.z; const cc = ox * ox + oy * oy + oz * oz - r * r;
  const disc = b * b - cc; if (disc < 0) return null;
  const s = Math.sqrt(disc); const t = -b - s; if (t >= 0) return t; const t2 = -b + s; return t2 >= 0 ? 0 : null;
}
