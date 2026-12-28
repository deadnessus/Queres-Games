// Ferramentas de luta corpo a corpo (faca, pé de cabra, taco, machado e marreta).
// Cada modelo tem o ponto onde a mão segura na origem e a ponta para +Y.
import * as THREE from 'three';
import { ITEMS } from './items.js';
import { buildSword } from './sword.js';

let MATS = null;
function mats() {
  if (MATS) return MATS;
  const S = (o) => new THREE.MeshStandardMaterial(o);
  MATS = {
    steel: S({ color: 0x9aa0a6, metalness: 0.92, roughness: 0.3 }),
    edge: S({ color: 0xd8dde2, metalness: 1, roughness: 0.14 }),
    dark: S({ color: 0x2a2c2f, metalness: 0.75, roughness: 0.45 }),
    iron: S({ color: 0x3b3f45, metalness: 0.8, roughness: 0.55 }),
    red: S({ color: 0xa3161a, metalness: 0.35, roughness: 0.42 }),
    wood: S({ color: 0x9a6a3c, metalness: 0, roughness: 0.62 }),
    woodDark: S({ color: 0x6b4526, metalness: 0, roughness: 0.7 }),
    tape: S({ color: 0x141414, metalness: 0, roughness: 0.92 }),
    rubber: S({ color: 0x1d1f21, metalness: 0, roughness: 0.85 }),
    fiber: S({ color: 0xd9a21b, metalness: 0.05, roughness: 0.5 }),
  };
  return MATS;
}
const mesh = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; return o; };

export function isTool(id) { return !!(id && ITEMS[id] && ITEMS[id].melee); }
export function toolStyle(id) { return ITEMS[id]?.melee?.style || null; }

export function buildTool(id) {
  if (id === 'espada') { const s = buildSword(); s.userData.tool = id; return s; }
  const M = mats(); const g = new THREE.Group(); g.userData.tool = id;
  if (id === 'faca') {
    // cabo emborrachado com guarda, lâmina com fio e serrilha no dorso
    g.add(mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.11, 10), M.rubber, 0, -0.01, 0));
    for (let k = 0; k < 4; k++) g.add(mesh(new THREE.TorusGeometry(0.0155, 0.0025, 4, 12), M.rubber, 0, -0.05 + k * 0.026, 0, Math.PI / 2));
    g.add(mesh(new THREE.BoxGeometry(0.06, 0.008, 0.024), M.dark, 0, 0.05, 0));
    const s = new THREE.Shape(); s.moveTo(-0.012, 0); s.lineTo(0.013, 0); s.lineTo(0.013, 0.12); s.quadraticCurveTo(0.01, 0.16, -0.002, 0.175); s.lineTo(-0.012, 0.13); s.lineTo(-0.012, 0);
    const bg = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 1 }); bg.translate(0, 0, -0.002);
    g.add(mesh(bg, M.edge, 0, 0.054, 0));
    for (let k = 0; k < 6; k++) g.add(mesh(new THREE.BoxGeometry(0.004, 0.006, 0.007), M.dark, -0.014, 0.065 + k * 0.01, 0, 0, 0, 0.6));
  } else if (id === 'pe_de_cabra') {
    // barra hexagonal de ferro com a ponta dobrada em gancho (unha partida) e a outra ponta achatada
    const L = 0.62; g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, L, 6), M.iron, 0, L / 2 - 0.12, 0));
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, L - 0.12, 0), new THREE.Vector3(0, L - 0.02, 0), new THREE.Vector3(0.07, L + 0.02, 0));
    g.add(mesh(new THREE.TubeGeometry(curve, 10, 0.012, 6), M.iron));
    g.add(mesh(new THREE.BoxGeometry(0.012, 0.035, 0.02), M.iron, 0.085, L + 0.015, 0, 0, 0, -1.1));
    g.add(mesh(new THREE.BoxGeometry(0.03, 0.05, 0.008), M.iron, 0.006, -0.14, 0, 0, 0, 0.15));
    g.add(mesh(new THREE.CylinderGeometry(0.0135, 0.0135, 0.16, 6), M.red, 0, 0.0, 0)); // tinta vermelha gasta no cabo
  } else if (id === 'taco') {
    // taco de madeira afinando no cabo, com fita preta e o pomo na ponta
    const pts = []; const L = 0.84; for (let k = 0; k <= 16; k++) { const t = k / 16; const r = t < 0.3 ? 0.013 + t * 0.012 : 0.017 + Math.pow((t - 0.3) / 0.7, 1.6) * 0.017; pts.push(new THREE.Vector2(t > 0.995 ? r * 0.6 : r, t * L)); }
    pts.push(new THREE.Vector2(0, L));
    const bg = new THREE.LatheGeometry(pts, 16); bg.translate(0, -0.1, 0); g.add(mesh(bg, M.wood));
    g.add(mesh(new THREE.CylinderGeometry(0.0165, 0.016, 0.2, 14), M.tape, 0, 0.0, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.018, 16), M.woodDark, 0, -0.105, 0));
  } else if (id === 'machado') {
    // cabo de fibra amarelo, cabeça vermelha com lâmina prateada de um lado e ponta do outro
    g.add(mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.8, 10), M.fiber, 0, 0.28, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.18, 10), M.rubber, 0, -0.02, 0));
    const hy = 0.64;
    g.add(mesh(new THREE.BoxGeometry(0.06, 0.07, 0.04), M.red, 0, hy, 0));
    const bs = new THREE.Shape(); bs.moveTo(0, -0.03); bs.lineTo(0.09, -0.065); bs.quadraticCurveTo(0.115, 0, 0.09, 0.065); bs.lineTo(0, 0.03); bs.lineTo(0, -0.03);
    const bl = new THREE.ExtrudeGeometry(bs, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 1 }); bl.translate(0, 0, -0.015);
    g.add(mesh(bl, M.red, 0.025, hy, 0)); g.add(mesh(new THREE.BoxGeometry(0.012, 0.125, 0.012), M.edge, 0.12, hy, 0));
    const pk = new THREE.ConeGeometry(0.018, 0.13, 4); pk.rotateZ(Math.PI / 2); g.add(mesh(pk, M.red, -0.09, hy, 0));
  } else if (id === 'marreta') {
    // cabo de madeira longo, cabeça de aço retangular com as faces gastas
    g.add(mesh(new THREE.CylinderGeometry(0.016, 0.019, 0.86, 10), M.wood, 0, 0.3, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.14, 10), M.rubber, 0, -0.06, 0));
    const hy = 0.73; g.add(mesh(new THREE.BoxGeometry(0.21, 0.085, 0.085), M.dark, 0, hy, 0));
    for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.012, 0.075, 0.075), M.steel, s * 0.108, hy, 0));
    g.add(mesh(new THREE.BoxGeometry(0.03, 0.095, 0.095), M.iron, 0, hy, 0));
  }
  g.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  return g;
}
