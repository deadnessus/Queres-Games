// Jogador: movimento, câmera (1ª e 3ª pessoa), escalada, natação, paraquedas, rolamento, dano e furtividade.
import { armorParts, carriedParts } from './armorparts.js';
import * as THREE from 'three';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { clamp, lerp, damp, dampAngle, angDiff } from '../core/utils.js';
import { G, DIFF, noise, Bus } from './ctx.js';
import { attachSkin } from './skin.js';
import { buildHuman, animateHuman, setGear, buildGun, buildChute, gunKind, humanMats } from './humans.js';
import { WEAPONS, ITEMS, armorMax } from './items.js';
import { FPMelee, SWING } from './fpmelee.js';
import { isTool } from './tools.js';
import { INT_Y } from '../world/mothership.js';
import { MAP, terrainG, seabedY } from '../world/layout.js';

const WATER_Y = -1.2, SEA_Z = MAP.COAST + 0.3; // onde começa o mar
// quanto cada arma aproxima ao mirar (menor = mais perto): pistola quase nada, fuzil médio, rifle de precisão muito (com 2 níveis de luneta)
export const AIM_ZOOM = { pistola: 0.88, silenciada: 0.86, smg: 0.8, ar7: 0.58, espingarda: 0.93, sniper: 0.22, rifle_plasma: 0.66, lancador: 0.74 };
export const SCOPE_LEVELS = [0.22, 0.1];

// lanterna: criada já na abertura (a quantidade de luzes fica sempre igual; se mudasse, o jogo refaria todos os materiais)
export function makeFlash(camera) {
  if (camera.userData.flash) return camera.userData.flash;
  const f = camera.userData.flash = new THREE.SpotLight(0xfff1d8, 0, 55, 0.42, 0.45, 1.3); f.position.set(0.25, -0.15, 0); camera.add(f); camera.add(f.target); f.target.position.set(0, -0.2, -10);
  // a lanterna faz sombra: as coisas na frente dela jogam sombra para longe de você
  if ((G.settings?.quality ?? 2) >= 2) { f.castShadow = true; f.shadow.mapSize.set(512, 512); f.shadow.bias = -0.0015; f.shadow.normalBias = 0.04; f.shadow.camera.near = 0.5; f.shadow.autoUpdate = false; }
  return f;
}
export class Player {
  constructor(scene, camera, world, inv) {
    this.scene = scene; this.camera = camera; this.world = world; this.inv = inv;
    this.p = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.yaw = 0; this.pitch = 0; this.camYaw = 0; this.bodyYaw = 0;
    this.r = 0.35; this.h = 1.8;
    this.hp = 100; this.maxHp = 100; this.stamina = 1; this.staminaT = 0; this.tired = false;
    this.onGround = true; this.crouch = false; this.sprint = false; this.mode = 'walk';
    this.fxs = { poison: 0, poisonDps: 0, poisonWho: '', bleed: 0, bleedN: 0, bleedDps: 0, bleedWho: '', burn: 0, burnDps: 0, burnWho: '', frost: 0, frozen: 0, frostWho: '', grab: null };
    this.level = null; this.fp = false; this.aim = 0; this.dead = false; this.deadT = 0; this.killer = '';
    this.anim = { recoil: 0, reload: 0, punch: 0, punchSide: 1, kick: 0, throwT: 0, heal: 0, block: false, roll: 0, rollSide: 0, talk: false };
    this.camDist = 3.2; this.shake = 0; this.lastHurt = 99; this.hurtDir = 0;
    this.light = false; this.nv = false; this.vis = 1; this.indoor = false; this.adren = 0; this.invuln = 0;
    this.stepAcc = 0; this.fallStart = 0; this.chute = false; this.climb = null; this.mantle = null; this.roll = null;
    this.vehicle = null; this.lastDamageFrom = null;
    // modelo
    this.model = buildHuman({ shirt: [0.13, 0.14, 0.13], pants: [0.12, 0.13, 0.12], skin: [0.72, 0.54, 0.42], hair: [0.12, 0.09, 0.07], boots: [0.08, 0.08, 0.08], gloves: [0.07, 0.07, 0.07] });
    scene.add(this.model.root);
    // sombra de contato sob os pés (sempre visível, mesmo na qualidade baixa sem sombras reais)
    { const mt = new THREE.ShaderMaterial({ uniforms: { uOp: { value: 0.6 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uOp; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float a = 1.0 - smoothstep(0.25, 1.0, d); gl_FragColor = vec4(0.0, 0.0, 0.0, a * uOp); }' });
      mt.opacity = 0.6; Object.defineProperty(mt, 'opacity', { get() { return this.uniforms.uOp.value; }, set(v) { if (this.uniforms) this.uniforms.uOp.value = v; } });
      this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mt); this.blob.renderOrder = 2; scene.add(this.blob); this.groundY = 0; }
    this.chuteMesh = buildChute(); this.model.root.add(this.chuteMesh);
    this.gunMesh = null; this.gunId = null;
    // visão em 1ª pessoa: arma presa à câmera
    this.vm = new THREE.Group(); camera.add(this.vm); this.vmGun = null; this.vmArms = null;
    // lanterna
    this.flash = makeFlash(camera);
    this.fpm = new FPMelee(camera, this); this.smash = null;
    this.gearKey = '';
  }
  get eye() { return this.mode === 'swim' ? 0.35 : this.slide ? 0.85 : this.crouch ? 1.05 : 1.62; }
  forward() { return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); }
  setFP(on) {
    this.fp = on;
    this.model.root.traverse((o) => { if (o.isMesh) o.layers.set(on ? 1 : 0); });
    this.vm.visible = on;
  }
  // modelo realista com esqueleto (se carregou); o boneco procedural continua calculando as poses
  useSkin(gltf) {
    try { this.skin = attachSkin(this.model, gltf, { quality: G.settings?.quality ?? 2 }); } catch (e) { console.warn('modelo do personagem', e); this.skin = null; }
    if (this.skin) { this.gearKey = ''; this.carryKey = null; if (this.fp) this.setFP(true); }
  }
  // conversa: câmera de cinema mostrando os dois personagens (mesmo em 1ª pessoa)
  beginTalk(n) { this.talkTo = n; this.wasFP = this.fp; if (this.fp) this.setFP(false); this.talkCam = null; }
  endTalk() { if (!this.talkTo) return; this.talkTo = null; if (this.wasFP) this.setFP(true); this.wasFP = false; this.camPos = null; }
  place(x, y, z, yaw, level = null) {
    this.p.set(x, y, z); this.vel.set(0, 0, 0); this.yaw = yaw ?? this.yaw; this.bodyYaw = this.yaw; this.camYaw = this.yaw; this.level = level; this.mode = 'walk'; this.climb = null; this.mantle = null; this.hang = null; this.chute = false; this.onGround = true; this.fallStart = y;
    this.camPos = null;
  }
  // superfície da água aqui (mar ou piscina dos clubes), ou null
  waterAt() {
    if (this.level) return null; if (this.p.z > SEA_Z) return WATER_Y;
    for (const w of this.world.plan?.waters || []) if (this.p.x > w.x0 && this.p.x < w.x1 && this.p.z > w.z0 && this.p.z < w.z1) return w.y;
    return null;
  }
  baseGround() {
    if (this.level === 'ship') return INT_Y - 40;
    if (this.level) return this.p.y - 60;
    return this.p.z > SEA_Z ? seabedY(this.p.x, this.p.z) : terrainG(this.p.x, this.p.z);
  }
  // ---- cor da armadura: cada peça com a sua cor; trocar leva 5 segundos: a peça velha sai, aparece o corpo e a nova entra ----
  armorColors() {
    const e = this.inv.equip; const nb = [0.5, 0.54, 0.48];
    const body = ITEMS[e.body?.id]?.tint || nb; const head = ITEMS[e.head?.id]?.tint || body; const legs = ITEMS[e.legs?.id]?.tint || nb;
    return { body, head, legs, bodyId: e.body?.id, headId: e.head?.id, legsId: e.legs?.id, key: (e.body?.id || '-') + '|' + (e.head?.id || '-') + '|' + (e.legs?.id || '-') };
  }
  applyArmorColor() {
    if (!this.skin?.setArmor) return;
    const c = this.armorColors();
    if (this.armorKey === undefined || this.dead) { this.armorKey = c.key; this.armorPrev = c; this.skin.setArmor(c.body, c.head, 1, c.legs, { body: c.bodyId, head: c.headId, legs: c.legsId }); this.mountArmorParts(c); return; }
    if (c.key === this.armorKey) return;
    this.armorKey = c.key; const pv = this.armorPrev || c; this.armorPrev = c;
    const changed = { b: pv.bodyId !== c.bodyId, h: pv.headId !== c.headId, l: pv.legsId !== c.legsId };
    if (this.gearChange) { this.gearChange.c = c; this.gearChange.body = c.body; this.gearChange.head = c.head; this.gearChange.legs = c.legs; Object.keys(changed).forEach((k) => { this.gearChange.changed[k] = this.gearChange.changed[k] || changed[k]; }); return; }
    this.gearChange = { t: 0, body: c.body, head: c.head, legs: c.legs, dur: 5, c, changed };
    Audio.play('reload', { vol: 0.7 }); Bus.toast('Trocando de armadura...');
  }
  mountArmorParts(c) {
    if (!this.skin?.setParts) return;
    const r = armorParts(c.bodyId, c.headId, c.body, c.head, c.legsId, c.legs);
    const ps = this.skin.setParts(r.list); for (const g of ps) g.traverse((o) => { if (o.isMesh) o.layers.set(this.fp ? 1 : 0); });
    this.lampGlass = r.glass; this.gearLamp = r.hasLamp;
  }
  // mochila, coldre, armas guardadas, granadas, cantil e kit: aparece só o que você tem, e a arma some das costas quando está na mão
  mountCarried(force) {
    if (!this.skin?.setParts) return; const inv = this.inv, e = inv.equip; const c = { bodyId: e.body?.id, primary: e.primary || null, secondary: e.secondary || null, offhand: e.offhand?.id || null, slots: inv.slots, gren: Math.min(3, inv.count('granada') + inv.count('pem')), bottle: inv.count('agua') > 0, kit: inv.count('kit') > 0 };
    const key = [c.bodyId, c.primary && c.primary.id + ':' + (c.primary.r || 0), c.secondary && c.secondary.id + ':' + (c.secondary.r || 0), c.offhand, c.slots, c.gren, c.bottle, c.kit].join('|');
    if (key !== this.carryKey || force) { this.carryKey = key; const L = carriedParts(c); const ps = this.skin.setParts(L, 'gear'); for (const g of ps) g.traverse((o) => { if (o.isMesh) o.layers.set(this.fp ? 1 : 0); }); this.stow = {}; for (const it of L) if (it.obj) this.stow[it.tag] = it.obj; }
  }
  // esconde nas costas o que está na mão
  updateStow(dt) {
    this.carryT = (this.carryT || 0) - dt; if (this.carryT <= 0) { this.carryT = 0.4; this.mountCarried(); } const S = this.stow; if (!S) return; const hand = this.gunMesh?.visible ? this.curSlot : null, tool = !!this.toolShown();
    if (S.primary) S.primary.visible = hand !== 'primary' && !(this.toolQuick() && this.curSlot === 'primary'); if (S.secondary) S.secondary.visible = hand !== 'secondary' && !(this.toolQuick() && this.curSlot === 'secondary'); if (S.tool) S.tool.visible = !tool;
  }
  updateGearChange(dt) {
    if (this.lampGlass) this.lampGlass.emissiveIntensity = this.light ? 1.3 : 0;
    const g = this.gearChange; if (!g) return;
    g.t += dt; const k = Math.min(1, g.t / g.dur);
    if (this.skin?.setArmorSwap) this.skin.setArmorSwap(g.body, g.head, g.legs, g.changed, k, { body: g.c.bodyId, head: g.c.headId, legs: g.c.legsId });
    if (k > 0.3 && !g.off) { g.off = true; this.skin?.setParts && this.skin.setParts([]); this.lampGlass = null; Audio.play('pickup', { vol: 0.5 }); Bus.toast('Tirando a armadura velha...'); } // a peça velha sai: o corpo aparece
    // mãos ajustando as placas: primeiro nas pernas, depois no peito e por fim no capacete
    this.anim.work = 0.15; this.anim.workLow = (k > 0.08 && k < 0.22) || (k > 0.55 && k < 0.68); this.anim.face = null;
    if (k > 0.55 && !g.clank) { g.clank = true; Audio.play('pickup', { vol: 0.6 }); Bus.toast('Colocando a armadura nova...'); }
    if (k >= 0.82 && !g.parts) { g.parts = true; this.mountArmorParts(g.c); } // as peças novas (ombreiras, capacete, lanterna) entram no fim
    if (g.t >= g.dur) { this.skin?.setArmor(g.body, g.head, 1, g.legs, { body: g.c.bodyId, head: g.c.headId, legs: g.c.legsId }); if (!g.parts) this.mountArmorParts(g.c); this.gearChange = null; this.anim.work = 0; Audio.play('reload', { vol: 0.5 }); }
  }
  // ---- atualização do equipamento visível ----
  refreshGear(weaponSlot) {
    const e = this.inv.equip; const key = [e.body?.id, e.head?.id, e.legs?.id, e.offhand?.id].join('|');
    if (key !== this.gearKey) { this.gearKey = key; setGear(this.model, { body: e.body?.id === 'armadura_metal' ? 'armadura_metal' : e.body?.id, head: e.head?.id, backpack: null }); this.gunId = '?'; if (this.skin) { this.skin.refreshHidden(); this.applyArmorColor(); } if (this.fp) this.setFP(true); }
    const w = weaponSlot ? e[weaponSlot] : null; const id = w ? w.id + ':' + (w.r || 0) : null;
    if (id !== this.gunId) {
      this.gunId = id;
      if (this.gunMesh) { this.model.gunMount.remove(this.gunMesh); this.gunMesh = null; }
      if (this.vmGun) { this.vm.remove(this.vmGun); this.vmGun = null; }
      if (w) {
        const model = WEAPONS[w.id].model;
        this.gunMesh = buildGun(model, w.r || 0); this.model.gunMount.add(this.gunMesh);
        this.gunMesh.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.layers.set(this.fp ? 1 : 0); } });
        this.vmGun = buildGun(model, w.r || 0); this.vmGun.rotation.y = Math.PI; this.vm.add(this.vmGun);
        this.vmGun.traverse((o) => { if (o.isMesh) o.castShadow = false; });
      }
      this.buildArms(w ? gunKind(WEAPONS[w.id].model) : null);
    }
  }
  buildArms(kind) {
    if (this.vmArms) { this.vm.remove(this.vmArms); this.vmArms = null; }
    if (!kind) return; // sem arma: quem aparece são os braços de luta (fpmelee.js)
    const g = new THREE.Group(); const mt = humanMats();
    const bid = this.inv.equip.body?.id; const metal = bid === 'armadura_metal' || bid === 'armadura_pesada';
    const mat = metal ? mt.armor : mt.cloth; const col = metal ? (bid === 'armadura_pesada' ? [0.13, 0.155, 0.12] : [0.17, 0.225, 0.13]) : [0.13, 0.14, 0.13];
    const mk = (x, y, z, rx, ry) => { const ag = metal ? new THREE.CylinderGeometry(0.05, 0.06, 0.42, 14) : new THREE.CylinderGeometry(0.036, 0.044, 0.42, 12); ag.rotateX(Math.PI / 2); const m = new THREE.Mesh(ag, mat); m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(m.geometry.attributes.position.count).fill(0).flatMap(() => col), 3)); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8).scale(0.9, 0.8, 1.25), mt.skin); hnd.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(hnd.geometry.attributes.position.count).fill(0).flatMap(() => [0.07, 0.07, 0.07]), 3)); hnd.position.set(0, 0, -0.25); m.add(hnd); };
    if (kind === 'pistol') { mk(0.02, -0.12, 0.12, 0.1, 0.05); mk(-0.08, -0.13, 0.12, 0.1, -0.25); }
    else if (kind) { mk(0.03, -0.12, 0.2, 0.15, 0.08); mk(-0.12, -0.12, -0.08, 0.2, -0.35); }
    this.vmArms = g; this.vm.add(g);
  }

  // ---- dano ----
  damage(amount, o = {}) {
    if (this.dead || this.invuln > 0 || G.cheatGod) return 0;
    let dmg = amount * DIFF[G.diff].dmgTaken * (this.level === 'navio' && G.shipEase ? 0.6 : 1); if (this.mode === 'ride' && this.play) this.play.stop(this);
    const from = o.from; // posição de origem
    let front = false;
    if (from) { const a = Math.atan2(-(from.x - this.p.x), -(from.z - this.p.z)); this.hurtDir = angDiff(this.yaw, a); front = Math.abs(this.hurtDir) < 1.1; }
    if (this.anim.block && front) dmg *= o.melee ? 0.25 : 0.65;
    // a câmera vai para o lado contrário da pancada, o corpo balança e quem está em pé é empurrado
    const raw = dmg, blk = this.anim.block && front; const w0 = (o.who || '').toLowerCase(), ck = o.explosion || w0.includes('explos') ? 'blast' : o.fall || w0.includes('queda') ? 'fall' : ['poison', 'burn'].includes(o.effect?.kind) ? 'toxic' : o.effect?.kind === 'frost' ? 'frost' : 'melee';
    if (this.feel && raw >= 1.5) {
      const k = this.feel.hurt(this, raw, ck, from ? this.hurtDir : 0, from, blk); const bs = from ? angDiff(this.bodyYaw, Math.atan2(-(from.x - this.p.x), -(from.z - this.p.z))) : 0; if (ck !== 'fall') this.feel.cam.body(k, bs, blk);
      if (from && raw >= 7 && this.mode === 'walk' && this.onGround && !this.roll) { const L = Math.hypot(this.p.x - from.x, this.p.z - from.z) || 1, v = Math.min(5.5, 1.4 + raw / 11) * (blk ? 0.4 : 1); this.vel.x += (this.p.x - from.x) / L * v; this.vel.z += (this.p.z - from.z) / L * v; if (raw >= 16 && !blk) this.stagger = Math.max(this.stagger || 0, 0.22 + Math.min(0.3, raw / 120)); }
      if (raw >= 15) Audio.play('hurtHeavy', { k, metal: !!this.inv.equip.body || blk });
    }
    // tranco quando você leva um golpe forte: parada curta, tela treme e faíscas na armadura (ou no bloqueio)
    if (this.feel && dmg >= 6) { this.feel.stop(Math.min(0.1, 0.03 + dmg / 500)); if (this.anim.block && front) this.feel.sparks(new THREE.Vector3(this.p.x - Math.sin(this.yaw) * 0.5, this.p.y + 1.3, this.p.z - Math.cos(this.yaw) * 0.5), 12); }
    if (this.inv.equip.offhand?.id === 'escudo' && front) dmg *= 0.5;
    if (this.adren > 0) dmg *= 0.6;
    if (this.roll && this.roll.t < 0.35 && !o.explosion) dmg *= 0.2;
    if (!o.fall) { const head = this.inv.equip.head; if (head) dmg *= 1 - (ITEMS[head.id].red || 0);
    const legs = this.inv.equip.legs; if (legs) dmg *= 1 - (ITEMS[legs.id]?.red || 0);
    const b = this.inv.equip.body;
    if (b) { const cur = b.dur ?? armorMax(b); if (cur > 0) { const abs = Math.min(cur, dmg * 0.65); b.dur = cur - abs; dmg -= abs; } } } // a armadura não segura a queda
    dmg = Math.max(0, dmg);
    this.hp -= dmg; this.lastHurt = 0; if (dmg > 1) { this.anim.hit = Math.min(1, 0.5 + dmg / 40); this.anim.hitDir = clamp((this.hurtDir || 0) / 1.6, -1, 1); }
    { // cada tipo de dano tem uma reação diferente (explosão: protege o rosto; soco: cabeça vai para trás; queda: joelhos cedem...)
      const w = (o.who || '').toLowerCase(); const ek = o.effect?.kind;
      this.anim.hitKind = o.explosion || w.includes('explos') ? 'blast' : o.fall || w.includes('queda') ? 'fall' : ek === 'burn' || w.includes('fogo') || w.includes('chama') || w.includes('incend') ? 'burn' : ek === 'poison' || w.includes('ácido') || w.includes('veneno') || w.includes('cusp') ? 'toxic' : ek === 'frost' || w.includes('gelo') || w.includes('crio') ? 'frost' : o.melee ? 'melee' : 'shot';
      this.anim.hitFront = front; this.lastHitFrom = from ? { x: from.x, z: from.z } : null; this.lastHitKind = this.anim.hitKind;
      if (this.anim.hitKind === 'blast' && dmg > 1) this.anim.hit = Math.min(1, 0.75 + dmg / 60);
    } this.shake = Math.min(1, this.shake + dmg / 70); if (this.closeup) this.closeup.ui.close();
    if (o.who) this.lastDamageFrom = o.who;
    if (o.effect) this.addEffect(o.effect, o.effectWho || o.who);
    Audio.play('hurt'); if (from) Bus.hurtFrom?.(from);
    if (this.hp <= 0) this.die(o.who || this.lastDamageFrom || 'ferimentos');
    return dmg;
  }
  // ---- efeitos de status (veneno, sangramento, fogo, gelo, agarrado) ----
  addEffect(e, who = '') {
    const F = this.fxs; if (this.dead) return;
    if (e.kind === 'poison') { if (F.poison <= 0) Bus.hint('Você foi envenenado! Use um kit médico ou remédios.', 3); F.poison = Math.max(F.poison, e.dur); F.poisonDps = Math.max(F.poison > 0 ? F.poisonDps : 0, e.dps); F.poisonWho = who; }
    else if (e.kind === 'bleed') { if (F.bleed <= 0) Bus.hint('Você está sangrando! Use uma bandagem.', 3); F.bleedN = Math.min(5, (F.bleed > 0 ? F.bleedN : 0) + 1); F.bleed = e.dur; F.bleedDps = e.dps * F.bleedN; F.bleedWho = who; }
    else if (e.kind === 'burn') { if (F.burn <= 0) Bus.hint('Você está pegando fogo! Role no chão [Z] ou entre na água.', 3); F.burn = Math.max(F.burn, e.dur); F.burnDps = Math.max(F.burn > 0 ? F.burnDps : 0, e.dps); F.burnWho = who; }
    else if (e.kind === 'frost') { F.frost += e.amt; F.frostWho = who; if (F.frost >= 1 && F.frozen <= 0) { F.frozen = e.freeze || 1.6; F.frost = 0; Bus.hint('Congelado!', 1.5); Audio.play('shield', { pos: this.p, vol: 0.8 }); } }
  }
  // smash: golpe caindo do pulo
  canSmash() { return this.mode === 'walk' && !this.onGround && !this.smash && !this.roll && !this.slide && !this.held() && !this.carry && (this.vel.y > 1 || this.heightAbove() > 0.6); }
  startSmash() { this.smash = { t: 0, v0: clamp(this.vel.y, 2.4, 5), top: this.p.y }; this.anim.punch = 0; this.anim.kick = 0; this.anim.smashLand = 0; }
  held() { return !!this.fxs.grab || this.fxs.frozen > 0 || !!this.gearChange; }
  effSpeed() { const F = this.fxs; if (F.grab || F.frozen > 0) return 0; return (1 - 0.55 * Math.min(1, F.frost) - (F.poison > 0 ? 0.1 : 0)) * (this.stagger > 0 ? 0.4 : 1); }
  tickEffects(dt, inp) {
    const F = this.fxs; let d = 0, who = '';
    if (F.poison > 0) { F.poison -= dt; d += F.poisonDps * dt; who = F.poisonWho; }
    if (F.bleed > 0) { F.bleed -= dt; d += F.bleedDps * dt; who = who || F.bleedWho; if (Math.random() < dt * 6) this.fx?.add?.spawn(this.p.x + (Math.random() - 0.5) * 0.4, this.p.y + 0.6 + Math.random() * 0.8, this.p.z + (Math.random() - 0.5) * 0.4, 0, -1, 0, 0.6, 0.08, 0.05, 0.5, 0.02, 0.02, 1, 6); } else F.bleedN = 0;
    if (F.burn > 0) { F.burn -= dt * (this.roll ? 4 : 1); if (this.mode === 'swim') F.burn = 0; d += F.burnDps * dt; who = who || F.burnWho; if (Math.random() < dt * 14) this.fx?.add?.spawn(this.p.x + (Math.random() - 0.5) * 0.6, this.p.y + Math.random() * 1.7, this.p.z + (Math.random() - 0.5) * 0.6, 0, 1.6, 0, 0.45, 0.35, 0.1, 3, 1.2, 0.2, 1); }
    F.frost = Math.max(0, F.frost - dt * 0.22); if (F.frozen > 0) F.frozen -= dt;
    if (F.grab) {
      const g = F.grab; g.t += dt; const dx = this.p.x - g.x(), dz = this.p.z - g.z(); const L = Math.hypot(dx, dz) || 1;
      const want = Math.max(g.hold, L - g.pull * dt); this.p.x = g.x() + dx / L * want; this.p.z = g.z() + dz / L * want; this.vel.x = this.vel.z = 0;
      d += g.dps * dt; who = who || g.who;
      if (inp && (Input.pressed('jump') || Input.pressed('dodge') || Input.pressed('fire'))) { g.esc += 0.18; this.shake = Math.min(1, this.shake + 0.2); }
      if (g.esc >= 1 || g.t > g.max || !g.alive()) { F.grab = null; if (g.esc >= 1) Bus.hint('Você se soltou!', 1.5); }
      else if (g.t < 0.2) Bus.hint('Agarrado! Aperte [ESPAÇO] várias vezes para se soltar ou atire nele!', 2);
    }
    if (d > 0 && !G.cheatGod) { this.hp -= d; this.lastHurt = 0; if (who) this.lastDamageFrom = who; if (this.hp <= 0) this.die(who || 'ferimentos'); }
  }
  clearEffects(kinds) { const F = this.fxs; for (const k of kinds) { if (k === 'grab') F.grab = null; else if (k === 'frost') { F.frost = 0; F.frozen = 0; } else F[k] = 0; } }
  die(who) {
    if (this.dead) return; this.hp = 0; this.dead = true; this.deadT = 0; this.killer = who; G.stats.deaths++;
    if (this.vehicle) this.vehicle.exit?.(this);
    this.chooseDeath();
    // morreu pendurado, escalando, de paraquedas ou no meio de um pulo: o corpo cai até o chão
    if (this.mode === 'hang' || this.mode === 'mantle' || this.mode === 'vault' || this.mode === 'climb' || this.mode === 'para') { this.mode = 'walk'; this.vault = null; this.hang = null; this.mantle = null; this.climb = null; this.chute = false; if (this.chuteMesh) this.chuteMesh.visible = false; this.onGround = false; this.vel.set(0, 0, 0); }
  }
  // como o corpo cai: para trás (tiro de frente), de cara (golpe por trás), de lado, jogado longe (explosão),
  // escorado sentado numa parede atrás, ajoelhado apoiado numa parede na frente, ou desabando (queda)
  chooseDeath() {
    const col = this.world.col, fx = -Math.sin(this.bodyYaw ?? this.yaw), fz = -Math.cos(this.bodyYaw ?? this.yaw);
    const o = new THREE.Vector3(this.p.x, this.p.y + 1.0, this.p.z);
    const wallAt = (dx, dz) => { const h = col.raycast(o, new THREE.Vector3(dx, 0, dz), 1.15); return h && h.box !== 'ground' ? h : null; };
    const kind = this.lastHitKind, hd = this.hurtDir || 0; let dk = 'back', side = Math.sign(hd) || 1;
    const fresh = this.lastHurt < 0.4;
    if (this.mode === 'swim') dk = 'float';
    else if (kind === 'blast' && fresh) { dk = 'blast'; const f = this.lastHitFrom; if (f) { const dx = this.p.x - f.x, dz = this.p.z - f.z, L = Math.hypot(dx, dz) || 1; this.vel.set(dx / L * 6, 5.5, dz / L * 6); this.onGround = false; this.bodyYaw = Math.atan2(-(f.x - this.p.x), -(f.z - this.p.z)); } }
    else if (kind === 'fall' && fresh) dk = 'crumple';
    else if (wallAt(-fx, -fz)) dk = 'wall';
    else if (wallAt(fx, fz)) dk = 'wallFront';
    else if (fresh && Math.abs(hd) > 2.1) dk = 'front';
    else if (fresh && Math.abs(hd) > 1.0) dk = 'side';
    else if (Math.random() < 0.3) dk = 'knees';
    this.deathKind = dk; this.deathSide = side;
    // o embalo continua: se estava correndo o corpo ainda anda um pouco (e pode cair de um lugar alto)
    if (dk !== 'blast') { this.vel.x *= 0.6; this.vel.z *= 0.6; }
    this.edgeCheckT = 0.55;
  }
  heal(n) { this.hp = Math.min(this.maxHp, this.hp + n); }

  // ---- ações de movimento ----
  startClimb(l, fromTop) { this.mode = 'climb'; this.climb = { l, t: 0 }; this.vel.set(0, 0, 0); this.p.x = l.x + l.nx * 0.45; this.p.z = l.z + l.nz * 0.45; if (fromTop) this.p.y = l.top - 1.7; this.yaw = Math.atan2(l.nx, l.nz); this.bodyYaw = this.yaw; }
  tryMantle(reach) {
    const f = this.forward(); const fx = this.p.x + f.x * 0.75, fz = this.p.z + f.z * 0.75;
    let best = null;
    for (const b of this.world.col.query(fx - 0.4, fz - 0.4, fx + 0.4, fz + 0.4)) {
      if (b.walk === false || b.kind === 'barrier' || b.kind === 'shield' || b.kind === 'building' && b.y1 - this.p.y > 2) continue;
      const dx = fx - b.x, dz = fz - b.z; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
      if (Math.abs(lx) > b.hx + 0.15 || Math.abs(lz) > b.hz + 0.15) continue;
      const top = b.y1; if (top <= this.p.y + 0.45 || top > this.p.y + reach || b.y0 > this.p.y + 1.2) continue;
      if (!best || top > best) best = top;
    }
    if (best === null) return false;
    // espaço livre acima
    for (const b of this.world.col.query(fx - 0.3, fz - 0.3, fx + 0.3, fz + 0.3)) { if (b.y1 > best + 0.05 && b.y0 < best + 1.6) { const dx = fx - b.x, dz = fz - b.z; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; if (Math.abs(lx) <= b.hx && Math.abs(lz) <= b.hz) return false; } }
    this.mode = 'mantle'; this.mantle = { t: 0, a: this.p.clone(), b: new THREE.Vector3(this.p.x + f.x * 0.95, best, this.p.z + f.z * 0.95), dur: best - this.p.y > 1.4 ? 0.7 : 0.45 };
    this.vel.set(0, 0, 0); Audio.play('step', { pos: this.p, vol: 0.5 });
    return true;
  }
  // janela na frente: andando, apoia a mão e passa as pernas; correndo, mergulha pelo vidro e rola do outro lado
  tryWindow() {
    const W = this.world.windows; if (!W || this.level || this.carry) return false; const run = this.sprint && (this.speedNow || 0) > 4.5; const w = W.reach(this, run ? 3.1 : 1.45); if (!w) return false;
    this.startVault(w, run); return true;
  }
  startVault(w, dive = false) {
    if (this.mode !== 'walk' || this.roll || this.held()) return; const { o, side } = w, dx = -o.nx * side, dz = -o.nz * side, land = Math.min(w.land, dive ? 1.7 : 1.25); this.slide = null; this.anim.slide = 0; this.crouchToggle = false;
    const bx = w.x + dx * land, bz = w.z + dz * land, gy = this.world.col.groundAt(bx, bz, this.p.y + 0.5, 0.25, 0.45, terrainG(bx, bz));
    this.vault = { t: 0, dur: dive ? 0.78 : 0.86, dive, o, dx, dz, a: this.p.clone(), m: new THREE.Vector3(w.x, 0, w.z), b: new THREE.Vector3(bx, Math.max(gy, this.p.y - 1.4), bz), drop: this.p.y - gy > 1.3, hit: false };
    this.mode = 'vault'; this.vel.set(0, 0, 0); this.onGround = false; Audio.play('whoosh', { pos: this.p, vol: dive ? 0.8 : 0.5 }); this.stamina = Math.max(0, this.stamina - (dive ? 0.1 : 0.05));
  }
  stepVault(dt) {
    const v = this.vault, o = v.o; v.t += dt / v.dur; const k = Math.min(1, v.t), kc = v.dive ? 0.42 : 0.5, sm = (x) => x * x * (3 - 2 * x);
    // antes de k = kc chega na janela, depois passa para o outro lado
    const h = k < kc ? (v.dive ? k / kc : sm(k / kc)) : (k - kc) / (1 - kc); const A = k < kc ? v.a : v.m, B = k < kc ? v.m : v.b; this.p.x = lerp(A.x, B.x, h); this.p.z = lerp(A.z, B.z, h);
    const top = v.dive ? o.sill - 0.42 : o.sill + 0.1, e = k < kc ? Math.sin(Math.min(1, k / (kc * 0.8)) * Math.PI / 2) : 1 - Math.pow(Math.max(0, (k - kc - 0.1) / (0.9 - kc)), 1.7); this.p.y = k < kc ? lerp(v.a.y, Math.max(top, v.a.y), e) : lerp(v.drop ? top - 0.5 : v.b.y, Math.max(top, v.b.y), Math.max(0, Math.min(1, e)));
    if (!v.hit && k > kc - (v.dive ? 0.16 : 0.2)) { v.hit = true;
      if (!o.broken) { this.world.windows.smash(o, { x: v.dx * 1.5, z: v.dz * 1.5 }, { x: v.m.x, y: this.p.y + 1.1, z: v.m.z }); this.shake = Math.max(this.shake, 0.45); G.slowT = v.dive ? 0.34 : 0.16; } }
    this.bodyYaw = dampAngle(this.bodyYaw, Math.atan2(-v.dx, -v.dz), 20, dt); this.speedNow = 0; this.groundY = v.drop ? this.p.y - 5 : v.b.y;
    if (k >= 1) {
      this.mode = 'walk'; this.vault = null; this.fallStart = this.p.y; this.p.x = v.b.x; this.p.z = v.b.z;
      if (v.drop) { this.onGround = false; this.vel.set(v.dx * 3.6, 0.5, v.dz * 3.6); }
      else { this.p.y = v.b.y; this.onGround = true; this.vel.set(v.dx * (v.dive ? 6 : 3.4), 0, v.dz * (v.dive ? 6 : 3.4)); if (v.dive) { this.roll = { t: 0.13, dur: 0.6, dx: v.dx, dz: v.dz, side: 0 }; this.anim.roll = 0.22; this.anim.rollSide = 0; } else { this.anim.landMax = 0.22; this.anim.land = 0.22; } Audio.play('step', { pos: this.p, vol: 0.8 }); noise(this.p.x, this.p.y, this.p.z, 8, 'passos'); }
    }
    this.updateModel(dt, k < 1 ? { block: false, vault: k, vaultDive: v.dive, vaultSill: o.sill - this.p.y, vaultZ: (v.m.x - this.p.x) * v.dx + (v.m.z - this.p.z) * v.dz } : {}); this.updateCamera(dt); this.computeVis(1);
  }
  // a beirada continua para o lado? (para andar pendurado)
  ledgeAt(hg, sd) {
    const x = this.p.x - hg.fz * sd * 0.5 + hg.fx * 0.55, z = this.p.z + hg.fx * sd * 0.5 + hg.fz * 0.55; let ok = false;
    for (const b of this.world.col.query(x - 0.3, z - 0.3, x + 0.3, z + 0.3)) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) > b.hx + 0.05 || Math.abs(dx * b.s + dz * b.c) > b.hz + 0.05) continue; if (Math.abs(b.y1 - hg.top) < 0.12 && b.walk !== false) ok = true; else if (b.y1 > hg.top + 0.15 && b.y0 < hg.top + 0.6) return false; }
    if (!ok) return false; const bx = this.p.x - hg.fz * sd * 0.45, bz = this.p.z + hg.fx * sd * 0.45; // nada na frente do corpo
    for (const b of this.world.col.query(bx - 0.25, bz - 0.25, bx + 0.25, bz + 0.25)) { if (b.y1 < this.p.y + 0.5 || b.y0 > this.p.y + 1.7 || b.kind === 'ceil') continue; const dx = bx - b.x, dz = bz - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hx + 0.12 && Math.abs(dx * b.s + dz * b.c) < b.hz + 0.12) return false; }
    return true;
  }
  // no ar, indo de encontro a um muro alto: agarra a beirada e fica pendurado
  tryGrab() {
    if (this.grabCD > 0) return false;
    const f = this.forward(); const fx = this.p.x + f.x * 0.6, fz = this.p.z + f.z * 0.6;
    let best = null;
    for (const b of this.world.col.query(fx - 0.3, fz - 0.3, fx + 0.3, fz + 0.3)) {
      if (b.walk === false || b.kind === 'barrier' || b.kind === 'shield' || b.kind === 'rail' || b.kind === 'ground') continue;
      const dx = fx - b.x, dz = fz - b.z; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
      if (Math.abs(lx) > b.hx + 0.1 || Math.abs(lz) > b.hz + 0.1) continue;
      const top = b.y1; if (top < this.p.y + 1.15 || top > this.p.y + 2.45 || b.y0 > this.p.y + 1.0) continue;
      if (!best || top > best) best = top;
    }
    // parede alta (prédio, muro grande): agarra na parede e depois escala até o topo
    let wall = false, blocked = false;
    if (best === null) {
      const ok = (b) => !(b.walk === false || b.kind === 'barrier' || b.kind === 'shield' || b.kind === 'rail' || b.kind === 'ground' || b.kind === 'ceil');
      const inside = (b) => { const dx = fx - b.x, dz = fz - b.z; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; return Math.abs(lx) <= b.hx + 0.1 && Math.abs(lz) <= b.hz + 0.1; };
      const near = this.world.col.query(fx - 0.3, fz - 0.3, fx + 0.3, fz + 0.3).filter((b) => ok(b) && inside(b));
      const w = near.find((b) => b.y0 <= this.p.y + 1.0 && b.y1 > this.p.y + 2.45 && (b.hx > 0.45 || b.hz > 0.45));
      if (!w) return false;
      // nem toda parede dá para escalar: algumas são lisas (vidro, reboco novo, metal) — cerca de 1 em cada 5
      const hsh = Math.abs(Math.sin(Math.round(w.x * 3) * 12.9898 + Math.round(w.z * 3) * 78.233) * 43758.5453) % 1;
      if (hsh < 0.2) { if (!(this._smoothT > 0)) { this._smoothT = 3; Bus.toast('Essa parede é lisa demais para escalar.'); } this.grabCD = 0.6; return false; }
      // topo da pilha de blocos (térreo + parte de cima do prédio)
      let top = w.y1;
      for (let k = 0; k < 12; k++) { let up = top; for (const b of near) if (b.y0 <= top + 0.15 && b.y1 > up) up = b.y1; if (up === top) break; top = up; }
      if (top - this.p.y > 90) return false;
      // teto no caminho (porão, andar de prédio): não dá para escalar
      best = top; wall = true;
    }
    // nada em cima da beirada (precisa de espaço para as mãos e o corpo)
    for (const c of this.world.col.query(fx - 0.6, fz - 0.6, fx + 0.6, fz + 0.6)) if (c.kind === 'ceil' && c.y1 > this.p.y + 1.2 && c.y0 < best + 1.6) blocked = true; // teto em cima da parede
    for (const b of this.world.col.query(fx - 0.3, fz - 0.3, fx + 0.3, fz + 0.3)) { if (b.y1 > best + 0.05 && b.y0 < best + 1.6) { /* teto, sacada ou parede mais alta em cima: não dá para subir */ const dx = fx - b.x, dz = fz - b.z; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; if (Math.abs(lx) <= b.hx && Math.abs(lz) <= b.hz) blocked = true; } }
    this.mode = 'hang'; this.hang = { top: best, fx: f.x, fz: f.z, t: 0, y0: this.p.y, wall, hy: this.p.y + 0.15, up: false, blocked };
    this.vel.set(0, 0, 0); this.onGround = false; this.yaw = this.bodyYaw = Math.atan2(-f.x, -f.z);
    Audio.play('step', { pos: this.p, vol: 0.7 });
    if (wall && !this._wallHint) { this._wallHint = true; Bus.hint(Input.touchUI ? 'Agarrado na parede! Toque em Pular para escalar até o topo, segure para trás para descer, ou Agachar para soltar.' : 'Agarrado na parede! [Espaço] ou [W] para escalar até o topo, segure [S] para descer, [C] para soltar.', 4); }
    else if (!wall && !this._hangHint) { this._hangHint = true; Bus.hint(Input.touchUI ? 'Pendurado! Toque em Pular para passar por cima do muro, ou em Agachar para soltar.' : 'Pendurado! [Espaço] ou [W] para passar por cima do muro, [C] ou [S] para soltar.', 4); }
    return true;
  }
  // descer de um telhado/muro alto: acha a beirada à frente e pendura do lado de fora, de frente para a parede
  tryDescend() {
    const f = this.forward(), col = this.world.col, base = this.baseGround();
    let edge = -1;
    for (let d = 0.1; d <= 1.0; d += 0.1) { const gy = col.groundAt(this.p.x + f.x * d, this.p.z + f.z * d, this.p.y + 0.3, 0.05, 0.45, base); if (this.p.y - gy > 2.4) { edge = d; break; } }
    if (edge < 0) return false;
    const ox = this.p.x + f.x * (edge + 0.35), oz = this.p.z + f.z * (edge + 0.35);
    const below = col.groundAt(ox, oz, this.p.y - 1.9, 0.2, 0.45, base); if (this.p.y - below < 2.4) return false;
    const top = this.p.y;
    this.p.set(ox, top - 1.68, oz); this.mode = 'hang';
    this.hang = { top, fx: -f.x, fz: -f.z, t: 0, y0: this.p.y, wall: true, hy: top - 1.68 - 0.01, up: false, blocked: false, down: true };
    this.vel.set(0, 0, 0); this.onGround = false; this.yaw = this.bodyYaw = Math.atan2(f.x, f.z); this.crouchToggle = false; this.grabCD = 0.5;
    Audio.play('step', { pos: this.p, vol: 0.7 });
    if (!this._downHint) { this._downHint = true; Bus.hint(Input.touchUI ? 'Pendurado na beirada! Segure para trás para descer pela parede, Pular para voltar para cima, Agachar para soltar.' : 'Pendurado na beirada! Segure [S] para descer pela parede até o chão, [Espaço] para voltar para cima, [C] para soltar.', 5); }
    return true;
  }
  // sem espaço em cima (teto, sacada): não sobe, solta da parede e cai
  letGoBlocked(hg) {
    this.mode = 'walk'; this.hang = null; this.vel.set(-hg.fx * 1.5, 0, -hg.fz * 1.5); this.fallStart = this.p.y; this.grabCD = 0.8;
    Bus.toast('Sem espaço em cima: você soltou da parede.', 'warn');
    this.updateModel(0.016, {}); this.updateCamera(0.016);
  }
  // pendurado: sobe e passa para o outro lado (se o muro for fino) ou fica em cima (se for largo)
  climbOver() {
    const hg = this.hang; const fx = hg.fx, fz = hg.fz, top = hg.top;
    const solidAt = (x, z) => { for (const b of this.world.col.query(x - 0.05, z - 0.05, x + 0.05, z + 0.05)) { if (b.kind === 'ceil' || b.kind === 'ground' && b.y1 < top - 0.3) continue; const dx = x - b.x, dz = z - b.z; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; if (Math.abs(lx) <= b.hx && Math.abs(lz) <= b.hz && b.y1 >= top - 0.3 && b.y0 < top) return true; } return false; };
    let inStart = null, inEnd = null;
    for (let d = 0.1; d <= 3.2; d += 0.08) {
      const on = solidAt(this.p.x + fx * d, this.p.z + fz * d);
      if (on && inStart === null) inStart = d; else if (!on && inStart !== null) { inEnd = d; break; }
    }
    if (inStart === null) inStart = 0.45;
    const thin = inEnd !== null && inEnd - inStart < 1.6;
    const dTop = thin ? (inStart + inEnd) / 2 : inStart + 0.45;
    let b = new THREE.Vector3(this.p.x + fx * dTop, top, this.p.z + fz * dTop);
    let over = thin ? { fx, fz, top } : null, peak = null;
    if (thin) {
      // atrás da mureta tem telhado ou chão alto: fica lá em cima em vez de pular para o outro lado
      const d2 = inEnd + 0.55, gx = this.p.x + fx * d2, gz = this.p.z + fz * d2;
      const g = this.world.col.groundAt(gx, gz, top, 0.3, 0.45, this.level ? -1e9 : 0);
      if (g > top - 2.2) { b = new THREE.Vector3(gx, g, gz); over = null; peak = top + 0.05; }
    }
    this.mode = 'mantle'; this.mantle = { t: 0, a: this.p.clone(), b, dur: over ? 0.75 : 0.85, over, peak };
    this.hang = null; Audio.play('step', { pos: this.p, vol: 0.6 });
  }
  // ofegante depois de correr: respira pela boca (som, vapor saindo do capacete, ombros subindo)
  updatePant(dt) {
    const want = this.tired ? 1 : this.stamina < 0.35 && !this.sprint ? 0.6 : 0;
    this.pant = damp(this.pant || 0, want, want > (this.pant || 0) ? 6 : 0.7, dt);
    if (this.pant < 0.05 || this.mode === 'swim' || this.mode === 'drive' || this.hp <= 0) return;
    this.anim.tiredBend = damp(this.anim.tiredBend || 0, (this.tired || this.pant > 0.5) && (this.speedNow || 0) < 0.4 ? 1 : 0, 3, dt);
    const rate = 1.4 + this.pant * 1.4; // respirações por segundo
    const prev = this.pantPh || 0; this.pantPh = prev + dt * rate;
    if (Math.floor(this.pantPh * 2) !== Math.floor(prev * 2)) {
      const inhale = Math.floor(this.pantPh * 2) % 2 === 0;
      Audio.play('pant', { pos: this.p, vol: 0.12 + this.pant * 0.2, inhale });
      if (!inhale && this.fx) {
        // bafo saindo pela frente do capacete
        const f = this.forward(); const hy = this.p.y + (this.crouch ? 1.15 : 1.6) - (this.anim.tiredBend || 0) * 0.45;
        for (let k = 0; k < 3; k++) this.fx.smoke.spawn(this.p.x + f.x * 0.28, hy, this.p.z + f.z * 0.28, f.x * 0.7 + (Math.random() - 0.5) * 0.2, 0.15 + Math.random() * 0.15, f.z * 0.7 + (Math.random() - 0.5) * 0.2, 0.9, 0.05, 0.32, 0.92, 0.94, 0.96, 0.12 + this.pant * 0.1, -0.15, 1.6);
      }
    }
  }
  startRoll(mx, my) {
    if (this.stamina < 0.15 || this.roll) return;
    let side = 0, dx, dz; const f = this.forward(), r = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    if (Math.abs(mx) > 0.3 && Math.abs(my) < 0.5) { side = Math.sign(mx); dx = r.x * side; dz = r.z * side; }
    else if (my < -0.3) { dx = -f.x; dz = -f.z; side = 0; }
    else if (Math.abs(mx) < 0.2 && Math.abs(my) < 0.2) { side = 1; dx = r.x; dz = r.z; }
    else { const L = Math.hypot(mx, my); dx = (f.x * my + r.x * mx) / L; dz = (f.z * my + r.z * mx) / L; }
    this.roll = { t: 0, dur: 0.6, dx, dz, side }; this.stamina -= 0.15; this.staminaT = 0.8;
    Audio.play('whoosh', { pos: this.p, vol: 0.5 });
  }

  // Mortal para trás: defender + pular (ou defender + rolar para trás)
  startFlip() {
    if (this.stamina < 0.2 || this.roll) return;
    const f = this.forward();
    this.roll = { t: 0, dur: 0.72, dx: -f.x, dz: -f.z, side: 'flip', flip: true };
    this.vel.y = 6.4; this.onGround = false; this.fallStart = this.p.y;
    this.stamina -= 0.2; this.staminaT = 0.9; this.anim.block = false;
    Audio.play('whoosh', { pos: this.p, vol: 0.7 });
  }

  update(dt, ctx) {
    const inp = ctx.inputEnabled;
    this.lastHurt += dt; this.invuln = Math.max(0, this.invuln - dt); this.adren = Math.max(0, this.adren - dt);
    { const A = this.anim; A.riseT = Math.max(0, (A.riseT || 0) - dt * (1.2 + (A.riseT || 0) * 3.4)); A.rise = damp(A.rise || 0, A.riseT, 28, dt); } // o coice levanta a mão rápido e ela desce devagar
    for (const k of ['recoil']) this.anim[k] = Math.max(0, this.anim[k] - dt * 6);
    if (this.dead) {
      this.deadT += dt; this.fxs.grab = null;
      // depois de cair: se a cabeça ou o tronco ficaram para fora de uma beirada alta, o corpo escorrega e cai
      if (this.onGround && this.edgeCheckT > 0 && this.mode === 'walk') { this.edgeCheckT -= dt; if (this.edgeCheckT <= 0) {
        const dk = this.deathKind, by = this.bodyYaw ?? this.yaw; let dir = dk === 'front' || dk === 'knees' || dk === 'wallFront' ? 1 : dk === 'side' ? 0 : -1;
        let dx = -Math.sin(by) * dir, dz = -Math.cos(by) * dir; if (dk === 'side') { dx = Math.cos(by) * this.deathSide; dz = -Math.sin(by) * this.deathSide; }
        if (dk !== 'wall' && dk !== 'float') { const tx = this.p.x + dx * 1.3, tz = this.p.z + dz * 1.3; const base = this.p.z > SEA_Z ? seabedY(tx, tz) : terrainG(tx, tz); const g2 = this.world.col.groundAt(tx, tz, this.p.y + 0.5, 0.2, 0.9, base);
          if (this.p.y - g2 > 1.6) { this.onGround = false; this.vel.set(dx * 2.6, 0.5, dz * 2.6); this.slipT = 0.6; } } } }
      if (!this.onGround && this.mode === 'walk') { // o corpo não fica flutuando no ar
        this.vel.x *= 0.9; this.vel.z *= 0.9; this.vel.y -= 19 * dt;
        this.p.x += this.vel.x * dt; this.p.y += this.vel.y * dt; this.p.z += this.vel.z * dt;
        const gr = this.world.col.resolve(this.p, this.r, this.h, 0.45, this.baseGround());
        if (this.p.y <= gr + 0.02) { this.p.y = gr; this.vel.set(0, 0, 0); this.onGround = true; }
      }
      this.updateModel(dt, { dead: true, deadT: this.deadT, deathKind: this.deathKind, deathSide: this.deathSide, deadAir: !this.onGround && this.vel.y < -3 }); this.updateCamera(dt, true); return;
    }
    this.tickEffects(dt, inp); this.updateGearChange(dt); if (this.grabCD > 0) this.grabCD -= dt; if (this._smoothT > 0) this._smoothT -= dt;
    // olhar
    if (inp) {
      const sensK = (this.aim > 0.5 ? (ctx.weaponId === 'sniper' ? SCOPE_LEVELS[this.scopeLvl || 0] * 1.4 : AIM_ZOOM[ctx.weaponId] ?? 0.8) : 1) * (this.mode === 'drive' ? 1 : 1);
      const l = Input.look(dt, G.settings.sens, G.settings.touchSens);
      this.yaw -= l.dx * 0.0024 * sensK; this.pitch -= l.dy * 0.0024 * sensK * (G.settings.invert ? -1 : 1);
      this.pitch = clamp(this.pitch, -1.35, 1.2);
    } else Input.clearLook();
    if (this.mode === 'drive') { this.updateCamera(dt); return; }
    if (this.mode === 'ride' && this.ride && this.play) { this.play.step(dt, this, inp); return; }
    const mvIn = inp && !this.gearChange ? Input.move() : { x: 0, y: 0 };
    const col = this.world.col;
    const wantCrouch = inp && (Input.down('crouch') || (Input.touchUI && document.getElementById('tCrouch')?.classList.contains('on')));
    // na beirada de um lugar alto: agachar de frente para a beirada = pendura e desce pela parede
    if (inp && Input.pressed('crouch') && !this.sprint && this.onGround && this.mode === 'walk' && !this.roll && !this.slide && !this.held() && this.tryDescend()) { this.updateModel(dt, { block: false, hang: 0 }); this.updateCamera(dt); return; }
    // correndo + agachar = deslizar
    if (inp && Input.pressed('crouch') && this.sprint && this.onGround && this.mode === 'walk' && !this.roll && !this.slide) {
      const L = Math.hypot(this.vel.x, this.vel.z) || 1; const f0 = this.forward();
      this.slide = { t: 0, dur: 0.9, dx: L > 1 ? this.vel.x / L : f0.x, dz: L > 1 ? this.vel.z / L : f0.z };
      Audio.play('whoosh', { pos: this.p, vol: 0.5 }); noise(this.p.x, this.p.y, this.p.z, 7, 'passos');
    } else if (inp && Input.pressed('crouch') && !Input.touchUI) this.crouchToggle = !this.crouchToggle;
    this.crouch = this.mode === 'walk' && (!!this.slide || (Input.touchUI ? wantCrouch : (this.crouchToggle || false)));
    if (this.mode === 'swim') this.crouch = false, this.crouchToggle = false;
    this.h = this.crouch ? 1.2 : 1.8;
    const offSpeed = (ITEMS[this.inv.equip.body?.id]?.speed || 0) + (ITEMS[this.inv.equip.legs?.id]?.speed || 0) + (ITEMS[this.inv.equip.offhand?.id]?.speed || 0);
    // ---- modos especiais ----
    if (this.mode === 'climb') {
      const c = this.climb; const l = c.l; const up = mvIn.y; c.t += Math.abs(up) * dt;
      this.p.y += up * 2.0 * dt;
      if (this.p.y < 0.15 && up < 0) { this.p.y = 0.15; this.mode = 'walk'; this.climb = null; this.p.x = l.x + l.nx * 0.8; this.p.z = l.z + l.nz * 0.8; }
      else if (this.p.y >= l.top - 0.25) { this.p.set(l.rx, l.top, l.rz); this.mode = 'walk'; this.climb = null; this.yaw = Math.atan2(-l.nx, -l.nz); }
      if (inp && Input.pressed('jump')) { this.mode = 'walk'; this.climb = null; this.vel.set(l.nx * 3, 2, l.nz * 3); this.onGround = false; this.fallStart = this.p.y; }
      if (c.t > 0.35) { c.t = 0; Audio.play('step', { pos: this.p, vol: 0.35 }); }
      this.updateModel(dt, { climb: this.p.y * 1.3 });
      this.updateCamera(dt); this.computeVis(0); return;
    }
    if (this.mode === 'hang') {
      const hg = this.hang; hg.t += dt;
      const go = inp && hg.t > 0.25 && (Input.pressed('jump') || mvIn.y > 0.5);
      const drop = inp && hg.t > 0.2 && (Input.pressed('crouch') || mvIn.y < -0.5);
      if (hg.wall) {
        // escalando a parede: sobe sozinho até a beirada e passa para cima
        if (go && hg.blocked) { this.letGoBlocked(hg); return; }
        if (go) { hg.up = true; hg.down = false; }
        const descend = inp && !hg.up && mvIn.y < -0.5; const letGo = inp && hg.t > 0.2 && Input.pressed('crouch');
        if (hg.up && !letGo) { hg.hy += 3.2 * dt; if (hg.t % 0.5 < dt) Audio.play('step', { pos: this.p, vol: 0.35 }); }
        if (descend) {
          // descendo a parede devagar, até o chão (sem dano de queda)
          hg.hy -= 2.6 * dt; if (hg.t % 0.45 < dt) Audio.play('step', { pos: this.p, vol: 0.3 });
          const gy = this.world.col.groundAt(this.p.x, this.p.z, this.p.y + 0.2, 0.2, 0.45, this.baseGround());
          if (hg.hy <= gy + 0.05) { this.p.y = gy; this.mode = 'walk'; this.hang = null; this.vel.set(0, 0, 0); this.onGround = true; this.fallStart = gy; this.grabCD = 0.8; Audio.play('step', { pos: this.p, vol: 0.6 }); this.updateModel(dt, {}); this.updateCamera(dt); return; }
        }
        this.p.y = damp(this.p.y, hg.hy, 16, dt); this.vel.set(0, 0, 0);
        if (hg.hy >= hg.top - 1.68) { this.p.y = hg.top - 1.68; hg.wall = false; if (hg.up) this.climbOver(); }
        else if (letGo) { this.mode = 'walk'; this.hang = null; this.vel.set(-hg.fx * 1.2, 0, -hg.fz * 1.2); this.fallStart = this.p.y; }
        if (this.mode === 'hang') { this.updateModel(dt, hg.up || descend ? { block: false, wallClimb: this.p.y * 0.72 } : { block: false, hang: hg.t }); this.updateCamera(dt); this.computeVis(1); return; }
      }
      if (this.mode === 'hang') this.p.y = damp(this.p.y, hg.top - 1.68, 14, dt); this.vel.set(0, 0, 0);
      if (this.mode !== 'hang') { /* já subiu */ }
      else if (go && hg.blocked) { this.letGoBlocked(hg); return; }
      else if (go) this.climbOver();
      else if (drop) { this.mode = 'walk'; this.hang = null; this.vel.set(-hg.fx * 1.2, 0, -hg.fz * 1.2); this.fallStart = this.p.y; }
      // andando de lado pendurado na beirada, uma mão de cada vez
      const side = this.mode === 'hang' && inp && hg.t > 0.3 && Math.abs(mvIn.x) > 0.35 && this.ledgeAt(hg, Math.sign(mvIn.x)) ? Math.sign(mvIn.x) : 0; hg.sh = damp(hg.sh || 0, side, 9, dt);
      if (side) { const s0 = hg.shP || 0; hg.shP = s0 + dt * 1.15; const v = side * (0.75 + 0.55 * Math.abs(Math.sin(hg.shP * Math.PI * 2))) * dt; this.p.x += -hg.fz * v; this.p.z += hg.fx * v; if (Math.floor(hg.shP * 2) !== Math.floor(s0 * 2)) Audio.play('step', { pos: this.p, vol: 0.3 }); }
      if (this.mode === 'hang') { this.updateModel(dt, { block: false, hang: hg.t, shimmy: -hg.sh, shimP: hg.shP || 0 }); this.updateCamera(dt); this.computeVis(1); return; }
    }
    if (this.mode === 'vault') { this.stepVault(dt); return; }
    if (this.mode === 'mantle') {
      const m = this.mantle; m.t += dt / m.dur; const k = Math.min(1, m.t);
      const e = k < 0.6 ? k / 0.6 : 1; this.p.y = m.peak != null ? (k < 0.6 ? lerp(m.a.y, m.peak, Math.sin(e * Math.PI / 2)) : lerp(m.peak, m.b.y, (k - 0.6) / 0.4)) : lerp(m.a.y, m.b.y, Math.sin(e * Math.PI / 2));
      const kh = clamp((k - 0.4) / 0.6, 0, 1); this.p.x = lerp(m.a.x, m.b.x, kh); this.p.z = lerp(m.a.z, m.b.z, kh);
      if (k >= 1) {
        this.mode = 'walk'; this.onGround = true; this.fallStart = this.p.y;
        if (m.over) { this.vel.set(m.over.fx * 3.4, 3.2, m.over.fz * 3.4); this.onGround = false; this.fallStart = m.over.top; this.p.y += 0.05; }
        this.mantle = null;
      }
      this.updateModel(dt, { block: false, mantle: k });
      this.updateCamera(dt); this.computeVis(1); return;
    }
    if (this.smash && (this.mode !== 'walk' || this.roll || this.held())) this.smash = null;
    // ---- movimento normal / natação / paraquedas ----
    const f = this.forward(); const rgt = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    let wx = f.x * mvIn.y + rgt.x * mvIn.x, wz = f.z * mvIn.y + rgt.z * mvIn.x;
    const mag = Math.min(1, Math.hypot(mvIn.x, mvIn.y));
    const busy = this.anim.heal > 0;
    this.sprint = inp && Input.down('sprint') && mvIn.y > 0.2 && !this.tired && this.stamina > 0.05 && !this.crouch && this.aim < 0.5 && !busy && this.mode !== 'para';
    let speed = this.mode === 'swim' ? (this.sprint ? 3.8 : 2.5) : this.crouch ? 2.2 : this.sprint ? 7.0 : 3.8;
    if (this.aim > 0.5 && this.mode === 'walk') speed *= 0.6;
    if (busy) speed *= 0.5;
    speed *= (1 + offSpeed) * (this.adren > 0 ? 1.3 : 1) * this.effSpeed();
    if (this.mode === 'para') speed = 6.5;
    // andar não gasta fôlego; correr gasta. Se o fôlego acabar, fica cansado e só volta a correr depois de recuperar andando
    if (this.sprint && mag > 0.1) { this.stamina = Math.max(0, this.stamina - dt * (this.mode === 'swim' ? 0.035 : 0.04)); this.staminaT = 0.6; }
    else { this.staminaT -= dt; if (this.staminaT <= 0) this.stamina = Math.min(1, this.stamina + dt * (this.tired ? 0.16 : 0.22)); }
    if (!this.tired && this.stamina <= 0.05) { this.tired = true; this.sprint = false; Bus.toast('Você está cansado! Ande para recuperar o fôlego.'); }
    else if (this.tired && this.stamina >= 0.6) { this.tired = false; Bus.toast('Fôlego recuperado. Já dá para correr.'); }
    this.updatePant(dt);
    if (this.mode === 'swim' && !this.sprint) this.stamina = Math.min(1, this.stamina + dt * 0.05);
    const tvx = wx * speed, tvz = wz * speed;
    if (this.steepSlide(dt, tvx, tvz)) { /* deslizando sozinho na ladeira íngreme */ }
    else if (this.slide) {
      const sl = this.slide; sl.t += dt; const k = sl.t / sl.dur; const sp = Math.max(1.5, 8.8 * Math.pow(1 - Math.min(1, k), 0.75));
      this.vel.x = sl.dx * sp; this.vel.z = sl.dz * sp; this.anim.slide = Math.min(1, k);
      if (sl.t >= sl.dur || this.mode !== 'walk' || (sl.t > 0.12 && this.hitWall)) { this.slide = null; this.anim.slide = 0; this.crouchToggle = false; }
    } else if (this.roll) {
      const r = this.roll; r.t += dt; const k = r.t / r.dur; const sp = r.flip ? 5.6 * (1 - k * 0.45) : 7.5 * (1 - k * 0.6);
      this.vel.x = r.dx * sp; this.vel.z = r.dz * sp; this.anim.roll = Math.min(1, k); this.anim.rollSide = r.side;
      if (r.t >= r.dur) { this.roll = null; this.anim.roll = 0; }
    } else {
      const acc = this.onGround || this.mode === 'swim' ? 14 : this.mode === 'para' ? 2.5 : 3;
      this.vel.x = damp(this.vel.x, tvx, acc, dt); this.vel.z = damp(this.vel.z, tvz, acc, dt);
    }
    // mortal para trás (defesa + pulo, ou defesa + rolar sem ir para frente/lado)
    const flipReq = inp && !this.held() && this.onGround && this.mode === 'walk' && !this.roll && Input.down('block') &&
      (Input.pressed('jump') || (Input.pressed('dodge') && mvIn.y < 0.3 && Math.abs(mvIn.x) < 0.5));
    // paraquedas da mochila: abre sozinho quando você está caindo de um lugar alto
    this.chuteChk = (this.chuteChk || 0) - dt;
    if (this.mode === 'walk' && !this.onGround && (this.vel.y < -7.5 || this.smash) && !this.hang && !this.roll && !this.climb && this.chuteChk <= 0) {
      this.chuteChk = 0.12;
      if (this.heightAbove() > 15) { this.smash = null; this.mode = 'para'; this.chute = true; this.chuteMesh.visible = true; Audio.play('whoosh', { pos: this.p, vol: 0.9 }); if (!this.chuteTold) { this.chuteTold = true; Bus.hint('O paraquedas da mochila abriu sozinho! Use W A S D para planar.', 4); } }
    }
    if (flipReq) this.startFlip();
    // pulo, rolamento, escalada
    else if (inp && Input.pressed('jump') && !this.held()) {
      if (this.smash) { /* caindo com tudo */ }
      else if (this.mode === 'swim') { if ((this.depth || 0) < 0.35) this.tryMantle(2.9); }
      else if (this.mode === 'para') { /* nada */ }
      else if (this.onGround) { if (this.slide) { this.slide = null; this.anim.slide = 0; this.crouchToggle = false; } if (this.tryWindow()) { /* pela janela */ } else if (!this.tryMantle(1.75)) { this.vel.y = 7.4; this.onGround = false; this.stamina = Math.max(0, this.stamina - 0.06); this.fallStart = this.p.y; if (this.crouchToggle) this.crouchToggle = false; } }
      else if (this.vel.y < -4 && this.heightAbove() > 6) { this.mode = 'para'; this.chute = true; this.chuteMesh.visible = true; Audio.play('whoosh', { pos: this.p, vol: 0.9 }); Bus.hint('Paraquedas aberto! Use W A S D para planar.', 3); }
      else if (this.tryMantle(1.9)) { /* agarrou na borda */ }
    }
    // no ar indo para frente contra um muro alto: agarra a beirada
    if (inp && !this.smash && !this.onGround && this.mode === 'walk' && !this.roll && !this.held() && this.vel.y < 3.5 && (mvIn.y > 0.3 || Input.down('jump')) && this.tryGrab()) { this.updateModel(dt, { block: false, hang: 0 }); this.updateCamera(dt); return; }
    if (this.mode === 'vault') { this.stepVault(0); return; }
    if (this.mode === 'mantle') { this.updateModel(dt, {}); this.updateCamera(dt); return; }
    if (inp && !flipReq && Input.pressed('dodge') && this.onGround && this.mode === 'walk' && !this.held()) this.startRoll(mvIn.x, mvIn.y);
    // gravidade
    if (this.mode === 'swim') {
      // mergulho: [C] desce, [ESPAÇO] sobe; olhando para baixo e nadando para frente também desce
      const sy = this.swimY ?? WATER_Y; const dIn = inp && (Input.down('crouch') || (Input.touchUI && document.getElementById('tCrouch')?.classList.contains('on')));
      const maxD = Math.max(0, (sy - 1.32) - (this.baseGround() + 0.25));
      let vd = 0; if (dIn) vd += 2.2; if (inp && Input.down('jump') && (this.depth || 0) > 0.02) vd -= 2.8;
      if (mvIn.y > 0.3 && ((this.depth || 0) > 0.3 || this.pitch < -0.45)) vd += -Math.sin(this.pitch) * 2.2 * mvIn.y;
      if (!dIn && !(inp && Input.down('jump')) && mvIn.y <= 0.3) vd -= 0.18; // o corpo boia devagar para cima
      this.depthVel = damp(this.depthVel || 0, vd, 5, dt);
      this.depth = Math.min(maxD, Math.max(0, (this.depth || 0) + this.depthVel * dt)); if (this.depth <= 0 || this.depth >= maxD) this.depthVel = 0;
      this.vel.y = 0; this.p.y = damp(this.p.y, sy - 1.32 - this.depth + (this.depth < 0.3 ? Math.sin(G.time * 1.6) * 0.05 : 0), 6, dt);
    }
    else if (this.mode === 'para') { this.vel.y = damp(this.vel.y, -3.2, 3, dt); this.vel.x = damp(this.vel.x, f.x * 3 + tvx * 0.6, 1.5, dt); this.vel.z = damp(this.vel.z, f.z * 3 + tvz * 0.6, 1.5, dt); }
    else if (this.smash) { const sm = this.smash; sm.t += dt; if (sm.t < 0.2) this.vel.y = sm.v0 * (1 - sm.t / 0.2); else this.vel.y = Math.min(this.vel.y, -18) - 19 * dt; sm.top = Math.max(sm.top, this.p.y); } // arma o golpe no alto e despenca
    else this.vel.y -= 19 * dt;
    // integra
    const px = this.p.x, pz = this.p.z;
    this.p.x += this.vel.x * dt; this.p.z += this.vel.z * dt; this.p.y += this.vel.y * dt;
    const base = this.baseGround();
    const ground = col.resolve(this.p, this.r, this.h, this.mode === 'swim' ? 0.2 : Math.max(0.45, -this.vel.y * dt + 0.15), base); // em queda rápida não atravessa o topo
    this.groundY = ground;
    if (!this.level && this.p.x < -395 && this.p.z < -395) { const tg = terrainG(this.p.x, this.p.z); if (this.p.y < tg && tg - this.p.y < 3) { this.p.y = tg; if (this.vel.y < 0) this.vel.y = 0; } } // não afunda na montanha
    this.hitWall = col.lastHitWall; // só as batidas do próprio soldado (col é usado por todo mundo)
    if (col.lastHitWall && this.mode === 'para') { /* desliza */ }
    // chão
    if (this.mode !== 'swim') {
      if (this.p.y <= ground + 0.02 && this.vel.y <= 0.5) {
        if (!this.onGround) {
          const sm = this.smash; const fall = this.fallStart - this.p.y - (sm ? 4.5 : 0); const impact = -this.vel.y; // o smash amortece uma parte da queda
          if (this.mode === 'para') { this.mode = 'walk'; this.chute = false; this.chuteMesh.visible = false; }
          else if (fall > 3.5 && this.level !== 'basement') { // queda de lugar alto: quanto mais alto, mais dano
            const d = Math.min(150, (fall - 3.5) * 7 + Math.max(0, impact - 13) * 2); this.damage(d / DIFF[G.diff].dmgTaken, { who: 'queda', fall: true });
            if (fall > 6) this.shake = Math.max(this.shake, Math.min(1, fall / 15));
          }
          if (sm) { this.smash = null; this.anim.smashLand = 0.55; this.anim.landMax = 0.5; this.anim.land = 0.5; this.onSmash?.(Math.max(0, sm.top - this.p.y)); }
          else if (fall > 0.5) { Audio.play('step', { pos: this.p, vol: 0.8 }); noise(this.p.x, this.p.y, this.p.z, 8, 'passos'); this.anim.landMax = clamp(0.12 + impact * 0.028, 0.15, 0.6); this.anim.land = this.anim.landMax; }
        }
        if (ground - this.p.y < 0.5) this.p.y = ground;
        this.vel.y = Math.max(0, this.vel.y); this.onGround = true; this.fallStart = this.p.y;
      } else {
        if (this.onGround && this.vel.y <= 0 && this.p.y - ground < 0.5 && this.p.y > ground) { this.p.y = ground; this.vel.y = 0; } // descendo degraus
        else { if (this.onGround) this.fallStart = this.p.y; this.onGround = false; }
      }
      if (this.p.y < ground - 0.01 && ground - this.p.y < 0.5) this.p.y = ground;
    }
    // água
    const wy = this.waterAt();
    if (wy !== null && this.p.y < wy - 1.0 && this.mode !== 'swim') { const fallV = -this.vel.y; this.swimY = wy; this.mode = 'swim'; this.depth = Math.min(Math.max(0, (wy - 1.32) - (this.baseGround() + 0.25)), Math.max(0, fallV * 0.12)); this.vel.y = 0; this.chute = false; this.chuteMesh.visible = false; Audio.play('splash', { pos: this.p, vol: 1 }); this.fx?.splash?.(new THREE.Vector3(this.p.x, wy, this.p.z), Math.min(2, 0.6 + fallV * 0.08));
      if (!this.swimTold) { this.swimTold = true; Bus.hint('Nadando! [C] mergulha, [ESPAÇO] sobe. Na borda, [ESPAÇO] sai da água. Fique de olho na barra de Ar.', 5); } }
    if (this.mode === 'swim' && (wy === null || ground > wy - 1.5)) { this.mode = 'walk'; this.depth = 0; }
    // respiração: embaixo d'água o ar vai acabando; na superfície volta
    this.under = this.mode === 'swim' && (this.depth || 0) > 0.42;
    if (this.under) { this.breath = Math.max(0, (this.breath ?? 1) - dt / 30); if (this.breath <= 0) { this.drownT = (this.drownT || 0) + dt; if (this.drownT > 0.5) { this.drownT = 0; this.damage(6 / DIFF[G.diff].dmgTaken, { who: 'afogamento', fall: true }); Bus.hint('Sem ar! Suba para respirar!', 1.5); } } else if (this.breath < 0.25 && !this.airTold) { this.airTold = true; Bus.hint('O ar está acabando! Suba para a superfície.', 2.5); } }
    else { if ((this.breath ?? 1) < 0.5 && this.wasUnder && this.mode === 'swim') Audio.play('splash', { pos: this.p, vol: 0.5 }); this.breath = Math.min(1, (this.breath ?? 1) + dt / 2.5); if (this.breath > 0.5) this.airTold = false; }
    this.wasUnder = this.under;
    if (this.under && Math.random() < dt * 2.5) this.fx?.bubble?.(this.camera.position, this.p);
    if (this.mode === 'swim') { this.swimAcc = (this.swimAcc || 0) + dt * mag; if (this.swimAcc > 0.9) { this.swimAcc = 0; Audio.play('splash', { pos: this.p, vol: 0.3 }); } }
    // passos e barulho
    const hv = Math.hypot(this.p.x - px, this.p.z - pz) / Math.max(dt, 1e-4);
    this.speedNow = hv;
    if (this.onGround && this.mode === 'walk' && hv > 0.5) {
      this.stepAcc += hv * dt;
      const stride = this.sprint ? 1.7 : this.crouch ? 0.9 : 1.3;
      if (this.stepAcc > stride) {
        this.stepAcc = 0;
        if (!this.crouch) { Audio.play('step', { pos: this.p, vol: this.sprint ? 0.7 : 0.4 }); noise(this.p.x, this.p.y, this.p.z, this.sprint ? 16 : 6, 'passos'); }
      }
    }
    this.anim.land = Math.max(0, (this.anim.land || 0) - dt); this.anim.smashLand = Math.max(0, (this.anim.smashLand || 0) - dt);
    this.anim.hit = Math.max(0, (this.anim.hit || 0) - dt * 3.2); this.anim.close = Math.max(0, (this.anim.close || 0) - dt / 0.55);
    this.anim.pick = Math.max(0, (this.anim.pick || 0) - dt); this.anim.work = Math.max(0, (this.anim.work || 0) - dt);
    this.computeVis(hv);
    this.indoor = !this.level && !!this.world.indoorAt(this.p.x, this.p.z);
    // corpo vira para a direção da câmera quando mira/anda
    const moving = hv > 0.3;
    const tk = this.talkTo; if (tk) this.bodyYaw = dampAngle(this.bodyYaw, Math.atan2(-(tk.p.x - this.p.x), -(tk.p.z - this.p.z)), 8, dt);
    const fc = this.anim.face; if (tk) { /* virado para quem fala */ } else if (fc && (this.anim.work > 0 || this.anim.pick > 0) && !this.fp) this.bodyYaw = dampAngle(this.bodyYaw, Math.atan2(-(fc.x - this.p.x), -(fc.z - this.p.z)), 12, dt);
    else if (this.aim > 0.1 || ctx.firing || this.fp || this.anim.punch > 0 || this.anim.block) this.bodyYaw = dampAngle(this.bodyYaw, this.yaw, 18, dt);
    else if (moving && this.mode !== 'para') this.bodyYaw = dampAngle(this.bodyYaw, Math.atan2(-this.vel.x, -this.vel.z), 10, dt);
    this.updateModel(dt, {});
    this.updateCamera(dt);
  }
  // ladeira íngreme: o personagem escorrega sozinho morro abaixo (não precisa de botão)
  steepSlide(dt, tvx, tvz) {
    const ok = this.onGround && this.mode === 'walk' && !this.roll && !this.hang && !this.climb && !this.mantle && !this.vehicle && !this.dead;
    let on = false;
    if (ok) {
      const col = this.world.col, y = this.p.y + 0.3;
      const hAt = (x, z) => col.groundAt(x, z, y, 0.15, 1.2, this.level === 'ship' ? INT_Y - 40 : this.level ? this.p.y - 60 : (z > SEA_Z ? -6 : terrainG(x, z)));
      const e = 0.5, x = this.p.x, z = this.p.z;
      const hx1 = hAt(x + e, z), hx0 = hAt(x - e, z), hz1 = hAt(x, z + e), hz0 = hAt(x, z - e);
      const gx = (hx1 - hx0) / (2 * e), gz = (hz1 - hz0) / (2 * e), sl = Math.hypot(gx, gz);
      const cliff = Math.max(Math.abs(hx1 - hx0), Math.abs(hz1 - hz0)) > 1.6; // beirada de muro/degrau alto não é ladeira
      if (sl > 0.85 && !cliff) {
        on = true; const dx = -gx / sl, dz = -gz / sl; const sp = Math.min(11, 4 + (sl - 0.85) * 10);
        this.vel.x = damp(this.vel.x, dx * sp + tvx * 0.25, 5, dt); this.vel.z = damp(this.vel.z, dz * sp + tvz * 0.25, 5, dt);
        this.bodyYaw = dampAngle(this.bodyYaw, Math.atan2(-dx, -dz), 6, dt);
        if (!this.steepTold) { this.steepTold = true; Bus.hint('Ladeira íngreme: você escorrega sozinho!', 3); }
        if ((this.steepDust = (this.steepDust || 0) - dt) <= 0) { this.steepDust = 0.25; Audio.play('step', { pos: this.p, vol: 0.5 }); }
      }
    }
    this.steepK = clamp((this.steepK || 0) + (on ? dt * 5 : -dt * 4), 0, 1);
    return on;
  }
  heightAbove() {
    const h = this.world.col.raycast({ x: this.p.x, y: this.p.y + 0.1, z: this.p.z }, { x: 0, y: -1, z: 0 }, 200);
    const g = this.baseGround ? this.baseGround() : -1e9; // o chão da rua conta também
    return Math.min(h ? h.dist : 200, Math.max(0, this.p.y - g));
  }
  computeVis(hv) {
    let v = 1;
    if (this.crouch) v *= 0.5;
    if (hv > 5) v *= 1.4; else if (hv < 0.3) v *= 0.75;
    const night = G.night || 0;
    v *= this.light ? 1 + night * 0.8 : lerp(1, 0.45, night);
    if (this.indoor) v *= 0.7;
    if (this.mode === 'swim') v *= 0.6;
    this.vis = v;
  }
  updateModel(dt, extra) {
    if (this.blob) { const hgt = Math.max(0, this.p.y - (this.groundY ?? this.p.y)); const sw = this.mode === 'swim' || this.mode === 'drive' || this.mode === 'ride' || hgt > 6;
      this.blob.visible = !sw; if (!sw) { const k = 1 - Math.min(1, hgt / 6); const sc = (1.05 + (this.crouch || this.slide ? 0.2 : 0)) * (0.6 + 0.4 * k) * (1.4 - 0.4 * k);
        this.blob.position.set(this.p.x, this.groundY + 0.025, this.p.z); this.blob.scale.set(sc, 1, sc * 1.15); this.blob.rotation.y = this.bodyYaw ?? 0; this.blob.material.opacity = 0.5 * k; } }
    const m = this.model;
    // giro no lugar e tempo parado (para olhar em volta)
    const yr = angDiff(this.prevBodyYaw ?? this.bodyYaw, this.bodyYaw) / Math.max(dt, 1e-3); this.prevBodyYaw = this.bodyYaw; this.turnRate = damp(this.turnRate || 0, yr, 10, dt);
    const still = this.mode === 'walk' && (this.speedNow || 0) < 0.25 && this.onGround && !this.anim.talk && !(this.anim.recoil > 0.05) && !(this.anim.reload > 0) && !(this.anim.heal > 0) && !this.anim.block && this.aim < 0.2 && !(this.anim.pick > 0) && !(this.anim.work > 0);
    this.idleT = still ? (this.idleT || 0) + dt : 0;
    m.root.position.copy(this.p);
    if (this.mode === 'swim') { m.root.position.y = (this.swimY ?? WATER_Y) - 1.45 - (this.depth || 0); m.root.rotation.x = 0; }
    m.root.rotation.y = this.bodyYaw + Math.PI;
    // o corpo inclina para dentro da curva, para a frente quando arranca e para trás quando freia
    this.airT = this.onGround || this.mode !== 'walk' ? 0 : (this.airT || 0) + dt;
    if (this.mode !== 'ride') { const on = this.mode === 'walk' && this.onGround && !this.roll && !this.slide && !this.dead, fv = this.vel.x * -Math.sin(this.bodyYaw) + this.vel.z * -Math.cos(this.bodyYaw), sv = this.vel.x * Math.cos(this.bodyYaw) - this.vel.z * Math.sin(this.bodyYaw), ac = clamp((fv - (this.pfv || 0)) / Math.max(dt, 1e-3), -40, 40), as = clamp((sv - (this.psv || 0)) / Math.max(dt, 1e-3), -40, 40); this.pfv = fv; this.psv = sv;
      this.leanF = damp(this.leanF || 0, on ? clamp(ac * 0.0085 + Math.max(0, fv - 4.5) * 0.02, -0.16, 0.2) : 0, 7, dt); this.leanS = damp(this.leanS || 0, on ? clamp(this.turnRate * Math.min(7, this.speedNow || 0) * 0.011 - as * 0.004, -0.24, 0.24) : 0, 6, dt);
      m.root.rotation.order = 'YXZ'; m.root.rotation.x = this.leanF; m.root.rotation.z = this.leanS; }
    const w = this.gunMesh ? this.inv.equip[this.curSlot] : null;
    const kind = w ? WEAPONS[w.id].model : null;
    const s = {
      speed: this.mode === 'swim' ? 0 : this.speedNow || 0, crouch: this.crouch, gun: kind, aim: this.aim, pitch: this.pitch, recoil: this.anim.recoil, rise: this.anim.rise || 0, reload: this.anim.reload,
      lower: kind && (this.sprint || this.anim.throwT > 0 || this.anim.work > 0 || this.anim.pick > 0 || this.slide) && this.aim < 0.2 ? 1 : 0, punch: this.anim.punch, punchSide: this.anim.punchSide, punchStyle: this.anim.punchStyle, punchHit: (SWING[this.anim.punchStyle] || SWING.jab).hit, twoHand: this.toolId && this.toolId !== 'faca' && this.toolId !== 'pe_de_cabra' && this.toolId !== 'espada', smash: this.smash ? Math.min(1, this.smash.t / 0.2) : 0, smashLand: this.anim.smashLand > 0 ? 1 - this.anim.smashLand / 0.55 : 0, kick: this.anim.kick, throwT: this.anim.throwT, heal: this.anim.heal,
      block: this.anim.block, roll: this.anim.roll, rollSide: this.anim.rollSide, air: !this.onGround && this.mode === 'walk' && (this.airT > 0.12 || this.vel.y > 2), vy: this.vel.y,
      land: this.anim.land > 0 && !(this.anim.smashLand > 0) ? Math.min(1, Math.sin((this.anim.land / (this.anim.landMax || 0.25)) * Math.PI * 0.5) * (this.anim.landMax || 0.25) * 2) : 0,
      slide: this.slide ? this.anim.slide : (this.steepK > 0.2 ? 0.5 * this.steepK : 0), pick: this.anim.pick > 0 ? 1 - this.anim.pick / 0.7 : 0, pickLow: this.anim.pickLow, work: this.anim.work > 0, workLow: this.anim.workLow, para: this.mode === 'para', swim: this.mode === 'swim', talk: this.anim.talk,
      sit: this.mode === 'drive', drive: this.mode === 'drive', climb: this.mode === 'climb' ? extra.climb : null,
      hit: this.anim.hit, hitDir: this.anim.hitDir, hitKind: this.anim.hitKind, hitFront: this.anim.hitFront, burning: this.fxs.burn > 0, poisoned: this.fxs.poison > 0, frostK: Math.min(1, this.fxs.frost || 0) + (this.fxs.frozen > 0 ? 1 : 0), close: this.anim.close > 0 ? 1 - this.anim.close : 0, closeLow: this.anim.closeLow, healKind: this.anim.healKind,
      pant: this.mode === 'walk' ? this.pant || 0 : 0, pantPh: this.pantPh || 0, tired: this.tired && this.mode === 'walk',
      idleT: this.idleT || 0, turn: this.turnRate || 0, swimSp: this.mode === 'swim' ? this.speedNow || Math.hypot(this.vel.x, this.vel.z) : 0, swimDive: this.mode === 'swim' ? Math.max(-1, Math.min(1, (this.depthVel || 0) / 2.2)) : 0, swimUnder: !!this.under, ...extra,
    };
    if (this.anim.talk || this.toolQuick()) s.gun = null;
    if (s.slide) s.crouch = false; if (s.work && s.workLow) s.crouch = true;
    // olhar da cabeça na direção da câmera
    s.lookYaw = clamp(angDiff(this.bodyYaw, this.yaw), -0.9, 0.9) * (this.mode === 'walk' ? 1 : 0);
    this.updateRod(dt);
    if (this.gunMesh) this.gunMesh.visible = !this.carry && !this.toolQuick() && !(this.fishT > 0) && !this.anim.talk && !(this.anim.heal > 0) && this.mode !== 'swim' && this.mode !== 'climb' && this.mode !== 'mantle' && this.mode !== 'vault' && this.mode !== 'hang' && this.mode !== 'drive' && this.mode !== 'ride';
    animateHuman(m, s, dt); this.stagger = Math.max(0, (this.stagger || 0) - dt); const cf = this.feel?.cam; if (cf) cf.stepBody(dt);
    if (this.skin) { this.updateStow(dt);
      const fist = !!s.gun || !!this.toolShown() || s.smash > 0 || s.smashLand > 0 || s.punch > 0 || s.block || s.climb != null || s.drive || s.para || (s.ride && s.ride !== 'slide');
      this.skin.grip = damp(this.skin.grip, fist ? 1 : s.talk === 'speak' ? 0.12 : 0.35, 12, dt);
      // pernas e corpo com a animação gravada quando é só andar/correr/ficar parado
      const sp = this.mode === 'walk' ? this.speedNow || 0 : 0;
      let on = this.mode === 'walk' && this.onGround && !(s.punch > 0 && sp < 1.2) && !s.dead && !s.crouch && !(s.roll > 0) && !s.slide && !(s.pick > 0) && !s.work && !s.air && !(s.land > 0.08) && !s.sit && !s.kick && !(s.close > 0) && !(s.hit > 0.15) && !(s.smash > 0) && !(s.smashLand > 0) && !(sp < 0.3 && Math.abs(this.turnRate || 0) > 1.4);
      let back = false;
      if (on && sp > 0.5) { const a = Math.abs(angDiff(this.bodyYaw, Math.atan2(-this.vel.x, -this.vel.z))); 
        back = this.backK ? a > 1.45 : a > 1.9; this.backK = back; let tw = angDiff(this.bodyYaw, Math.atan2(-this.vel.x, -this.vel.z) + (back ? Math.PI : 0)); this.twist = damp(this.twist || 0, clamp(tw, -1.25, 1.25), 11, dt); } // de lado: o quadril e as pernas viram para onde anda, o peito continua mirando
      else this.twist = damp(this.twist || 0, 0, 9, dt);
      const upper = !s.gun && !(s.punch > 0) && !(s.throwT > 0) && !(s.heal > 0) && !s.block && !s.talk && !s.wave && !(s.hit > 0.1);
      if ((this.tired || this.pant > 0.5) && sp < 0.4) on = false; // parado e cansado: pose de mãos nos joelhos
      // onde as mãos devem segurar a arma (no mundo), só quando a arma está na mão e aparecendo
      const M = this.model; let gripR = null, gripL = null;
      if (this.carry) { // segurando uma caixa: as duas mãos nos lados dela
        const c = this.carry.mesh.position, w = this.carry.K.hx + 0.03, rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
        gripR = (this._gR || (this._gR = new THREE.Vector3())).set(c.x + rx * w, c.y, c.z + rz * w); gripL = (this._gL || (this._gL = new THREE.Vector3())).set(c.x - rx * w, c.y, c.z - rz * w);
      } else if (M.gripOn && this.gunMesh && this.gunMesh.visible) { M.torso.updateMatrixWorld(true); gripR = (this._gR || (this._gR = new THREE.Vector3())).copy(M.gripR); M.torso.localToWorld(gripR); if (M.gripLon && M.gripL) { gripL = (this._gL || (this._gL = new THREE.Vector3())).copy(M.gripL); M.torso.localToWorld(gripL); } }
      this.skin.update({ gripR, gripL, on, speed: sp, back, twist: this.twist || 0, upper: upper && !this.tired, dt, snap: s.roll > 0 && this.onGround, lift: this.onGround && this.mode === 'walk' && !(s.roll > 0) && (s.land > 0 || s.smashLand > 0 || s.crouch || s.slide > 0 || s.pick > 0), run: this.sprint, tired: this.tired, kick: cf && !this.dead ? cf : null });
    }
  }
  conversationCamera(cam, dt) {
    const n = this.talkTo.p; const dx = n.x - this.p.x, dz = n.z - this.p.z; const L = Math.hypot(dx, dz) || 1; const ux = dx / L, uz = dz / L;
    const mx = (this.p.x + n.x) / 2, mz = (this.p.z + n.z) / 2, y = this.p.y;
    // por cima do ombro do jogador, um pouco de lado, enquadrando os dois
    const side = 1; const px = this.p.x - ux * 0.9 + uz * side * 2.3, pz = this.p.z - uz * 0.9 - ux * side * 2.3;
    const want = new THREE.Vector3(px, y + 1.75, pz);
    const look = new THREE.Vector3(mx + ux * L * 0.12, y + 1.45, mz + uz * L * 0.12);
    const hit = this.world.col.raycast(look, want.clone().sub(look).normalize(), want.distanceTo(look));
    if (hit && hit.box !== 'ground') want.copy(look).addScaledVector(want.clone().sub(look).normalize(), Math.max(0.6, hit.dist - 0.25));
    if (!this.talkCam) this.talkCam = { p: cam.position.clone(), l: look.clone() };
    const k = 1 - Math.exp(-dt * 4); this.talkCam.p.lerp(want, k); this.talkCam.l.lerp(look, k);
    cam.position.copy(this.talkCam.p); cam.lookAt(this.talkCam.l);
  }
  // ferramenta de luta da segunda mão (faca, taco, machado...): fica na mão quando não tem arma de fogo sacada
  get toolId() { const id = this.inv.equip.offhand?.id; return isTool(id) ? id : null; }
  // com arma sacada, o golpe [F] guarda a arma por um instante e usa a ferramenta
  toolQuick() { return !!(this.gunMesh && this.toolId && (this.anim.punch > 0 || this.smash || this.anim.smashLand > 0)); }
  handsFree() { return this.mode === 'walk' && !this.dead && !this.carry && !this.anim.talk && !(this.fishT > 0) && !this.gearChange && !(this.anim.heal > 0) && !(this.anim.work > 0) && !this.fxs.grab; }
  toolShown() { return this.toolId && this.handsFree() && (!this.gunMesh || this.toolQuick()) ? this.toolId : null; }
  updateCamera(dt, dead = false) {
    const cam = this.camera; const bare = !this.gunMesh || this.toolQuick();
    this.fpm.updateHeld(this.toolId, !this.fp && !dead && !!this.toolShown() && !(this.anim.throwT > 0));
    this.fpm.update(dt, this.fp && !dead && bare && !this.talkTo && (this.handsFree() || (this.mode === 'walk' && (this.anim.heal > 0 || this.anim.work > 0) && !this.carry && !this.anim.talk && !(this.fishT > 0))), this.toolShown());
    if (this.closeup) { this.closeup.camera(cam, dt); this.vm.visible = false; return; }
    if (this.mode === 'drive' && this.vehicle) { this.vehicle.camera(cam, this, dt); if (this.feel) this.feel.cam.apply(cam, false, Math.min(1.5, G.fxShake || 0) * 0.05); return; }
    if (this.talkTo && !dead) { this.conversationCamera(cam, dt); return; }
    const aimK = this.aim;
    const eye = this.mode === 'swim' ? (this.swimY ?? WATER_Y) + 0.35 - (this.depth || 0) - this.p.y : this.mode === 'climb' ? 1.62 : this.eye;
    const piv = new THREE.Vector3(this.p.x, this.p.y + eye + (this.fp ? 0 : 0.12), this.p.z);
    if (this.mode === 'swim') piv.y = (this.swimY ?? WATER_Y) + (this.fp ? 0.3 : 0.5) - (this.depth || 0);
    if (this.mode === 'ride') { const u = new THREE.Vector3(0, 1, 0).applyQuaternion(this.model.root.quaternion); piv.copy(this.p).addScaledVector(u, this.fp ? 1.2 : 1.3); }
    if (this.anim.roll > 0 && this.anim.rollSide !== 'flip') piv.y -= Math.sin(this.anim.roll * Math.PI) * 0.6;
    const yaw = this.yaw, pitch = this.pitch;
    const fwd = new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    let pos;
    if (this.fp && !dead) {
      pos = piv.clone().addScaledVector(new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), 0.12);
    } else {
      const dist = dead ? 4.5 : lerp(this.mode === 'para' ? 5.5 : 3.6, 1.45, aimK);
      const sh = dead ? 0 : lerp(0.7, 0.55, aimK);
      const base = piv.clone().addScaledVector(right, sh);
      // colisão da câmera
      const back = fwd.clone().negate();
      const want = dist;
      let d = want;
      const hit = this.world.col.raycast(base, back, want + 0.3);
      if (hit && hit.box !== 'ground') d = Math.max(0.3, hit.dist - 0.3);
      // evita entrar pela parede no ombro
      const sideHit = this.world.col.raycast(piv, right, sh + 0.25);
      if (sideHit) base.copy(piv).addScaledVector(right, Math.max(0, sideHit.dist - 0.25));
      this.camDist = d < this.camDist ? d : damp(this.camDist, d, 6, dt);
      pos = base.addScaledVector(back, this.camDist);
      const minY = this.under ? this.baseGround() + 0.4 : (this.level ? this.p.y - 1 : (this.p.z > SEA_Z ? WATER_Y : 0)) + 0.25;
      if (pos.y < minY) pos.y = minY;
      if (this.mode === 'swim' && !this.under && pos.y < (this.swimY ?? WATER_Y) + 0.3) pos.y = (this.swimY ?? WATER_Y) + 0.3; // não fica na linha da água
      if (this.under && pos.y > (this.swimY ?? WATER_Y) - 0.25) pos.y = (this.swimY ?? WATER_Y) - 0.25;
    }
    // tremor
    this.shake = Math.max(0, this.shake - dt * 2.5);
    const sk = (this.shake * this.shake * 0.12) + Math.min(1.5, G.fxShake || 0) * 0.08;
    if (!this.level && pos.z < SEA_Z) { const th = terrainG(pos.x, pos.z) + 0.35; if (pos.y < th) pos.y = th; } // câmera não entra na montanha
    cam.position.copy(pos);
    cam.rotation.order = 'YXZ'; cam.rotation.y = yaw; cam.rotation.x = pitch + this.anim.recoil * 0.012; cam.rotation.z = 0;
    // o corpo inteiro acompanha o golpe: a câmera avança, gira e inclina com o ombro
    if (!dead) { const A = this.anim, H = (SWING[A.punchStyle] || SWING.jab).hit, k = this.fp ? 1 : 0.35; let w = 0, e = 0; const t = A.punch;
      if (t > 0) { w = t < H * 0.5 ? Math.sin(t / (H * 0.5) * Math.PI / 2) : t < H ? 1 - (t - H * 0.5) / (H * 0.5) : 0; e = t < H * 0.5 ? 0 : t < H ? (t - H * 0.5) / (H * 0.5) : Math.max(0, 1 - (t - H) / 0.5); e = e * e * (3 - 2 * e); }
      if (A.kick > 0) { const q = A.kick < 0.28 ? A.kick / 0.28 : Math.max(0, 1 - (A.kick - 0.28) / 0.45); cam.rotation.x += q * 0.05 * k; cam.rotation.z += q * 0.05 * k; }
      const sg = A.punchSide === -1 ? -1 : 1, ov = A.punchStyle === 'overhead' ? 1 : 0; cam.rotation.y += sg * (-w * 0.045 + e * 0.05) * k * (1 - ov); cam.rotation.z += sg * (-w * 0.03 + e * 0.06) * k * (1 - ov * 0.7); cam.rotation.x += ((w * 0.06 - e * 0.1) * ov - e * 0.025 * (1 - ov)) * k;
      let fw = (e * 0.12 - w * 0.05) * k, dy = -(e * 0.045) * k;
      if (this.smash) cam.rotation.x += Math.min(1, this.smash.t / 0.2) * 0.07 * k; else if (A.smashLand > 0) { const q = 1 - A.smashLand / 0.55, z = q < 0.15 ? q / 0.15 : Math.max(0, 1 - (q - 0.15) / 0.8); dy -= z * 0.5 * k; cam.rotation.x -= z * 0.2 * k; }
      cam.position.x -= Math.sin(yaw) * fw; cam.position.z -= Math.cos(yaw) * fw; cam.position.y += dy; }
    if (this.feel) this.feel.cam.apply(cam, this.fp && !dead, sk);
    // arma em 1ª pessoa
    if (this.fp) {
      const held = this.gunMesh && WEAPONS[this.inv.equip[this.curSlot]?.id || this.gunId], kind = held ? gunKind(held.model) : null;
      const bob = (this.onGround ? Math.sin(this.model.phase) : 0) * Math.min(1, (this.speedNow || 0) / 5);
      const hip = kind === 'pistol' ? [0.14, -0.17, -0.36] : [0.17, -0.18, -0.42];
      const ads = kind === 'pistol' ? [0, -0.105, -0.34] : [0, -0.115, -0.32];
      const x = lerp(hip[0], ads[0], aimK), y = lerp(hip[1], ads[1], aimK) + bob * 0.012 * (1 - aimK) - this.anim.recoil * 0.01 - (this.sprint ? 0.06 : 0), z = lerp(hip[2], ads[2], aimK) + this.anim.recoil * 0.05;
      this.vm.position.set(x, y, z);
      this.vm.rotation.set(this.anim.recoil * (kind === 'pistol' ? 0.35 : 0.12) + (this.anim.reload > 0 ? Math.sin(Math.min(1, this.anim.reload) * Math.PI) * 0.5 : 0) + (this.sprint ? -0.3 : 0), bob * 0.02 + (this.sprint ? 0.5 : 0), this.anim.reload > 0 ? Math.sin(Math.min(1, this.anim.reload) * Math.PI) * 0.4 : 0);
      // coice: a mão sobe com a arma e volta para o lugar
      { const r = (this.anim.rise || 0) * (1 - aimK * 0.55), ps = kind === 'pistol'; this.vm.position.y += r * (ps ? 0.055 : 0.022); this.vm.position.z += r * (ps ? 0.03 : 0.05); this.vm.rotation.x += r * (ps ? 0.55 : 0.16); this.vm.rotation.z += r * (ps ? 0.07 : 0.02); }
      // coronhada: a arma aparece batendo (e o smash com a arma também)
      { const A = this.anim, t = A.punch, H = SWING.butt.hit; let up = 0, ex = 0; if (t > 0) { up = t < H * 0.5 ? t / (H * 0.5) : t < H ? 1 - (t - H * 0.5) / (H * 0.5) : 0; ex = t < H * 0.5 ? 0 : t < H ? (t - H * 0.5) / (H * 0.5) : Math.max(0, 1 - (t - H) / 0.45); }
        if (this.smash) up = Math.min(1, this.smash.t / 0.15) * 1.3; else if (A.smashLand > 0) { const k = 1 - A.smashLand / 0.55; ex = k < 0.15 ? k / 0.15 : Math.max(0, 1 - (k - 0.15) / 0.7); ex *= 1.2; this.vm.position.y -= ex * 0.12; }
        this.vm.position.x += up * 0.05 - ex * 0.13; this.vm.position.y += up * 0.09 + ex * 0.05; this.vm.position.z += up * 0.1 - ex * 0.2; this.vm.rotation.y += up * 0.35 + ex * 1.05; this.vm.rotation.x += up * 0.55 - ex * 0.15; this.vm.rotation.z += up * 0.3 - ex * 0.5; }
      if (this.vmGun) this.vmGun.visible = !(this.scope && aimK > 0.8);
      this.vm.visible = !!this.gunMesh && !this.toolQuick() && !this.carry && !(this.scope && aimK > 0.8) && this.mode !== 'swim' && this.mode !== 'climb';
    } else this.vm.visible = false;
    this.updateSwimArms(dt, dead);
  }
  // vara de pesca na mão enquanto pesca: vara curvada, linha até a água e boia balançando
  updateRod(dt) {
    this.fishT = Math.max(0, (this.fishT || 0) - dt);
    if (!this.rod) { if (!(this.fishT > 0)) return;
      const g = new THREE.Group(); const rm = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.35, metalness: 0.4 });
      const seg = []; for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012 - k * 0.0016, 0.014 - k * 0.0016, 0.5, 6), rm); g.add(m); seg.push(m); }
      const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 10), new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.8, roughness: 0.3 })); g.add(reel);
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1, 3), new THREE.MeshBasicMaterial({ color: 0xe8e8e0 })); g.add(line);
      const bob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: 0xff4a20, emissive: 0x551000, roughness: 0.4 })); g.add(bob);
      for (const m of g.children) m.layers.set(0);
      this.scene.add(g); this.rod = { g, seg, reel, line, bob };
    }
    const R = this.rod; R.g.visible = this.fishT > 0 && !this.fp; if (this.fp && this.fishT > 0) R.g.visible = true; if (!R.g.visible) return;
    const fx = -Math.sin(this.bodyYaw), fz = -Math.cos(this.bodyYaw), rx = Math.cos(this.bodyYaw), rz = -Math.sin(this.bodyYaw);
    const t = G.time; const base = new THREE.Vector3(this.p.x + fx * 0.35 + rx * 0.12, this.p.y + 1.05, this.p.z + fz * 0.35 + rz * 0.12);
    let prev = base.clone(); const up = new THREE.Vector3(0, 1, 0);
    for (let k = 0; k < R.seg.length; k++) { // vara curvando para baixo na ponta (com o peixe puxando)
      const a = 0.95 - k * (0.13 + Math.sin(t * 7) * 0.02); const d = new THREE.Vector3(fx * Math.cos(a), Math.sin(a), fz * Math.cos(a)).normalize();
      const nx = prev.clone().addScaledVector(d, 0.5); const m = R.seg[k]; m.position.copy(prev).add(nx).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up, d); prev = nx;
    }
    R.reel.position.copy(base).addScaledVector(new THREE.Vector3(fx, 0.6, fz).normalize(), 0.3); R.reel.rotation.set(0, this.bodyYaw, Math.PI / 2);
    const bob = new THREE.Vector3(base.x + fx * 4.6 + Math.sin(t * 0.8) * 0.15, (this.waterLine ?? -1.2) + Math.sin(t * 2.2) * 0.04 - (Math.sin(t * 9) > 0.7 ? 0.06 : 0), base.z + fz * 4.6);
    R.bob.position.copy(bob);
    const dl = bob.clone().sub(prev); const L = dl.length(); R.line.position.copy(prev).addScaledVector(dl, 0.5); R.line.quaternion.setFromUnitVectors(up, dl.normalize()); R.line.scale.set(1, L, 1);
  }
  // braços nadando em 1ª pessoa (nado peito): estica para frente, abre para os lados, puxa e volta
  updateSwimArms(dt, dead) {
    const on = this.fp && !dead && this.mode === 'swim';
    if (!this.vmSwim) { if (!on) return; this.buildSwimArms(); }
    this.vmSwim.visible = on; if (!on) return;
    const sp = this.speedNow || 0, mv = Math.min(1, sp / 2.5) + Math.min(1, Math.abs(this.depthVel || 0) / 2);
    this.swimPh = (this.swimPh || 0) + dt * (0.55 + mv * 0.75);
    const t = this.swimPh % 1; const P0 = [0.07, -0.13, -0.62], P1 = [0.43, -0.22, -0.4], P2 = [0.16, -0.3, -0.24];
    const L = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const e = (k) => k * k * (3 - 2 * k);
    let h = t < 0.42 ? L(P0, P1, e(t / 0.42)) : t < 0.62 ? L(P1, P2, e((t - 0.42) / 0.2)) : L(P2, P0, e((t - 0.62) / 0.38));
    if (mv < 0.15) { const a = this.swimPh * Math.PI * 2; h = [0.3 + Math.cos(a) * 0.1, -0.3 + Math.sin(a) * 0.04, -0.42 + Math.sin(a) * 0.08]; } // boiando: remadinha
    const up = new THREE.Vector3(0, 1, 0);
    for (const A of this.vmSwim.userData.arms) {
      const sx = A.side; const hand = new THREE.Vector3(h[0] * sx, h[1], h[2]); const sh = new THREE.Vector3(0.24 * sx, -0.42, 0.12);
      const dir = hand.clone().sub(sh); const len = dir.length(); dir.normalize();
      A.arm.position.copy(sh).addScaledVector(dir, len / 2); A.arm.quaternion.setFromUnitVectors(up, dir); A.arm.scale.set(1, len / 0.6, 1);
      A.hand.position.copy(hand); A.hand.quaternion.setFromUnitVectors(up, dir); A.hand.rotateY(sx * (t < 0.42 ? 0.9 : 0.2));
    }
  }
  buildSwimArms() {
    const g = new THREE.Group(); const mt = humanMats(); g.userData.arms = [];
    const bid = this.inv.equip.body?.id; const metal = bid === 'armadura_metal' || bid === 'armadura_pesada';
    const sleeve = metal ? mt.armor : mt.cloth; const col = metal ? [0.17, 0.225, 0.13] : [0.13, 0.14, 0.13];
    const paint = (geo, c) => { const n = geo.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(paint(new THREE.CylinderGeometry(0.03, 0.042, 0.6, 14), col), sleeve);
      const gm = this._gloveM || (this._gloveM = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.75, metalness: 0.05 }));
      const hg = new THREE.BoxGeometry(0.07, 0.085, 0.026); hg.translate(0, 0.045, 0); const hand = new THREE.Mesh(hg, gm);
      const fg = new THREE.BoxGeometry(0.066, 0.075, 0.02); fg.translate(0, 0.12, 0.004); fg.rotateX(-0.25); hand.add(new THREE.Mesh(fg, gm)); // dedos juntos, levemente dobrados
      const tg = new THREE.BoxGeometry(0.022, 0.055, 0.02); tg.rotateZ(0.6); tg.translate(-0.045, 0.05, 0.01); hand.add(new THREE.Mesh(tg, gm)); // polegar
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 12), gm); cuff.position.y = -0.005; hand.add(cuff);
      for (const m of [arm, hand, ...hand.children]) { m.frustumCulled = false; m.renderOrder = 5; }
      g.add(arm, hand); g.userData.arms.push({ side, arm, hand });
    }
    this.camera.add(g); this.vmSwim = g;
  }
}
