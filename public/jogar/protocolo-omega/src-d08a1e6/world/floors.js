// Andares dos prédios: pela escada do térreo dá para subir de andar em andar e, em alguns prédios, descer ao subsolo.
// O andar de cima é montado na hora, na altura real dentro do prédio (pelas janelas se vê a cidade);
// o subsolo é um nível separado, como o porão da casa. Só um andar existe por vez.
import * as THREE from 'three';
import { box, cyl, merge } from './geom.js';
import { buildContainer } from './props.js';
import { RNG, clamp } from '../core/utils.js';
import { GROUND, FLOOR, INTERIOR, FURN, roomOf } from './builder.js';
import { roundFloor } from './round.js';

export const SUB_Y = 700; // altura do nível do subsolo (isolado, longe do mapa)
const MAX_UP = 14;
const nome = (f) => (f === 0 ? 'térreo' : f < 0 ? 'subsolo' : f + 'º andar');

export class Floors {
  constructor(scene, world, levels) {
    this.scene = scene; this.world = world; this.levels = levels; this.col = world.col; this.M = world.M;
    this.cur = null; // { b, f, group, cols, removed, conts, portals }
    this.loot = null;
    this.subGroup = new THREE.Group(); this.subGroup.visible = false; scene.add(this.subGroup); levels.groups.subsolo = this.subGroup;
    // portais fixos: a escada de cada prédio no térreo (e a descida para o subsolo)
    for (const b of world.enterable) {
      const st = b.stair; if (!st || b.removed) continue;
      b.maxF = this.maxFloor(b);
      if (b.maxF >= 1) levels.portals.push({ id: 'esc_' + b.id, level: null, x: st.fx, y: 0.15, z: st.fz, r: 1.5, label: 'Subir para o 1º andar', floorGo: { b, f: 1 } });
      if (b.basement) levels.portals.push({ id: 'sub_' + b.id, level: null, x: st.bx, y: 0.15, z: st.bz, r: 1.3, label: 'Descer ao subsolo', floorGo: { b, f: -1 } });
    }
    this.buildGroundStairs();
    // uma luz fixa que vai para o andar atual (fica sempre na cena para não recompilar os materiais)
    this.lamp = new THREE.PointLight(0xfff0dc, 0, 26, 1.4); scene.add(this.lamp);
  }
  // célula da planta onde fica a escada, e até que andar ela sobe
  cellAt(b, x, z) { const c = b.cells; const i = clamp(Math.floor((x - c.xmin) / c.cw), 0, c.nx - 1), j = clamp(Math.floor((z - c.zmin) / c.cd), 0, c.nz - 1); return { i, j, k: j * c.nx + i }; }
  maxFloor(b) {
    const c = b.cells; if (!c || !c.hs) return 0; const h = c.hs[this.cellAt(b, b.stair.x, b.stair.z).k];
    let f = 0; while (f + 1 < b.floors && f + 1 <= MAX_UP && h >= GROUND + (f + 1) * FLOOR - 0.05) f++;
    if (b.damage === 2) f = Math.min(f, 4); if (b.round) while (f > 0 && GROUND + f * FLOOR > b.round.hB + 0.05) f--;
    return f;
  }
  // escadas visíveis no térreo de cada prédio
  buildGroundStairs() {
    const Wd = [], Mt = [], Dk = [];
    for (const b of this.world.enterable) {
      const st = b.stair; if (!st || b.removed) continue;
      if (b.maxF >= 1) this.stairGeo(st, 0.15, GROUND - 0.15, Wd, Mt, true);
      if (b.basement) { Dk.push(box(1.4, 0.02, 2.2, st.bx, 0.16, st.bz, 0, [0.03, 0.03, 0.03], 1)); for (const s of [-1, 1]) Mt.push(box(0.05, 1.0, 2.2, st.bx + s * 0.72, 0.15, st.bz, 0, [0.4, 0.4, 0.4], 1)); }
    }
    const g = this.world.group;
    if (Wd.length) { const m = new THREE.Mesh(merge(Wd), this.M.concrete); m.receiveShadow = true; g.add(m); }
    if (Mt.length) { const m = new THREE.Mesh(merge(Mt), this.M.metal); g.add(m); }
    if (Dk.length) { const m = new THREE.Mesh(merge(Dk), this.M.plain); g.add(m); }
  }
  // lance de escada que sobe ao longo do eixo z (sentido sz), dentro de um vão de 2.4 x 3.6
  stairGeo(st, y0, rise, out, rail, col) {
    const steps = 12, run = 3.2 / steps, h = rise / steps;
    for (let i = 0; i < steps; i++) out.push(box(1.1, h * (i + 1), run + 0.01, st.x, y0, st.z + st.sz * (1.6 - (i + 0.5) * run), 0, [0.62, 0.6, 0.57], 0.5));
    rail.push(box(0.05, 0.05, 3.4, st.x - st.sx * 0.6, y0 + rise * 0.5 + 0.9, st.z, 0, [0.35, 0.35, 0.36], 1, { rx: Math.atan2(rise, 3.2) * -st.sz }));
    if (col) this.col.add({ x: st.x, z: st.z, hx: 0.7, hz: 1.7, y0: y0 - 0.2, y1: y0 + rise, kind: 'furn' });
  }

  // ---------- trocar de andar ----------
  go(b, f, P, setLevel) {
    this.leave(setLevel, true);
    const st = b.stair;
    if (f === 0) { P.place(st.fx, 0.15, st.fz, Math.atan2(st.sx * 0, st.sz) + (st.sz > 0 ? 0 : Math.PI), null); setLevel(null); return; }
    if (f < 0) { const sp = this.buildSub(b); P.place(sp.x, SUB_Y, sp.z, sp.yaw, 'subsolo'); setLevel('subsolo'); return; }
    const sp = this.buildUpper(b, f); P.place(sp.x, sp.y, sp.z, sp.yaw, null); setLevel(null);
  }
  // sai do andar atual (volta os colisores do prédio, apaga o que foi montado)
  leave(setLevel, quiet) {
    const c = this.cur; if (!c) return; this.cur = null;
    for (const x of c.cols) this.col.remove(x);
    for (const x of c.removed) this.col.add(x);
    this.world.windows?.clearExtra(); this.lamp.intensity = 0; c.group.parent?.remove(c.group); c.group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    const ids = new Set(c.conts.map((k) => k.id));
    this.world.containers = this.world.containers.filter((k) => !ids.has(k.id));
    if (this.loot) this.loot.containers = this.loot.containers.filter((k) => !ids.has(k.id));
    this.levels.portals = this.levels.portals.filter((p) => !c.portals.includes(p));
    if (c.f < 0 && setLevel && !quiet) setLevel(null);
  }
  // lugar seguro para salvar (o andar montado não existe ao carregar o jogo)
  safeSpot() { const c = this.cur; if (!c) return null; return { x: c.b.stair.fx, y: 0.15, z: c.b.stair.fz, level: null }; }
  update(P, setLevel) {
    const c = this.cur; if (!c || c.f < 0) return;
    const b = c.b; const out = Math.abs(P.p.x - b.x) > b.w / 2 + 1.5 || Math.abs(P.p.z - b.z) > b.d / 2 + 1.5;
    if (P.level || P.p.y < c.y0 - 1.6 || out) this.leave(setLevel, true); // pulou pela janela ou saiu do prédio
  }

  // ---------- montagem ----------
  newCur(b, f, y0, group) {
    this.cur = { b, f, y0, group, cols: [], removed: [], conts: [], portals: [] };
    return this.cur;
  }
  addCol(bx) { const x = this.col.add(bx); this.cur.cols.push(x); return x; }
  addCont(c, X) {
    this.world.containers.push(c); this.cur.conts.push(c); buildContainer(c, X); c.built = true;
    if (this.loot) { this.loot.containers.push(c); this.loot.byId.set(c.id, c); }
  }
  addPortal(p) { this.levels.portals.push(p); this.cur.portals.push(p); }
  finish(group, lists, extra = []) {
    for (const [mat, list] of Object.entries(lists)) { if (!list.length) continue; const m = new THREE.Mesh(merge(list), this.M[mat]); m.receiveShadow = true; m.castShadow = mat !== 'glow'; group.add(m); }
    for (const [mat, g] of extra) { const m = new THREE.Mesh(g, this.M[mat]); m.receiveShadow = true; group.add(m); }
  }
  furnTool(rng, lists, dy) {
    const extra = [];
    return { extra, X: { rng, add: (m, g) => { (lists[m] || (lists[m] = [])).push(g); }, col: (bx) => this.addCol({ ...bx, y0: dy }), /* a altura de cima já vem certa (usa c.y) */ decal: () => {}, sign: () => {} } };
  }
  placeFurn(type, x, y, z, rot, rng, lists) {
    const f = FURN[type]?.(rng); if (!f) return;
    for (const [m, g] of f.p) { g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), new THREE.Vector3(1, 1, 1))); (lists[m] || (lists[m] = [])).push(g); }
    if (f.hx) this.addCol({ x, z, hx: f.hx, hz: f.hz, rot, y0: y - 0.2, y1: y + f.h, kind: 'furn' });
  }

  buildUpper(b, f) {
    const c = b.cells; const y0 = GROUND + (f - 1) * FLOOR, top = y0 + FLOOR;
    const rng = new RNG((b.seed * 31 + f * 977) >>> 0);
    const group = new THREE.Group(); this.world.group.add(group);
    const cur = this.newCur(b, f, y0, group);
    // tira os blocos maciços do prédio (a parte de cima é sólida por fora)
    for (const x of this.col.query(b.x - b.w / 2 - 0.5, b.z - b.d / 2 - 0.5, b.x + b.w / 2 + 0.5, b.z + b.d / 2 + 0.5)) if (x.kind === 'building' && x.b === b) cur.removed.push(x);
    for (const x of cur.removed) this.col.remove(x);
    const IN = INTERIOR[roomOf(b)] || INTERIOR.apartment; const wallC = IN.wall, wallD = [wallC[0] * 0.8, wallC[1] * 0.8, wallC[2] * 0.8];
    const floorC = IN.floor === 'wood' ? [0.55, 0.42, 0.3] : IN.floor === 'tile' ? [0.8, 0.8, 0.78] : [0.55, 0.55, 0.53];
    const L = { concrete: [], wood: [], plain: [], metal: [], glow: [] };
    const ok = new Uint8Array(c.nx * c.nz); for (let k = 0; k < ok.length; k++) ok[k] = c.hs[k] >= top - 0.05 ? 1 : 0;
    const RF = b.round ? roundFloor(b, y0, top, { plain: (this._rp = []) }, (x) => this.addCol(x), rng, wallC, floorC) : null;
    const okAt = (i, j) => i >= 0 && j >= 0 && i < c.nx && j < c.nz && ok[j * c.nx + i];
    const stairK = this.cellAt(b, b.stair.x, b.stair.z);
    const broken = b.damage > 0; const T = 0.22;
    for (let j = 0; j < c.nz; j++) for (let i = 0; i < c.nx; i++) {
      if (!okAt(i, j)) continue;
      const x0 = c.xmin + i * c.cw, z0 = c.zmin + j * c.cd, cx = x0 + c.cw / 2, cz = z0 + c.cd / 2;
      // piso e teto
      (IN.floor === 'wood' ? L.wood : L.concrete).push(box(c.cw, 0.22, c.cd, cx, y0 - 0.22, cz, 0, floorC, 0.5));
      L.plain.push(box(c.cw, 0.2, c.cd, cx, top - 0.2, cz, 0, [0.62, 0.61, 0.58], 0.5));
      this.addCol({ x: cx, z: cz, hx: c.cw / 2, hz: c.cd / 2, y0: y0 - 0.6, y1: y0, kind: 'ground' });
      if (!(i === stairK.i && j === stairK.j)) this.addCol({ x: cx, z: cz, hx: c.cw / 2, hz: c.cd / 2, y0: top - 0.35, y1: top, kind: 'ceil', walk: false });
      // luminária
      const k = rng.next(); if (k < 0.45) L.glow.push(box(1.1, 0.05, 0.3, cx, top - 0.27, cz, 0, [1.4, 1.3, 1.0], 1)); else if (k < 0.8) L.plain.push(box(1.1, 0.05, 0.3, cx, top - 0.27, cz, 0, [0.3, 0.3, 0.3], 1));
      // paredes de fora (com janelas) onde não há mais prédio, e paredes internas entre cômodos
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ex = di ? (di > 0 ? x0 + c.cw : x0) : cx, ez = dj ? (dj > 0 ? z0 + c.cd : z0) : cz;
        const len = di ? c.cd : c.cw; const along = di ? [0, 1] : [1, 0];
        if (!okAt(i + di, j + dj)) {
          if (RF) continue; // prédio redondo: a parede curva já fecha o andar
          const wx = ex - di * T / 2, wz = ez - dj * T / 2; // por dentro da fachada
          const hole = broken && rng.chance(b.damage === 2 ? 0.25 : 0.1);
          this.windowWall(wx, wz, len, along, y0, top, T, wallC, hole, rng, L, [-di, -dj], b.damage);
        } else if ((di > 0 || dj > 0) && rng.chance(0.42) && !(i === stairK.i && j === stairK.j) && !(i + di === stairK.i && j + dj === stairK.j)) {
          const gap = rng.range(1.2, len - 1.2); const gw = 1.1;
          for (const [a, bb] of [[0, gap - gw / 2], [gap + gw / 2, len]]) {
            const l = bb - a; if (l < 0.1) continue; const m = a + l / 2 - len / 2;
            const px = ex + along[0] * m, pz = ez + along[1] * m; if (RF && !(RF.ok(px + along[0] * l / 2, pz + along[1] * l / 2, 0) && RF.ok(px - along[0] * l / 2, pz - along[1] * l / 2, 0))) continue;
            L.plain.push(box(along[0] ? l : 0.12, FLOOR - 0.2, along[1] ? l : 0.12, px, y0, pz, 0, wallD, 0.5));
            this.addCol({ x: px, z: pz, hx: along[0] ? l / 2 : 0.06, hz: along[1] ? l / 2 : 0.06, y0: y0 - 0.2, y1: top, kind: 'wall' });
          }
        }
      }
    }
    // escada: sobe e desce no mesmo vão
    if (RF) L.plain.push(...this._rp);
    const st = b.stair;
    const lists = L;
    if (f < b.maxF) this.stairGeo(st, y0, FLOOR, L.concrete, L.metal, false);
    this.addCol({ x: st.x, z: st.z, hx: 0.7, hz: 1.7, y0: y0 - 0.2, y1: top, kind: 'furn' });
    L.plain.push(box(1.3, 0.02, 3.4, st.x, y0 + 0.005, st.z, 0, [0.05, 0.05, 0.05], 1)); // vão escuro da escada que desce
    const sideX = st.sx * 1.2;
    if (f < b.maxF) this.addPortal({ id: 'esc_up', level: null, x: st.fx - sideX * 0.4, y: y0, z: st.fz, r: 1.2, label: 'Subir para o ' + nome(f + 1), floorGo: { b, f: f + 1 } });
    this.addPortal({ id: 'esc_dn', level: null, x: st.fx + sideX, y: y0, z: st.fz - st.sz * 0.3, r: 1.2, label: 'Descer para o ' + nome(f - 1), floorGo: { b, f: f - 1 } });
    // móveis, recipientes e entulho
    const tool = this.furnTool(rng, lists, y0 - 0.15);
    let nC = 0;
    for (let j = 0; j < c.nz; j++) for (let i = 0; i < c.nx; i++) {
      if (!okAt(i, j) || (i === stairK.i && j === stairK.j)) continue;
      const cx = c.xmin + (i + 0.5) * c.cw, cz = c.zmin + (j + 0.5) * c.cd;
      if (RF && !RF.ok(cx, cz, 2.4)) continue;
      if (rng.chance(0.75)) this.placeFurn(rng.pick(IN.furn), cx + rng.range(-0.8, 0.8), y0, cz + rng.range(-0.8, 0.8), rng.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]), rng, L);
      if (broken && rng.chance(0.35)) this.placeFurn('debris', cx + rng.range(-1.5, 1.5), y0, cz + rng.range(-1.5, 1.5), rng.range(0, 6), rng, L);
      if (rng.chance(0.4) && nC < 6) {
        // encostado numa parede externa da célula, se tiver
        const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([di, dj]) => !okAt(i + di, j + dj));
        const [di, dj] = sides.length ? rng.pick(sides) : [0, 1];
        let x = cx + di * (c.cw / 2 - 0.65), z = cz + dj * (c.cd / 2 - 0.65); if (RF) for (let t = 0; t < 24 && !RF.ok(x, z, 0.85); t++) { x += (cx - x) * 0.12; z += (cz - z) * 0.12; }
        const cont = { id: `fl:${b.id}:${f}:${nC}`, type: rng.pick(IN.cont), x, y: y0, z, rot: Math.atan2(-di, -dj), tier: Math.max(IN.tier || 1, Math.min(3, 1 + Math.floor(f / 4))), b: b.id };
        this.addCont(cont, tool.X); nC++;
      }
    }
    this.finish(group, lists);
    this.lamp.position.set(b.x, top - 0.6, b.z); this.lamp.intensity = 30; this.lamp.distance = Math.max(b.w, b.d) * 0.9 + 6;
    const yaw = st.sz > 0 ? Math.PI : 0;
    return { x: st.fx + sideX, y: y0 + 0.05, z: st.fz - st.sz * 0.6, yaw };
  }
  // parede com janelas: peitoril, verga e pilares (um vão com rombo às vezes)
  windowWall(x, z, len, along, y0, top, T, col, hole, rng, L, inn = [0, 1], dmg = 0) {
    const wr = new RNG(Math.abs(Math.round(x * 91 + z * 37 + y0 * 13)) + 5);
    const piece = (a, bb, ya, yb) => {
      const l = bb - a; if (l < 0.05 || yb <= ya) return; const m = a + l / 2 - len / 2;
      const px = x + along[0] * m, pz = z + along[1] * m;
      L.plain.push(box(along[0] ? l : T, yb - ya, along[1] ? l : T, px, ya, pz, 0, col, 0.5));
      this.addCol({ x: px, z: pz, hx: along[0] ? l / 2 : T / 2, hz: along[1] ? l / 2 : T / 2, y0: ya - 0.2, y1: yb, kind: 'wall' });
    };
    if (hole) { const a = rng.range(0.4, len * 0.4), w = rng.range(1.8, 3); piece(0, a, y0, top); piece(a + w, len, y0, top); piece(a, a + w, top - 0.5, top);
      const m = a + w / 2 - len / 2; for (let k = 0; k < 5; k++) L.concrete.push(box(rng.range(0.3, 0.9), rng.range(0.2, 0.5), rng.range(0.3, 0.8), x + along[0] * (m + rng.range(-1, 1)), y0, z + along[1] * (m + rng.range(-1, 1)), rng.range(0, 3), [0.5, 0.48, 0.45], 0.5)); return; }
    const nW = Math.max(1, Math.round(len / 3.2)); const seg = len / nW; const ww = Math.min(1.7, seg - 0.6);
    let t = 0;
    for (let k = 0; k < nW; k++) {
      const a = k * seg + (seg - ww) / 2, bb = a + ww;
      piece(t, a, y0, top); piece(a, bb, y0, y0 + 0.95); piece(a, bb, y0 + 2.3, top);
      // caixilho escuro e, às vezes, cacos de vidro
      const m = (a + bb) / 2 - len / 2; const px = x + along[0] * m, pz = z + along[1] * m;
      L.plain.push(box(along[0] ? ww : 0.06, 0.05, along[1] ? ww : 0.06, px, y0 + 0.95, pz, 0, [0.15, 0.15, 0.16], 1), box(along[0] ? ww : 0.06, 0.05, along[1] ? ww : 0.06, px, y0 + 2.25, pz, 0, [0.15, 0.15, 0.16], 1));
      this.world.windows?.addExtra({ id: 'up', x: px, z: pz, nx: inn[0], nz: inn[1], w: ww, y0: y0 + 1.0, y1: y0 + 2.25, sill: y0 + 0.95, floor: -9, broken: wr.chance(dmg ? 0.5 : 0.22) });
      t = bb;
    }
    piece(t, len, y0, top);
  }

  buildSub(b) {
    const rng = new RNG((b.seed * 17 + 4242) >>> 0); const Y = SUB_Y;
    const cx = b.x, cz = b.z; const hx = clamp(b.w / 2 - 0.5, 5, 18), hz = clamp(b.d / 2 - 0.5, 5, 18), H = 3.0;
    const group = new THREE.Group(); this.subGroup.add(group);
    const cur = this.newCur(b, -1, Y, group);
    const L = { concrete: [], wood: [], plain: [], metal: [], glow: [] };
    L.concrete.push(box(hx * 2, 0.3, hz * 2, cx, Y - 0.3, cz, 0, [0.42, 0.41, 0.39], 0.5), box(hx * 2 + 0.6, 0.3, hz * 2 + 0.6, cx, Y + H, cz, 0, [0.45, 0.44, 0.42], 0.5));
    this.addCol({ x: cx, z: cz, hx: hx + 1, hz: hz + 1, y0: Y - 3, y1: Y, kind: 'ground' });
    this.addCol({ x: cx, z: cz, hx: hx + 0.3, hz: hz + 0.3, y0: Y + H - 0.15, y1: Y + H + 0.3, kind: 'ceil', walk: false }); // a câmera para no teto
    for (const [x, z, ax, az] of [[cx, cz - hz - 0.15, hx + 0.3, 0.15], [cx, cz + hz + 0.15, hx + 0.3, 0.15], [cx - hx - 0.15, cz, 0.15, hz], [cx + hx + 0.15, cz, 0.15, hz]]) {
      L.concrete.push(box(ax * 2, H, az * 2, x, Y, z, 0, [0.5, 0.49, 0.46], 0.5)); this.addCol({ x, z, hx: ax, hz: az, y0: Y - 1, y1: Y + H + 0.5, kind: 'wall' });
    }
    // pilares, canos, poças, luz fraca
    for (let x = cx - hx + 4; x < cx + hx - 2; x += 6) for (let z = cz - hz + 4; z < cz + hz - 2; z += 6) {
      L.concrete.push(box(0.5, H, 0.5, x, Y, z, 0, [0.55, 0.54, 0.5], 0.5)); this.addCol({ x, z, hx: 0.25, hz: 0.25, y0: Y - 1, y1: Y + H, kind: 'wall' });
      if (rng.chance(0.5)) L.glow.push(box(0.9, 0.05, 0.2, x, Y + H - 0.08, z + 1.5, 0, [1.3, 1.15, 0.8], 1));
    }
    L.metal.push(cyl(0.08, 0.08, hx * 2, 8, cx - hx, Y + H - 0.35, cz - hz + 0.4, [0.45, 0.4, 0.35], 1, { rz: -Math.PI / 2 }), cyl(0.12, 0.12, hz * 2, 8, cx + hx - 0.4, Y + H - 0.4, cz - hz, [0.4, 0.42, 0.4], 1, { rx: Math.PI / 2 }));
    for (let k = 0; k < 4; k++) L.plain.push(box(rng.range(1, 3), 0.01, rng.range(1, 2.5), cx + rng.range(-hx + 1, hx - 1), Y + 0.005, cz + rng.range(-hz + 1, hz - 1), rng.range(0, 3), [0.12, 0.13, 0.14], 1));
    // escada de volta para o térreo
    const sx = cx - hx + 1.2, sz = cz - hz + 1.2;
    this.stairGeo({ x: sx, z: sz + 1.6, sx: 1, sz: -1 }, Y, H, L.concrete, L.metal, false);
    this.addCol({ x: sx, z: sz + 1.6, hx: 0.7, hz: 1.7, y0: Y - 1, y1: Y + H, kind: 'furn' });
    this.addPortal({ id: 'sub_up', level: 'subsolo', x: sx + 0.2, y: Y, z: sz + 4.2, r: 1.6, label: 'Subir para o térreo', floorGo: { b, f: 0 } });
    // caixas, prateleiras e recipientes
    const tool = this.furnTool(rng, L, Y - 0.15);
    const types = ['caixa', 'ferramentas', 'armario', 'caixa', 'mochila', 'corpo'];
    const n = rng.int(3, 6);
    for (let k = 0; k < n; k++) {
      const side = rng.int(0, 3); const x = side === 0 || side === 2 ? cx + rng.range(-hx + 3, hx - 1) : side === 3 ? cx - hx + 0.6 : cx + hx - 0.6;
      const z = side === 1 || side === 3 ? cz + rng.range(-hz + 4, hz - 1) : side === 0 ? cz - hz + 0.6 : cz + hz - 0.6;
      this.addCont({ id: `sub:${b.id}:${k}`, type: types[k % types.length], x, y: Y, z, rot: side === 0 ? 0 : side === 2 ? Math.PI : side === 3 ? Math.PI / 2 : -Math.PI / 2, tier: 2, level: 'subsolo', b: b.id }, tool.X);
    }
    for (let k = 0; k < 5; k++) this.placeFurn(rng.pick(['crates', 'rack', 'debris', 'crates']), cx + rng.range(-hx + 3, hx - 3), Y, cz + rng.range(-hz + 3, hz - 3), rng.pick([0, Math.PI / 2]), rng, L);
    this.finish(group, L);
    this.lamp.position.set(cx, Y + H - 0.5, cz); this.lamp.intensity = 18; this.lamp.distance = Math.max(hx, hz) * 2 + 4;
    return { x: sx + 0.2, z: sz + 4.6, yaw: Math.PI };
  }
}
