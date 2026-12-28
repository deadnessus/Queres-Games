// Espaço: depois da decolagem você pilota a Fênix perto da nave-mãe, com a Terra lá embaixo e outras naves em volta.
// Uma das naves está com o hangar aberto: lá dentro há aliens e um computador; baixando os dados aparece a opção
// "Mostrar armadura", que libera a Armadura Sombra.
import * as THREE from 'three';
import { G, Bus } from '../game/ctx.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { box, cyl, merge } from './geom.js';
import { buildProp, buildContainer } from './props.js';
import { RNG, clamp, lerp, damp } from '../core/utils.js';
import { SHIP_Y } from './mothership.js';

export const OPEN_Y = 2600; // altura do interior da nave aberta (nível isolado)
const DOCK = new THREE.Vector3(0, SHIP_Y - 8, 182); // entrada do hangar da nave-mãe
const START = new THREE.Vector3(60, SHIP_Y + 30, 560);
const ESCORTS = [
  { p: [-320, SHIP_Y + 40, 140], r: 0.6, s: 1 },
  { p: [300, SHIP_Y - 30, -120], r: 2.2, s: 1.2 },
  { p: [-170, SHIP_Y + 90, -380], r: 4.0, s: 0.9 },
  { p: [420, SHIP_Y + 25, 330], r: -2.3, s: 1.1, open: true }, // a nave com o hangar aberto
];

export class Space {
  constructor(c) {
    this.c = c; // { scene, world, ship, levels, aliens, missions, inv, player, camera, fx, setLevel, fade, loot, ui }
    this.flying = false; this.group = new THREE.Group(); this.group.visible = false; c.scene.add(this.group);
    c.levels.groups.espaco = this.group;
    this.inner = new THREE.Group(); this.inner.visible = false; c.scene.add(this.inner); c.levels.groups.naveaberta = this.inner;
    this.pos = START.clone(); this.yaw = Math.PI * 0.08; this.pitch = 0; this.roll = 0; this.speed = 0;
    this.buildSky(); this.buildEscorts(); this.fenix = this.buildFenix(1); this.group.add(this.fenix);
    this.waves = []; this.cleared = false; this.downloaded = false; this.revealed = false;
  }

  // ---------- montagem ----------
  meshFrom(lists, parent) {
    const M = this.c.world.M;
    for (const [mat, list] of Object.entries(lists)) if (list.length) { const m = new THREE.Mesh(merge(list), M[mat] || M.plain); m.castShadow = true; m.receiveShadow = true; parent.add(m); }
  }
  buildFenix(scale) {
    const lists = {}; const X = { rng: new RNG(77), add: (m, g) => { (lists[m] || (lists[m] = [])).push(g); }, col: () => {}, decal: () => {}, sign: () => {} };
    buildProp({ type: 'fenix', x: 0, z: 0, rot: 0, broken: false }, X);
    const inner = new THREE.Group(); this.meshFrom(lists, inner); inner.position.y = -4.0;
    // chamas azuis dos motores
    const fl = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.15, 0.7, 0.85), transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false });
    this.flames = [];
    for (const [x, y] of [[-3.4, -0.4], [3.4, -0.4], [0, 1.2]]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.9, 5, 14, 1, true), fl); f.rotation.x = -Math.PI / 2; f.position.set(x, y, -18.2); f.scale.set(0.8, 1, 0.8); inner.add(f); this.flames.push(f); }
    const g = new THREE.Group(); g.add(inner); g.scale.setScalar(scale); return g;
  }
  buildSky() {
    // estrelas
    const n = 2600, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); const r = new RNG(9);
    for (let i = 0; i < n; i++) { const u = r.range(-1, 1), a = r.range(0, Math.PI * 2), s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 2400, u * 2400, Math.sin(a) * s * 2400], i * 3); const b = r.range(0.5, 1.6); const t = r.range(0, 1); col.set([b * (0.9 + t * 0.1), b * 0.95, b * (1.05 - t * 0.15)], i * 3); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.stars = new THREE.Points(gg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false }));
    this.stars.frustumCulled = false; this.stars.renderOrder = -5; this.group.add(this.stars);
    // a Terra lá embaixo, com nuvens e manchas de fogo da invasão
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const x = cv.getContext('2d');
    x.fillStyle = '#0d2c56'; x.fillRect(0, 0, 1024, 512);
    const rr = new RNG(31);
    for (let k = 0; k < 26; k++) { const cx = rr.range(0, 1024), cy = rr.range(80, 430), R = rr.range(30, 110); for (let j = 0; j < 40; j++) { x.fillStyle = rr.chance(0.6) ? `rgba(${90 + rr.int(0, 40)},${85 + rr.int(0, 40)},${50 + rr.int(0, 20)},0.35)` : `rgba(${50 + rr.int(0, 30)},${90 + rr.int(0, 30)},${45},0.35)`; x.beginPath(); x.arc(cx + rr.range(-R, R), cy + rr.range(-R * 0.6, R * 0.6), rr.range(R * 0.2, R * 0.6), 0, 7); x.fill(); } }
    for (let k = 0; k < 18; k++) { x.fillStyle = 'rgba(30,20,14,0.5)'; x.beginPath(); x.arc(rr.range(0, 1024), rr.range(120, 400), rr.range(5, 16), 0, 7); x.fill(); x.fillStyle = 'rgba(255,120,40,0.6)'; x.beginPath(); x.arc(rr.range(0, 1024), rr.range(120, 400), rr.range(1.5, 4), 0, 7); x.fill(); }
    for (let k = 0; k < 140; k++) { x.fillStyle = `rgba(255,255,255,${rr.range(0.08, 0.3)})`; x.beginPath(); x.ellipse(rr.range(0, 1024), rr.range(0, 512), rr.range(20, 90), rr.range(5, 18), rr.range(-0.3, 0.3), 0, 7); x.fill(); }
    x.fillStyle = 'rgba(240,248,255,0.9)'; x.fillRect(0, 0, 1024, 22); x.fillRect(0, 490, 1024, 22);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const R = 5200; this.earthR = R;
    this.earth = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, metalness: 0, fog: false, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.55 }));
    this.earth.position.set(0, SHIP_Y - R - 900, -400); this.earth.rotation.set(0.35, 0.8, 0.1); this.group.add(this.earth);
    // atmosfera (brilho azul na borda)
    const atm = new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      uniforms: {}, vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-w.xyz); gl_Position = projectionMatrix * w; }',
      fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float r = 1.0 - abs(dot(vN, vV)); float a = pow(r, 3.0) * 1.4; gl_FragColor = vec4(vec3(0.35,0.65,1.0) * a, a); }' });
    const at = new THREE.Mesh(new THREE.SphereGeometry(R * 1.035, 96, 64), atm); at.position.copy(this.earth.position); this.group.add(at);
  }
  hull(s) {
    const mat = this.c.ship.shipMat || this.c.ship.hullMat(1);
    const prof = [[0, -4], [7, -3.6], [16, -1.6], [22, 0], [16, 2.2], [8, 4.4], [0, 5.2]].map(([r, y]) => new THREE.Vector2(r * s, y * s));
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), mat); body.scale.set(1, 1, 1.9); g.add(body);
    for (const sd of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(2 * s, 7 * s, 14 * s), mat); f.position.set(sd * 15 * s, 3 * s, -14 * s); f.rotation.z = sd * 0.5; g.add(f); }
    const glow = new THREE.Mesh(new THREE.TorusGeometry(22 * s, 0.5 * s, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 2.4, 2.0), fog: false })); glow.rotation.x = Math.PI / 2; glow.scale.set(1, 1.9, 1); g.add(glow);
    return g;
  }
  buildEscorts() {
    this.escorts = [];
    for (const e of ESCORTS) {
      const g = this.hull(e.s); g.position.set(...e.p); g.rotation.y = e.r; this.group.add(g);
      if (e.open) {
        // hangar aberto na frente: um vão iluminado e uma rampa
        const s = e.s; const bay = new THREE.Mesh(new THREE.BoxGeometry(12 * s, 5 * s, 2 * s), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.3), fog: false }));
        bay.position.set(0, -0.6 * s, 40 * s); g.add(bay);
        const lip = new THREE.Mesh(new THREE.BoxGeometry(14 * s, 0.6 * s, 6 * s), this.c.ship.shipMat || this.c.ship.hullMat(1)); lip.position.set(0, -3.4 * s, 42 * s); lip.rotation.x = 0.25; g.add(lip);
        const lt = new THREE.PointLight(0xffd9a0, 40, 60, 1.5); lt.position.set(0, 0, 44 * s); g.add(lt);
        this.openShip = { g, dock: new THREE.Vector3(0, -0.6 * s, 46 * s).applyMatrix4(new THREE.Matrix4().compose(g.position, new THREE.Quaternion().setFromEuler(g.rotation), new THREE.Vector3(1, 1, 1))) };
      }
      this.escorts.push({ g, e, ph: Math.random() * 6 });
    }
    // marcador do hangar da nave-mãe
    const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 0.4, 8, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.6, 2.2), fog: false })); ring.position.copy(DOCK); this.group.add(ring); this.dockRing = ring;
  }

  // ---------- voo ----------
  launch() {
    const c = this.c; const P = c.player;
    if (c.sky.time < 6.5 || c.sky.time > 18.5) c.sky.time = 9.5; // em órbita o sol bate de lado
    this.pos.copy(START); this.yaw = Math.atan2(START.x, START.z); this.pitch = -0.05; this.speed = 30; this.flying = true;
    P.place(this.pos.x, this.pos.y, this.pos.z, this.yaw, 'espaco'); P.mode = 'fly'; c.setLevel('espaco'); this.group.visible = true;
    if (!this._told) { this._told = true; Bus.radio('Rafa', 'Você está em órbita! A nave-mãe é a gigante na frente. Atraque no hangar dela, no anel verde.', 6); }
    Bus.hint(Input.touchMode ? 'Pilotando a Fênix: mova o controle para acelerar e o dedo para virar.' : 'Pilotando a Fênix: [W] acelera, [S] freia, mouse vira, [Shift] turbo, [E] para atracar.', 6);
  }
  flyBack() { // volta para a Fênix depois da nave aberta
    const c = this.c; const o = this.openShip.dock; const e = ESCORTS.find((x) => x.open);
    this.pos.copy(o).add(new THREE.Vector3(Math.sin(e.r), 0, Math.cos(e.r)).multiplyScalar(30)); this.yaw = e.r; this.pitch = 0; this.speed = 15; this.flying = true;
    c.player.place(this.pos.x, this.pos.y, this.pos.z, this.yaw, 'espaco'); c.player.mode = 'fly'; c.setLevel('espaco'); this.group.visible = true;
  }
  stop() { this.flying = false; this.c.player.model.root.visible = true; }
  update(dt, inp) {
    const c = this.c, P = c.player, cam = c.camera;
    if (!this.flying) return;
    if (inp) {
      const l = Input.look(dt, G.settings.sens, G.settings.touchSens); const mv = Input.move();
      const dyaw = -l.dx * 0.0022 - mv.x * 1.1 * dt; this.yaw += dyaw; this.pitch = clamp(this.pitch - l.dy * 0.0022 * (G.settings.invert ? -1 : 1), -1.1, 1.1);
      this.roll = damp(this.roll, clamp(-dyaw / Math.max(dt, 1e-3) * 0.35, -0.7, 0.7), 4, dt);
      const turbo = Input.down('sprint');
      const want = mv.y > 0.1 ? (turbo ? 140 : 70) * mv.y : mv.y < -0.1 ? 0 : 22;
      this.speed = damp(this.speed, want, mv.y < -0.1 ? 2.5 : 1.2, dt);
    } else Input.clearLook();
    const fwd = new THREE.Vector3(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch));
    this.pos.addScaledVector(fwd, this.speed * dt);
    // não atravessa a nave-mãe nem cai na Terra
    const dx = this.pos.x, dz = this.pos.z, dy = this.pos.y - SHIP_Y; const rh = Math.hypot(dx, dz);
    if (rh < 168 && dy > -24 && dy < 34 && !(Math.abs(dx) < 10 && dz > 150)) { const k = 168 / Math.max(rh, 1); this.pos.x = dx * k; this.pos.z = dz * k; this.speed *= 0.6; }
    for (const e of this.escorts) { const d = this.pos.distanceTo(e.g.position); const R = 24 * e.e.s; if (d < R) { this.pos.sub(e.g.position).setLength(R).add(e.g.position); this.speed *= 0.6; } }
    const far = this.pos.length(); if (far > 1800) this.pos.multiplyScalar(1800 / far);
    if (this.pos.y < SHIP_Y - 700) this.pos.y = SHIP_Y - 700;
    // nave e câmera
    this.fenix.position.copy(this.pos);
    this.fenix.quaternion.setFromEuler(new THREE.Euler(-this.pitch, this.yaw + Math.PI, this.roll, 'YXZ'));
    for (const fl of this.flames) { fl.scale.set(1, 0.5 + this.speed / 60 + Math.random() * 0.15, 1); }
    const back = fwd.clone().multiplyScalar(-34).add(new THREE.Vector3(0, 9, 0));
    const want = this.pos.clone().add(back);
    if (!this.camPos) this.camPos = want.clone(); else this.camPos.lerp(want, 1 - Math.exp(-6 * dt));
    cam.position.copy(this.camPos); cam.lookAt(this.pos.clone().addScaledVector(fwd, 30)); cam.rotation.z += this.roll * 0.2;
    this.stars.position.copy(cam.position);
    P.p.copy(this.pos); P.yaw = this.yaw; P.pitch = 0; P.model.root.visible = false; if (P.gunMesh) P.gunMesh.visible = false;
    for (const e of this.escorts) { e.ph += dt * 0.3; e.g.position.y = e.e.p[1] + Math.sin(e.ph) * 3; }
    if (this.openShip) this.openShip.dock.y = this.openShip.g.position.y - 0.6 * ESCORTS[3].s;
    this.dockRing.rotation.y += dt * 0.8;
    // atracar
    this.target = null;
    if (this.openShip && this.pos.distanceTo(this.openShip.dock) < 45) this.target = { label: 'Entrar na nave com o hangar aberto', act: () => this.enterOpen() };
    else if (this.pos.distanceTo(DOCK) < 55) this.target = { label: 'Atracar no hangar da nave-mãe', act: () => this.dockMother() };
    if (Math.random() < dt * 0.6) Audio.play('whoosh', { vol: 0.08 + this.speed / 1500 });
  }
  dockMother() { this.stop(); this.camPos = null; this.c.missions.launchFenix(true); }

  // ---------- interior da nave aberta ----------
  enterOpen() {
    const c = this.c; this.stop(); this.camPos = null;
    c.fade(() => {
      if (!this.built) this.buildInterior();
      this.group.visible = false; c.setLevel('naveaberta'); c.player.place(0, OPEN_Y, 9, Math.PI, 'naveaberta');
      if (!this.cleared && !this.waves.length && !c.coop?.at('naveaberta')) {
        const W = (sp, x, z) => this.waves.push(c.aliens.wave(sp, x, z, { level: 'naveaberta', y: OPEN_Y }));
        W(['sentinela', 'retalhador'], 8, -8); W(['peconhento', 'sentinela'], -8, -6); W(['espectro', 'retalhador'], 0, -32); W(['sentinela', 'criogenico', 'ferrao'], -4, -54);
      }
      if (!this.found) { this.found = true; Bus.banner('Segredo encontrado', 'Uma nave de escolta com o hangar aberto'); }
      Bus.radio('Você', 'Estou dentro. Tem aliens por toda parte... e um computador lá no fundo.', 4);
    });
  }
  buildInterior() {
    this.built = true; const Y = OPEN_Y; const col = this.c.world.col; const g = this.inner;
    const L = { alien: [], plain: [], glow: [], metal: [] };
    const room = (x0, x1, z0, z1, h) => {
      L.alien.push(box(x1 - x0, 0.4, z1 - z0, (x0 + x1) / 2, Y - 0.4, (z0 + z1) / 2, 0, [0.55, 0.58, 0.62], 0.5), box(x1 - x0, 0.4, z1 - z0, (x0 + x1) / 2, Y + h, (z0 + z1) / 2, 0, [0.45, 0.48, 0.52], 0.5));
      col.add({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2 + 0.3, hz: (z1 - z0) / 2 + 0.3, y0: Y - 3, y1: Y, kind: 'ground' });
      col.add({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, y0: Y + h - 0.2, y1: Y + h + 0.4, kind: 'ceil', walk: false });
      for (let x = x0 + 2; x < x1 - 1; x += 4) L.glow.push(box(0.25, 0.04, z1 - z0 - 1, x, Y + h - 0.05, (z0 + z1) / 2, 0, [0.4, 2.2, 1.9], 1));
    };
    const wall = (x, z, hx, hz, h, gaps = []) => {
      // parede com vãos (portas) ao longo do eixo maior
      const along = hx > hz; const a0 = along ? x - hx : z - hz, a1 = along ? x + hx : z + hz;
      const segs = []; let s = a0; for (const [c0, c1] of gaps.sort((p, q) => p[0] - q[0])) { segs.push([s, c0]); s = c1; } segs.push([s, a1]);
      for (const [p0, p1] of segs) { if (p1 - p0 < 0.05) continue; const m = (p0 + p1) / 2, l = (p1 - p0) / 2;
        const bx = along ? { x: m, z, hx: l, hz } : { x, z: m, hx, hz: l };
        L.alien.push(box(bx.hx * 2, h, bx.hz * 2, bx.x, Y, bx.z, 0, [0.6, 0.63, 0.66], 0.5)); col.add({ ...bx, y0: Y - 1, y1: Y + h + 0.5, kind: 'wall' });
        L.glow.push(box(along ? l * 2 : 0.06, 0.12, along ? 0.06 : l * 2, bx.x + (along ? 0 : (x > 0 ? -hx - 0.03 : hx + 0.03)), Y + 1.2, bx.z + (along ? (z > -30 ? -hz - 0.03 : hz + 0.03) : 0), 0, [0.3, 2.0, 1.7], 1)); }
      for (const [c0, c1] of gaps) { const m = (c0 + c1) / 2, l = (c1 - c0) / 2; L.alien.push(along ? box(l * 2, 1, hz * 2, m, Y + h - 1, z, 0, [0.5, 0.52, 0.56], 0.5) : box(hx * 2, 1, l * 2, x, Y + h - 1, m, 0, [0.5, 0.52, 0.56], 0.5)); }
    };
    // hangar (onde a Fênix pousou), corredor e sala do computador
    room(-16, 16, -16, 16, 10); room(-3, 3, -46, -16, 4.5); room(-11, 11, -64, -46, 6);
    wall(0, 16.3, 16.6, 0.3, 10); wall(-16.3, 0, 0.3, 16, 10); wall(16.3, 0, 0.3, 16, 10); wall(0, -16.3, 16.6, 0.3, 10, [[-3, 3]]);
    wall(-3.3, -31, 0.3, 15, 4.5); wall(3.3, -31, 0.3, 15, 4.5);
    wall(0, -45.7, 11.3, 0.3, 6, [[-3, 3]]); wall(0, -64.3, 11.3, 0.3, 6); wall(-11.3, -55, 0.3, 9, 6); wall(11.3, -55, 0.3, 9, 6);
    // abertura do hangar com campo de força azul (o espaço lá fora)
    const field = new THREE.Mesh(new THREE.PlaneGeometry(30, 9), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.9, 1.6), transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    field.position.set(0, Y + 4.5, 16.0); field.rotation.y = Math.PI; g.add(field);
    // computador: console com telas
    const cx = 0, cz = -61.5; this.computer = { x: cx, y: Y, z: cz, p: new THREE.Vector3(cx, Y, cz), name: 'Computador alienígena', def: { role: 'terminal da nave' }, talkT: 0 };
    L.alien.push(box(4.2, 1.1, 1.4, cx, Y, cz, 0, [0.4, 0.42, 0.46], 0.5), box(4.6, 2.2, 0.25, cx, Y + 1.1, cz - 0.6, 0, [0.35, 0.37, 0.4], 0.5));
    for (const k of [-1.4, 0, 1.4]) L.glow.push(box(1.2, 0.8, 0.04, cx + k, Y + 1.5, cz - 0.46, 0, [0.1, 0.5, 0.7], 1));
    L.glow.push(box(3.6, 0.04, 0.9, cx, Y + 1.12, cz + 0.1, 0, [0.12, 0.55, 0.5], 1));
    col.add({ x: cx, z: cz, hx: 2.3, hz: 1, y0: Y - 0.2, y1: Y + 1.1, kind: 'furn' });
    // pedestal onde a armadura aparece
    this.pedestal = { x: 7, z: -55 };
    L.alien.push(cyl(1.2, 1.4, 0.4, 24, 7, Y, -55, [0.45, 0.48, 0.52], 1)); L.glow.push(cyl(1.0, 1.0, 0.03, 24, 7, Y + 0.41, -55, [0.4, 1.5, 2.4], 1));
    col.add({ x: 7, z: -55, hx: 1.3, hz: 1.3, y0: Y - 0.2, y1: Y + 0.4, kind: 'furn' });
    // caixas alienígenas espalhadas
    const r = new RNG(404);
    for (let k = 0; k < 10; k++) { const x = r.range(-13, 13), z = r.range(-13, 12); if (Math.abs(x) < 6 && Math.abs(z) < 8) continue; const s = r.range(0.8, 1.6); L.alien.push(box(s, s, s, x, Y, z, r.range(0, 3), [0.5, 0.52, 0.55], 0.5)); col.add({ x, z, hx: s / 2, hz: s / 2, y0: Y - 0.2, y1: Y + s, kind: 'furn' }); }
    this.meshFrom(L, g);
    // a Fênix pousada no hangar (menor, para caber)
    const fx = this.buildFenix(0.4); fx.position.set(0, Y + 1.6, 3); fx.rotation.y = Math.PI; g.add(fx);
    const l1 = new THREE.PointLight(0xa8f0ff, 30, 40, 1.4); l1.position.set(0, Y + 8, 0); g.add(l1);
    const l2 = new THREE.PointLight(0x9fe8ff, 18, 26, 1.4); l2.position.set(0, Y + 5, -55); g.add(l2);
  }
  // pontos de interação (usados pelas missões)
  interactables(P) {
    const out = [];
    if (this.flying && this.target) { out.push({ id: 'dock', x: P.p.x, y: P.p.y, z: P.p.z, r: 5, label: this.target.label, action: this.target.act }); return out; }
    if (P.level !== 'naveaberta' || !this.computer) return out;
    const Y = OPEN_Y; const m = this.c.missions;
    const left = this.waves.reduce((n, w) => n + w.members.filter((x) => x.alive).length, 0);
    // um amigo da sala entrou antes: os aliens são os dele; a nave está limpa quando não sobra nenhum
    if (!this.cleared && !this.waves.length && this.c.coop?.at('naveaberta')) { const viu = this.c.aliens.list.some((x) => x.alive && x.level === 'naveaberta'); if (viu) this.viuAliens = true; const t = performance.now(); if (viu || !this.semT) this.semT = t; if (t - this.semT > (this.viuAliens ? 1500 : 8000)) { this.cleared = true; Bus.toast('Nave limpa! Agora o computador.'); } }
    if (!this.cleared && this.waves.length && left === 0) { this.cleared = true; Bus.toast('Nave limpa! Agora o computador.'); }
    if (!this.downloaded) out.push({ id: 'pc', x: this.computer.x, y: Y, z: this.computer.z + 1.4, r: 2.6, label: left ? `Computador alienígena (derrote os aliens: faltam ${left})` : 'Baixar os dados do computador', hold: left ? 0 : 4, disabled: !!left, action: () => this.download() });
    else if (!this.revealed) out.push({ id: 'pc2', x: this.computer.x, y: Y, z: this.computer.z + 1.4, r: 2.6, label: 'Usar o computador', action: () => this.openComputer() });
    out.push({ id: 'voltar', x: 0, y: Y, z: 11, r: 3, label: 'Voltar para a Fênix e decolar', hold: 0.8, action: () => this.c.fade(() => { this.inner.visible = false; this.flyBack(); }) });
    return out;
  }
  download() {
    this.downloaded = true; Audio.play('objective');
    this.openComputer();
  }
  openComputer() {
    const ui = this.c.ui; const n = this.computer;
    ui.dlgNpc = n; n.listen = true; this.c.player.beginTalk?.(n);
    ui.show('dialogue');
    ui.renderDlg({ text: 'Download concluído. Arquivos encontrados: mapas da frota, rotas de patrulha e um projeto de blindagem humana capturada, guardada nesta nave.', opts: [
      { t: 'Mostrar armadura', act: () => { this.reveal(); return { text: 'Compartimento destravado. A armadura está no pedestal ao lado.', opts: [{ t: 'Fechar' }] }; } },
      { t: 'Ver mapas da frota', act: () => ({ text: 'A nave-mãe tem o reator no fim do corredor central. Atraque no hangar e siga em frente.', opts: [{ t: 'Mostrar armadura', act: () => { this.reveal(); return { text: 'Compartimento destravado. A armadura está no pedestal ao lado.', opts: [{ t: 'Fechar' }] }; } }, { t: 'Fechar' }] }) },
      { t: 'Fechar' }] });
  }
  reveal() {
    if (this.revealed) return; this.revealed = true; const c = this.c; const Y = OPEN_Y;
    const cont = { id: 'sombra_armadura', type: 'capsula', x: this.pedestal.x, y: Y + 0.4, z: this.pedestal.z, rot: Math.PI / 2, level: 'naveaberta', name: 'Cápsula da armadura' };
    const lists = {}; const X = { rng: new RNG(5), add: (m, g) => { (lists[m] || (lists[m] = [])).push(g); }, col: (bx) => c.world.col.add(bx), decal: () => {}, sign: () => {} };
    buildContainer(cont, X); this.meshFrom(lists, this.inner);
    c.world.containers.push(cont); c.loot.containers.push(cont); c.loot.byId.set(cont.id, cont);
    c.fx.teleport?.(new THREE.Vector3(cont.x, Y + 1, cont.z), 0x5ad2ff); Audio.play('pickup');
    Bus.radio('Você', 'Uma armadura tática azul-escura, com colete, rádio e lanterna. Vou vestir.', 5);
  }
}
