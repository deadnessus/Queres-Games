// Planta da cidade destruída de Porto Aurora: distritos, pontos de interesse e distribuição de tudo.
import { RNG, clamp } from '../core/utils.js';

// cidade de 10 x 10 quarteirões (0 a 9) com um anel de mata e sítios em volta (quarteirões -1 e 10).
// ORG = meio lado da cidade de dentro, HALF = meio lado do mapa todo. EDGE = onde começam a Serra Azul (oeste) e a Zona Leste
export const MAP = { I0: -1, I1: 10, B: 80, ROAD: 14, ORG: 400, HALF: 480, SW: 3, COAST: 340, EDGE: 483 };
// as montanhas e a Zona Leste foram desenhadas para um mapa maior: MOVE é o quanto elas foram puxadas para perto da cidade
export const MOVE = 80;
export const roadX = (k) => -MAP.ORG + k * MAP.B;
export const blockCenter = (i, j) => ({ x: -MAP.ORG + MAP.B * i + MAP.B / 2, z: -MAP.ORG + MAP.B * j + MAP.B / 2 });
export const blockOf = (x, z) => ({ i: Math.floor((x + MAP.ORG) / MAP.B), j: Math.floor((z + MAP.ORG) / MAP.B) });

// a primeira e a última letra de cada linha, e a primeira linha, são o anel de fora
const DMAP = [
  'FFFFSSFFPSSI',
  'FTTRRPPPIIII',
  'FTTRRPPPIIII',
  'FRRRCCCCCIIS',
  'SRRCXXXXCIIS',
  'SRRCXXXXCCIS',
  'SRRCXXXXCCIS',
  'SMMCXXXXCDDF',
  'FMMRRCCCDDDF',
  'FMMMACCRDDDF',
  'WWWWWWWWWWWW',
];
export const isRing = (i, j) => i < 0 || j < 0 || i > 9;
export const isWild = (dk) => dk === 'F' || dk === 'S' || dk === 'T';
export const DISTRICTS = {
  R: { name: 'Vila Esperança', danger: 1, ground: 'grass' },
  C: { name: 'Centro', danger: 2, ground: 'plaza' },
  I: { name: 'Distrito Industrial', danger: 3, ground: 'concrete' },
  M: { name: 'Base Militar Delta', danger: 1, ground: 'asphalt' },
  P: { name: 'Parque da Cidade', danger: 2, ground: 'grass' },
  D: { name: 'Porto', danger: 2, ground: 'concrete' },
  X: { name: 'Zona de Impacto', danger: 3, ground: 'scorched' },
  W: { name: 'Orla', danger: 1, ground: 'plaza' },
  A: { name: 'Estação Aurora — Acampamento', danger: 0, ground: 'dirt' },
  T: { name: 'Serra do Vigia', danger: 1, ground: 'grass' },
  F: { name: 'Mata da Neblina', danger: 2, ground: 'grass' },
  S: { name: 'Sítios da Boa Terra', danger: 1, ground: 'grass' },
};
// Montanha (Serra do Vigia) no canto noroeste, com uma ravina que leva até a boca da caverna
export const MOUNT = { x: -320, z: -320, cave: { x: -320, z: -291.5 } };
export const inMount = (x, z) => x < -245 && z < -245;
const _ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const _n = (x, z) => Math.sin(x * 0.11 + Math.sin(z * 0.07) * 2) * Math.cos(z * 0.09 - Math.sin(x * 0.05) * 1.5) + 0.5 * Math.sin(x * 0.23 + z * 0.19) * Math.cos(z * 0.21 - x * 0.13);
// Serra Azul: montanhas a oeste da cidade, com a Vila do Alto num platô lá em cima e uma estrada subindo
export const SERRA = { x0: -860, x1: -483, z0: -300, z1: 300, top: { x: -690, z: 0, r: 72, h: 30 } };
export function serraH(x, z) {
  x -= MOVE; // (contas do relevo original)
  if (x > -563 || x < -960 || Math.abs(z) > 320) return 0;
  const edge = _ss(-563, -620, x) * (1 - _ss(262, 300, Math.abs(z))) * (1 - _ss(-905, -940, x));
  const n = _n(x * 0.6, z * 0.6), n2 = _n(x * 0.23 + 40, z * 0.23 - 17);
  let h = (20 + 16 * n2 + 6 * n) * edge;
  h += (34 * Math.exp(-(((x + 830) / 55) ** 2 + ((z - 175) / 60) ** 2)) + 38 * Math.exp(-(((x + 690) / 50) ** 2 + ((z + 185) / 55) ** 2)) + 26 * Math.exp(-(((x + 870) / 45) ** 2 + ((z + 120) / 50) ** 2))) * edge;
  const T = { x: -770, z: 0, r: 72, h: 30 }; const d = Math.hypot(x - T.x, z - T.z);
  const k = 1 - _ss(T.r, T.r + 34, d); h = h * (1 - k) + T.h * k;
  // estrada: sobe em linha reta da borda da cidade (x = -563) até a entrada da vila
  const xe = T.x + T.r - 4;
  if (x > xe - 10) { const t = Math.max(0, Math.min(1, (-563 - x) / (-563 - xe))); const b = (1 - _ss(5, 15, Math.abs(z))) * (x > xe ? 1 : 1 - _ss(xe, xe - 10, x)); h = h * (1 - b) + T.h * t * b; }
  return Math.max(0, h);
}
export function terrainH(x, z) {
  if (x < -MAP.EDGE) return serraH(x, z);
  if (x > -235 || z > -235) return 0;
  x -= 160; z -= 160; const dx = x + 480, dz = z + 480, r = Math.hypot(dx, dz);
  if (r > 86) return 0;
  const f = Math.exp(-(r / 40) * (r / 40)) * (1 - _ss(68, 86, r));
  let h = 46 * f + 5.5 * _n(x, z) * Math.min(1, f * 3) + 3 * Math.exp(-(((r - 52) / 9) ** 2)) * (0.6 + 0.4 * _n(x * 1.7, z * 1.7));
  const ax = Math.max(0, Math.abs(x + 480) - 4); // fundo plano de 8 m
  const rv = Math.exp(-((ax / 6) ** 2)) * _ss(-452.6, -452.0, z); // ravina até a caverna (termina num paredão)
  h *= 1 - rv;
  return Math.max(0, h);
}
// chão para colisão: igual ao relevo, mas com o túnel da entrada da caverna aberto
// buracos no chão da cidade (a descida do metrô): lá dentro o chão é a escada
export const HOLES = [];
export const holeAt = (x, z) => HOLES.find((h) => x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1);
// fundo do mar: raso junto ao cais e cada vez mais fundo para longe
export function seabedY(x, z) { const d = Math.max(0, z - MAP.COAST); return -3.4 - Math.min(7, d * 0.065) + Math.sin(x * 0.045 + z * 0.021) * 0.35 + Math.sin(x * 0.013 - z * 0.05) * 0.5; }
export function terrainG(x, z) {
  if (HOLES.length && holeAt(x, z)) return -12;
  if (Math.abs(x - MOUNT.cave.x) < 3.1 && z < MOUNT.cave.z + 8 && z > MOUNT.cave.z - 1) return 0;
  return terrainH(x, z);
}
export function districtKey(i, j) {
  const r = DMAP[j + 1]; return (r && r[i + 1]) || 'R';
}
export function districtAt(x, z) { const b = blockOf(x, z); return districtKey(b.i, b.j); }

// Refúgios de sobreviventes (o primeiro é o acampamento da Estação Aurora)
const _bc = (i, j) => blockCenter(i, j);
export const REFUGES = [
  { id: 'aurora', i: 3, j: 8, name: 'Acampamento (Estação Aurora)' },
  { id: 'igreja', i: 3, j: 0, name: 'Refúgio da Capela' },
  { id: 'fabrica', i: 8, j: 1, name: 'Refúgio da Fábrica' },
  { id: 'porto', i: 8, j: 8, name: 'Refúgio do Porto' },
].map((r) => ({ ...r, x: _bc(r.i, r.j).x, z: _bc(r.i, r.j).z }));
export const inRefuge = (x, z, R = 40) => REFUGES.some((r) => Math.hypot(x - r.x, z - r.z) < R);
// Bosques pequenos espalhados pela cidade
const GROVES = [[1, 4], [8, 4], [2, 2], [6, 8]];

// Pontos de interesse
export const POI = {
  start: { x: -280, z: 285, name: 'QG da Base Delta' },
  camp: { x: -120, z: 280, r: 34, name: 'Acampamento (Estação Aurora)' },
  baseExit: { x: -162, z: 280, r: 10 },
  radio: { x: -360, z: -200, name: 'Torre de Rádio' },
  school: { x: -200, z: -360, name: 'Escola Municipal' },
  police: { x: -200, z: -120, name: 'Delegacia' },
  electronics: { x: 200, z: -200, name: 'Loja de Eletrônicos' },
  hospital: { x: 280, z: 40, name: 'Hospital Santa Luz' },
  pharmacy: { x: 40, z: 280, name: 'Farmácia Popular' },
  bunker: { x: 360, z: -280, name: 'Bunker 7' },
  park: { x: 0, z: -320, name: 'Ninho no Parque' },
  heli: { x: -200, z: 40, name: 'Helicóptero caído' },
  beam: { x: 0, z: 0, name: 'Pilar Gravitacional' },
  gens: [{ x: 0, z: -96 }, { x: -83, z: 48 }, { x: 83, z: 48 }],
  cargo: [{ x: 200, z: 205 }, { x: 360, z: 120 }, { x: 360, z: 285 }],
  survivors: [{ x: -360, z: -40 }, { x: 280, z: -120 }, { x: 360, z: 200 }, { x: 200, z: 120 }],
};
export const CRATER_R = 158;

const STYLE = { house: [1, 3, 2], apartment: [1, 2, 3], tower: [0, 0, 1, 3], shop: [3, 1, 2], warehouse: [4], military: [1], hospital: [1], school: [2] };
const TINTS = {
  plaster: [[0.93, 0.9, 0.82], [0.88, 0.86, 0.8], [0.95, 0.88, 0.72], [0.8, 0.86, 0.88], [0.92, 0.8, 0.74], [0.86, 0.9, 0.8], [0.75, 0.74, 0.72]],
  glass: [[0.85, 0.9, 1.0], [0.8, 0.85, 0.9], [0.95, 0.95, 0.95]],
  brick: [[1, 1, 1], [0.92, 0.88, 0.86], [1.0, 0.92, 0.85]],
  metal: [[0.85, 0.85, 0.85], [0.7, 0.78, 0.86], [0.85, 0.75, 0.65], [0.72, 0.8, 0.72]],
  military: [[0.72, 0.74, 0.62], [0.8, 0.8, 0.72]],
};
function tintFor(style, rng) {
  if (style === 0) return rng.pick(TINTS.glass);
  if (style === 2) return rng.pick(TINTS.brick);
  if (style === 4) return rng.pick(TINTS.metal);
  return rng.pick(TINTS.plaster);
}

export function generatePlan(seed = 1337) {
  let rng = new RNG(seed), pre = ''; // pre: prefixo dos códigos do que fica no anel de fora (os códigos da cidade não mudam, e os jogos salvos continuam valendo)
  const P = { buildings: [], props: [], containers: [], ground: [], npcs: [], spawns: [], fires: [], columns: [], decals: [], special: {}, blocks: [], fishSpots: [] };
  let cid = 0, sid = 0, bid = 0, gid = 0;
  const C = (type, x, z, rot = 0, extra = {}) => { const c = { id: 'c' + (cid++) + pre, type, x, y: extra.y || 0, z, rot, tier: extra.tier || 1, ...extra }; P.containers.push(c); return c; };
  const prop = (type, x, z, rot = 0, extra = {}) => { const p = { type, x, z, rot, ...extra }; P.props.push(p); return p; };
  const spawn = (species, x, z, r = 14, extra = {}) => { P.spawns.push({ id: 's' + (sid++) + pre, species, x, z, r, ...extra }); };
  const B = (x, z, w, d, floors, opts = {}) => {
    const style = opts.style ?? rng.pick(STYLE[opts.kind || 'house'] || [1]);
    const damage = opts.damage ?? rng.weighted([[0, 16], [1, 36], [2, 36], [3, 12]]);
    const b = {
      id: 'b' + (bid++) + pre, x, z, w, d, floors, h: 4 + (floors - 1) * 3.2, style, tint: opts.tint || tintFor(style, rng), damage,
      enterable: damage < 3 && opts.enterable !== 'never', _er: opts.enterable ?? rng.chance(0.4), door: opts.door ?? 0, kind: opts.kind || 'house', district: opts.district || 'R',
      breach: opts.breach ?? rng.chance(0.5), seed: rng.int(0, 1e6), ...opts.extra,
    };
    if (b.damage === 3) b.enterable = false;
    P.buildings.push(b);
    return b;
  };
  // Contêineres dentro de prédios são posicionados no builder (precisam da geometria interna).
  const lotOf = (i, j) => { const c = blockCenter(i, j); const h = MAP.B / 2 - 7 - MAP.SW; return { x0: c.x - h, x1: c.x + h, z0: c.z - h, z1: c.z + h, cx: c.x, cz: c.z, s: h * 2 }; };
  const doorToward = (x, z, lot) => { // lado do lote mais próximo
    const dN = z - lot.z0, dS = lot.z1 - z, dW = x - lot.x0, dE = lot.x1 - x;
    const m = Math.min(dN, dS, dW, dE);
    return m === dN ? 0 : m === dE ? 1 : m === dS ? 2 : 3;
  };
  const inCrater = (x, z) => Math.hypot(x, z) < CRATER_R;
  const groundLoot = (x, z, tier = 1) => P.ground.push({ id: 'g' + (gid++) + pre, x, z, tier });

  // ---------- Geradores por distrito ----------
  function residential(i, j, lot, dk) {
    const sub = rng.chance(0.5) ? 2 : 3;
    const ps = lot.s / sub;
    for (let a = 0; a < sub; a++) for (let b = 0; b < sub; b++) {
      if (sub === 3 && a === 1 && b === 1) { // pátio central
        if (rng.chance(0.6)) prop('tree', lot.x0 + ps * 1.5, lot.z0 + ps * 1.5, 0, { dead: rng.chance(0.6), s: rng.range(0.9, 1.3) });
        continue;
      }
      const cx = lot.x0 + ps * (a + 0.5), cz = lot.z0 + ps * (b + 0.5);
      if (rng.chance(0.12)) { // terreno vazio
        prop('rubble', cx, cz, rng.range(0, 6), { s: rng.range(0.8, 1.4) });
        if (rng.chance(0.4)) C('entulho', cx + rng.range(-3, 3), cz + rng.range(-3, 3));
        continue;
      }
      const apt = sub === 2 && rng.chance(0.4);
      const w = apt ? rng.range(16, 20) : rng.range(9, Math.min(15, ps - 5)), d = apt ? rng.range(16, 20) : rng.range(9, Math.min(15, ps - 5));
      const x = cx + rng.range(-1, 1) * (ps - w - 4) * 0.4, z = cz + rng.range(-1, 1) * (ps - d - 4) * 0.4;
      B(x, z, w, d, apt ? rng.int(4, 7) : rng.int(1, 3), { kind: apt ? 'apartment' : 'house', door: doorToward(x, z, lot), district: dk, enterable: rng.chance(apt ? 0.6 : 0.75) });
      if (rng.chance(0.35)) prop('tree', x + (w / 2 + 2.5) * rng.sign(), z + rng.range(-d / 2, d / 2), 0, { dead: rng.chance(0.7), s: rng.range(0.7, 1.2) });
      if (rng.chance(0.25)) prop('car', x + (w / 2 + 3.5) * rng.sign(), z + rng.range(-3, 3), rng.range(-0.4, 0.4) + Math.PI / 2, { burned: rng.chance(0.6), trunk: rng.chance(0.4) ? C('porta_malas', 0, 0) : null });
      if (rng.chance(0.2)) prop('fence', x, z + (d / 2 + 3) * rng.sign(), 0, { len: w + 4 });
    }
    if (rng.chance(0.4)) prop('pole', lot.x0 - 1.2, lot.z0 + rng.range(5, lot.s - 5), 0, { lean: rng.range(-0.3, 0.3) });
  }
  function centro(i, j, lot, dk) {
    const r = rng.next();
    if (r < 0.32) { // torre única
      const w = rng.range(30, 44), d = rng.range(30, 44);
      const b = B(lot.cx + rng.range(-3, 3), lot.cz + rng.range(-3, 3), w, d, rng.int(9, 26), { kind: 'tower', door: rng.int(0, 3), district: dk, damage: rng.weighted([[0, 15], [1, 35], [2, 38], [3, 12]]), enterable: rng.chance(0.5) });
      if (b.damage >= 1 && rng.chance(0.5)) P.columns.push({ x: b.x, y: b.h * 0.8, z: b.z, s: rng.range(0.8, 1.4) });
    } else if (r < 0.62) { // dois prédios médios
      const vert = rng.chance(0.5);
      for (const k of [-1, 1]) {
        const w = vert ? rng.range(22, 26) : rng.range(44, 54), d = vert ? rng.range(44, 54) : rng.range(22, 26);
        const x = lot.cx + (vert ? k * 15 : rng.range(-2, 2)), z = lot.cz + (vert ? rng.range(-2, 2) : k * 15);
        const b = B(x, z, w, d, rng.int(4, 12), { kind: rng.chance(0.5) ? 'shop' : 'tower', door: doorToward(x, z, lot), district: dk, enterable: rng.chance(0.7) });
        if (b.damage === 2 && rng.chance(0.25)) P.columns.push({ x: b.x, y: b.h * 0.7, z: b.z, s: 0.9 });
      }
    } else if (r < 0.8) { // quatro lojas
      for (const a of [-1, 1]) for (const c of [-1, 1]) {
        if (rng.chance(0.15)) { prop('rubble', lot.cx + a * 15, lot.cz + c * 15, rng.range(0, 6), { s: 1.3 }); continue; }
        const w = rng.range(20, 26), d = rng.range(20, 26);
        const x = lot.cx + a * 15, z = lot.cz + c * 15;
        B(x, z, w, d, rng.int(2, 6), { kind: 'shop', door: doorToward(x, z, lot), district: dk, enterable: rng.chance(0.75) });
      }
    } else { // praça destruída
      prop('plaza', lot.cx, lot.cz, 0, { s: lot.s });
      prop('statue', lot.cx, lot.cz, rng.range(0, 6));
      for (let k = 0; k < 4; k++) prop('tree', lot.cx + rng.range(-24, 24), lot.cz + rng.range(-24, 24), 0, { dead: true, s: rng.range(0.9, 1.3) });
      for (let k = 0; k < 3; k++) prop('bench', lot.cx + rng.range(-20, 20), lot.cz + rng.range(-20, 20), rng.range(0, 6));
      if (rng.chance(0.5)) { prop('crater', lot.cx + rng.range(-15, 15), lot.cz + rng.range(-15, 15), 0, { s: rng.range(8, 14) }); }
      for (let k = rng.int(1, 3); k > 0; k--) C(rng.chance(0.45) ? 'corpo' : 'mochila', lot.cx + rng.range(-20, 20), lot.cz + rng.range(-20, 20), rng.range(0, 6));
      if (rng.chance(0.3)) C('suprimento', lot.cx + rng.range(-18, 18), lot.cz + rng.range(-18, 18), rng.range(0, 6), { tier: 2 });
    }
  }
  function industrial(i, j, lot, dk) {
    const r = rng.next();
    if (r < 0.55) { // galpão grande
      const w = rng.range(42, 54), d = rng.range(26, 34);
      const rot = rng.chance(0.5);
      const x = lot.cx + rng.range(-3, 3), z = lot.cz + (rot ? 0 : rng.range(-8, 8));
      B(x, z, rot ? d : w, rot ? w : d, rng.int(3, 4), { kind: 'warehouse', style: 4, door: rng.int(0, 3), district: dk, enterable: rng.chance(0.75), damage: rng.weighted([[0, 30], [1, 40], [2, 25], [3, 5]]) });
      for (let k = 0; k < rng.int(1, 3); k++) prop('barrels', lot.cx + rng.range(-26, 26), lot.z1 - rng.range(2, 6), 0);
    } else if (r < 0.8) { // fábrica com chaminé e tanques
      const x = lot.cx - 10, z = lot.cz;
      B(x, z, 30, 40, rng.int(3, 5), { kind: 'warehouse', style: rng.pick([4, 1]), door: 3, district: dk, enterable: rng.chance(0.6) });
      prop('chimney', lot.cx + 14, lot.cz - 18, 0, { h: rng.range(26, 40), broken: rng.chance(0.4) });
      prop('tank', lot.cx + 18, lot.cz + 4, 0, { r: rng.range(5, 7), h: rng.range(8, 12) });
      if (rng.chance(0.6)) prop('tank', lot.cx + 18, lot.cz + 20, 0, { r: rng.range(4, 6), h: rng.range(6, 10) });
      if (rng.chance(0.3)) P.columns.push({ x: lot.cx + 14, y: 30, z: lot.cz - 18, s: 1.2 });
    } else { // pátio de contêineres/caminhões
      for (let k = 0; k < rng.int(4, 8); k++) prop('container', lot.cx + rng.range(-24, 24), lot.cz + rng.range(-24, 24), rng.chance(0.5) ? 0 : Math.PI / 2, { stack: rng.int(1, 2), color: rng.int(0, 5) });
      prop('truck', lot.cx + rng.range(-15, 15), lot.cz + rng.range(-15, 15), rng.range(0, 6), { burned: rng.chance(0.5) });
      C('ferramentas', lot.cx + rng.range(-20, 20), lot.cz + rng.range(-20, 20), rng.range(0, 6), { tier: 2 });
    }
    prop('fenceRing', lot.cx, lot.cz, 0, { s: lot.s + 2, gaps: rng.int(1, 3) });
  }
  function porto(i, j, lot, dk) {
    if (rng.chance(0.55)) {
      const vert = rng.chance(0.5);
      for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) {
        if (rng.chance(0.3)) continue;
        const x = lot.cx + (vert ? b * 9 : a * 12.5), z = lot.cz + (vert ? a * 12.5 : b * 9);
        prop('container', x, z, vert ? Math.PI / 2 : 0, { stack: rng.int(1, 3), color: rng.int(0, 5), long: true });
      }
      if (rng.chance(0.5)) C('caixa', lot.cx + rng.range(-25, 25), lot.cz + rng.range(-25, 25), 0, { tier: 2 });
    } else {
      const x = lot.cx, z = lot.cz;
      B(x, z, rng.range(40, 50), rng.range(24, 30), 3, { kind: 'warehouse', style: 4, door: doorToward(x, z + 20, lot), district: dk, enterable: rng.chance(0.7) });
    }
    if (rng.chance(0.4)) prop('forklift', lot.cx + rng.range(-22, 22), lot.cz + rng.range(-22, 22), rng.range(0, 6));
  }
  function park(i, j, lot, dk) { // floresta densa: pinheiros, árvores, arbustos, troncos caídos e pedras, cortada por uma trilha
    const horizPath = rng.chance(0.5); const cabin = rng.chance(0.4);
    const cab = cabin ? { x: lot.cx + rng.pick([-18, 18]), z: lot.cz + rng.pick([-18, 18]) } : null;
    if (cab) B(cab.x, cab.z, 8, 7, 1, { kind: 'house', style: 2, door: doorToward(cab.x, cab.z, lot), district: dk, damage: 1, extra: { cabin: true } });
    const free = (x, z, r) => { const off = horizPath ? Math.abs(z - lot.cz) : Math.abs(x - lot.cx); if (off < 3 + r) return false; if (cab && Math.abs(x - cab.x) < 7 + r && Math.abs(z - cab.z) < 7 + r) return false; if (Math.hypot(x - POI.park.x, z - POI.park.z - 20) < 14) return false; return true; };
    for (let k = 0; k < 85; k++) {
      const x = lot.cx + rng.range(-31, 31), z = lot.cz + rng.range(-31, 31); if (!free(x, z, 1)) continue;
      const t = rng.next();
      if (t < 0.5) prop('pine', x, z, 0, { s: rng.range(0.75, 1.35), dead: rng.chance(0.12) });
      else if (t < 0.78) prop('tree', x, z, 0, { dead: rng.chance(0.2), burnt: rng.chance(0.08), s: rng.range(0.9, 1.5) });
      else if (t < 0.92) prop('bush', x, z, 0, { s: rng.range(0.7, 1.3) });
      else if (t < 0.96) prop('log', x, z, rng.range(0, 6), { s: rng.range(0.7, 1.1) });
      else prop('rock', x, z, 0, { s: rng.range(0.5, 1.4) });
    }
    prop('path', lot.cx, lot.cz, horizPath ? 0 : Math.PI / 2, { len: lot.s });
    for (let k = 0; k < 2; k++) prop('bench', lot.cx + (horizPath ? rng.range(-25, 25) : 3.2), lot.cz + (horizPath ? 3.2 : rng.range(-25, 25)), horizPath ? Math.PI : -Math.PI / 2);
    for (let k = rng.int(1, 2); k > 0; k--) C(rng.pick(['mochila', 'corpo']), lot.cx + rng.range(-20, 20), lot.cz + rng.range(-20, 20), rng.range(0, 6));
  }
  function military(i, j, lot, dk) {
    const r = rng.next();
    if (r < 0.35) { // hangar
      prop('hangar', lot.cx, lot.cz, rng.chance(0.5) ? 0 : Math.PI / 2, { w: 30, l: 44, broken: rng.chance(0.5) });
      C('caixa_militar', lot.cx + rng.range(-8, 8), lot.cz + rng.range(-12, 12), 0, { tier: 2 });
      prop(rng.chance(0.5) ? 'heli' : 'truck', lot.cx + rng.range(-6, 6), lot.cz + rng.range(-8, 8), rng.range(0, 6), { burned: true });
    } else if (r < 0.7) { // alojamentos
      for (const k of [-1, 1]) {
        const x = lot.cx + k * 15, z = lot.cz;
        B(x, z, 16, 44, 1, { kind: 'military', style: 1, tint: rng.pick(TINTS.military), door: k < 0 ? 3 : 1, district: dk, enterable: rng.chance(0.7), damage: rng.weighted([[0, 30], [1, 40], [2, 30]]) });
      }
    } else { // pátio com veículos
      prop(rng.chance(0.5) ? 'tankWreck' : 'apc', lot.cx + rng.range(-12, 12), lot.cz + rng.range(-12, 12), rng.range(0, 6));
      prop('truck', lot.cx + rng.range(-20, 20), lot.cz + rng.range(-20, 20), rng.range(0, 6), { burned: rng.chance(0.7), military: true });
      prop('sandbags', lot.cx + rng.range(-20, 20), lot.cz + rng.range(-20, 20), rng.range(0, 6), { len: 8 });
      C('caixa_militar', lot.cx + rng.range(-20, 20), lot.cz + rng.range(-20, 20), rng.range(0, 6), { tier: 2 });
      if (rng.chance(0.5)) C('corpo', lot.cx + rng.range(-20, 20), lot.cz + rng.range(-20, 20), rng.range(0, 6), { soldier: true, tier: 2 });
    }
    prop('fenceRing', lot.cx, lot.cz, 0, { s: lot.s + 2, gaps: 2, barbed: true });
    if (rng.chance(0.4)) prop('tower', lot.x0 + 3, lot.z0 + 3, 0);
  }
  // Mata da Neblina: árvores altas, clareira com acampamento abandonado, cabana ou torre de vigia
  function mata(i, j, lot, dk) {
    const kind = rng.weighted([['camp', 4], ['cabana', 3], ['torre', 3], ['fechada', 3]]), ox = lot.cx + rng.range(-9, 9), oz = lot.cz + rng.range(-9, 9), clear = kind === 'fechada' ? 0 : kind === 'camp' ? 11 : 8.5;
    if (kind === 'cabana') { const b = B(ox, oz, 9, 8, 1, { kind: 'house', style: 2, door: doorToward(ox, oz, lot), district: dk, damage: rng.int(0, 1), enterable: true, extra: { cabin: true } }); prop('log', b.x + 7, b.z - 2, rng.range(0, 6), { s: 0.9 }); C('caixa', b.x - 6.2, b.z + 2, 0.3, { tier: 2 }); }
    else if (kind === 'camp') { prop('tent', ox - 4, oz + 3, 0.5, { s: 1 }); prop('tent', ox + 4.5, oz + 2, -0.7, { s: 1 }); prop('campfire', ox, oz - 1, 0); C('mochila', ox + 2.4, oz - 3, rng.range(0, 6), { tier: 2 }); C(rng.pick(['corpo', 'caixa']), ox - 3.4, oz - 3.4, rng.range(0, 6), { tier: 2 }); prop('log', ox + 1, oz + 4.6, 1.5, { s: 0.8 }); if (rng.chance(0.5)) P.fires.push({ x: ox, y: 0.3, z: oz - 1, s: 0.7, smoke: true }); }
    else if (kind === 'torre') { prop('tower', ox, oz, 0); C('caixa_militar', ox + 3.4, oz + 2.6, rng.range(0, 6), { tier: 2 }); prop('sandbags', ox - 4, oz + 4, 0.4, { len: 6 }); }
    const far = inMount(lot.cx, lot.cz) ? 40 : 32, n = far > 32 ? 95 : 84; // junto da serra não tem rua: a mata fecha tudo
    for (let k = 0; k < n; k++) {
      const x = lot.cx + rng.range(-far, far), z = lot.cz + rng.range(-far, far); if ((clear && Math.hypot(x - ox, z - oz) < clear) || (x < -400 && Math.abs(z) < 11) || terrainH(x, z) > 0.4) continue;
      const t = rng.next();
      if (t < 0.46) prop('pine', x, z, 0, { s: rng.range(0.95, 1.7), dead: rng.chance(0.08) });
      else if (t < 0.7) prop('tree', x, z, 0, { dead: rng.chance(0.12), s: rng.range(1.1, 1.75) });
      else if (t < 0.88) prop('bush', x, z, 0, { s: rng.range(0.7, 1.5) });
      else if (t < 0.93) prop('log', x, z, rng.range(0, 6), { s: rng.range(0.8, 1.3) });
      else prop('rock', x, z, 0, { s: rng.range(0.6, 2) });
    }
    if (rng.chance(0.7)) C(rng.pick(['mochila', 'corpo', 'entulho']), lot.cx + rng.range(-22, 22), lot.cz + rng.range(-22, 22), rng.range(0, 6));
  }
  // Sítios da Boa Terra: casa, celeiro, plantação, silo, catavento, trator e feno
  function sitio(i, j, lot, dk) {
    const sx = rng.sign(), sz = rng.sign(), W = (u, v) => [lot.cx + sx * u, lot.cz + sz * v]; const bw = rng.range(15, 18), bd = rng.range(20, 24);
    { const [x, z] = W(-17, -14); B(x, z, rng.range(11, 13), rng.range(10, 12), rng.int(1, 2), { kind: 'house', style: rng.pick([1, 2]), tint: rng.pick([[0.95, 0.9, 0.78], [0.8, 0.88, 0.92], [0.94, 0.82, 0.74]]), door: doorToward(x, z, lot), district: dk, enterable: true, damage: rng.int(0, 2) }); }
    { const [x, z] = W(17, -12); B(x, z, bw, bd, 2, { kind: 'warehouse', style: 4, tint: rng.pick([[0.72, 0.26, 0.2], [0.66, 0.3, 0.22], [0.5, 0.36, 0.26]]), door: sz > 0 ? 2 : 0, district: dk, enterable: true, damage: rng.int(0, 1), breach: false, extra: { celeiro: true } }); C('ferramentas', x - sx * (bw / 2 + 1.6), z + 3, 0, { tier: 2 }); }
    { const [x, z] = W(-9, 15); prop('plantacao', x, z, 0, { w: 38, d: 24, k: rng.int(0, 2), seed: rng.int(0, 1e5) }); prop('espantalho', x + rng.range(-9, 9), z + rng.range(-5, 5), rng.range(0, 6)); }
    { const [x, z] = W(25.5, 9); prop('silo', x, z, 0, { h: rng.range(8, 11) }); } { const [x, z] = W(18, 25); prop('catavento', x, z, rng.range(0, 6), { h: 11 }); }
    { const [x, z] = W(0, -4); prop('trator', x, z, rng.range(0, 6), { rust: rng.chance(0.6) }); }
    for (let k = rng.int(3, 5); k > 0; k--) { const [x, z] = W(rng.range(13, 20), rng.range(3, 9)); prop('feno', x, z, rng.range(0, 6), { round: rng.chance(0.6) }); }
    for (const [u, v, len, r] of [[0, 30.5, 56, 0], [-30.5, 6, 46, Math.PI / 2]]) { const [x, z] = W(u, v); prop('fence', x, z, r, { len }); }
    for (let k = 0; k < 5; k++) { const [x, z] = W(rng.pick([-29, 29, 6, -3]), rng.pick([-29, 0, -24])); prop('tree', x + rng.range(-2, 2), z + rng.range(-2, 2), 0, { s: rng.range(1, 1.5), dead: rng.chance(0.15) }); }
    C(rng.pick(['caixa', 'mochila']), ...W(8, -20), rng.range(0, 6), { tier: 1 }); if (rng.chance(0.5)) C('corpo', ...W(-6, 0), rng.range(0, 6), { tier: 1 });
  }
  const S0 = MAP.COAST; // beira do mar
  function waterfront(i, lot) {
    for (let k = 0; k < 4; k++) prop('bench', lot.x0 + rng.range(4, lot.s - 4), S0 - 8, 0);
    if (i === 1 || i === 4 || i === 8) { // ponto de pesca: píer comprido com cabana na ponta
      const x = lot.cx; prop('fishPier', x, S0 + 30, 0);
      for (const [dx, z, fx, fz] of [[-8.2, S0 + 59, -1, 0], [8.2, S0 + 59, 1, 0], [-6, S0 + 65.2, 0, 1], [6, S0 + 65.2, 0, 1]]) P.fishSpots.push({ x: x + dx, z, fx, fz });
      C('caixa', x + 1.9, S0 + 63.6, 0.2, { y: 0.2 }); // dentro da cabana
      prop('boat', x + 9, S0 + 40, 0.05, { sunk: false, small: true });
      // baú afundado perto do píer (mergulhe para pegar)
      const bx = x + (rng.chance(0.5) ? -1 : 1) * rng.range(10, 18), bz = rng.range(S0 + 40, S0 + 75); C('caixa_militar', bx, bz, rng.range(0, 6), { y: seabedY(bx, bz), tier: 2, sunk: true });
    } else if (i === 6) prop('pier', lot.cx, S0 + 25, 0);
    if (i >= 6 && rng.chance(0.5)) prop('crane', lot.cx + rng.range(-15, 15), S0 - 5, 0);
    if (rng.chance(0.5)) prop('boat', lot.cx + rng.range(-25, 25), S0 + 35 + rng.range(-5, 10), rng.range(0, 6), { sunk: rng.chance(0.6) });
    if (!P.oceanDone) { P.oceanDone = true; ocean(); }
  }
  // mar aberto: barcos boiando (dá para subir e revistar) e naufrágios no fundo com baús
  function ocean() {
    const r = new RNG(9090); P.wrecks = [];
    const onDeck = (x, z, rot, dz) => [x + Math.sin(rot) * dz, z + Math.cos(rot) * dz];
    for (let k = 0; k < 12; k++) {
      const x = r.range(-370, 370), z = r.range(S0 + 85, S0 + 235), rot = r.range(0, 6.28);
      prop('boat', x, z, rot, { sunk: false, deck: true });
      if (r.chance(0.7)) { const [cx, cz] = onDeck(x, z, rot, 2.6); C(r.pick(['caixa', 'mochila', 'corpo', 'caixa']), cx, cz, rot, { y: 0.8, tier: 2 }); }
    }
    // o barco do irmão do Seu Tonico
    { const x = -145, z = S0 + 190, rot = 0.6; prop('boat', x, z, rot, { sunk: false, deck: true, named: true }); const [cx, cz] = onDeck(x, z, rot, -2.5); C('caixa', cx, cz, rot, { y: 0.8, id: 'diario' }); P.special.estrela = { x, z }; }
    // naufrágios com baús (três deles têm os cofres da missão)
    const sites = [[-300, S0 + 155], [50, S0 + 200], [310, S0 + 140]];
    sites.forEach(([x, z], k) => { prop('boat', x, z, r.range(0, 6.28), { sunk: true }); const bx = x + 5, bz = z + 2; C('caixa_militar', bx, bz, r.range(0, 6.28), { y: seabedY(bx, bz), id: 'tesouro' + (k + 1), tier: 3, sunk: true }); P.wrecks.push({ x, z }); });
    for (let k = 0; k < 5; k++) { const x = r.range(-370, 370), z = r.range(S0 + 90, S0 + 240); prop('boat', x, z, r.range(0, 6.28), { sunk: true }); if (r.chance(0.7)) { const bx = x + r.range(-4, 4), bz = z + r.range(3, 6); C('caixa_militar', bx, bz, r.range(0, 6.28), { y: seabedY(bx, bz), tier: 2, sunk: true }); } }
  }

  // ---------- Blocos ----------
  const SPECIAL = new Set(['1,8', '0,8', '1,7', '2,8', '3,8', '0,2', '2,0', '2,3', '7,2', '8,5', '5,8', '9,1', '2,5', '9,4', '5,1', '4,2', '0,6']);
  const block = (i, j) => {
    const dk = districtKey(i, j);
    const lot = lotOf(i, j);
    P.blocks.push({ i, j, dk, lot });
    if (dk === 'X' || dk === 'T') return;
    if (dk === 'W') { waterfront(i, lot); return; }
    if (SPECIAL.has(i + ',' + j)) return;
    if (dk === 'R') residential(i, j, lot, dk);
    else if (dk === 'C') centro(i, j, lot, dk);
    else if (dk === 'I') industrial(i, j, lot, dk);
    else if (dk === 'D') porto(i, j, lot, dk);
    else if (dk === 'P') park(i, j, lot, dk);
    else if (dk === 'M') military(i, j, lot, dk);
    else if (dk === 'F') mata(i, j, lot, dk);
    else if (dk === 'S') sitio(i, j, lot, dk);
  };
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) block(i, j);

  // ---------- Pontos de interesse ----------
  { // QG (início)
    const lot = lotOf(1, 8);
    B(lot.cx, lot.cz + 2, 34, 26, 3, { kind: 'hq', style: 1, tint: TINTS.military[1], door: 1, district: 'M', enterable: true, damage: 2, breach: true, extra: { start: true } });
    prop('flagpole', lot.cx + 22, lot.cz - 16, 0);
    prop('sandbags', lot.cx + 24, lot.cz + 6, Math.PI / 2, { len: 10 });
    prop('tankWreck', lot.cx - 14, lot.cz - 24, 0.4);
    prop('fenceRing', lot.cx, lot.cz, 0, { s: lot.s + 2, gaps: 3, barbed: true });
  }
  { // Arsenal
    const lot = lotOf(0, 8);
    B(lot.cx + 4, lot.cz, 24, 20, 1, { kind: 'armory', style: 1, tint: TINTS.military[0], door: 1, district: 'M', enterable: true, damage: 1, breach: false });
    B(lot.cx - 2, lot.cz + 24, 30, 12, 1, { kind: 'military', style: 1, tint: TINTS.military[1], door: 0, district: 'M', enterable: false, damage: 2 });
    prop('apc', lot.cx - 18, lot.cz - 18, 1.2);
    prop('fenceRing', lot.cx, lot.cz, 0, { s: lot.s + 2, gaps: 2, barbed: true });
  }
  { // Alojamento
    const lot = lotOf(1, 7);
    B(lot.cx, lot.cz - 6, 40, 16, 2, { kind: 'barracks', style: 1, tint: TINTS.military[0], door: 0, district: 'M', enterable: true, damage: 1, breach: true });
    prop('heliPad', lot.cx, lot.cz + 18, 0);
    prop('heli', lot.cx + 6, lot.cz + 18, 2.2, { burned: true });
    prop('fenceRing', lot.cx, lot.cz, 0, { s: lot.s + 2, gaps: 2, barbed: true });
    C('corpo', lot.cx - 12, lot.cz + 14, 1, { soldier: true, tier: 2 });
  }
  { // Bloco de transição com aliens tutoriais
    const lot = lotOf(2, 8);
    prop('tankWreck', lot.cx - 6, lot.cz - 10, 2.6);
    prop('sandbags', lot.cx + 10, lot.cz + 14, 0.3, { len: 9 });
    prop('truck', lot.cx + 14, lot.cz - 16, 1.7, { burned: true, military: true });
    prop('crater', lot.cx, lot.cz + 6, 0, { s: 12 });
    C('caixa_militar', lot.cx - 18, lot.cz + 18, 0.5, { tier: 1 });
    prop('fenceRing', lot.cx, lot.cz, 0, { s: lot.s + 2, gaps: 3, barbed: true });
    spawn(['rastejador', 'rastejador'], lot.cx, lot.cz - 2, 12, { tutorial: true });
  }
  { // Acampamento
    const lot = lotOf(3, 8);
    P.special.camp = { x: lot.cx, z: lot.cz };
    prop('station', lot.cx - 18, lot.cz - 20, 0);
    HOLES.length = 0; HOLES.push({ x0: lot.cx - 18 - 2.8, x1: lot.cx - 18 + 2.8, z0: lot.cz - 20 - 4.55, z1: lot.cz - 20 + 4.5 }); P.holes = HOLES.slice();
    prop('campfire', lot.cx, lot.cz + 2, 0);
    P.fires.push({ x: lot.cx, y: 0.3, z: lot.cz + 2, s: 1.0, smoke: true, camp: true });
    for (const [dx, dz] of [[-22, 14], [22, 14], [22, -14], [-6, 24], [14, 24]]) P.fires.push({ x: lot.cx + dx, y: 1.0, z: lot.cz + dz, s: 0.45, smoke: false, barrel: true }), prop('barrel', lot.cx + dx, lot.cz + dz, 0, { fire: true });
    const tents = [[-14, 10, 0.2], [14, 8, -0.3], [16, -8, 1.6], [-4, 16, 0.1], [6, -12, 0]];
    for (const [dx, dz, r] of tents) prop('tent', lot.cx + dx, lot.cz + dz, r, { s: 1 });
    prop('camptable', lot.cx - 8, lot.cz - 6, 0.3);
    prop('bau', lot.cx + 4, lot.cz - 9, 0); P.special.stash = { x: lot.cx + 4, z: lot.cz - 9 + 0.9 };
    prop('radiotable', lot.cx + 10, lot.cz - 2, -0.4);
    prop('stall', lot.cx - 20, lot.cz + 2, Math.PI / 2);
    prop('medtent', lot.cx + 20, lot.cz + 18, -Math.PI / 2);
    prop('campwall', lot.cx, lot.cz, 0, { s: lot.s + 4 });
    C('caixa', lot.cx - 10, lot.cz - 12, 0.2, { tier: 1, camp: true });
    P.npcs.push({ id: 'marta', x: lot.cx - 6, z: lot.cz - 3, rot: 2.6 });
    P.npcs.push({ id: 'rafa', x: lot.cx + 10, z: lot.cz - 4.2, rot: 0.2 });
    P.npcs.push({ id: 'caio', x: lot.cx + 18, z: lot.cz + 15, rot: -2.2 });
    P.npcs.push({ id: 'tonico', x: lot.cx - 17.5, z: lot.cz + 2, rot: -Math.PI / 2 });
    P.npcs.push({ id: 'joana', x: lot.cx - 12, z: lot.cz + 7, rot: 2.2 });
    P.npcs.push({ id: 'bruno', x: lot.cx + 4, z: lot.cz + 6, rot: 3.6 });
  }
  { // Torre de rádio
    const lot = lotOf(0, 2);
    prop('radioTower', lot.cx, lot.cz, 0, { h: 62 });
    B(lot.cx - 18, lot.cz + 18, 14, 12, 1, { kind: 'military', style: 1, door: 1, district: 'R', enterable: true, damage: 1, breach: false });
    prop('fenceRing', lot.cx, lot.cz, 0, { s: 46, gaps: 1, barbed: true });
    P.special.radioPanel = { x: lot.cx + 3.2, z: lot.cz, rot: -Math.PI / 2 };
    spawn(['vigia'], lot.cx, lot.cz, 26, { guard: true });
    spawn(['sentinela', 'sentinela'], lot.cx + 10, lot.cz + 14, 14, { guard: true });
    for (let k = 0; k < 3; k++) prop('tree', lot.cx + rng.range(-28, 28), lot.z1 - 4, 0, { dead: true, s: 1.1 });
  }
  { // Escola (2,0)
    const lot = lotOf(2, 0);
    B(lot.cx, lot.cz - 4, 46, 26, 3, { kind: 'school', style: 2, door: 2, district: 'R', enterable: true, damage: 1, breach: true });
    prop('court', lot.cx, lot.cz + 20, 0);
    P.npcs.push({ id: 'lia', x: lot.cx + 14, z: lot.cz - 10, rot: 0, hidden: true });
    spawn(['rastejador', 'rastejador', 'rastejador'], lot.cx - 10, lot.cz + 24, 12, { guard: true });
  }
  { // Delegacia
    const lot = lotOf(2, 3);
    B(lot.cx, lot.cz, 34, 26, 3, { kind: 'police', style: 3, tint: [0.88, 0.9, 0.95], door: 2, district: 'C', enterable: true, damage: 1, breach: true });
    prop('policeCar', lot.cx - 12, lot.cz + 20, 0.3, { burned: true });
    prop('policeCar', lot.cx + 10, lot.cz + 22, -0.6, { burned: false });
    prop('barrier', lot.cx, lot.cz + 26, 0, { len: 12 });
    spawn(['rastejador', 'rastejador', 'rastejador', 'sentinela'], lot.cx, lot.cz + 22, 14, { guard: true });
  }
  { // Loja de eletrônicos
    const lot = lotOf(7, 2);
    B(lot.cx - 10, lot.cz, 30, 40, 4, { kind: 'electronics', style: 3, tint: [0.92, 0.92, 0.9], door: 3, district: 'C', enterable: true, damage: 2, breach: true });
    B(lot.cx + 20, lot.cz - 14, 16, 24, 7, { kind: 'shop', district: 'C', enterable: false });
    spawn(['sentinela', 'sentinela'], lot.cx - 20, lot.cz, 14, { guard: true });
    spawn(['vigia'], lot.cx, lot.cz + 10, 30, { guard: true });
  }
  { // Hospital
    const lot = lotOf(8, 5);
    B(lot.cx, lot.cz - 14, 50, 26, 6, { kind: 'hospital', style: 1, tint: [0.95, 0.95, 0.93], door: 2, district: 'C', enterable: true, damage: 2, breach: true });
    prop('ambulance', lot.cx - 16, lot.cz + 14, 0.8, { burned: false });
    prop('ambulance', lot.cx + 8, lot.cz + 20, -0.4, { burned: true });
    P.special.colonel = { x: lot.cx + 16, z: lot.cz + 16 };
    P.npcs.push({ id: 'vieira', x: lot.cx - 14, z: lot.cz - 18, rot: 0.3, sitting: true });
    spawn(['colosso'], lot.cx + 12, lot.cz + 14, 10, { guard: true });
    spawn(['rastejador', 'rastejador', 'rastejador'], lot.cx - 10, lot.cz + 20, 12, { guard: true });
  }
  { // Farmácia
    const lot = lotOf(5, 8);
    B(lot.cx - 12, lot.cz - 10, 22, 18, 2, { kind: 'pharmacy', style: 3, tint: [0.9, 0.95, 0.9], door: 2, district: 'C', enterable: true, damage: 1, breach: false });
    B(lot.cx + 14, lot.cz + 10, 24, 30, 8, { kind: 'tower', district: 'C', enterable: false });
    spawn(['rastejador', 'rastejador', 'rastejador', 'cuspidor'], lot.cx - 6, lot.cz + 16, 14, { guard: true });
  }
  { // Bunker 7
    const lot = lotOf(9, 1);
    prop('bunker', lot.cx, lot.cz, 0);
    P.special.bunker = { x: lot.cx, z: lot.cz };
    B(lot.cx - 20, lot.cz + 20, 16, 14, 2, { kind: 'military', style: 1, tint: TINTS.military[0], door: 1, district: 'I', enterable: true, damage: 2 });
    prop('fenceRing', lot.cx, lot.cz, 0, { s: lot.s + 2, gaps: 1, barbed: true });
    prop('tankWreck', lot.cx + 18, lot.cz + 20, 2.2);
    spawn(['colosso', 'sentinela', 'sentinela'], lot.cx, lot.cz + 16, 12, { guard: true });
    spawn(['vigia'], lot.cx, lot.cz, 24, { guard: true });
  }
  { // Naves alienígenas caídas: dá para entrar pelo rasgo do casco
    const sites = [[9, 4, 0.4], [5, 1, 2.2], [4, 2, -1.1]];
    P.ships = [];
    for (const [i, j, rot] of sites) {
      const lot = lotOf(i, j); const R = 10;
      prop('naveCaida', lot.cx, lot.cz, rot, { s: R });
      const L = (lx, lz) => [lot.cx + Math.cos(rot) * lx + Math.sin(rot) * lz, lot.cz - Math.sin(rot) * lx + Math.cos(rot) * lz];
      for (const [lx, lz] of [[-6, 3], [-4, -5], [3, -6]]) { const [x, z] = L(lx, lz); C('capsula', x, z, rng.range(0, 6), { tier: 3 }); }
      { const [x, z] = L(-9, 0); C('caixa_militar', x, z, rot, { tier: 2 }); }
      if (P.ships.length === 0) { const [x, z] = L(-2, 4); C('cofre', x, z, rot, { id: 'fenix2', name: 'Computador da Fênix (roubado pelos aliens)', tier: 3 }); }
      const [ex, ez] = L(R * 1.35 + 4, 1.5);
      P.ships.push({ x: lot.cx, z: lot.cz, door: { x: ex, z: ez } });
      spawn(['sentinela', 'rastejador', 'rastejador'], lot.cx, lot.cz, 6, { guard: true });
      spawn(['ceifador', 'ceifador'], lot.cx + 18, lot.cz - 14, 8, { guard: true });
      spawn(['vigia', 'cuspidor'], ex, ez, 16, { guard: true });
      for (let k = 0; k < 10; k++) { const a = rng.range(0, 6.28), r = rng.range(16, 26); prop(rng.pick(['debris', 'debris', 'rubble']), lot.cx + Math.cos(a) * r, lot.cz + Math.sin(a) * r, rng.range(0, 6)); }
      P.fires.push({ x: lot.cx + rng.range(-12, 12), y: 0.5, z: lot.cz + 15, s: 1.4, smoke: true });
    }
  }
  { // Base Aérea: a nave Fênix caída
    const lot = lotOf(0, 6);
    prop('heliPad', lot.cx - 14, lot.cz + 14, 0);
    prop('fenix', lot.cx, lot.cz, 0.5, { broken: true });
    P.special.fenix = { x: lot.cx, z: lot.cz };
    prop('fenceRing', lot.cx, lot.cz, 0, { s: lot.s + 2, gaps: 2, barbed: true });
    for (const [dx, dz, r] of [[12, -10, 0.3], [-12, -12, 1.2], [14, 8, 2.1]]) prop('sandbags', lot.cx + dx, lot.cz + dz, r, { len: 6 });
    prop('tankWreck', lot.cx - 18, lot.cz - 18, 0.8); prop('crater', lot.cx + 6, lot.cz - 14, 0, { s: 7 });
    C('caixa_militar', lot.cx + 9, lot.cz + 6, 0.4, { tier: 2 }); C('ferramentas', lot.cx - 6, lot.cz + 8, 1.2, { tier: 2 });
    P.fires.push({ x: lot.cx - 3, y: 0.5, z: lot.cz - 6, s: 1.0, smoke: true });
    spawn(['ceifador', 'sentinela', 'sentinela'], lot.cx + 8, lot.cz - 8, 10, { guard: true });
  }
  { // célula de combustível no pico da Serra do Vigia
    const x = MOUNT.x + 6.5, z = MOUNT.z + 4.5; C('caixa_militar', x, z, 0.3, { id: 'fenix3', name: 'Caixa da Força Aérea (célula de combustível)', tier: 3, y: terrainH(x, z) });
    spawn(['ceifador', 'vigia'], MOUNT.x + 14, MOUNT.z + 22, 8, { guard: true });
  }
  { // Helicóptero caído
    const lot = lotOf(2, 5);
    prop('heli', lot.cx, lot.cz, 0.7, { burned: true, crashed: true });
    P.special.heli = { x: lot.cx + 3.5, z: lot.cz + 2.5 };
    P.fires.push({ x: lot.cx - 2, y: 0.5, z: lot.cz - 1, s: 1.2, smoke: true });
    prop('crater', lot.cx - 3, lot.cz - 2, 0, { s: 14 });
    B(lot.cx - 20, lot.cz - 18, 18, 20, 5, { kind: 'shop', district: 'C', enterable: false, damage: 2 });
    B(lot.cx + 18, lot.cz + 18, 20, 20, 6, { kind: 'tower', district: 'C', enterable: true, damage: 2 });
    spawn(['cuspidor', 'cuspidor', 'rastejador', 'rastejador'], lot.cx + 6, lot.cz + 10, 14, { guard: true });
  }

  // Ninho no parque
  P.special.nest = [];
  for (const [dx, dz] of [[-14, 6], [10, -8], [4, 14], [-6, -14]]) P.special.nest.push({ x: POI.park.x + dx, z: POI.park.z + 20 + dz });
  prop('nest', POI.park.x, POI.park.z + 20, 0, { s: 1 });
  spawn(['rastejador', 'rastejador', 'rastejador', 'rastejador', 'cuspidor'], POI.park.x, POI.park.z + 20, 18, { guard: true });
  spawn(['cuspidor', 'rastejador', 'rastejador'], POI.park.x - 60, POI.park.z, 16, { guard: true });

  // Carga perdida no porto
  P.special.cargo = POI.cargo.map((c) => ({ ...c }));
  for (const c of POI.cargo) spawn(['sentinela', 'sentinela'], c.x + 8, c.z + 8, 12, { guard: true });
  // Sobreviventes escondidos
  POI.survivors.forEach((s, k) => P.npcs.push({ id: 'sobrevivente' + (k + 1), x: s.x, z: s.z, rot: rng.range(0, 6), hidden: true }));
  for (const s of POI.survivors) prop('hideout', s.x, s.z, 0);

  // Zona de impacto
  P.special.gens = POI.gens.map((g, k) => ({ ...g, id: 'gerador' + (k + 1) }));
  spawn(['colosso', 'sentinela', 'sentinela'], POI.gens[0].x, POI.gens[0].z - 10, 12, { guard: true });
  spawn(['espectro', 'espectro', 'rastejador', 'rastejador'], POI.gens[1].x - 8, POI.gens[1].z, 12, { guard: true });
  spawn(['cuspidor', 'cuspidor', 'sentinela', 'vigia'], POI.gens[2].x + 8, POI.gens[2].z, 14, { guard: true });
  spawn(['sentinela', 'sentinela', 'sentinela'], 0, 22, 10, { guard: true });
  for (let k = 0; k < 7; k++) {
    const a = rng.range(0, Math.PI * 2), r = rng.range(60, 140);
    spawn(rng.pick([['sentinela', 'sentinela'], ['rastejador', 'rastejador', 'rastejador'], ['vigia'], ['colosso'], ['cuspidor', 'sentinela']]), Math.cos(a) * r, Math.sin(a) * r, 16);
  }
  for (let k = 0; k < 40; k++) { const a = rng.range(0, 6.28), r = rng.range(20, CRATER_R - 10); prop('crystal', Math.cos(a) * r, Math.sin(a) * r, rng.range(0, 6), { s: rng.range(0.6, 2.2), c: rng.int(0, 1) }); }
  for (let k = 0; k < 14; k++) { const a = rng.range(0, 6.28), r = rng.range(40, CRATER_R - 5); prop('spire', Math.cos(a) * r, Math.sin(a) * r, rng.range(0, 6), { h: rng.range(10, 26) }); }
  for (let k = 0; k < 9; k++) { const a = rng.range(0, 6.28), r = rng.range(45, CRATER_R - 15); prop('slab', Math.cos(a) * r, Math.sin(a) * r, rng.range(0, 6), { w: rng.range(12, 22), h: rng.range(16, 34), tilt: rng.range(0.3, 0.9) }); }
  for (let k = 0; k < 10; k++) { const a = rng.range(0, 6.28), r = rng.range(30, CRATER_R); C('capsula', Math.cos(a) * r, Math.sin(a) * r, rng.range(0, 6), { tier: 3 }); }
  for (let k = 0; k < 18; k++) { const a = rng.range(0, 6.28), r = rng.range(30, CRATER_R); P.fires.push({ x: Math.cos(a) * r, y: 0.3, z: Math.sin(a) * r, s: rng.range(0.8, 1.8), smoke: true }); }
  for (let k = 0; k < 5; k++) { const a = rng.range(0, 6.28), r = rng.range(70, 140); P.columns.push({ x: Math.cos(a) * r, y: 2, z: Math.sin(a) * r, s: rng.range(1, 1.6) }); }
  prop('craterRim', 0, 0, 0, { r: CRATER_R });
  // Naves alienígenas abatidas
  for (const [x, z, r] of [[150, -330, 0.6], [-250, -40, 2.2], [330, 200, -0.8]]) {
    prop('wreckShip', x, z, r, {});
    P.fires.push({ x: x + 6, y: 1, z: z + 3, s: 1.8, smoke: true });
    P.columns.push({ x, y: 4, z, s: 1.5 });
    spawn(['sentinela', 'cuspidor'], x + 12, z + 10, 14);
    C('capsula', x - 8, z - 6, r, { tier: 3 });
  }

  // ---------- Ruas: carros, barricadas, postes, crateras ----------
  const street = (k, m, horiz) => {
        const along0 = roadX(m) + 7, along1 = along0 + 66;
        const c = roadX(k);
        if (!horiz && along0 > MAP.COAST - 30) return; // ruas verticais terminam na orla
        const mid = (along0 + along1) / 2;
        const mx = horiz ? mid : c, mz = horiz ? c : mid;
        if (inCrater(mx, mz) || inMount(mx, mz)) return;
        const wild = pre && isWild(districtAt(mx + (horiz ? 0 : 20), mz + (horiz ? 20 : 0))) && isWild(districtAt(mx - (horiz ? 0 : 20), mz - (horiz ? 20 : 0))); // estrada no meio da mata: sem coisas de cidade
        const camp = Math.hypot(mx - POI.camp.x, mz - POI.camp.z) < 60;
        const nCars = camp ? 0 : wild ? (rng.chance(0.3) ? 1 : 0) : rng.weighted([[0, 25], [1, 40], [2, 25], [3, 10]]);
        for (let q = 0; q < nCars; q++) {
          const t = rng.range(along0 + 5, along1 - 5), lane = rng.pick([-3.5, -1.5, 1.5, 3.5]);
          const x = horiz ? t : c + lane, z = horiz ? c + lane : t;
          const base = horiz ? Math.PI / 2 : 0;
          const r = base + (rng.chance(0.75) ? rng.range(-0.35, 0.35) : rng.range(0, Math.PI * 2)) + (rng.chance(0.5) ? Math.PI : 0);
          const burned = rng.chance(0.55);
          const type = rng.weighted([['car', 80], ['bus', 6], ['truck', 8], ['van', 10], ['moto', 12]]);
          prop(type, x, z, r, { burned: burned || type === 'moto', flipped: type === 'car' && rng.chance(0.08), color: rng.int(0, 7), trunk: type === 'car' && rng.chance(0.25) ? C('porta_malas', x, z, r) : null });
          if (burned && rng.chance(0.12)) P.fires.push({ x, y: 0.9, z, s: 0.9, smoke: true });
          if (type !== 'moto' && rng.chance(0.22)) { const sd = rng.pick([-1, 1]) * 1.9; C(rng.chance(0.65) ? 'corpo' : 'mochila', x + Math.cos(r) * sd, z - Math.sin(r) * sd, rng.range(0, 6)); } // ao lado da porta do carro
        }
        if (rng.chance(0.18)) prop('crater', mx + rng.range(-20, 20) * (horiz ? 1 : 0), mz + rng.range(-20, 20) * (horiz ? 0 : 1), 0, { s: rng.range(6, 11) });
        // mochilas e corpos largados na rua e nas calçadas (é uma cidade: muita gente fugiu ou não conseguiu)
        const nDrop = camp ? 0 : wild ? rng.int(0, 1) : rng.weighted([[0, 15], [1, 35], [2, 30], [3, 15], [4, 5]]);
        for (let q = 0; q < nDrop; q++) {
          const t = rng.range(along0 + 4, along1 - 4), off = rng.chance(0.55) ? rng.pick([-1, 1]) * rng.range(5.6, 7.4) : rng.range(-4.5, 4.5);
          C(rng.weighted([['mochila', 5], ['corpo', 4], ['entulho', 1]]), horiz ? t : c + off, horiz ? c + off : t, rng.range(0, 6));
        }
        if (rng.chance(0.08)) groundLoot(horiz ? mid + rng.range(-25, 25) : c + rng.range(-5, 5), horiz ? c + rng.range(-5, 5) : mid + rng.range(-25, 25), 1);
        // postes de luz
        if (!wild) for (let t = along0 + 10; t < along1 - 5; t += 22) {
          if (rng.chance(0.35)) continue;
          const side = 6.4;
          prop('streetlight', horiz ? t : c + side, horiz ? c + side : t, horiz ? 0 : Math.PI / 2, { bent: rng.chance(0.4), fallen: rng.chance(0.15) });
        }
        if (camp) return;
        // postes de madeira com fios elétricos do outro lado da rua
        const P2 = (t, o) => (horiz ? [t, c + o] : [c + o, t]);
        if (rng.chance(0.75)) {
          const ts = [along0 + 4, along0 + 33, along1 - 4]; let prev = null;
          for (const t of ts) {
            const [x, z] = P2(t, -6.5); const down = rng.chance(0.08);
            if (!down) prop('pole', x, z, horiz ? Math.PI / 2 : 0, { lean: rng.chance(0.25) ? rng.range(-0.18, 0.18) : 0 });
            if (prev && !down && !prev.down) prop('powerline', (prev.x + x) / 2, (prev.z + z) / 2, 0, { x0: prev.x, z0: prev.z, x1: x, z1: z, snap: 0.12 });
            prev = { x, z, down };
          }
        }
        // calçada: lixo, caçambas, hidrantes, placas, bancas, cones
        if (!wild) for (const sd of [-1, 1]) {
          const n = rng.int(3, 7);
          for (let q = 0; q < 4; q++) { const [x, z] = P2(rng.range(along0 + 4, along1 - 4), sd * rng.range(7.6, 13)); prop('debris', x, z, rng.range(0, 6), { s: rng.range(0.3, 0.9) }); }
          for (let q = 0; q < n; q++) {
            const t = rng.range(along0 + 6, along1 - 6), off = sd * rng.range(8.0, 11.5); const [x, z] = P2(t, off); const ry = (horiz ? 0 : Math.PI / 2) + (sd < 0 ? Math.PI : 0);
            const type = rng.weighted([['trashbags', 30], ['dumpster', 10], ['hydrant', 14], ['streetsign', 14], ['newsbox', 8], ['trashcan', 14], ['cones', 6], ['bench', 6]]);
            prop(type, x, z, type === 'trashbags' || type === 'cones' ? rng.range(0, 6) : ry + (type === 'dumpster' ? rng.range(-0.3, 0.3) : 0), { lean: type === 'streetsign' && rng.chance(0.25) ? rng.range(-0.5, 0.5) : 0 });
          }
        }
  };
  for (let k = 1; k < 10; k++) for (let m = 0; m < 10; m++) for (const horiz of [true, false]) street(k, m, horiz);
  // Barricadas em alguns cruzamentos
  const crossing = (k, m) => {
    const x = roadX(k), z = roadX(m);
    if (inCrater(x, z) || z > MAP.COAST || inMount(x, z)) return;
    if (Math.hypot(x - POI.camp.x, z - POI.camp.z) < 70) return;
    if (rng.chance(0.12)) prop(rng.pick(['barrier', 'sandbags', 'barricade']), x + rng.range(-4, 4), z + rng.range(-4, 4), rng.range(0, 6), { len: rng.range(6, 10) });
    if (rng.chance(0.15)) prop('trafficlight', x + 6.5, z + 6.5, rng.range(0, 6), { bent: rng.chance(0.5) });
  };
  for (let k = 1; k < 10; k++) for (let m = 1; m < 10; m++) crossing(k, m);
  // Destroços espalhados (sem colisão) e entulho nos lotes
  for (let n = 0; n < 450; n++) {
    const x = rng.range(-MAP.ORG + 5, MAP.ORG - 5), z = rng.range(-MAP.ORG + 5, MAP.COAST - 5); if (inMount(x, z)) continue;
    prop('debris', x, z, rng.range(0, 6), { s: rng.range(0.3, 1.2) });
  }
  // Solo: itens raros caídos e montes de entulho para revirar
  for (let n = 0; n < 28; n++) {
    const b = P.blocks[rng.int(0, P.blocks.length - 1)];
    if (b.dk === 'X' || b.dk === 'W' || b.dk === 'A' || b.dk === 'T') continue;
    groundLoot(b.lot.cx + rng.range(-28, 28), b.lot.cz + rng.range(-28, 28), DISTRICTS[b.dk].danger);
  }

  // ---------- Grupos de aliens aleatórios ----------
  const GROUPS = {
    R: [[['retalhador', 'retalhador'], 22], [['bombardeiro', 'bombardeiro'], 12], [['peconhento'], 14], [['estrangulador'], 10], [['rastejador', 'rastejador', 'rastejador'], 55], [['cuspidor'], 15], [['sentinela', 'sentinela'], 30], [['ceifador'], 18]],
    C: [[['retalhador', 'retalhador'], 18], [['incendiario'], 14], [['criogenico', 'criogenico'], 12], [['ferrao', 'ferrao', 'ferrao'], 14], [['bombardeiro', 'bombardeiro', 'bombardeiro'], 10], [['estrangulador'], 10], [['sentinela', 'sentinela'], 35], [['rastejador', 'rastejador', 'rastejador', 'rastejador'], 28], [['vigia'], 15], [['cuspidor', 'cuspidor'], 10], [['colosso'], 8], [['espectro'], 4], [['ceifador'], 22], [['ceifador', 'ceifador'], 8]],
    I: [[['incendiario'], 22], [['incendiario', 'bombardeiro'], 12], [['criogenico'], 14], [['ferrao', 'ferrao'], 12], [['estrangulador'], 12], [['sentinela', 'sentinela', 'sentinela'], 28], [['colosso', 'rastejador', 'rastejador'], 22], [['vigia'], 20], [['cuspidor', 'cuspidor'], 22], [['espectro'], 8], [['ceifador'], 24], [['ceifador', 'ceifador'], 10]],
    P: [[['peconhento', 'peconhento'], 30], [['ferrao', 'ferrao', 'ferrao'], 25], [['retalhador'], 15], [['rastejador', 'rastejador', 'rastejador', 'rastejador'], 50], [['cuspidor', 'cuspidor'], 50], [['ceifador'], 25]],
    D: [[['criogenico', 'criogenico'], 22], [['peconhento'], 18], [['ferrao', 'ferrao'], 16], [['estrangulador'], 12], [['cuspidor', 'cuspidor'], 40], [['sentinela', 'sentinela'], 40], [['vigia'], 20], [['ceifador'], 22]],
    M: [[['incendiario'], 16], [['criogenico'], 14], [['retalhador', 'retalhador'], 16], [['bombardeiro', 'bombardeiro'], 12], [['rastejador', 'rastejador', 'rastejador'], 70], [['sentinela', 'sentinela'], 30], [['ceifador'], 15]],
  };
  GROUPS.F = GROUPS.P; GROUPS.S = [[['rastejador', 'rastejador', 'rastejador'], 45], [['ferrao', 'ferrao'], 20], [['retalhador'], 18], [['peconhento'], 16], [['ceifador'], 10], [['vigia'], 12]];
  const CH = { F: 0.5, S: 0.5, R: 0.42, C: 0.62, I: 0.72, P: 0.6, D: 0.62, M: 0.3 };
  const patrol = (b) => {
    const g = GROUPS[b.dk]; if (!g) return;
    if (SPECIAL.has(b.i + ',' + b.j)) return;
    const c = blockCenter(b.i, b.j);
    if (Math.hypot(c.x - POI.start.x, c.z - POI.start.z) < 130 || Math.hypot(c.x - POI.camp.x, c.z - POI.camp.z) < 115) return;
    if (rng.chance(CH[b.dk])) {
      // patrulha na rua ao lado do bloco ou no próprio lote
      const onRoad = rng.chance(0.5);
      const x = onRoad ? c.x + (rng.chance(0.5) ? 40 : -40) : c.x + rng.range(-15, 15);
      const z = onRoad ? c.z + rng.range(-25, 25) : c.z + rng.range(-15, 15);
      spawn(rng.weighted(g), x, z, rng.range(14, 24));
    }
  };
  for (const b of P.blocks) patrol(b);

  // ---------- Refúgios novos, bosques, ovos e gosma (RNG próprio: não muda o resto da cidade) ----------
  const r2 = new RNG(seed + 77);
  const clearLot = (lot, pad = 0) => {
    const inL = (o) => o.x > lot.x0 - pad && o.x < lot.x1 + pad && o.z > lot.z0 - pad && o.z < lot.z1 + pad;
    P.buildings = P.buildings.filter((b) => !inL(b));
    P.props = P.props.filter((p) => !inL(p) || p.type === 'streetlight' || p.type === 'pole' || p.type === 'powerline');
    P.containers = P.containers.filter((c) => !inL(c) || !/^c\d+$/.test(c.id));
    P.fires = P.fires.filter((f) => !inL(f)); P.ground = P.ground.filter((g) => !inL(g));
    P.columns = P.columns.filter((c) => !inL(c)); P.decals = P.decals.filter((d) => !inL(d));
  };
  P.special.stashes = [{ x: P.special.stash.x, z: P.special.stash.z }];
  P.special.refuges = [{ id: 'aurora', name: REFUGES[0].name, x: P.special.camp.x, z: P.special.camp.z, fire: { x: P.special.camp.x, z: P.special.camp.z + 2 } }];
  const REF_NPCS = {
    igreja: [['padre', -6, -3, 2.6], ['ines', 9, 4, -0.6], ['beto', 3, 7, 3.4], ['zuleide', -12, 8, 2.0]],
    fabrica: [['rosa', -6, -3, 2.6], ['kenji', 10, -3, 0.3], ['luiza', 3, 7, 3.4]],
    porto: [['iara', -17.5, 2, -Math.PI / 2], ['zeca', 8, 5, -0.8], ['dante', 3, -7, 0.2], ['vovo', -10, 9, 2.2]],
  };
  for (const R of REFUGES.slice(1)) {
    const lot = lotOf(R.i, R.j); clearLot(lot, 2);
    P.spawns = P.spawns.filter((s) => Math.hypot(s.x - R.x, s.z - R.z) > 70);
    const cx = lot.cx, cz = lot.cz;
    prop('campwall', cx, cz, 0, { s: lot.s + 4 });
    prop('campfire', cx, cz + 2, 0); P.fires.push({ x: cx, y: 0.3, z: cz + 2, s: 1.0, smoke: true, camp: true });
    for (const [dx, dz] of [[-22, 14], [22, -14], [14, 24]]) { P.fires.push({ x: cx + dx, y: 1.0, z: cz + dz, s: 0.45, smoke: false, barrel: true }); prop('barrel', cx + dx, cz + dz, 0, { fire: true }); }
    for (const [dx, dz, r] of [[-14, 10, 0.2], [14, 9, -0.3], [16, -9, 1.6], [-5, 17, 0.1]]) prop('tent', cx + dx, cz + dz, r, { s: 1 });
    prop('camptable', cx - 8, cz - 7, 0.3);
    prop('bau', cx + 4, cz - 10, 0); P.special.stashes.push({ x: cx + 4, z: cz - 10 + 0.9 });
    C('caixa', cx - 11, cz - 13, 0.2, { tier: 1, camp: true });
    if (R.id === 'igreja') { prop('medtent', cx + 20, cz + 18, -Math.PI / 2); for (let k = 0; k < 3; k++) prop('bench', cx - 20 + k * 3.2, cz - 18, 0); }
    if (R.id === 'fabrica') { prop('radiotable', cx + 10, cz - 2, -0.4); prop('forklift', cx + 18, cz - 18, 0.6); prop('container', cx - 20, cz - 18, 0, { stack: 1, color: 2, long: true }); }
    if (R.id === 'porto') { prop('stall', cx - 20, cz + 2, Math.PI / 2); prop('boat', cx + 18, cz - 16, 0.4, { sunk: false }); for (let k = 0; k < 4; k++) prop('barrel', cx + 21 + r2.range(-2, 2), cz + 4 + k * 1.6, 0); }
    for (const [id, dx, dz, rot] of REF_NPCS[R.id]) P.npcs.push({ id, x: cx + dx, z: cz + dz, rot, refuge: R.id });
    P.special.refuges.push({ id: R.id, name: R.name, x: cx, z: cz, fire: { x: cx, z: cz + 2 } });
  }
  // bosques: árvores, pinheiros, arbustos, troncos e pedras num lote da cidade
  P.groves = [];
  for (const [gi, gj] of GROVES) {
    const lot = lotOf(gi, gj); clearLot(lot, 0);
    const big = r2.chance(0.6); const n = big ? 60 : 38; const cx = lot.cx, cz = lot.cz;
    for (let k = 0; k < n; k++) {
      const x = cx + r2.range(-30, 30), z = cz + r2.range(-30, 30);
      if (!big && Math.abs(x - cx) < 9 && Math.abs(z - cz) < 9) continue; // clareira no meio
      const t = r2.next();
      if (t < 0.38) prop('tree', x, z, 0, { dead: r2.chance(0.12), s: r2.range(0.9, 1.5) });
      else if (t < 0.66) prop('pine', x, z, 0, { s: r2.range(0.7, 1.25), dead: r2.chance(0.08) });
      else if (t < 0.86) prop('bush', x, z, 0, { s: r2.range(0.7, 1.4) });
      else if (t < 0.93) prop('log', x, z, r2.range(0, 6), { s: r2.range(0.7, 1.1) });
      else prop('rock', x, z, 0, { s: r2.range(0.5, 1.3) });
    }
    if (r2.chance(0.6)) C(r2.pick(['mochila', 'corpo', 'entulho']), cx + r2.range(-12, 12), cz + r2.range(-12, 12), r2.range(0, 6));
    P.groves.push({ x: cx, z: cz });
  }
  // árvores a mais nas calçadas da Vila Esperança e do Centro
  for (const b of P.blocks) {
    if (b.dk !== 'R' && b.dk !== 'C') continue; if (inRefuge(b.lot.cx, b.lot.cz, 50)) continue;
    const L = b.lot; const nT = r2.int(0, b.dk === 'R' ? 3 : 2);
    for (let k = 0; k < nT; k++) {
      const side = r2.int(0, 3); const t = r2.range(-28, 28); const o = 33.5;
      const x = L.cx + (side === 0 ? t : side === 1 ? o : side === 2 ? t : -o), z = L.cz + (side === 0 ? -o : side === 1 ? t : side === 2 ? o : t);
      if (inCrater(x, z)) continue;
      prop('tree', x, z, 0, { dead: r2.chance(0.35), s: r2.range(0.7, 1.05) });
    }
  }

  // ---------- Clubes com piscina, ossos, lixo e mato ----------
  // (gerador próprio e no fim de tudo: o resto da cidade continua igual e os saves antigos continuam valendo)
  P.clubs = []; P.waters = [];
  {
    const r3 = new RNG(seed + 313);
    const spots = []; for (const v of Object.values(P.special)) for (const q of (Array.isArray(v) ? v : [v])) if (q && typeof q.x === 'number') spots.push(q);
    const cands = r3.shuffle(P.blocks.filter((bk) => (bk.dk === 'R' || bk.dk === 'P') && !SPECIAL.has(bk.i + ',' + bk.j) && !inRefuge(bk.lot.cx, bk.lot.cz, 75) && !inCrater(bk.lot.cx, bk.lot.cz)
      && Math.hypot(bk.lot.cx - POI.start.x, bk.lot.cz - POI.start.z) > 90 && !(bk.i === 2 && bk.j === 7) // (2,7): quarteirão da casa do jogador
      && !spots.some((q) => Math.abs(q.x - bk.lot.cx) < bk.lot.s / 2 + 8 && Math.abs(q.z - bk.lot.cz) < bk.lot.s / 2 + 8)
      && !P.npcs.some((n) => Math.abs(n.x - bk.lot.cx) < bk.lot.s / 2 + 6 && Math.abs(n.z - bk.lot.cz) < bk.lot.s / 2 + 6)).slice());
    const names = ['CLUBE ATLÂNTICO', 'CLUBE PRIMAVERA', 'CLUBE DO SOL', 'CLUBE DAS PALMEIRAS', 'CLUBE ESPERANÇA'];
    for (const bk of cands) {
      if (P.clubs.length >= 3) break;
      const lot = bk.lot; if (P.clubs.some((c) => Math.hypot(c.cx - lot.cx, c.cz - lot.cz) < 150)) continue;
      const ci = P.clubs.length; const h = lot.s / 2 + 1;
      P.clubs.push({ x0: lot.cx - h, x1: lot.cx + h, z0: lot.cz - h, z1: lot.cz + h, cx: lot.cx, cz: lot.cz, name: names[ci] });
      const k = { club: true };
      prop('fenceRing', lot.cx, lot.cz, 0, { s: lot.s + 2, gaps: 2, ...k });
      prop('clubSign', lot.cx, lot.cz + lot.s / 2 + 1.6, 0, { text: names[ci], ...k });
      // piscina elevada
      const W = r3.pick([16, 18, 20]), D = r3.pick([8, 9, 10]), M = 2.5, H = 2.0, wy = 1.78;
      const px = lot.cx - 4, pz = lot.cz + 6;
      prop('poolDeck', px, pz, 0, { pw: W, pd: D, m: M, h: H, wy, ...k });
      P.waters.push({ x0: px - W / 2, x1: px + W / 2, z0: pz - D / 2, z1: pz + D / 2, y: wy });
      // espreguiçadeiras e guarda-sóis em volta (algumas caídas)
      for (let x = px - W / 2; x < px + W / 2; x += 3.4) {
        if (r3.chance(0.8)) prop('lounger', x + r3.range(-0.3, 0.3), pz + D / 2 + M + 2.4, Math.PI + r3.range(-0.3, 0.3), { tip: r3.chance(0.2), ...k });
        if (r3.chance(0.35)) prop('umbrella', x + 1.7, pz + D / 2 + M + 3.6, 0, { fallen: r3.chance(0.4), ...k });
      }
      for (let n = 0; n < 3; n++) prop('lounger', px - W / 2 - M + 1 + n * 2.2, pz + D / 2 + M - 0.2, 0, { y: H, ...k }); // em cima do deck
      // sede do clube (dá para entrar) e quadra
      B(lot.cx + 13, lot.cz - 17, 14, 11, r3.int(1, 2), { kind: 'club', style: 2, tint: [0.88, 0.9, 0.92], door: 2, district: bk.dk, enterable: true, damage: r3.pick([0, 1, 1, 2]), breach: false, extra: { club: true, room: 'club' } });
      prop('court', lot.cx - 13, lot.cz - 17, 0, k);
      // detalhes de clube de verdade: palmeiras, salva-vidas, quiosque de lanches, canteiros e chuveiro
      for (let n = 0; n < 6; n++) { const sd = n % 2 ? 1 : -1; prop('palm', px + sd * (W / 2 + M + 1.6), pz - D / 2 + (n >> 1) * (D / 2), 0, { dead: r3.chance(0.25), ...k }); }
      prop('lifeguard', px + W / 2 - 1.5, pz - D / 2 - M + 0.9, Math.PI, { y: H, ...k });
      prop('kiosk', lot.cx - 22, lot.cz + 21, Math.PI / 2, k);
      prop('streetlight', px - W / 2 - M - 1, pz - D / 2 - M - 1, 0, { broken: r3.chance(0.5), ...k });
      prop('streetlight', px + W / 2 + M + 1, pz + D / 2 + M + 1, 0, { broken: r3.chance(0.5), ...k });
      for (let n = 0; n < 4; n++) prop(r3.chance(0.5) ? 'tree' : 'bush', lot.cx + r3.range(-27, 27), lot.cz + r3.pick([-27, 27]), 0, { dead: r3.chance(0.4), s: r3.range(0.8, 1.2), ...k });
      // ossos de pessoas e lixo
      prop('bones', px + W / 2 + M + 1.6, pz - 2, r3.range(0, 6), { rag: true, ...k });
      prop('bones', lot.cx + r3.range(-20, 20), lot.cz - 6 + r3.range(-3, 3), r3.range(0, 6), { scatter: true, ...k });
      prop('bones', px - 2, pz - D / 2 - M + 0.8, r3.range(0, 6), { y: H, rag: r3.chance(0.6), ...k });
      for (let n = 0; n < 6; n++) prop('litter', lot.cx + r3.range(-26, 26), lot.cz + r3.range(-26, 26), r3.range(0, 6), k);
      for (let n = 0; n < 8; n++) prop('weeds', lot.cx + r3.range(-27, 27), lot.cz + r3.range(-27, 27), r3.range(0, 6), { s: r3.range(1, 1.6), ...k });
      C('mochila', px + W / 2 + M + 2.2, pz + D / 2 + M + 1.2, r3.range(0, 6), { tier: 1, club: true });
      C('armario', lot.cx + 26, lot.cz + 24, Math.PI, { tier: 1, club: true, name: 'Armário do salva-vidas' });
    }
    // parquinhos: alguns pela cidade (nem poucos, nem demais)
    P.playgrounds = [];
    const pcands = r3.shuffle(P.blocks.filter((bk) => (bk.dk === 'R' || bk.dk === 'P' || bk.dk === 'C') && !SPECIAL.has(bk.i + ',' + bk.j) && !inCrater(bk.lot.cx, bk.lot.cz) && !inRefuge(bk.lot.cx, bk.lot.cz, 40)
      && !P.clubs.some((c) => Math.hypot(c.cx - bk.lot.cx, c.cz - bk.lot.cz) < 40)).slice());
    for (const bk of pcands) {
      if (P.playgrounds.length >= 9) break;
      const lot = bk.lot; if (P.playgrounds.some((q) => Math.hypot(q.x - lot.cx, q.z - lot.cz) < 95)) continue;
      // procura um canto livre do quarteirão (sem prédio por cima)
      const opts = [[lot.cx, lot.cz], [lot.cx - lot.s / 4, lot.cz - lot.s / 4], [lot.cx + lot.s / 4, lot.cz + lot.s / 4], [lot.cx - lot.s / 4, lot.cz + lot.s / 4], [lot.cx + lot.s / 4, lot.cz - lot.s / 4]];
      const spot = opts.find(([x, z]) => !P.buildings.some((b) => Math.abs(b.x - x) < b.w / 2 + 12 && Math.abs(b.z - z) < b.d / 2 + 9) && !P.props.some((q) => (q.type === 'tree' || q.type === 'pine' || q.type === 'car') && Math.abs(q.x - x) < 11 && Math.abs(q.z - z) < 8));
      if (!spot) continue;
      const prot = r3.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]); P.playgrounds.push({ x: spot[0], z: spot[1], rot: prot });
      for (let k = P.props.length - 1; k >= 0; k--) { const q = P.props[k]; if (['rubble', 'debris', 'rock', 'barrels', 'dumpster', 'log', 'bush', 'weeds', 'cones', 'litter', 'trashbags'].includes(q.type) && Math.abs(q.x - spot[0]) < 14 && Math.abs(q.z - spot[1]) < 14) P.props.splice(k, 1); } // parquinho limpo para brincar
      prop('playground', spot[0], spot[1], prot, {});
      if (r3.chance(0.5)) prop('bones', spot[0] + r3.range(-6, 6), spot[1] + r3.range(-5, 5), r3.range(0, 6), { scatter: true });
      if (r3.chance(0.6)) C('mochila', spot[0] + r3.range(-8, 8), spot[1] + r3.range(-6, 6), r3.range(0, 6), { tier: 0 });
    }
    // pela cidade inteira: lixo, mato nas rachaduras e ossos
    const free = (x, z, pad = 1) => !HOLES.some((h) => x > h.x0 - 2 && x < h.x1 + 2 && z > h.z0 - 2 && z < h.z1 + 2) && !inCrater(x, z) && !inMount(x, z) && z < MAP.COAST - 4 && Math.abs(x) < MAP.HALF - 4 && Math.abs(z) < MAP.HALF - 4
      && !P.buildings.some((b) => Math.abs(b.x - x) < b.w / 2 + pad && Math.abs(b.z - z) < b.d / 2 + pad) && !P.clubs.some((c) => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1);
    const rnd = () => [r3.range(-MAP.ORG + 10, MAP.ORG - 10), r3.range(-MAP.ORG + 10, MAP.COAST - 8)];
    for (let n = 0; n < 450; n++) { const [x, z] = rnd(); if (free(x, z)) prop('litter', x, z, r3.range(0, 6)); }
    for (let n = 0; n < 650; n++) { const [x, z] = rnd(); if (free(x, z, 0.6)) prop('weeds', x, z, r3.range(0, 6), { s: r3.range(0.7, 1.5) }); }
    for (let n = 0; n < 60; n++) { const [x, z] = rnd(); if (free(x, z, 1.5) && !inRefuge(x, z, 30)) prop('bones', x, z, r3.range(0, 6), { scatter: r3.chance(0.45), rag: r3.chance(0.6) }); }
  }
  // ovos e gosma alienígena pela cidade (mais perto da cratera e das naves caídas)
  P.eggs = []; P.goo = []; P.aplants = [];
  const okSpot = (x, z) => !inCrater(x, z) && !inMount(x, z) && z < MAP.COAST - 6 && Math.abs(x) < MAP.HALF - 6 && Math.abs(z) < MAP.HALF - 6 && !inRefuge(x, z, 48) && Math.hypot(x - POI.start.x, z - POI.start.z) > 70;
  for (let n = 0; n < 72; n++) {
    let x, z;
    if (n < 24) { const a = r2.range(0, 6.28), r = r2.range(CRATER_R + 6, CRATER_R + 90); x = Math.cos(a) * r; z = Math.sin(a) * r; }
    else if (n < 39) { const sh = P.ships[n % P.ships.length]; const a = r2.range(0, 6.28), r = r2.range(14, 34); x = sh.x + Math.cos(a) * r; z = sh.z + Math.sin(a) * r; }
    else { x = r2.range(-MAP.ORG + 20, MAP.ORG - 20); z = r2.range(-MAP.ORG + 20, MAP.COAST - 20); }
    if (!okSpot(x, z)) continue;
    const v = r2.int(0, 3); // formato e cor do ovo; a gosma do ninho combina com ele
    P.eggs.push({ id: 'e' + P.eggs.length, x, z, n: r2.int(3, 8), hatch: r2.chance(0.35), rot: r2.range(0, 6.28), v });
    P.goo.push({ x, z, s: r2.range(2.2, 3.8), rot: r2.range(0, 6.28), c: v });
    for (let k = r2.int(2, 5); k > 0; k--) { const a = r2.range(0, 6.28), r = r2.range(2.5, 7); P.aplants.push({ x: x + Math.cos(a) * r, z: z + Math.sin(a) * r, k: r2.int(0, 2), s: r2.range(0.8, 1.7), rot: r2.range(0, 6.28), c: r2.int(0, 4) }); }
  }
  for (let n = 0; n < 200; n++) {
    let x, z;
    if (n < 40) { const a = r2.range(0, 6.28), r = r2.range(CRATER_R + 4, CRATER_R + 120); x = Math.cos(a) * r; z = Math.sin(a) * r; }
    else { x = r2.range(-MAP.ORG + 10, MAP.ORG - 10); z = r2.range(-MAP.ORG + 10, MAP.COAST - 10); }
    if (!okSpot(x, z)) continue;
    P.goo.push({ x, z, s: r2.range(0.8, 2.6), rot: r2.range(0, 6.28), trail: r2.chance(0.3), c: r2.weighted([[0, 4], [1, 3], [2, 2], [3, 2]]) });
  }
  // plantas alienígenas espalhadas (bulbos que brilham, cogumelos e cristais), em grupinhos
  for (let n = 0; n < 160; n++) {
    let x, z;
    if (n < 55) { const a = r2.range(0, 6.28), r = r2.range(CRATER_R + 3, CRATER_R + 110); x = Math.cos(a) * r; z = Math.sin(a) * r; }
    else { x = r2.range(-MAP.ORG + 10, MAP.ORG - 10); z = r2.range(-MAP.ORG + 10, MAP.COAST - 10); }
    if (!okSpot(x, z)) continue;
    const k = r2.int(0, 2), c = r2.int(0, 4);
    for (let j = r2.int(1, 4); j > 0; j--) P.aplants.push({ x: x + r2.range(-2.5, 2.5), z: z + r2.range(-2.5, 2.5), k: r2.chance(0.7) ? k : r2.int(0, 2), s: r2.range(0.7, 1.6), rot: r2.range(0, 6.28), c: r2.chance(0.8) ? c : r2.int(0, 4) });
  }

  // ---------- Parque Alegria (parque de diversões abandonado): códigos próprios, a cidade antiga não muda ----------
  { const lot = lotOf(4, 1), f = P.funfair = { x: lot.cx, z: lot.cz, r: 30 }, out = (o) => Math.abs(o.x - f.x) > 31 || Math.abs(o.z - f.z) > 31, keep = P.playgrounds; clearLot(lot, 1); P.playgrounds = keep;
    P.eggs = P.eggs.filter(out); P.goo = P.goo.filter(out); P.aplants = P.aplants.filter(out); const r = new RNG(seed + 909), c0 = cid, p0 = pre; cid = 0; pre = 'p';
    C('caixa_militar', f.x - 18, f.z + 16, 0.4, { tier: 2, name: 'Baú do mágico' }); C('armario', f.x + 6 + 1.6, f.z + 12.9, Math.PI, { tier: 2, name: 'Armário de prêmios' }); C('mochila', f.x - 2, f.z - 8, r.range(0, 6), { tier: 1 }); C('mochila', f.x + 19, f.z + 3, r.range(0, 6), { tier: 1 }); C('caixa', f.x + 21, f.z - 20, 0.3, { tier: 2 }); cid = c0; pre = p0;
    for (const [x, z] of [[-24, 22], [24.5, 25], [-25, 3], [1, -19], [19, -15]]) prop(r.chance(0.6) ? 'tree' : 'bush', f.x + x, f.z + z, r.range(0, 6), { s: r.range(0.8, 1.1) });
    for (let n = 0; n < 16; n++) prop(r.chance(0.55) ? 'litter' : 'weeds', f.x + r.range(-26, 26), f.z + r.range(-24, 26), r.range(0, 6), { s: r.range(0.8, 1.4) }); prop('bones', f.x - 9, f.z + 9, 1, { scatter: true }); }

  // ---------- Anel de fora: Mata da Neblina, Sítios da Boa Terra e as pontas do porto e da indústria ----------
  // (sorteio e códigos próprios: a cidade de dentro fica igualzinha)
  { rng = new RNG(seed + 1201); pre = 'n'; cid = sid = bid = gid = 0; const n0 = P.blocks.length;
    for (let j = -1; j < 10; j++) for (let i = MAP.I0; i <= MAP.I1; i++) if (isRing(i, j)) block(i, j);
    for (let k = 0; k <= 10; k++) for (let m = -1; m <= 10; m++) for (const h of [true, false]) if (k === 0 || k === 10 || m === -1 || m === 10) { if (k !== 10 || !h) street(k, m, h); }
    for (let k = 0; k <= 10; k++) for (let m = 0; m < 10; m++) if (k === 0 || k === 10 || m === 0) crossing(k, m);
    const ring = P.blocks.slice(n0); for (const b of ring) patrol(b);
    for (let n = 0; n < 150; n++) { const b = rng.pick(ring); if (b.dk === 'W') continue; const x = b.lot.cx + rng.range(-38, 38), z = b.lot.cz + rng.range(-38, 38); if (inMount(x, z) || P.buildings.some((q) => Math.abs(q.x - x) < q.w / 2 + 1 && Math.abs(q.z - z) < q.d / 2 + 1)) continue; prop(rng.weighted([['weeds', 5], ['litter', 2], ['debris', 2], ['bush', isWild(b.dk) ? 3 : 0]]), x, z, rng.range(0, 6), { s: rng.range(0.7, 1.4) }); }
    for (const b of ring) if (isWild(b.dk) && rng.chance(0.5)) { const x = b.lot.cx + rng.range(-24, 24), z = b.lot.cz + rng.range(-24, 24); if (!okSpot(x, z) || P.buildings.some((q) => Math.abs(q.x - x) < q.w / 2 + 3 && Math.abs(q.z - z) < q.d / 2 + 3)) continue; const v = rng.int(0, 3); P.eggs.push({ id: 'en' + P.eggs.length, x, z, n: rng.int(3, 7), hatch: rng.chance(0.35), rot: rng.range(0, 6.28), v }); P.goo.push({ x, z, s: rng.range(2.2, 3.6), rot: rng.range(0, 6.28), c: v });
      for (let k = rng.int(3, 7); k > 0; k--) { const a = rng.range(0, 6.28), r = rng.range(2.5, 8); P.aplants.push({ x: x + Math.cos(a) * r, z: z + Math.sin(a) * r, k: rng.int(0, 2), s: rng.range(0.8, 1.7), rot: rng.range(0, 6.28), c: rng.int(0, 4) }); } }
  }
  return P;
}
