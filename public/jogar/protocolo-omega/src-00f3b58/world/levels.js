// Níveis separados (acima do mapa, isolados por altura): porão da casa do jogador e túneis do metrô com a caverna.
// Também cria as escadas de mão nos prédios (para subir nos telhados) e os portais entre níveis.
import * as THREE from 'three';
import { box, cyl, sphere, cone, merge, xform, Buckets } from './geom.js';
import { buildContainer } from './props.js';
import { RNG, clamp } from '../core/utils.js';
import { buildHuman } from '../game/humans.js';

export const BASE_Y = 1500, METRO_Y = 1300;
export const BASE_C = { x: -600, z: -600 }, METRO_C = { x: -600, z: 300 };
export const CAVE_Y = 1100, CAVE_C = { x: 260, z: -640 };
export const ABR_Y = 900, ABR_C = { x: -200, z: -650 };

export class Levels {
  constructor(scene, world) {
    this.scene = scene; this.world = world; this.col = world.col; this.M = world.M;
    this.portals = []; this.ladders = []; this.lights = [];
    this.groups = {};
    this.buildBasement();
    this.buildMetro();
    this.buildCave();
    this.buildAbrigo();
    this.buildLadders();
    this.buildLevelContainers();
  }
  // modelos dos recipientes dentro dos níveis (o porão tem os seus próprios)
  buildLevelContainers() {
    for (const lv of ['metro', 'caverna', 'abrigo']) {
      const B = new Buckets(4000, 4000);
      const X = { rng: new RNG(77), add: (m, g) => B.add(m, g), col: (b) => this.col.add({ ...b, y0: (b.y0 || 0) + 1000 }), decal: () => {}, sign: () => {} };
      for (const c of this.world.containers) if (c.level === lv && !c.built) { buildContainer(c, X); c.built = true; }
      B.build(this.M, this.groups[lv]);
    }
  }
  mesh(list, mat, group, shadow = true) { if (!list.length) return null; const m = new THREE.Mesh(merge(list), mat); m.receiveShadow = true; m.castShadow = shadow; group.add(m); return m; }
  wall(x, z, hx, hz, y0, y1, kind = 'wall') { return this.col.add({ x, z, hx, hz, y0, y1, kind }); }
  addContainer(c) { this.world.containers.push(c); return c; }

  // ---------- Porão ----------
  buildBasement() {
    const Y = BASE_Y, { x: cx, z: cz } = BASE_C;
    const g = new THREE.Group(); g.visible = false; this.scene.add(g); this.groups.basement = g;
    const C = [], W = [], Wd = [], Mt = [], Gl = [], F = [];
    const HX = 6, HZ = 4.5, H = 2.9;
    F.push(box(HX * 2, 0.3, HZ * 2, cx, Y - 0.3, cz, 0, [0.55, 0.53, 0.5], 0.5));
    this.col.add({ x: cx, z: cz, hx: HX + 1, hz: HZ + 1, y0: Y - 3, y1: Y, kind: 'ground' });
    C.push(box(HX * 2 + 0.6, 0.3, HZ * 2 + 0.6, cx, Y + H, cz, 0, [0.5, 0.48, 0.45], 0.5));
    this.col.add({ x: cx, z: cz, hx: HX + 0.3, hz: HZ + 0.3, y0: Y + H - 0.3, y1: Y + H + 0.3, kind: 'ceil', walk: false }); // a câmera para no teto
    const walls = [[cx, cz - HZ - 0.15, HX + 0.3, 0.15], [cx, cz + HZ + 0.15, HX + 0.3, 0.15], [cx - HX - 0.15, cz, 0.15, HZ], [cx + HX + 0.15, cz, 0.15, HZ]];
    for (const [x, z, hx, hz] of walls) { C.push(box(hx * 2, H, hz * 2, x, Y, z, 0, [0.62, 0.6, 0.56], 0.5)); this.wall(x, z, hx, hz, Y - 1, Y + H + 0.5); }
    // vigas e canos
    for (let k = -2; k <= 2; k++) Wd.push(box(0.2, 0.25, HZ * 2, cx + k * 2.6, Y + H - 0.25, cz, 0, [0.5, 0.36, 0.22], 1));
    Mt.push(cyl(0.06, 0.06, HX * 2, 8, cx - HX, Y + H - 0.45, cz - HZ + 0.3, [0.5, 0.45, 0.4], 1, { rz: -Math.PI / 2 }));
    // escada de madeira até o alçapão (parede leste)
    const steps = 12, rise = 0.235, run = 0.3, sx = cx + HX - 0.75;
    for (let i = 0; i < steps; i++) {
      const z = cz + HZ - 1.2 - i * run, y1 = Y + (i + 1) * rise;
      Wd.push(box(1.2, 0.06, 0.32, sx, y1 - 0.06, z, 0, [0.55, 0.4, 0.25], 1));
      this.col.add({ x: sx, z, hx: 0.6, hz: run / 2 + 0.01, y0: Y - 1, y1, kind: 'ground' });
    }
    Wd.push(box(0.08, 3.2, 0.08, sx - 0.62, Y, cz + HZ - 1.2, 0, [0.5, 0.36, 0.22], 1), box(0.08, 3.2, 0.08, sx - 0.62, Y, cz + HZ - 1.2 - steps * run, 0, [0.5, 0.36, 0.22], 1));
    Wd.push(box(0.06, 0.06, steps * run, sx - 0.62, Y + 1.1 + steps * rise * 0.5, cz + HZ - 1.2 - steps * run / 2, 0, [0.5, 0.36, 0.22], 1, { rx: Math.atan2(steps * rise, steps * run) }));
    this.col.add({ x: sx - 0.7, z: cz + HZ - 1.2 - steps * run / 2, hx: 0.05, hz: steps * run / 2, y0: Y - 1, y1: Y + 4, kind: 'rail', noRay: true });
    // não dá para subir a escada do porão a pé: para sair, usa o botão "Sair do subsolo" no pé da escada
    this.col.add({ x: sx, z: cz + HZ - 1.2 - (steps - 1) * run / 2, hx: 0.62, hz: steps * run / 2, y0: Y - 1, y1: Y + 4, kind: 'wall', noRay: true });
    this.stairBase = { x: sx - 0.2, y: Y, z: cz + HZ - 0.55 };
    Wd.push(box(1.3, 0.08, 1.3, sx, Y + H + 0.05, cz + HZ - 1.2 - steps * run - 0.5, 0, [0.45, 0.32, 0.2], 1));
    // bancada, prateleiras, caldeira, colchão, caixas
    Wd.push(box(2.6, 0.08, 0.9, cx - 2, Y + 0.9, cz - HZ + 0.6, 0, [0.5, 0.36, 0.22], 1));
    for (const dx of [-3.2, -0.8]) Wd.push(box(0.08, 0.9, 0.8, cx + dx, Y, cz - HZ + 0.6, 0, [0.4, 0.3, 0.2], 1));
    this.col.add({ x: cx - 2, z: cz - HZ + 0.6, hx: 1.3, hz: 0.45, y0: Y - 1, y1: Y + 0.98, kind: 'furn' });
    Mt.push(box(0.5, 0.25, 0.3, cx - 2.6, Y + 0.98, cz - HZ + 0.5, 0.2, [0.6, 0.15, 0.1], 1), box(0.3, 0.12, 0.2, cx - 1.3, Y + 0.98, cz - HZ + 0.6, -0.4, [0.3, 0.3, 0.32], 1));
    for (let k = 0; k < 4; k++) Wd.push(box(0.5, 0.04, 2.4, cx - HX + 0.3, Y + 0.4 + k * 0.6, cz + 0.6, 0, [0.48, 0.35, 0.22], 1));
    this.col.add({ x: cx - HX + 0.3, z: cz + 0.6, hx: 0.3, hz: 1.2, y0: Y - 1, y1: Y + 2.4, kind: 'furn' });
    const jar = [[0.9, 0.5, 0.2], [0.3, 0.6, 0.25], [0.8, 0.75, 0.5], [0.5, 0.3, 0.6]];
    const rng = new RNG(42);
    for (let k = 0; k < 4; k++) for (let n = 0; n < 5; n++) if (rng.chance(0.7)) Gl.push(cyl(0.07, 0.07, 0.2, 8, cx - HX + 0.3, Y + 0.44 + k * 0.6, cz - 0.4 + n * 0.45, rng.pick(jar), 1));
    Mt.push(cyl(0.45, 0.45, 1.8, 14, cx + 3.6, Y, cz - HZ + 0.7, [0.55, 0.5, 0.45], 1));
    this.col.add({ x: cx + 3.6, z: cz - HZ + 0.7, hx: 0.5, hz: 0.5, y0: Y - 1, y1: Y + 1.8, kind: 'furn' });
    F.push(box(1.0, 0.22, 2.0, cx - 2.5, Y, cz + 2.8, 0.1, [0.55, 0.52, 0.45], 1));
    // armário de metal com o equipamento (contêiner 'inicio') e uma caixa
    Mt.push(box(1.0, 1.9, 0.5, cx + 1.2, Y, cz - HZ + 0.3, 0, [0.35, 0.4, 0.36], 1), box(0.04, 0.3, 0.03, cx + 1.25, Y + 1.0, cz - HZ + 0.56, 0, [0.7, 0.7, 0.7], 1));
    this.col.add({ x: cx + 1.2, z: cz - HZ + 0.3, hx: 0.5, hz: 0.3, y0: Y - 1, y1: Y + 1.9, kind: 'furn' });
    this.addContainer({ id: 'inicio', type: 'armario_armas', name: 'Armário do porão', x: cx + 1.2, y: Y, z: cz - HZ + 0.75, tier: 1, level: 'basement' });
    Wd.push(box(0.8, 0.6, 0.6, cx - 4.4, Y, cz - 2.2, 0.3, [0.55, 0.42, 0.26], 1));
    this.col.add({ x: cx - 4.4, z: cz - 2.2, hx: 0.42, hz: 0.32, rot: 0.3, y0: Y - 1, y1: Y + 0.6, kind: 'furn' });
    this.addContainer({ id: 'porao2', type: 'caixa', name: 'Caixa de mantimentos', x: cx - 4.0, y: Y, z: cz - 1.8, tier: 1, level: 'basement' });
    // baú de guardar itens
    Mt.push(box(1.3, 0.6, 0.7, cx + 4.9, Y, cz + 2.2, Math.PI / 2, [0.24, 0.3, 0.22], 1), box(1.34, 0.14, 0.74, cx + 4.9, Y + 0.6, cz + 2.2, Math.PI / 2, [0.2, 0.25, 0.18], 1), box(0.04, 0.12, 0.16, cx + 4.53, Y + 0.45, cz + 2.2, 0, [0.6, 0.6, 0.55], 1));
    this.col.add({ x: cx + 4.9, z: cz + 2.2, hx: 0.38, hz: 0.68, y0: Y - 1, y1: Y + 0.75, kind: 'furn' });
    this.stashPoint = { x: cx + 4.2, y: Y, z: cz + 2.2 };
    // foto de família e lâmpada
    Gl.push(box(0.5, 0.4, 0.03, cx - 1, Y + 1.7, cz - HZ + 0.02, 0, [0.9, 0.8, 0.6], 1));
    Gl.push(sphere(0.09, cx, Y + H - 0.45, cz, [4, 3.2, 2], { ws: 8, hs: 6 }));
    const lamp = new THREE.PointLight(0xffc27a, 14, 14, 1.6); lamp.position.set(cx, Y + H - 0.6, cz); g.add(lamp); this.lights.push(lamp);
    this.mesh(F, this.M.concrete, g); this.mesh(C, this.M.concrete, g); this.mesh(Wd, this.M.wood, g); this.mesh(Mt, this.M.metal, g); this.mesh(Gl, this.M.glow, g, false);
    this.basementSpawn = { x: cx - 1.5, y: Y, z: cz + 1.5, yaw: Math.PI * 0.15 };
    this.hatch = { x: sx, y: Y + steps * rise, z: cz + HZ - 1.2 - steps * run + 0.1 };
  }
  // Liga o alçapão do porão à casa escolhida
  linkHouse(b) {
    const d = b.doors && b.doors[0];
    const inner = b.inner || { x0: b.x - b.w / 2 + 1, x1: b.x + b.w / 2 - 1, z0: b.z - b.d / 2 + 1, z1: b.z + b.d / 2 - 1 };
    const hx = (inner.x0 + inner.x1) / 2, hz = (inner.z0 + inner.z1) / 2;
    const yaw = d ? Math.atan2(-(d.x - hx), -(d.z - hz)) : 0;
    this.house = { b, x: hx, z: hz, yaw };
    this.portals.push({ id: 'porao_sair', level: 'basement', x: this.stairBase.x, y: this.stairBase.y, z: this.stairBase.z, r: 1.9, label: 'Sair do subsolo', to: { level: null, x: hx, y: 0.15, z: hz, yaw } });
    this.portals.push({ id: 'porao_entrar', level: null, x: hx, y: 0.15, z: hz, r: 1.4, label: 'Descer ao porão', to: { level: 'basement', x: this.stairBase.x - 1.3, y: BASE_Y, z: this.stairBase.z - 0.2, yaw: Math.PI / 2 } });
    // alçapão visível no chão da casa
    const m = new THREE.Mesh(box(1.2, 0.04, 1.2, hx, 0.16, hz, 0, [0.45, 0.32, 0.2], 1), this.M.wood); m.receiveShadow = true; this.world.group.add(m);
  }

  // ---------- Metrô e caverna ----------
  buildMetro() {
    const Y = METRO_Y, { x: cx, z: cz } = METRO_C;
    const g = new THREE.Group(); g.visible = false; this.scene.add(g); this.groups.metro = g;
    const C = [], T = [], Mt = [], Gl = [], Rk = [], Wd = [], Tl = []; const TW = [0.95, 0.95, 0.92];
    const rng = new RNG(808);
    const floor = (x, z, hx, hz, y = Y) => { this.col.add({ x, z, hx, hz, y0: y - 3, y1: y, kind: 'ground' }); };
    // plataforma: x de cx-30 a cx+30, z de cz-4 a cz+4; trilhos ao sul (z cz+4..cz+10) 1.2 m abaixo
    floor(cx, cz, 30, 4); C.push(box(60, 0.4, 8, cx, Y - 0.4, cz, 0, [0.6, 0.58, 0.55], 0.5));
    floor(cx, cz + 7, 30, 3, Y - 1.2); C.push(box(60, 0.3, 6, cx, Y - 1.5, cz + 7, 0, [0.35, 0.32, 0.3], 0.5));
    for (const dz of [5.5, 8.5]) Mt.push(box(60, 0.15, 0.15, cx, Y - 1.2, cz + dz, 0, [0.5, 0.45, 0.4], 1));
    for (let x = -29; x <= 29; x += 1.2) Wd.push(box(0.25, 0.1, 4.6, cx + x, Y - 1.25, cz + 7, 0, [0.3, 0.22, 0.16], 1));
    Gl.push(box(60, 0.05, 0.25, cx, Y - 0.02, cz + 3.8, 0, [2.6, 2.2, 0.3], 1));
    // paredes e teto da estação
    Tl.push(box(62, 6.5, 0.5, cx, Y - 1.5, cz - 4.25, 0, TW, 0.8)); this.wall(cx, cz - 4.25, 31, 0.25, Y - 2, Y + 6);
    Tl.push(box(62, 7.5, 0.5, cx, Y - 1.5, cz + 10.25, 0, TW, 0.8)); this.wall(cx, cz + 10.25, 31, 0.25, Y - 2, Y + 6);
    C.push(box(62, 0.4, 15, cx, Y + 5, cz + 3, 0, [0.55, 0.53, 0.5], 0.5));
    Tl.push(box(0.5, 7.5, 15, cx - 30.25, Y - 1.5, cz + 3, 0, TW, 0.8)); this.wall(cx - 30.25, cz + 3, 0.25, 7.5, Y - 2, Y + 6);
    for (let x = -24; x <= 24; x += 8) { Tl.push(box(0.8, 5, 0.8, cx + x, Y, cz - 1, 0, TW, 0.8)); this.wall(cx + x, cz - 1, 0.4, 0.4, Y - 1, Y + 5); }
    for (let x = -26; x <= 26; x += 6.5) { Gl.push(box(2.2, 0.08, 0.3, cx + x, Y + 4.7, cz + 1, 0, rng.chance(0.3) ? [0.3, 0.3, 0.3] : [3.2, 3.0, 2.6], 1)); }
    // escada de saída (oeste) até a superfície
    for (let i = 0; i < 10; i++) { const x = cx - 22 - i * 0.35; C.push(box(0.36, 0.22 * (i + 1), 3, x, Y, cz - 2, 0, [0.62, 0.6, 0.56], 0.5)); this.col.add({ x, z: cz - 2, hx: 0.18, hz: 1.5, y0: Y - 1, y1: Y + 0.22 * (i + 1), kind: 'ground' }); }
    // corredor da escada de saída com paredes inteiras, patamar e porta com placa SAÍDA
    Tl.push(box(8.6, 6.5, 0.3, cx - 25.95, Y - 0.2, cz - 0.35, 0, TW, 0.8)); this.wall(cx - 25.95, cz - 0.35, 4.3, 0.15, Y - 1, Y + 6);
    C.push(box(4.6, 0.3, 3.0, cx - 27.95, Y + 1.9, cz - 2, 0, [0.62, 0.6, 0.56], 0.5)); this.col.add({ x: cx - 27.95, z: cz - 2, hx: 2.3, hz: 1.5, y0: Y - 1, y1: Y + 2.2, kind: 'ground' });
    C.push(box(4.6, 2.2, 3.0, cx - 27.95, Y, cz - 2, 0, [0.66, 0.64, 0.6], 0.5)); // base do patamar
    Mt.push(box(0.06, 2.5, 2.2, cx - 29.98, Y + 2.2, cz - 2, 0, [0.04, 0.04, 0.05], 1)); C.push(box(0.15, 0.15, 2.5, cx - 29.95, Y + 4.7, cz - 2, 0, [0.6, 0.6, 0.58], 0.5));
    Gl.push(box(0.05, 0.35, 1.5, cx - 29.95, Y + 4.9, cz - 2, 0, [0.2, 1.6, 0.5], 1));
    for (let i = 0; i < 10; i++) Gl.push(box(0.04, 0.02, 3, cx - 22 - i * 0.35 - 0.17, Y + 0.22 * (i + 1) - 0.01, cz - 2, 0, [1.4, 1.1, 0.2], 1)); // faixa amarela nos degraus
    // fim leste da plataforma fechado por uma parede inteira (antes era só invisível) e a viga em cima do túnel
    Tl.push(box(0.5, 6.8, 8, cx + 30.25, Y - 1.5, cz - 0.25, 0, TW, 0.8));
    C.push(box(0.5, 0.9, 6.6, cx + 30.25, Y + 4.3, cz + 7, 0, [0.55, 0.53, 0.5], 0.5));
    // vagão abandonado nos trilhos
    this.buildTrain(cx + 8, cz + 5.8, Y, { Mt, Gl, C, Wd, rng, g });
    // túnel para leste (x de cx+30 a cx+110) com piso de trilho
    floor(cx + 70, cz + 7, 40, 3, Y - 1.2); C.push(box(80, 0.3, 6, cx + 70, Y - 1.5, cz + 7, 0, [0.33, 0.3, 0.28], 0.5));
    for (let x = 31; x <= 109; x += 1.2) Wd.push(box(0.25, 0.1, 4.6, cx + x, Y - 1.25, cz + 7, 0, [0.3, 0.22, 0.16], 1));
    for (const dz of [5.5, 8.5]) Mt.push(box(80, 0.15, 0.15, cx + 70, Y - 1.2, cz + dz, 0, [0.5, 0.45, 0.4], 1));
    Tl.push(box(80, 6, 0.5, cx + 70, Y - 1.2, cz + 3.75, 0, [0.62, 0.62, 0.6], 0.8)); this.wall(cx + 70, cz + 3.75, 40, 0.25, Y - 2, Y + 6);
    Tl.push(box(80, 6, 0.5, cx + 70, Y - 1.2, cz + 10.25, 0, [0.62, 0.62, 0.6], 0.8)); this.wall(cx + 70, cz + 10.25, 40, 0.25, Y - 2, Y + 6);
    C.push(box(80, 0.4, 7, cx + 70, Y + 4.4, cz + 7, 0, [0.35, 0.33, 0.3], 0.5));
    this.wall(cx + 30.2, cz + 0, 0.25, 3.7, Y - 2, Y + 6); // fecha a plataforma ao leste
    for (let x = 34; x < 108; x += 9) Gl.push(box(0.3, 0.3, 0.3, cx + x, Y + 3.6, cz + 4.1, 0, rng.chance(0.4) ? [3, 0.6, 0.3] : [0.3, 0.3, 0.3], 1));
    // caverna natural no fim do túnel (centro cx+128, cz+7)
    const kx = cx + 128, kz = cz + 7, KR = 17, KY = Y - 1.2;
    floor(kx, kz, KR + 2, KR + 2, KY);
    Rk.push(cyl(KR + 2, KR + 2, 0.4, 24, kx, KY - 0.4, kz, [0.42, 0.38, 0.33], 0.25));
    for (let k = 0; k < 34; k++) {
      const a = (k / 34) * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.22) continue; // entrada oeste
      const r = KR + rng.range(-1, 1.5), x = kx + Math.cos(a) * r, z = kz + Math.sin(a) * r, s = rng.range(2.6, 4.2);
      Rk.push(sphere(s, x, KY + rng.range(0, 3), z, [0.5, 0.45, 0.38], { ico: true, detail: 1, jitter: 0.3, seed: k, sy: rng.range(1.3, 2.2) }));
      this.col.add({ x, z, hx: s * 0.7, hz: s * 0.7, rot: a, y0: KY - 1, y1: KY + 8, kind: 'wall' });
    }
    Rk.push(sphere(KR + 3, kx, KY - 2, kz, [0.42, 0.38, 0.33], { half: true, ws: 20, hs: 8, sy: 0.55 }));
    for (let k = 0; k < 12; k++) { const a = rng.range(0, 6.28), r = rng.range(3, KR - 4); Rk.push(cyl(0.05, rng.range(0.3, 0.7), rng.range(1, 2.5), 6, kx + Math.cos(a) * r, KY + 7.5 - 2, kz + Math.sin(a) * r, [0.45, 0.4, 0.35], 0.5, { rx: Math.PI })); }
    for (let k = 0; k < 8; k++) { const a = rng.range(0, 6.28), r = rng.range(4, KR - 3); Gl.push(sphere(rng.range(0.15, 0.4), kx + Math.cos(a) * r, KY + 0.1, kz + Math.sin(a) * r, [0.2, 1.8, 1.6], { ico: true, detail: 0 })); }
    // acampamento escondido na caverna: fogueira, colchões, caixas
    Wd.push(box(1, 0.2, 1, kx, KY, kz, 0.4, [0.3, 0.2, 0.12], 1));
    Gl.push(sphere(0.35, kx, KY + 0.25, kz, [4, 1.6, 0.4], { ws: 8, hs: 6, sy: 1.6 }));
    const fire = new THREE.PointLight(0xff8a3a, 30, 26, 1.5); fire.position.set(kx, KY + 1.2, kz); g.add(fire); this.lights.push(fire); this.caveFire = fire;
    for (const [dx, dz, r] of [[-4, 3, 0.3], [3, 4.5, -0.6], [4.5, -3, 1.2]]) Wd.push(box(1.8, 0.2, 0.9, kx + dx, KY, kz + dz, r, [0.5, 0.45, 0.38], 1));
    Wd.push(box(0.9, 0.7, 0.7, kx - 6, KY, kz - 5, 0.2, [0.55, 0.42, 0.26], 1)); this.col.add({ x: kx - 6, z: kz - 5, hx: 0.5, hz: 0.4, y0: KY - 1, y1: KY + 0.7, kind: 'furn' });
    this.addContainer({ id: 'caverna1', type: 'suprimento', name: 'Suprimentos dos refugiados', x: kx - 5.5, y: KY, z: kz - 4.4, tier: 2, level: 'metro' });
    this.addContainer({ id: 'metro1', type: 'mochila', name: 'Mochila esquecida', x: cx - 10, y: Y, z: cz - 3, tier: 1, level: 'metro' });
    this.addContainer({ id: 'metro2', type: 'corpo', name: 'Corpo de um passageiro', x: cx + 60, y: Y - 1.2, z: cz + 6, tier: 2, level: 'metro', soldier: true });
    const amb = new THREE.PointLight(0x9fb8ff, 8, 40, 1.2); amb.position.set(cx, Y + 4, cz + 1); g.add(amb); this.lights.push(amb);
    const amb2 = new THREE.PointLight(0xff6a40, 5, 30, 1.2); amb2.position.set(cx + 70, Y + 3, cz + 7); g.add(amb2); this.lights.push(amb2);
    this.mesh(C, this.M.concrete, g); this.mesh(Tl, this.M.tile, g); this.mesh(Mt, this.M.metal, g); this.mesh(Wd, this.M.wood, g); this.mesh(Rk, this.M.dirt, g); this.mesh(Gl, this.M.glow, g, false);
    this.metroSpawns = [{ species: ['rastejador', 'rastejador', 'rastejador'], x: cx + 75, z: cz + 7, y: Y - 1.2 }, { species: ['cuspidor'], x: cx + 50, z: cz + 7, y: Y - 1.2 }];
    this.caveNpcs = [{ id: 'tuca', x: kx - 3, y: KY, z: kz + 2.5, rot: 2.2, sitting: true }, { id: 'nilza', x: kx + 3, y: KY, z: kz - 1, rot: -1.5 }];
    this.metroExit = { x: cx - 28.5, y: Y + 2.2, z: cz - 2 };
  }
  // Vagão do metrô descarrilado, encostado na plataforma: amassado, vidros quebrados, porta caída,
  // frente esmagada, buraco no teto. Dá para entrar pelas portas abertas do lado da plataforma.
  buildTrain(TX, TZ, Y, A) {
    const { Mt, Gl, Wd, rng, g } = A; const Pl = [], Fb = [], Bd = [];
    const L = 18, HW = 1.5, H = 2.35, x0 = TX - L / 2, x1 = TX + L / 2;
    const BODY = [0.5, 0.52, 0.53], DIRTY = [0.3, 0.27, 0.23], STRIPE = [0.75, 0.32, 0.08], DARKG = [0.05, 0.07, 0.09], RUB = [0.06, 0.06, 0.06], FLOOR = [0.22, 0.22, 0.23], IN = [0.56, 0.55, 0.5], SEAT = [0.12, 0.25, 0.48];
    const wall = (x, z, hx, hz, y0, y1, kind = 'wall') => this.col.add({ x, z, hx, hz, y0, y1, kind });
    // piso (mesmo nível da plataforma), chassi, truques com rodas (um saiu do trilho)
    Bd.push(box(L, 0.22, HW * 2, TX, Y - 0.22, TZ, 0, FLOOR, 0.5)); wall(TX, TZ, L / 2, 1.8, Y - 1, Y, 'ground');
    Mt.push(box(L - 2, 0.7, HW * 2 - 0.4, TX, Y - 0.92, TZ + 0.1, 0, [0.15, 0.15, 0.16], 0.5));
    for (const [bx, rot, dz] of [[TX - 6, 0, 1.2], [TX + 6, 0.22, 0.6]]) { Mt.push(box(2.6, 0.35, 2.4, bx, Y - 1.05, TZ + dz, rot, [0.12, 0.12, 0.13], 0.5));
      for (const ox of [-0.9, 0.9]) for (const oz of [-1.1, 1.1]) Mt.push(cyl(0.42, 0.42, 0.12, 14, bx + ox * Math.cos(rot), Y - 0.8, TZ + dz + oz + ox * Math.sin(rot) * 0.3, [0.2, 0.19, 0.18], 0.5, { rx: Math.PI / 2 })); }
    // laterais: saia, faixa laranja, janelas, colunas, portas (lado da plataforma abertas; do outro lado fechadas)
    const doors = [-5.6, 0, 5.6], DW = 1.3; const winH0 = Y + 0.95, winH1 = Y + 1.95;
    for (const sd of [-1, 1]) {
      const z = TZ + sd * HW; const platform = sd < 0;
      Bd.push(box(L, 0.95, 0.06, TX, Y, z, 0, BODY, 0.5)); // parte de baixo
      Bd.push(box(L, 0.4, 0.07, TX, Y + 1.95, z, 0, BODY, 0.5)); // acima das janelas
      Bd.push(box(L, 0.14, 0.075, TX, Y + 0.95, z, 0, STRIPE, 0.5)); // faixa
      Pl.push(box(L, 0.08, 0.08, TX, Y + 0.02, z + sd * 0.01, 0, RUB, 1)); // borracha
      // colunas entre janelas e janelas (algumas quebradas)
      const seg = [x0, ...doors.flatMap((d) => [TX + d - DW / 2, TX + d + DW / 2]), x1];
      for (let k = 0; k < seg.length; k += 2) { const a = seg[k], b = seg[k + 1]; const n = Math.max(1, Math.round((b - a) / 1.6));
        for (let w = 0; w < n; w++) { const wa = a + (b - a) * w / n, wb = a + (b - a) * (w + 1) / n; Bd.push(box(0.14, winH1 - winH0, 0.07, wa + 0.07, winH0, z, 0, BODY, 0.5));
          const broken = rng.chance(platform ? 0.55 : 0.4);
          if (!broken) Pl.push(box(wb - wa - 0.14, winH1 - winH0, 0.02, (wa + wb) / 2, winH0, z, 0, DARKG, 1));
          else for (let q = 0; q < 3; q++) { const sx = rng.range(wa + 0.15, wb - 0.15); Pl.push(cone(rng.range(0.05, 0.14), rng.range(0.12, 0.35), 3, sx, q % 2 ? winH1 - 0.02 : winH0, z, DARKG, { rx: q % 2 ? Math.PI : 0, sz: 0.15 })); } }
        Bd.push(box(0.14, winH1 - winH0, 0.07, b - 0.07, winH0, z, 0, BODY, 0.5));
        wall((a + b) / 2, z, (b - a) / 2, 0.08, Y - 0.5, Y + H); }
      for (const d of doors) { const dx = TX + d;
        Bd.push(box(DW + 0.1, 0.35, 0.07, dx, Y + 2.0, z, 0, BODY, 0.5)); // em cima da porta
        if (!platform) { for (const o of [-1, 1]) { Bd.push(box(DW / 2, 1.98, 0.05, dx + o * DW / 4, Y, z, 0, BODY.map((v) => v * 0.95), 0.5)); Pl.push(box(DW / 2 - 0.2, 0.7, 0.02, dx + o * DW / 4, Y + 1.0, z + 0.01, 0, DARKG, 1)); }
          wall(dx, z, DW / 2, 0.08, Y - 0.5, Y + H); }
        else { // portas abertas, uma folha caída no chão da plataforma
          if (d === 0) { const f = box(DW / 2, 0.05, 1.98, 0, 0, 0, 0, BODY, 0.5); xform(f, dx + 0.3, Y + 0.02, z - 1.25, 0, 0.35, 0.04); Bd.push(f); }
          else for (const o of [-1, 1]) Bd.push(box(DW / 2, 1.98, 0.05, dx + o * (DW * 0.75 + 0.05), Y, z + 0.06, 0, BODY.map((v) => v * 0.95), 0.5)); } }
      // sujeira, ferrugem e marcas de queimado por fora
      for (let k = 0; k < 16; k++) { const px = TX + rng.range(-8.5, 8.5); Pl.push(box(rng.range(0.6, 2.4), rng.range(0.25, 0.85), 0.02, px, Y + rng.range(0.0, 0.95), z + sd * 0.06, 0, k % 3 ? DIRTY : [0.08, 0.07, 0.06], 1)); } // sujeira e queimado
      for (let k = 0; k < 14; k++) { const px = TX + rng.range(-8.6, 8.6); Pl.push(box(rng.range(0.04, 0.12), rng.range(0.4, 1.1), 0.02, px, Y + 0.95 - rng.range(0.3, 0.9), z + sd * 0.065, 0, [0.36, 0.17, 0.07], 1)); } // escorrido de ferrugem
      for (let k = 0; k < 3; k++) { const px = TX + rng.range(-7, 7), c = rng.pick([[0.7, 0.1, 0.5], [0.1, 0.5, 0.7], [0.9, 0.75, 0.1], [0.1, 0.6, 0.2]]); for (let q = 0; q < 5; q++) Pl.push(box(rng.range(0.15, 0.5), rng.range(0.08, 0.3), 0.02, px + q * 0.28 + rng.range(-0.1, 0.1), Y + 0.15 + rng.range(0, 0.5), z + sd * 0.07, rng.range(-0.3, 0.3), c, 1, { rz: rng.range(-0.5, 0.5) })); } // pichação
    }
    // lado de fora amassado (painel torto) e um rombo
    { const f = box(2.4, 0.9, 0.06, 0, 0, 0, 0, BODY.map((v) => v * 0.85), 0.5); xform(f, TX - 2.6, Y + 0.05, TZ + HW + 0.18, 0.35, 0.12, 0); Bd.push(f); }
    // teto (com buraco perto da frente) e a câmera parando nele
    for (const [a, b] of [[x0, TX + 3.2], [TX + 5.4, x1]]) { Bd.push(box(b - a, 0.14, HW * 2 + 0.1, (a + b) / 2, Y + H, TZ, 0, BODY, 0.5)); Bd.push(box(b - a, 0.05, HW * 2 - 0.1, (a + b) / 2, Y + H - 0.05, TZ, 0, IN, 0.5));
      this.col.add({ x: (a + b) / 2, z: TZ, hx: (b - a) / 2, hz: HW, y0: Y + H - 0.1, y1: Y + H + 0.3, kind: 'ceil', walk: false }); }
    { const f = box(1.9, 0.05, 1.4, 0, 0, 0, 0, IN, 0.5); xform(f, TX + 4.3, Y + 1.55, TZ - 0.3, 0.75, 0.3, 0.2); Bd.push(f); } // placa do forro pendurada
    for (let k = 0; k < 4; k++) Pl.push(cyl(0.012, 0.012, rng.range(0.5, 1.1), 4, TX + 4.0 + k * 0.3, Y + H - 0.9, TZ + rng.range(-0.8, 0.8), RUB, 1)); // fios soltos
    // fundo (traseira) inteiro e frente esmagada
    Bd.push(box(0.1, H, HW * 2, x0, Y, TZ, 0, BODY, 0.5)); Pl.push(box(0.03, 0.8, 0.7, x0 + 0.06, Y + 1.0, TZ, 0, DARKG, 1)); wall(x0, TZ, 0.1, HW, Y - 0.5, Y + H);
    { const f = box(0.12, H, HW * 2, 0, 0, 0, 0, BODY.map((v) => v * 0.8), 0.5); xform(f, x1 - 1.3, Y, TZ, 0, 0.32, 0.12); Bd.push(f);
      const r2 = box(1.6, 0.14, HW * 2, 0, 0, 0, 0, BODY.map((v) => v * 0.8), 0.5); xform(r2, x1 - 0.7, Y + H - 0.5, TZ, 0, 0, -0.5); Bd.push(r2);
      wall(x1 - 1.3, TZ, 0.35, HW, Y - 0.5, Y + H); }
    for (let k = 0; k < 6; k++) Bd.push(box(rng.range(0.3, 0.9), rng.range(0.05, 0.3), rng.range(0.3, 0.8), x1 - 0.4 + rng.range(-0.6, 0.8), Y - 1.2, TZ + rng.range(-1.4, 1.6), rng.range(0, 3), [0.35, 0.36, 0.37], 0.5)); // destroços nos trilhos
    // ---- interior ----
    for (const sd of [-1, 1]) { const z = TZ + sd * (HW - 0.06); const cuts = sd < 0 ? doors.map((d) => [TX + d - DW / 2, TX + d + DW / 2]) : [];
      let a = x0 + 0.1; for (const [c0, c1] of [...cuts, [x1 - 0.1, x1]]) { if (c0 > a) Bd.push(box(c0 - a, H - 0.12, 0.02, (a + c0) / 2, Y, z, 0, IN.map((v) => v * 0.92), 0.5)); a = c1; }
      for (const [c0, c1] of cuts) Bd.push(box(c1 - c0, H - 2.0 - 0.12, 0.02, (c0 + c1) / 2, Y + 2.0, z, 0, IN.map((v) => v * 0.92), 0.5)); }
    for (let k = 0; k < 16; k++) { const sd = rng.chance(0.5) ? 1 : -1; Pl.push(box(rng.range(0.3, 1.4), rng.range(0.2, 1.2), 0.01, TX + rng.range(-8.6, 8.6), Y + rng.range(0.4, 1.4), TZ + sd * (HW - 0.08), 0, rng.pick([[0.2, 0.18, 0.15], [0.1, 0.09, 0.08], [0.3, 0.22, 0.14]]), 1)); } // manchas nas paredes de dentro
    for (let k = 0; k < 5; k++) Pl.push(box(rng.range(0.6, 1.6), 0.01, rng.range(0.6, 1.5), TX + rng.range(-8, 7), Y + H - 0.09, TZ + rng.range(-0.6, 0.6), rng.range(0, 3), [0.12, 0.1, 0.08], 1)); // teto queimado
    // bancos azuis ao longo das paredes (entre as portas)
    const runs = [[x0 + 0.3, TX - 6.4], [TX - 4.8, TX - 0.8], [TX + 0.8, TX + 4.8], [TX + 6.4, x1 - 1.6]];
    for (const [a, b] of runs) for (const sd of [-1, 1]) { const z = TZ + sd * (HW - 0.32); if (rng.chance(0.15)) continue;
      Fb.push(box(b - a, 0.1, 0.45, (a + b) / 2, Y + 0.42, z, 0, SEAT.map((v) => v * rng.range(0.7, 1.05)), 0.8)); Fb.push(box(b - a, 0.5, 0.08, (a + b) / 2, Y + 0.5, z + sd * 0.2, 0, SEAT, 0.8));
      Mt.push(box(b - a, 0.42, 0.4, (a + b) / 2, Y, z, 0, [0.3, 0.3, 0.32], 0.5)); wall((a + b) / 2, z, (b - a) / 2, 0.22, Y - 0.2, Y + 0.48, 'furn'); }
    // barras de segurar (verticais e no teto), algumas tortas
    for (const d of doors) for (const o of [-0.4, 0.4]) { const bent = rng.chance(0.25); const c = cyl(0.025, 0.025, H, 8, 0, 0, 0, [0.7, 0.72, 0.75], 0.5); xform(c, TX + d + o, Y, TZ + 0.15, bent ? 0.25 : 0, 0, bent ? 0.2 : 0); Mt.push(c); }
    for (const o of [-0.55, 0.55]) Mt.push(cyl(0.02, 0.02, L - 1.6, 8, TX - 0.6, Y + 2.05, TZ + o, [0.7, 0.72, 0.75], 0.5, { rz: Math.PI / 2 }));
    for (let k = 0; k < 14; k++) { const x = x0 + 1.2 + k * 1.15; if (x > TX + 3 && x < TX + 5.6) continue; for (const o of [-0.55, 0.55]) if (rng.chance(0.7)) { const sw = rng.range(-0.15, 0.15); const st = cyl(0.008, 0.008, 0.22, 4, x, Y + 1.82, TZ + o, [0.85, 0.85, 0.82], 1, { rz: sw }); Pl.push(st); Pl.push(cyl(0.05, 0.05, 0.02, 10, x + sw * 0.2, Y + 1.78, TZ + o, [0.85, 0.82, 0.7], 1, { rx: Math.PI / 2 })); } } // alças
    // luzes do teto: algumas acesas fracas, outras apagadas/quebradas
    for (let k = 0; k < 6; k++) { const x = x0 + 1.8 + k * 2.6; if (x > TX + 2.8 && x < TX + 5.8) continue; Gl.push(box(1.6, 0.04, 0.22, x, Y + H - 0.1, TZ, 0, rng.chance(0.4) ? [2.2, 2.1, 1.8] : [0.18, 0.18, 0.18], 1)); }
    const lamp = new THREE.PointLight(0xdfe8ff, 2.5, 14, 1.6); lamp.position.set(TX - 3, Y + 2.0, TZ); g.add(lamp); this.lights.push(lamp);
    // mapa da linha e propagandas nas paredes internas
    for (const [x, sd, col] of [[TX - 2.8, 1, [0.85, 0.85, 0.8]], [TX + 2.8, 1, [0.7, 0.2, 0.15]], [TX - 8, -1, [0.2, 0.4, 0.7]]]) { Pl.push(box(1.4, 0.32, 0.02, x, Y + 1.98 - 0.36, TZ + sd * (HW - 0.09), 0, col, 1)); for (let q = 0; q < 6; q++) Pl.push(box(0.14, 0.03, 0.025, x - 0.5 + q * 0.2, Y + 1.78, TZ + sd * (HW - 0.09), 0, [0.1, 0.1, 0.1], 1)); }
    // lixo, jornais, mala, vidro quebrado e uma mancha escura
    for (let k = 0; k < 22; k++) { const x = TX + rng.range(-8.4, 7), z = TZ + rng.range(-1, 1); Pl.push(box(rng.range(0.15, 0.4), 0.01, rng.range(0.1, 0.3), x, Y + 0.005, z, rng.range(0, 3), rng.pick([[0.82, 0.8, 0.74], [0.6, 0.58, 0.5], [0.3, 0.4, 0.6], [0.7, 0.2, 0.15]]), 1)); }
    for (let k = 0; k < 18; k++) Pl.push(cone(rng.range(0.03, 0.08), 0.015, 3, TX + rng.range(-8.5, 8), Y + 0.003, TZ + rng.range(-1.3, 1.3), DARKG, { ry: rng.range(0, 3) }));
    Wd.push(box(0.55, 0.38, 0.22, TX - 3.6, Y, TZ + 0.5, 0.6, [0.32, 0.2, 0.12], 0.5)); Pl.push(box(1.2, 0.006, 0.8, TX + 1.6, Y + 0.004, TZ + 0.3, 0.3, [0.12, 0.05, 0.04], 1));
    this.col.add({ x: TX - 3.6, z: TZ + 0.5, hx: 0.3, hz: 0.15, rot: 0.6, y0: Y, y1: Y + 0.38, kind: 'furn' });
    const steel = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.35 }); // aço inox do vagão, liso
    this.mesh(Bd, steel, g); this.mesh(Pl, this.M.plain, g); this.mesh(Fb, this.M.fabric, g);
    // coisas para revistar dentro do vagão
    this.addContainer({ id: 'trem1', type: 'mochila', name: 'Mochila no banco', x: TX - 7.4, y: Y + 0.5, z: TZ + 1.1, tier: 2, level: 'metro' });
    this.addContainer({ id: 'trem2', type: 'corpo', name: 'Passageiro', x: TX + 2.2, y: Y, z: TZ - 0.4, tier: 2, level: 'metro' });
    this.addContainer({ id: 'trem3', type: 'mochila', name: 'Mala abandonada', x: TX - 3.6, y: Y + 0.38, z: TZ + 0.5, tier: 1, level: 'metro' });
    this.addContainer({ id: 'trem4', type: 'corpo', name: 'Condutor', x: x1 - 2.4, y: Y, z: TZ + 0.6, tier: 3, level: 'metro', soldier: true });
  }
  linkStation(st) {
    // st: posição do acesso ao metrô na superfície
    this.portals.push({ id: 'metro_sair', level: 'metro', x: this.metroExit.x, y: this.metroExit.y, z: this.metroExit.z, r: 2.2, label: 'Subir para a rua', to: { level: null, x: st.x, y: -3.3, z: st.z - 3.2, yaw: Math.PI, keepY: true } }); // aparece no pé da escada da rua
    this.portals.push({ id: 'metro_entrar', level: null, x: st.x, y: -3.35, z: st.z - 3.9, r: 2.4, label: 'Entrar no metrô', to: { level: 'metro', x: this.metroExit.x + 9, y: METRO_Y, z: this.metroExit.z, yaw: -Math.PI / 2 } });
  }

  // ---------- Caverna da Serra do Vigia: salões ligados por túneis, cristais, lago subterrâneo e uma cápsula alienígena ----------
  buildCave() {
    const Y = CAVE_Y, { x: cx, z: cz } = CAVE_C;
    const g = new THREE.Group(); g.visible = false; this.scene.add(g); this.groups.caverna = g;
    const R = [], D = [], Gl = [], Wt = [], Al = [];
    const rng = new RNG(2718);
    const RC = () => [0.36 + rng.range(-0.04, 0.04), 0.33 + rng.range(-0.04, 0.04), 0.3 + rng.range(-0.03, 0.03)];
    const floorBox = (x, z, hx, hz, rot = 0) => this.col.add({ x, z, hx, hz, rot, y0: Y - 3, y1: Y, kind: 'ground' });
    const halls = [
      { x: cx, z: cz, r: 9, name: 'entrada' },
      { x: cx + 30, z: cz - 6, r: 12, name: 'cristais' },
      { x: cx + 62, z: cz + 10, r: 15, name: 'lago' },
      { x: cx + 96, z: cz - 2, r: 12, name: 'capsula' },
    ];
    const links = [[0, 1], [1, 2], [2, 3]];
    const angTo = (a, b) => Math.atan2(b.z - a.z, b.x - a.x);
    const gapAngles = halls.map(() => []);
    for (const [a, b] of links) { gapAngles[a].push(angTo(halls[a], halls[b])); gapAngles[b].push(angTo(halls[b], halls[a])); }
    gapAngles[0].push(Math.PI); // saída para a superfície (oeste)
    const nearGap = (k, a) => gapAngles[k].some((ga) => Math.abs(Math.atan2(Math.sin(a - ga), Math.cos(a - ga))) < 0.3);
    halls.forEach((h, k) => {
      floorBox(h.x, h.z, h.r + 1.5, h.r + 1.5);
      D.push(cyl(h.r + 2, h.r + 2.4, 0.5, 26, h.x, Y - 0.5, h.z, [0.3, 0.27, 0.24], 0.25));
      const n = Math.round(h.r * 2.2);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2; if (nearGap(k, a)) continue;
        const rr = h.r + rng.range(-0.5, 1.2), x = h.x + Math.cos(a) * rr, z = h.z + Math.sin(a) * rr, s = rng.range(2.4, 3.8);
        R.push(sphere(s, x, Y + rng.range(-0.5, 2.5), z, RC(), { ico: true, detail: 1, jitter: 0.32, seed: k * 100 + i, sy: rng.range(1.4, 2.4) }));
        this.col.add({ x, z, hx: s * 0.75, hz: s * 0.75, rot: a, y0: Y - 1, y1: Y + 9, kind: 'wall' });
      }
      R.push(sphere(h.r + 3.5, h.x, Y - 1.5, h.z, [0.3, 0.27, 0.24], { half: true, ws: 22, hs: 9, sy: 0.6 }));
      for (let i = 0; i < Math.round(h.r); i++) { const a = rng.range(0, 6.28), r2 = rng.range(1, h.r - 2); R.push(cone(rng.range(0.15, 0.5), rng.range(0.8, 2.6), 6, h.x + Math.cos(a) * r2, Y + 0.6 * (h.r + 3.5) - 1.5 - Math.pow(r2 / (h.r + 3.5), 2) * 0.6 * (h.r + 3.5) * 0.5, h.z + Math.sin(a) * r2, RC(), { rx: Math.PI })); }
      for (let i = 0; i < Math.round(h.r * 0.6); i++) { const a = rng.range(0, 6.28), r2 = rng.range(2, h.r - 2.5), s = rng.range(0.4, 1.1); R.push(cone(s * 0.5, s * 2.2, 6, h.x + Math.cos(a) * r2, Y, h.z + Math.sin(a) * r2, RC(), {})); this.col.add({ x: h.x + Math.cos(a) * r2, z: h.z + Math.sin(a) * r2, hx: s * 0.35, hz: s * 0.35, y0: Y - 1, y1: Y + s * 2, kind: 'furn' }); }
    });
    // túneis entre os salões
    for (const [a, b] of links) {
      const A = halls[a], B = halls[b]; const ang = angTo(A, B); const dx = Math.cos(ang), dz = Math.sin(ang);
      const sx = A.x + dx * (A.r - 1), sz = A.z + dz * (A.r - 1), ex = B.x - dx * (B.r - 1), ez = B.z - dz * (B.r - 1);
      const L = Math.hypot(ex - sx, ez - sz), mx = (sx + ex) / 2, mz = (sz + ez) / 2, rot = -ang;
      floorBox(mx, mz, L / 2 + 1, 2.6, rot);
      D.push(box(L + 2, 0.5, 5.4, mx, Y - 0.5, mz, -ang + Math.PI / 2 - Math.PI / 2, [0.28, 0.25, 0.22], 0.25));
      R.push(box(L + 2, 0.8, 6.5, mx, Y + 4.6, mz, -ang, [0.26, 0.24, 0.21], 0.25));
      for (const sd of [-1, 1]) {
        const px = -dz * sd, pz = dx * sd;
        this.col.add({ x: mx + px * 2.9, z: mz + pz * 2.9, hx: L / 2 + 0.5, hz: 0.4, rot, y0: Y - 1, y1: Y + 6, kind: 'wall' });
        for (let t = 0; t <= L; t += rng.range(2.2, 3.2)) { const x = sx + dx * t + px * rng.range(3.2, 3.8), z = sz + dz * t + pz * rng.range(3.2, 3.8), s = rng.range(1.6, 2.6); R.push(sphere(s, x, Y + rng.range(0, 2), z, RC(), { ico: true, detail: 1, jitter: 0.3, seed: t * 13 + sd, sy: rng.range(1.3, 2) })); }
      }
      this.lights.push(this.addLight(g, 0xff9a55, 4, 14, mx, Y + 3.5, mz));
    }
    // salão de entrada: luz do dia vindo da abertura, tochas e caixas de exploradores
    const H0 = halls[0];
    this.col.add({ x: H0.x - 11, z: H0.z, hx: 0.5, hz: 3.5, y0: Y - 1, y1: Y + 8, kind: 'wall' }); R.push(sphere(4, H0.x - 13, Y + 1, H0.z, RC(), { ico: true, detail: 1, jitter: 0.3, seed: 999, sy: 1.6 }));
    this.addLight(g, 0xbfd4ff, 14, 22, H0.x - 8, Y + 4, H0.z);
    D.push(box(1.0, 0.7, 0.7, H0.x + 3, Y, H0.z + 5, 0.3, [0.5, 0.38, 0.24], 1));
    this.addContainer({ id: 'serra1', type: 'mochila', name: 'Mochila de um alpinista', x: H0.x + 2, y: Y, z: H0.z - 5, tier: 2, level: 'caverna' });
    // salão dos cristais
    const H1 = halls[1];
    for (let i = 0; i < 26; i++) { const a = rng.range(0, 6.28), r2 = rng.range(2, H1.r - 1.5), s = rng.range(0.4, 1.4); Gl.push(cone(s * 0.35, s * 2.4, 5, H1.x + Math.cos(a) * r2, Y - 0.1, H1.z + Math.sin(a) * r2, rng.chance(0.75) ? [0.35, 1.8, 2.6] : [1.9, 0.5, 2.6], { rx: rng.range(-0.4, 0.4), rz: rng.range(-0.4, 0.4) })); }
    this.addLight(g, 0x55ccff, 26, 26, H1.x, Y + 2.5, H1.z); this.addLight(g, 0xb060ff, 10, 18, H1.x + 6, Y + 1.5, H1.z + 4);
    this.addContainer({ id: 'serra2', type: 'cofre', name: 'Cofre de mineradores', x: H1.x - 7, y: Y, z: H1.z + 5, tier: 3, level: 'caverna', rot: 0.6 });
    // lago subterrâneo
    const H2 = halls[2];
    const wg = new THREE.CircleGeometry(H2.r * 0.62, 40); wg.rotateX(-Math.PI / 2); wg.translate(H2.x + 3, Y + 0.03, H2.z + 2);
    const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: 0x0b3640, roughness: 0.05, metalness: 0.3, emissive: 0x05252c, emissiveIntensity: 1, transparent: true, opacity: 0.88 })); g.add(water);
    this.col.add({ x: H2.x + 3, z: H2.z + 2, hx: H2.r * 0.44, hz: H2.r * 0.44, y0: Y - 1, y1: Y + 1.2, kind: 'wall', noRay: true });
    this.addLight(g, 0x40d0c0, 16, 30, H2.x + 3, Y + 3, H2.z + 2);
    for (let i = 0; i < 6; i++) { const a = rng.range(0, 6.28), r2 = H2.r * 0.66; Gl.push(sphere(rng.range(0.12, 0.25), H2.x + 3 + Math.cos(a) * r2, Y + 0.1, H2.z + 2 + Math.sin(a) * r2, [0.3, 2, 1.6], { ico: true, detail: 0 })); }
    this.addContainer({ id: 'fenix1', type: 'caixa_militar', name: 'Destroços com o motor da Fênix', x: H2.x + 3 - H2.r * 0.62 - 2.2, y: Y, z: H2.z + 2 + 3, tier: 3, level: 'caverna' });
    this.addContainer({ id: 'serra3', type: 'corpo', name: 'Corpo de um explorador', x: H2.x - 9, y: Y, z: H2.z - 6, tier: 2, level: 'caverna' });
    // cápsula alienígena caída no último salão
    const H3 = halls[3];
    Al.push(sphere(2.6, H3.x + 2, Y + 1.2, H3.z, [0.7, 0.74, 0.8], { sx: 1.6, sy: 0.7, sz: 1.1, ws: 18, hs: 10 }));
    Gl.push(box(2.2, 0.12, 0.12, H3.x + 2, Y + 1.5, H3.z + 2.85, 0, [0.4, 3, 2.6], 1)); Gl.push(sphere(0.6, H3.x + 2, Y + 2.9, H3.z, [0.4, 3, 2.6], { ws: 10, hs: 8 }));
    for (let i = 0; i < 8; i++) { const a = rng.range(0, 6.28), r2 = rng.range(3, 8); Gl.push(cyl(rng.range(0.6, 1.4), rng.range(0.8, 1.6), 0.04, 12, H3.x + Math.cos(a) * r2, Y + 0.02, H3.z + Math.sin(a) * r2, [0.2, 1.4, 0.6], 1)); }
    this.col.add({ x: H3.x + 2, z: H3.z, hx: 3.6, hz: 2.4, y0: Y - 1, y1: Y + 2.4, kind: 'prop' });
    this.addLight(g, 0x50ffd0, 22, 22, H3.x + 2, Y + 3.5, H3.z);
    this.addContainer({ id: 'serra4', type: 'capsula', name: 'Cápsula alienígena', x: H3.x - 3, y: Y, z: H3.z + 3, tier: 3, level: 'caverna' });
    // malhas
    const rockM = this.caveRock ||= Object.assign(this.M.dirt.clone(), { side: THREE.DoubleSide });
    this.mesh(R, rockM, g); this.mesh(D, this.M.dirt, g); this.mesh(Gl, this.M.glow, g, false); this.mesh(Al, this.M.alien || this.M.metal, g);
    this.caveSpawns = [{ species: ['rastejador', 'rastejador'], x: H1.x + 4, z: H1.z - 4, y: Y }, { species: ['peconhento', 'estrangulador'], x: H2.x - 4, z: H2.z + 7, y: Y }, { species: ['peconhento', 'retalhador', 'bombardeiro'], x: H3.x - 4, z: H3.z - 4, y: Y }];
    this.caveIn = { x: H0.x - 6, y: Y, z: H0.z };
  }
  // ---------- Abrigo Ω-0 (bunker secreto embaixo do morro no fim da avenida leste) ----------
  // Corredor com dormitório, enfermaria, refeitório e sala de comando; no fim, a porta do cofre.
  // Quebra-cabeça: ache os 3 fusíveis e coloque na caixa de força para religar a energia e abrir o cofre.
  buildAbrigo() {
    const Y = ABR_Y, { x: ox, z: oz } = ABR_C;
    const g = new THREE.Group(); g.visible = false; this.scene.add(g); this.groups.abrigo = g;
    const L = { c: [], m: [], p: [], w: [], gl: [], f: [], t: [] }; const rng = new RNG(1717);
    const X = (x) => ox + x, Z = (z) => oz + z; const H = 3.4;
    const CW = [0.62, 0.62, 0.58], CW2 = [0.42, 0.46, 0.42];
    const col = (x, z, hx, hz, y0, y1, kind = 'wall') => this.col.add({ x: X(x), z: Z(z), hx, hz, y0: Y + y0, y1: Y + y1, kind });
    const wall = (axis, c, a0, a1, gaps = []) => { let s = a0; const segs = [];
      for (const gp of gaps) { if (gp.at - gp.w / 2 > s) segs.push([s, gp.at - gp.w / 2]); s = gp.at + gp.w / 2; } if (s < a1) segs.push([s, a1]);
      for (const [p0, p1] of segs) { const Ln = p1 - p0, m = (p0 + p1) / 2;
        if (axis === 'x') { L.c.push(box(Ln, H, 0.4, X(m), Y, Z(c), 0, CW, 0.3)); L.p.push(box(Ln, 1.1, 0.42, X(m), Y, Z(c), 0, CW2, 0.5)); col(m, c, Ln / 2, 0.2, -1, H + 1); }
        else { L.c.push(box(0.4, H, Ln, X(c), Y, Z(m), 0, CW, 0.3)); L.p.push(box(0.42, 1.1, Ln, X(c), Y, Z(m), 0, CW2, 0.5)); col(c, m, 0.2, Ln / 2, -1, H + 1); } }
      for (const gp of gaps) { if (axis === 'x') L.c.push(box(gp.w, H - 2.3, 0.4, X(gp.at), Y + 2.3, Z(c), 0, CW, 0.3)); else L.c.push(box(0.4, H - 2.3, gp.w, X(c), Y + 2.3, Z(gp.at), 0, CW, 0.3)); }
    };
    // piso e teto
    this.col.add({ x: X(31), z: Z(0), hx: 37, hz: 15, y0: Y - 3, y1: Y, kind: 'ground' });
    L.t.push(box(70, 0.2, 30, X(31), Y - 0.2, Z(0), 0, [0.55, 0.55, 0.52], 0.4));
    L.c.push(box(70, 0.4, 30, X(31), Y + H, Z(0), 0, [0.5, 0.5, 0.48], 0.3)); this.col.add({ x: X(31), z: Z(0), hx: 37, hz: 15, y0: Y + H, y1: Y + H + 2, kind: 'wall' });
    // sala de entrada (escada que sobe para a porta blindada) e corredor principal
    wall('z', -4, -4, 4); wall('x', -4, -4, 6); wall('x', 4, -4, 6);
    for (let k = 0; k < 9; k++) { L.c.push(box(0.34, 0.3 + k * 0.33, 3, X(-1.15 - k * 0.32), Y, Z(0), 0, [0.5, 0.5, 0.48], 0.3)); L.p.push(box(0.36, 0.03, 3, X(-1.15 - k * 0.32), Y + 0.3 + k * 0.33, Z(0), 0, [0.95, 0.78, 0.1], 1)); }
    col(-2.6, 0, 1.4, 1.5, 0, 3.2, 'wall'); // escada (sobe até a porta blindada)
    wall('x', 2, 6, 44, [{ at: 16, w: 1.6 }, { at: 33, w: 1.6 }]); wall('x', -2, 6, 44, [{ at: 16, w: 1.6 }, { at: 33, w: 1.6 }]);
    wall('z', 6, -4, -2); wall('z', 6, 2, 4);
    // salas
    const room = (x0, x1, z0, z1, doorAt, north) => { wall('z', x0, Math.min(z0, z1), Math.max(z0, z1)); wall('z', x1, Math.min(z0, z1), Math.max(z0, z1)); wall('x', north ? z1 : z0, x0, x1); void doorAt; };
    room(10, 22, 2, 12, 16, true); room(10, 22, -12, -2, 16, false); room(26, 40, 2, 12, 33, true); room(26, 40, -12, -2, 33, false);
    // fim do corredor: antessala do cofre
    wall('x', 6, 44, 56); wall('x', -6, 44, 56); wall('z', 44, 2, 6); wall('z', 44, -6, -2);
    wall('z', 56, -6, -2.1); wall('z', 56, 2.1, 6);
    wall('x', 6, 56, 66); wall('x', -6, 56, 66); wall('z', 66, -6, 6);
    // canos e luminárias no teto do corredor
    for (const z of [-1.4, 1.2]) L.m.push(cyl(0.12, 0.12, 38, 8, X(25), Y + H - 0.3, Z(z), [0.5, 0.48, 0.45], 0.4, { rz: Math.PI / 2 }));
    for (let x = 0; x < 66; x += 0.9) if (x > 6 && x < 56) L.p.push(box(0.6, 0.02, 0.12, X(x), Y + 0.005, Z(-1.85), 0, x % 1.8 < 0.9 ? [0.95, 0.78, 0.1] : [0.1, 0.1, 0.1], 1));
    const lampsAt = [[1, 0], [12, 0], [24, 0], [36, 0], [50, 0], [16, 7], [16, -7], [33, 7], [33, -7], [61, 0]];
    const lamps = [];
    for (const [x, z] of lampsAt) { const gm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.3), new THREE.MeshBasicMaterial({ color: 0xff2010 })); gm.position.set(X(x), Y + H - 0.06, Z(z)); g.add(gm); lamps.push(gm); }
    const lights = [[6, 0], [30, 0], [50, 0], [16, 7], [33, -7], [61, 0]].map(([x, z]) => this.addLight(g, 0xff2a14, 3.5, 14, X(x), Y + H - 0.4, Z(z)));
    // dormitório: beliches e armários (fusível 1 em cima de um beliche)
    for (let k = 0; k < 4; k++) { const x = 12 + k * 2.6; for (const y of [0.45, 1.6]) { L.m.push(box(0.9, 0.08, 2.0, X(x), Y + y, Z(10.4), 0, [0.35, 0.37, 0.33], 1)); L.f.push(box(0.85, 0.15, 1.9, X(x), Y + y + 0.08, Z(10.4), 0, [0.4, 0.45, 0.35], 1)); }
      for (const sx of [-0.42, 0.42]) for (const sz of [-0.95, 0.95]) L.m.push(box(0.05, 2.2, 0.05, X(x + sx), Y, Z(10.4 + sz), 0, [0.3, 0.3, 0.3], 1)); col(x, 10.4, 0.45, 1.0, 0, 2.2, 'prop'); }
    this.addContainer({ id: 'abr1', type: 'armario', name: 'Armário do dormitório', x: X(21), y: Y, z: Z(5), rot: -Math.PI / 2, tier: 2, level: 'abrigo' });
    // enfermaria (fusível 2 na bandeja)
    for (let k = 0; k < 3; k++) { const x = 12.5 + k * 3.4; L.m.push(box(0.9, 0.6, 2.0, X(x), Y, Z(-10.4), 0, [0.8, 0.8, 0.82], 1)); L.f.push(box(0.85, 0.12, 1.9, X(x), Y + 0.6, Z(-10.4), 0, [0.85, 0.88, 0.9], 1)); col(x, -10.4, 0.45, 1.0, 0, 0.7, 'prop'); }
    L.m.push(box(1.4, 0.9, 0.6, X(20.5), Y, Z(-4), 0, [0.7, 0.72, 0.74], 1)); col(20.5, -4, 0.7, 0.3, 0, 0.9, 'prop');
    this.addContainer({ id: 'abr2', type: 'armario_medico', x: X(11), y: Y, z: Z(-3.2), rot: 0, tier: 3, level: 'abrigo' });
    // refeitório
    for (let k = 0; k < 2; k++) { const x = 30 + k * 6; L.w.push(box(4, 0.08, 1.2, X(x), Y + 0.75, Z(7), 0, [0.55, 0.4, 0.25], 0.5)); for (const sx of [-1.7, 1.7]) L.m.push(box(0.08, 0.75, 1.0, X(x + sx), Y, Z(7), 0, [0.3, 0.3, 0.3], 1)); for (const sz of [-1, 1]) L.w.push(box(4, 0.45, 0.35, X(x), Y, Z(7 + sz), 0, [0.5, 0.36, 0.22], 0.5)); col(x, 7, 2, 0.6, 0, 0.8, 'prop'); }
    L.m.push(box(10, 1.0, 0.8, X(33), Y, Z(11.3), 0, [0.6, 0.6, 0.62], 0.5)); col(33, 11.3, 5, 0.4, 0, 1.0, 'prop');
    this.addContainer({ id: 'abr3', type: 'geladeira', x: X(39), y: Y, z: Z(10.6), rot: -Math.PI / 2, tier: 2, level: 'abrigo' });
    // sala de comando: mesa com mapa luminoso, telas e o diário do comandante (fusível 3 no rack do rádio)
    L.m.push(box(5, 0.9, 3, X(33), Y, Z(-7), 0, [0.25, 0.27, 0.3], 1)); col(33, -7, 2.5, 1.5, 0, 0.9, 'prop');
    L.gl.push(box(4.6, 0.02, 2.6, X(33), Y + 0.91, Z(-7), 0, [0.2, 0.6, 0.45], 1));
    for (let k = 0; k < 4; k++) L.gl.push(box(1.6, 0.9, 0.04, X(28 + k * 3.4), Y + 1.6, Z(-11.75), 0, k === 1 ? [0.9, 0.25, 0.15] : [0.15, 0.5, 0.8], 1));
    L.m.push(box(1.2, 2.0, 0.6, X(39), Y, Z(-3), 0, [0.2, 0.22, 0.2], 1)); col(39, -3, 0.6, 0.3, 0, 2.0, 'prop');
    this.addContainer({ id: 'abr4', type: 'arquivo', name: 'Arquivo do comando', x: X(27), y: Y, z: Z(-3.2), rot: 0, tier: 2, level: 'abrigo' });
    const note = { x: X(31.6), y: Y + 0.92, z: Z(-6.2) }; L.p.push(box(0.32, 0.01, 0.24, note.x, note.y, note.z, 0.4, [0.95, 0.93, 0.85], 1));
    // fusíveis (cilindros amarelos com tampas pretas), visíveis até você pegar
    const fuses = [[13.2, 1.6 + 0.25, 10.4], [20.5, 0.92, -4], [39, 2.02, -3]].map(([x, y, z], i) => { const fm = new THREE.Group();
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 12), new THREE.MeshStandardMaterial({ color: 0xe0b020, emissive: 0x553300, emissiveIntensity: 0.6, roughness: 0.4 })); b.rotation.z = Math.PI / 2; fm.add(b);
      for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 12), new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.7, roughness: 0.3 })); c.rotation.z = Math.PI / 2; c.position.x = s * 0.15; fm.add(c); }
      fm.position.set(X(x), Y + y + 0.07, Z(z)); g.add(fm); return { i, x: X(x), y: Y + y, z: Z(z), mesh: fm }; });
    // caixa de força com 3 encaixes e luzes, ao lado da porta do cofre
    const fb = { x: X(54), y: Y + 1.4, z: Z(-5.75), leds: [] }; L.m.push(box(1.0, 1.2, 0.25, fb.x, Y + 0.8, fb.z, 0, [0.3, 0.32, 0.3], 1));
    for (let k = 0; k < 3; k++) { const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0x441010 })); led.position.set(fb.x - 0.3 + k * 0.3, Y + 1.75, fb.z + 0.14); g.add(led); fb.leds.push(led); }
    L.p.push(box(0.9, 0.25, 0.02, fb.x, Y + 1.15, fb.z + 0.13, 0, [0.95, 0.78, 0.1], 1));
    // porta redonda do cofre
    const vg = new THREE.CylinderGeometry(2.0, 2.0, 0.6, 32); vg.rotateZ(Math.PI / 2); const vm = new THREE.Mesh(vg, new THREE.MeshStandardMaterial({ color: 0x8a8f92, metalness: 0.85, roughness: 0.32 }));
    for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.6, 8), vm.material); s.position.set(-0.32, Math.cos(k / 6 * Math.PI * 2) * 0.9, Math.sin(k / 6 * Math.PI * 2) * 0.9); s.rotation.x = k / 6 * Math.PI * 2; vm.add(s); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.3, 16), vm.material); hub.rotation.z = Math.PI / 2; hub.position.x = -0.4; vm.add(hub);
    vm.position.set(X(56), Y + 2.0, Z(0)); vm.castShadow = true; g.add(vm);
    L.c.push(box(0.4, H - 4.0 + 0.6, 4.2, X(56), Y + 3.4, Z(0), 0, CW, 0.3));
    const vbox = this.col.add({ x: X(56), z: Z(0), hx: 0.35, hz: 2.1, y0: Y - 1, y1: Y + H + 1, kind: 'wall' });
    // dentro do cofre: o melhor equipamento do abrigo
    this.addContainer({ id: 'abr5', type: 'armario_armas', name: 'Armário de armas do Abrigo Ω-0', x: X(65.4), y: Y, z: Z(-3), rot: -Math.PI / 2, tier: 3, level: 'abrigo' });
    this.addContainer({ id: 'abr6', type: 'caixa_militar', name: 'Caixa do Abrigo Ω-0', x: X(62), y: Y, z: Z(4.6), rot: 0.2, tier: 3, level: 'abrigo' });
    this.addContainer({ id: 'abr7', type: 'cofre', name: 'Cofre do comandante', x: X(65.2), y: Y, z: Z(3), rot: -Math.PI / 2, tier: 3, level: 'abrigo' });
    this.addContainer({ id: 'abr8', type: 'caixa_militar', name: 'Caixa de munição', x: X(60), y: Y, z: Z(-4.6), rot: -0.3, tier: 3, level: 'abrigo' });
    // malhas
    this.mesh(L.c, this.M.concrete, g); this.mesh(L.p, this.M.plain, g); this.mesh(L.m, this.M.metal, g); this.mesh(L.w, this.M.wood, g); this.mesh(L.f, this.M.fabric, g); this.mesh(L.t, this.M.tile || this.M.concrete, g); this.mesh(L.gl, this.M.glow, g, false);
    this.abrigo = { Y, g, fuses, fuseBox: fb, vault: { mesh: vm, box: vbox }, note, lamps, lights, inP: { x: X(1.5), y: Y, z: Z(0) } };
    this.abrigoSpawns = [{ species: ['rastejador', 'rastejador'], x: X(16), z: Z(8), y: Y }, { species: ['peconhento'], x: X(36), z: Z(6), y: Y }, { species: ['estrangulador', 'retalhador'], x: X(48), z: Z(0), y: Y }];
  }
  linkAbrigo(b) {
    const A = this.abrigo; if (!A) return;
    this.portals.push({ id: 'abrigo_sair', level: 'abrigo', x: A.inP.x - 2.2, y: ABR_Y, z: A.inP.z, r: 2.0, label: 'Subir a escada e sair do abrigo', to: { level: null, x: b.x - 3, y: 0.1, z: b.z, yaw: Math.PI / 2 } });
    this.portals.push({ id: 'abrigo_entrar', level: null, x: b.x - 1.2, y: 0.1, z: b.z, r: 2.4, label: 'Descer para o Abrigo Ω-0', locked: () => !b.open(), to: { level: 'abrigo', x: A.inP.x, y: ABR_Y, z: A.inP.z, yaw: -Math.PI / 2 } });
  }
  addLight(g, color, I, dist, x, y, z) { const l = new THREE.PointLight(color, I, dist, 1.4); l.position.set(x, y, z); g.add(l); this.lights.push(l); return l; }
  linkCave(m) {
    this.portals.push({ id: 'serra_sair', level: 'caverna', x: this.caveIn.x - 1.5, y: CAVE_Y, z: this.caveIn.z, r: 2.4, label: 'Sair da caverna', to: { level: null, x: m.x, y: 0.1, z: m.z + 9, yaw: 0 } });
    this.portals.push({ id: 'serra_entrar', level: null, x: m.x, y: 0.1, z: m.z, r: 2.6, label: 'Entrar na caverna', to: { level: 'caverna', x: this.caveIn.x + 2.5, y: CAVE_Y, z: this.caveIn.z, yaw: -Math.PI / 2 } });
  }

  // ---------- Escadas de mão nos prédios ----------
  buildLadders() {
    const rng = new RNG(4242); const W = [];
    for (const b of this.world.roofs) {
      if (b.floors < 2 || b.floors > 9 || !rng.chance(0.4)) continue;
      const side = b.door ?? 0; const L = side === 0 || side === 2 ? b.w : b.d; if (L < 6) continue;
      const t = (L / 2 - 1.2) * (rng.chance(0.5) ? 1 : -1);
      const nx = side === 1 ? 1 : side === 3 ? -1 : 0, nz = side === 2 ? 1 : side === 0 ? -1 : 0;
      const x = b.x + nx * (b.w / 2 + 0.25) + (nz ? t : 0), z = b.z + nz * (b.d / 2 + 0.25) + (nx ? t : 0);
      let H = b.roofH; const c = b.cells;
      if (c) { const i = clamp(Math.floor((x - nx * 1 - c.xmin) / c.cw), 0, c.nx - 1), j = clamp(Math.floor((z - nz * 1 - c.zmin) / c.cd), 0, c.nz - 1); H = c.shp[j * c.nx + i]; }
      if (H < 5) continue;
      const ry = Math.atan2(nx, nz);
      // trilhos e degraus
      const tx = nz ? 1 : 0, tz = nx ? 1 : 0;
      for (const s of [-0.28, 0.28]) W.push(box(0.06, H + 1.1, 0.06, x + tx * s, 0, z + tz * s, ry, [0.5, 0.5, 0.48], 1));
      for (let y = 0.3; y < H + 1; y += 0.32) W.push(box(0.56, 0.04, 0.04, x, y, z, ry, [0.55, 0.55, 0.52], 1));
      this.ladders.push({ x, z, nx, nz, top: H, b, rx: x - nx * 0.9, rz: z - nz * 0.9 });
    }
    if (W.length) { const m = new THREE.Mesh(merge(W), this.M.metal); m.castShadow = true; m.receiveShadow = true; this.world.group.add(m); }
  }

  setLevel(level) {
    for (const k in this.groups) this.groups[k].visible = k === level;
  }
  // NPCs que vivem nos níveis usam modelos normais
  static human(o) { return buildHuman(o); }
}
