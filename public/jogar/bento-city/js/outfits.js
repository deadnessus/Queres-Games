// Original clothing catalog: accessories, costumes and space suits.
import * as THREE from 'three';
import { canvasTexture } from './util.js';

const mats = {};
const M = (c, o = {}) => {
  const k = c + JSON.stringify(o);
  return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o }));
};
function mesh(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; parent.add(m); return m;
}
let starTex;
function stars() {
  if (!starTex) starTex = canvasTexture(128, 128, (g) => {
    g.fillStyle = '#2a0f5c'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 60; i++) { g.fillStyle = Math.random() < 0.3 ? '#ffd54f' : '#fff'; const s = Math.random() * 2.5 + 0.5; g.fillRect(Math.random() * 128, Math.random() * 128, s, s); }
  }, THREE);
  return starTex;
}
const band = (p, y, color, r = 0.435, emissive = 0) => mesh(p, new THREE.TorusGeometry(r, 0.035, 6, 24), M(color, emissive ? { emissive: color, emissiveIntensity: emissive } : {}), 0, y, 0, Math.PI / 2);
const antennas = (h, color = 0x76ff03) => { for (const s of [-1, 1]) { mesh(h, new THREE.CylinderGeometry(0.015, 0.015, 0.35), M(0x333333), s * 0.14, 0.42, 0, 0, 0, -s * 0.3); mesh(h, new THREE.SphereGeometry(0.06, 10, 8), M(color, { emissive: color, emissiveIntensity: 0.6 }), s * 0.24, 0.58, 0); } };
const cape = (b, mat) => { mesh(b, new THREE.BoxGeometry(0.8, 1.05, 0.03), mat, 0, 0.32, -0.47, 0.18); mesh(b, new THREE.TorusGeometry(0.33, 0.04, 6, 16, Math.PI), mat, 0, 0.88, -0.05, Math.PI / 2, 0, 0); };

// Each item: slot (face|neck|back|suit), name, price, cur ('$' or '⭐'), build(color) -> {head?, body?}
// Suits can also override colors: shirt, pants, skin, metal.
export const ITEMS = {
  // ---------- Earth: face ----------
  sunglasses: { slot: 'face', name: 'Óculos Escuros', price: 60, cur: '$', build() { const h = new THREE.Group(); const k = M(0x111111, { metalness: 0.5, roughness: 0.2 });
    for (const s of [-1, 1]) { mesh(h, new THREE.BoxGeometry(0.17, 0.1, 0.04), k, s * 0.13, 0.06, 0.335); mesh(h, new THREE.BoxGeometry(0.02, 0.03, 0.3), k, s * 0.31, 0.07, 0.18); }
    mesh(h, new THREE.BoxGeometry(0.1, 0.03, 0.03), k, 0, 0.08, 0.35); return { head: h }; } },
  roundglasses: { slot: 'face', name: 'Óculos Redondos', price: 45, cur: '$', build() { const h = new THREE.Group(); const k = M(0xc9a227, { metalness: 0.8, roughness: 0.3 });
    for (const s of [-1, 1]) mesh(h, new THREE.TorusGeometry(0.075, 0.014, 6, 16), k, s * 0.13, 0.06, 0.35); mesh(h, new THREE.BoxGeometry(0.08, 0.015, 0.015), k, 0, 0.07, 0.36); return { head: h }; } },
  mustache: { slot: 'face', name: 'Bigodão', price: 30, cur: '$', build(c) { const h = new THREE.Group();
    for (const s of [-1, 1]) mesh(h, new THREE.SphereGeometry(0.06, 10, 8), M(0x4e342e), s * 0.065, -0.04, 0.34, 0, 0, -s * 0.35).scale.set(1.8, 0.7, 0.8); return { head: h }; } },
  beard: { slot: 'face', name: 'Barba Cheia', price: 50, cur: '$', build() { const h = new THREE.Group(); mesh(h, new THREE.SphereGeometry(0.3, 14, 10), M(0x5d4037), 0, -0.2, 0.09).scale.set(1, 0.75, 0.8); return { head: h }; } },
  clownnose: { slot: 'face', name: 'Nariz de Palhaço', price: 15, cur: '$', build() { const h = new THREE.Group(); mesh(h, new THREE.SphereGeometry(0.075, 12, 10), M(0xe53935, { roughness: 0.2 }), 0, -0.01, 0.37); return { head: h }; } },
  heromask: { slot: 'face', name: 'Máscara de Herói', price: 80, cur: '$', build(c) { const h = new THREE.Group(); mesh(h, new THREE.CylinderGeometry(0.372, 0.372, 0.13, 24, 1, true, -1.3, 2.6), M(c, { side: THREE.DoubleSide }), 0, 0.06, 0); return { head: h }; } },
  // ---------- Earth: neck ----------
  tie: { slot: 'neck', name: 'Gravata', price: 40, cur: '$', build(c) { const b = new THREE.Group(); mesh(b, new THREE.BoxGeometry(0.11, 0.08, 0.06), M(c), 0, 0.84, 0.37); mesh(b, new THREE.BoxGeometry(0.11, 0.42, 0.03), M(c), 0, 0.55, 0.435, -0.08); return { body: b }; } },
  bowtie: { slot: 'neck', name: 'Gravata Borboleta', price: 35, cur: '$', build(c) { const b = new THREE.Group(); for (const s of [-1, 1]) mesh(b, new THREE.ConeGeometry(0.06, 0.13, 8), M(c), s * 0.07, 0.86, 0.36, 0, 0, s * Math.PI / 2); mesh(b, new THREE.SphereGeometry(0.035, 8, 6), M(c), 0, 0.86, 0.37); return { body: b }; } },
  lei: { slot: 'neck', name: 'Colar Havaiano', price: 25, cur: '$', build() { const b = new THREE.Group(); const cols = [0xff4081, 0xffeb3b, 0xff9800, 0xe040fb];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; mesh(b, new THREE.SphereGeometry(0.06, 8, 6), M(cols[i % 4]), Math.cos(a) * 0.36, 0.86 - Math.max(0, Math.sin(a)) * 0.12, Math.sin(a) * 0.36); } return { body: b }; } },
  scarf: { slot: 'neck', name: 'Cachecol', price: 30, cur: '$', build(c) { const b = new THREE.Group(); mesh(b, new THREE.TorusGeometry(0.31, 0.07, 8, 20), M(c), 0, 0.93, 0, Math.PI / 2); mesh(b, new THREE.BoxGeometry(0.12, 0.35, 0.05), M(c), 0.15, 0.72, 0.4, -0.1, 0, 0.1); return { body: b }; } },
  medal: { slot: 'neck', name: 'Medalha de Ouro', price: 300, cur: '$', build() { const b = new THREE.Group(); mesh(b, new THREE.TorusGeometry(0.3, 0.02, 6, 20, Math.PI), M(0x1e88e5), 0, 0.92, 0.05, Math.PI / 2 + 0.6); mesh(b, new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16), M(0xffd54f, { metalness: 0.9, roughness: 0.2 }), 0, 0.68, 0.43, Math.PI / 2); return { body: b }; } },
  // ---------- Earth: back ----------
  backpack: { slot: 'back', name: 'Mochila', price: 70, cur: '$', build(c) { const b = new THREE.Group(); mesh(b, new THREE.BoxGeometry(0.55, 0.6, 0.25), M(c), 0, 0.5, -0.52); mesh(b, new THREE.BoxGeometry(0.4, 0.2, 0.08), M(0x333333), 0, 0.35, -0.67); return { body: b }; } },
  cape: { slot: 'back', name: 'Capa de Herói', price: 150, cur: '$', build(c) { const b = new THREE.Group(); cape(b, M(c, { side: THREE.DoubleSide })); return { body: b }; } },
  pizzabag: { slot: 'back', name: 'Bag de Entrega', price: 90, cur: '$', build() { const b = new THREE.Group(); mesh(b, new THREE.BoxGeometry(0.65, 0.62, 0.38), M(0xd32f2f), 0, 0.55, -0.6); mesh(b, new THREE.BoxGeometry(0.66, 0.12, 0.39), M(0xffffff), 0, 0.6, -0.6); return { body: b }; } },
  wings: { slot: 'back', name: 'Asinhas', price: 200, cur: '$', build() { const b = new THREE.Group(); for (const s of [-1, 1]) mesh(b, new THREE.SphereGeometry(0.4, 12, 8), M(0xffffff), s * 0.28, 0.7, -0.48, 0, 0, s * 0.6).scale.set(0.2, 1, 0.55); return { body: b }; } },
  // ---------- Earth: costumes ----------
  chef: { slot: 'suit', name: 'Roupa de Chef', price: 120, cur: '$', shirt: 0xffffff, pants: 0x212121, build() { const b = new THREE.Group(); mesh(b, new THREE.BoxGeometry(0.6, 0.65, 0.04), M(0xfafafa), 0, 0.25, 0.43); for (let i = 0; i < 3; i++) mesh(b, new THREE.SphereGeometry(0.03, 6, 6), M(0x212121), 0.12, 0.85 - i * 0.12, 0.39); return { body: b }; } },
  firefighter: { slot: 'suit', name: 'Uniforme de Bombeiro', price: 150, cur: '$', shirt: 0xc62828, pants: 0x37474f, build() { const b = new THREE.Group(); band(b, 0.3, 0xfff176, 0.435, 0.4); band(b, 0.58, 0xfff176, 0.435, 0.4); return { body: b }; } },
  pirate: { slot: 'suit', name: 'Fantasia de Pirata', price: 220, cur: '$', shirt: 0xfafafa, pants: 0x4e342e, build() { const b = new THREE.Group(), h = new THREE.Group();
    mesh(b, new THREE.CylinderGeometry(0.44, 0.44, 0.75, 20, 1, true, 0.6, Math.PI * 2 - 1.2), M(0x212121, { side: THREE.DoubleSide }), 0, 0.45, 0);
    band(b, 0.12, 0xc62828, 0.44);
    mesh(h, new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12), M(0x111111), 0.13, 0.06, 0.34, Math.PI / 2);
    mesh(h, new THREE.TorusGeometry(0.365, 0.012, 4, 24), M(0x111111), 0, 0.12, 0, 0.35, 0, 0); return { body: b, head: h }; } },
  wizard: { slot: 'suit', name: 'Fantasia de Mago', price: 260, cur: '$', shirt: 0x5e35b1, pants: 0x5e35b1, build() { const b = new THREE.Group(), h = new THREE.Group();
    mesh(b, new THREE.ConeGeometry(0.62, 1.1, 20, 1, true), M(0x4527a0, { side: THREE.DoubleSide }), 0, 0.15, 0);
    for (let i = 0; i < 6; i++) mesh(b, new THREE.OctahedronGeometry(0.05), M(0xffd54f, { emissive: 0xffd54f, emissiveIntensity: 0.5 }), Math.cos(i) * 0.45, -0.1 + i * 0.1, Math.sin(i) * 0.45);
    mesh(h, new THREE.ConeGeometry(0.2, 0.55, 12), M(0xeeeeee), 0, -0.4, 0.22, Math.PI - 0.3); return { body: b, head: h }; } },
  dino: { slot: 'suit', name: 'Fantasia de Dinossauro', price: 350, cur: '$', shirt: 0x43a047, pants: 0x388e3c, build() { const b = new THREE.Group(), h = new THREE.Group(); const g = M(0x2e7d32);
    mesh(b, new THREE.ConeGeometry(0.25, 1.1, 12), M(0x43a047), 0, 0.0, -0.75, -Math.PI / 2 - 0.35);
    for (let i = 0; i < 5; i++) mesh(b, new THREE.ConeGeometry(0.08, 0.2, 4), g, 0, 0.95 - i * 0.22, -0.42 - (i > 3 ? 0.05 : 0), -0.5);
    mesh(b, new THREE.SphereGeometry(0.3, 12, 10), M(0xc5e1a5), 0, 0.35, 0.22).scale.set(1, 1.3, 0.7);
    for (let i = 0; i < 3; i++) mesh(h, new THREE.ConeGeometry(0.07, 0.18, 4), g, 0, 0.33 - i * 0.08, -0.12 - i * 0.12, -0.6 - i * 0.4);
    return { body: b, head: h }; } },
  bee: { slot: 'suit', name: 'Fantasia de Abelha', price: 180, cur: '$', shirt: 0xfdd835, pants: 0x212121, build() { const b = new THREE.Group(), h = new THREE.Group();
    band(b, 0.25, 0x212121, 0.44); band(b, 0.55, 0x212121, 0.44);
    for (const s of [-1, 1]) mesh(b, new THREE.SphereGeometry(0.3, 10, 8), M(0xe3f2fd, { transparent: true, opacity: 0.6 }), s * 0.25, 0.75, -0.45, 0, 0, s * 0.7).scale.set(0.15, 1, 0.6);
    antennas(h, 0x212121); return { body: b, head: h }; } },
  robot: { slot: 'suit', name: 'Fantasia de Robô', price: 400, cur: '$', shirt: 0x90a4ae, pants: 0x607d8b, skin: 0xb0bec5, metal: true, build() { const b = new THREE.Group(), h = new THREE.Group();
    mesh(b, new THREE.BoxGeometry(0.45, 0.4, 0.06), M(0x37474f), 0, 0.5, 0.42);
    [0xff1744, 0x00e676, 0x2979ff].forEach((c, i) => mesh(b, new THREE.SphereGeometry(0.045, 8, 6), M(c, { emissive: c, emissiveIntensity: 0.8 }), -0.12 + i * 0.12, 0.55, 0.46));
    mesh(h, new THREE.CylinderGeometry(0.015, 0.015, 0.3), M(0x546e7a), 0, 0.48, 0); mesh(h, new THREE.SphereGeometry(0.06, 8, 6), M(0xff1744, { emissive: 0xff1744, emissiveIntensity: 1 }), 0, 0.65, 0);
    return { body: b, head: h }; } },
  knight: { slot: 'suit', name: 'Armadura de Cavaleiro', price: 600, cur: '$', shirt: 0x9e9e9e, pants: 0x757575, metal: true, build() { const b = new THREE.Group();
    mesh(b, new THREE.SphereGeometry(0.4, 14, 10), M(0xcfd8dc, { metalness: 0.8, roughness: 0.25 }), 0, 0.5, 0.1).scale.set(1.05, 1.1, 0.9);
    for (const s of [-1, 1]) mesh(b, new THREE.SphereGeometry(0.2, 10, 8), M(0xb0bec5, { metalness: 0.8, roughness: 0.3 }), s * 0.45, 0.82, 0);
    mesh(b, new THREE.BoxGeometry(0.08, 0.3, 0.02), M(0xc62828), 0, 0.55, 0.47); mesh(b, new THREE.BoxGeometry(0.22, 0.07, 0.02), M(0xc62828), 0, 0.6, 0.47); return { body: b }; } },
  farmer: { slot: 'suit', name: 'Macacão de Fazendeiro', price: 100, cur: '$', shirt: 0xd32f2f, pants: 0x1565c0, build() { const b = new THREE.Group(); const j = M(0x1565c0);
    mesh(b, new THREE.BoxGeometry(0.5, 0.45, 0.05), j, 0, 0.35, 0.42); for (const s of [-1, 1]) mesh(b, new THREE.BoxGeometry(0.07, 0.6, 0.04), j, s * 0.18, 0.7, 0.36, -0.35);
    mesh(b, new THREE.BoxGeometry(0.2, 0.15, 0.06), M(0x0d47a1), 0, 0.42, 0.45); return { body: b }; } },

  // ---------- Space (⭐): face/back/costumes ----------
  visor: { slot: 'face', name: 'Visor Neon', price: 8, cur: '⭐', build() { const h = new THREE.Group(); mesh(h, new THREE.CylinderGeometry(0.385, 0.385, 0.14, 24, 1, true, -1.2, 2.4), M(0x18ffff, { emissive: 0x18ffff, emissiveIntensity: 0.9, transparent: true, opacity: 0.75, side: THREE.DoubleSide }), 0, 0.06, 0); return { head: h }; } },
  jetpack: { slot: 'back', name: 'Jetpack (voa!)', price: 40, cur: '⭐', build() { const b = new THREE.Group(); const k = M(0xb0bec5, { metalness: 0.7, roughness: 0.3 });
    for (const s of [-1, 1]) { mesh(b, new THREE.CylinderGeometry(0.12, 0.12, 0.55, 12), k, s * 0.16, 0.55, -0.55); mesh(b, new THREE.ConeGeometry(0.1, 0.15, 10), M(0x455a64), s * 0.16, 0.22, -0.55, Math.PI); }
    mesh(b, new THREE.BoxGeometry(0.2, 0.3, 0.1), M(0xff6d00), 0, 0.6, -0.5);
    const flames = []; for (const s of [-1, 1]) { const f = mesh(b, new THREE.ConeGeometry(0.09, 0.45, 10), M(0xffab00, { emissive: 0xff6d00, emissiveIntensity: 2, transparent: true, opacity: 0.85 }), s * 0.16, -0.05, -0.55, Math.PI); f.castShadow = false; f.visible = false; flames.push(f); }
    b.userData.flames = flames; return { body: b }; } },
  oxygen: { slot: 'back', name: 'Tanque de Oxigênio', price: 10, cur: '⭐', build() { const b = new THREE.Group(); mesh(b, new THREE.CylinderGeometry(0.17, 0.17, 0.7, 14), M(0xeceff1, { metalness: 0.4 }), 0, 0.5, -0.56); mesh(b, new THREE.CylinderGeometry(0.06, 0.06, 0.12), M(0x455a64), 0, 0.9, -0.56); return { body: b }; } },
  galaxycape: { slot: 'back', name: 'Capa Galáctica', price: 30, cur: '⭐', build() { const b = new THREE.Group(); cape(b, new THREE.MeshStandardMaterial({ map: stars(), emissive: 0xffffff, emissiveMap: stars(), emissiveIntensity: 0.4, side: THREE.DoubleSide })); return { body: b }; } },
  astronaut: { slot: 'suit', name: 'Traje de Astronauta', price: 25, cur: '⭐', shirt: 0xf5f5f5, pants: 0xeeeeee, build() { const b = new THREE.Group();
    mesh(b, new THREE.BoxGeometry(0.42, 0.3, 0.07), M(0x90a4ae), 0, 0.55, 0.42);
    [0x00e676, 0xff1744, 0xffea00].forEach((c, i) => mesh(b, new THREE.BoxGeometry(0.07, 0.05, 0.02), M(c, { emissive: c, emissiveIntensity: 1 }), -0.12 + i * 0.12, 0.6, 0.465));
    band(b, 0.18, 0xff6d00, 0.435); mesh(b, new THREE.BoxGeometry(0.5, 0.55, 0.2), M(0xe0e0e0), 0, 0.5, -0.48); return { body: b }; } },
  alien: { slot: 'suit', name: 'Fantasia de Alien', price: 35, cur: '⭐', shirt: 0x7b1fa2, pants: 0x4a148c, skin: 0x76ff03, build() { const b = new THREE.Group(), h = new THREE.Group();
    band(b, 0.1, 0x18ffff, 0.44, 1); mesh(b, new THREE.TorusGeometry(0.12, 0.03, 6, 16), M(0x18ffff, { emissive: 0x18ffff, emissiveIntensity: 1 }), 0, 0.55, 0.43);
    antennas(h); return { body: b, head: h }; } },
  captain: { slot: 'suit', name: 'Uniforme de Capitão Estelar', price: 60, cur: '⭐', shirt: 0x1a237e, pants: 0x0d47a1, build() { const b = new THREE.Group(); const gold = M(0xffd54f, { metalness: 0.9, roughness: 0.25 });
    for (const s of [-1, 1]) mesh(b, new THREE.BoxGeometry(0.28, 0.06, 0.32), gold, s * 0.38, 0.95, 0, 0, 0, s * -0.35);
    mesh(b, new THREE.OctahedronGeometry(0.08), gold, 0.18, 0.72, 0.4); band(b, 0.12, 0xffd54f, 0.44); return { body: b }; } },
  miner: { slot: 'suit', name: 'Traje de Minerador Lunar', price: 20, cur: '⭐', shirt: 0xff6f00, pants: 0x5d4037, build() { const b = new THREE.Group(), h = new THREE.Group();
    band(b, 0.12, 0x3e2723, 0.445); band(b, 0.55, 0xeeeeee, 0.435, 0.5);
    for (let i = 0; i < 3; i++) mesh(b, new THREE.BoxGeometry(0.08, 0.14, 0.06), M(0x795548), -0.25 + i * 0.25, 0.08, 0.44);
    mesh(h, new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), M(0xfff59d, { emissive: 0xfff59d, emissiveIntensity: 2 }), 0, 0.25, 0.3, Math.PI / 2 - 0.6); return { body: b, head: h }; } },
  cosmic: { slot: 'suit', name: 'Traje Cósmico', price: 80, cur: '⭐', shirt: 0x311b92, pants: 0x1a0063, build() { const b = new THREE.Group();
    for (let i = 0; i < 3; i++) band(b, 0.15 + i * 0.3, [0xff4081, 0x18ffff, 0xffea00][i], 0.44, 1.2);
    mesh(b, new THREE.OctahedronGeometry(0.1), M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1.5 }), 0, 0.65, 0.44); return { body: b }; } },
};
export const SLOT_NAMES = { hat: 'Chapéus', face: 'Rosto', neck: 'Pescoço', back: 'Costas', suit: 'Fantasias' };

// ---------- Career uniforms (unlocked by promotions, never sold) ----------
// [shirt, pants, accent] per job
const JOB_COLORS = {
  pizza: [0xd32f2f, 0xfafafa, 0x2e7d32], taxi: [0xfdd835, 0x212121, 0x212121], garbage: [0x2e7d32, 0x33691e, 0xff9100],
  moving: [0x1565c0, 0x5d4037, 0xffb300], fire: [0xb71c1c, 0x263238, 0xffea00], pilot: [0x0d1b4a, 0x0d1b4a, 0xffffff],
  helirescue: [0xff6f00, 0x37474f, 0xffffff], paramedic: [0xfafafa, 0x1565c0, 0xe53935], police: [0x0d47a1, 0x1a237e, 0xeceff1],
  fisher: [0xffd600, 0x1565c0, 0xff6d00], mining: [0xef6c00, 0x4e342e, 0xb388ff], spacedelivery: [0x1e88e5, 0xb0bec5, 0xeceff1],
  repair: [0x43a047, 0x546e7a, 0xffeb3b],
  bus: [0x00838f, 0x263238, 0xffffff], mail: [0xfdd835, 0x0d47a1, 0x1565c0], icecream: [0xf8bbd0, 0xffffff, 0xd81b60],
  builder: [0xff8f00, 0x1565c0, 0xfdd835], gardener: [0x7cb342, 0x5d4037, 0xffeb3b], farmer: [0xc62828, 0x1565c0, 0xfdd835],
  mushroom: [0x8e24aa, 0x4a148c, 0x76ff03], electrician: [0xffd600, 0x37474f, 0x00e5ff], robots: [0x78909c, 0x37474f, 0xff6d00],
  gems: [0x00897b, 0x3e2723, 0xff4081], lunarbus: [0x283593, 0x1a237e, 0x80deea], lunch: [0xad1457, 0xfafafa, 0xfff59d],
};
const TIER_NAMES = ['', 'Profissional', 'Chefe', 'Lenda'];
const gold = () => M(0xffd54f, { metalness: 0.85, roughness: 0.25 });
export function uniformId(job, lvl) { return `uni_${job}_${lvl}`; }
export function registerUniforms(jobs) {
  for (const [job, def] of Object.entries(jobs)) {
    if (def.hidden || !JOB_COLORS[job]) continue;
    const [shirt, pants, accent] = JOB_COLORS[job];
    for (let lvl = 1; lvl <= 3; lvl++) {
      ITEMS[uniformId(job, lvl)] = {
        slot: 'suit', cur: 'job', job, lvl, price: 0, shirt, pants,
        name: `${def.icon} ${def.name} ${TIER_NAMES[lvl]}`,
        build() {
          const b = new THREE.Group(), h = new THREE.Group();
          // chest badge with the career colour
          mesh(b, new THREE.BoxGeometry(0.2, 0.2, 0.04), lvl >= 2 ? gold() : M(accent), 0.17, 0.72, 0.41);
          mesh(b, new THREE.BoxGeometry(0.12, 0.12, 0.05), M(accent, { emissive: accent, emissiveIntensity: lvl === 3 ? 0.8 : 0.1 }), 0.17, 0.72, 0.425);
          band(b, 0.3, accent, 0.437, lvl === 3 ? 0.6 : 0);
          if (lvl >= 2) {
            band(b, 0.12, 0xffd54f, 0.44, 0.2);
            for (const s of [-1, 1]) mesh(b, new THREE.BoxGeometry(0.26, 0.06, 0.3), gold(), s * 0.38, 0.95, 0, 0, 0, s * -0.35);
          }
          if (lvl === 3) {
            // legendary: glowing golden halo and trim
            mesh(h, new THREE.TorusGeometry(0.3, 0.035, 8, 28), M(0xffe082, { emissive: 0xffc400, emissiveIntensity: 1.4 }), 0, 0.62, 0, Math.PI / 2);
            band(b, 0.55, 0xffd54f, 0.44, 1.2);
            mesh(b, new THREE.OctahedronGeometry(0.09), M(0xffffff, { emissive: 0xffd54f, emissiveIntensity: 1.6 }), -0.17, 0.72, 0.43);
          }
          return { body: b, head: h };
        },
      };
    }
  }
}

// ---------- Roupas dos shoppings (cur 'shopping': pago em $, só nas lojas dos shoppings) ----------
// Qual shopping vende cada peça: CATALOGO_SHOPPING, no fim deste arquivo. Os chapéus ficam em HATS (character.js).
Object.assign(ITEMS, {
  jaqueta: { slot: 'suit', name: 'Jaqueta Jeans', price: 180, cur: 'shopping', shirt: 0x3f6fb5, pants: 0x263238, build() { const b = new THREE.Group();
    mesh(b, new THREE.TorusGeometry(0.3, 0.06, 6, 18), M(0x2f5a96), 0, 0.92, 0, Math.PI / 2);
    for (const s of [-1, 1]) mesh(b, new THREE.BoxGeometry(0.12, 0.1, 0.03), M(0x2f5a96), s * 0.2, 0.6, 0.42);
    for (let i = 0; i < 4; i++) mesh(b, new THREE.SphereGeometry(0.025, 6, 4), M(0xffd54f, { metalness: 0.8 }), 0, 0.82 - i * 0.16, 0.435);
    return { body: b }; } },
  moletom: { slot: 'suit', name: 'Moletom com Capuz', price: 150, cur: 'shopping', shirt: 0x9e9e9e, pants: 0x37474f, build(c) { const b = new THREE.Group();
    mesh(b, new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0x8d8d8d), 0, 0.92, -0.32, -1.9);
    mesh(b, new THREE.BoxGeometry(0.4, 0.18, 0.04), M(0x7a7a7a), 0, 0.28, 0.43);
    for (const s of [-1, 1]) mesh(b, new THREE.CylinderGeometry(0.012, 0.012, 0.25), M(0xffffff), s * 0.08, 0.78, 0.4);
    return { body: b }; } },
  havaiana: { slot: 'suit', name: 'Camisa de Praia', price: 120, cur: 'shopping', shirt: 0x26c6da, pants: 0xf5deb3, build() { const b = new THREE.Group();
    const cores = [0xff7043, 0xffee58, 0xec407a, 0xffffff];
    for (let i = 0; i < 12; i++) { const a = i * 2.4, y = 0.15 + (i % 4) * 0.2; mesh(b, new THREE.SphereGeometry(0.06, 8, 6), M(cores[i % 4]), Math.cos(a) * 0.43, y, Math.sin(a) * 0.43).scale.set(1, 1, 0.4); }
    return { body: b }; } },
  esqueitista: { slot: 'suit', name: 'Roupa de Skatista', price: 200, cur: 'shopping', shirt: 0xff7043, pants: 0x455a64, build() { const b = new THREE.Group();
    band(b, 0.62, 0x212121, 0.437); mesh(b, new THREE.BoxGeometry(0.3, 0.2, 0.03), M(0xffffff), 0, 0.45, 0.435);
    return { body: b }; } },
  smoking: { slot: 'suit', name: 'Smoking de Festa', price: 350, cur: 'shopping', shirt: 0x212121, pants: 0x212121, build() { const b = new THREE.Group();
    mesh(b, new THREE.BoxGeometry(0.2, 0.5, 0.03), M(0xffffff), 0, 0.6, 0.425);
    for (const s of [-1, 1]) mesh(b, new THREE.ConeGeometry(0.06, 0.13, 8), M(0x212121), s * 0.07, 0.86, 0.4, 0, 0, s * Math.PI / 2);
    for (let i = 0; i < 3; i++) mesh(b, new THREE.SphereGeometry(0.02, 6, 4), M(0x212121), 0, 0.7 - i * 0.12, 0.445);
    return { body: b }; } },
  gamer: { slot: 'suit', name: 'Roupa Gamer', price: 280, cur: 'shopping', shirt: 0x212121, pants: 0x1a237e, build() { const b = new THREE.Group(), h = new THREE.Group();
    band(b, 0.3, 0x00e5ff, 0.437, 1.2); band(b, 0.6, 0xff4081, 0.437, 1.2);
    mesh(h, new THREE.TorusGeometry(0.36, 0.03, 6, 20, Math.PI), M(0x212121), 0, 0.02, 0, 0, Math.PI / 2, 0);
    for (const s of [-1, 1]) mesh(h, new THREE.CylinderGeometry(0.1, 0.1, 0.07, 12), M(0x00e5ff, { emissive: 0x00e5ff, emissiveIntensity: 0.8 }), s * 0.36, 0, 0, 0, 0, Math.PI / 2);
    return { body: b, head: h }; } },
  pijama: { slot: 'suit', name: 'Pijama de Estrelinhas', price: 90, cur: 'shopping', shirt: 0x7986cb, pants: 0x7986cb, build() { const b = new THREE.Group();
    for (let i = 0; i < 10; i++) { const a = i * 1.9, y = 0.1 + (i % 5) * 0.18; mesh(b, new THREE.OctahedronGeometry(0.045), M(0xfff59d, { emissive: 0xfff59d, emissiveIntensity: 0.3 }), Math.cos(a) * 0.44, y, Math.sin(a) * 0.44); }
    return { body: b }; } },
  time: { slot: 'suit', name: 'Camisa do Time de Queres', price: 160, cur: 'shopping', shirt: 0x2e7d32, pants: 0xffffff, build() { const b = new THREE.Group();
    for (const s of [-1, 1]) mesh(b, new THREE.BoxGeometry(0.06, 0.62, 0.02), M(0xffffff), s * 0.18, 0.5, 0.43);
    mesh(b, new THREE.CylinderGeometry(0.09, 0.09, 0.02, 16), M(0xffd54f), 0, 0.7, 0.44, Math.PI / 2);
    return { body: b }; } },
  oculosCoracao: { slot: 'face', name: 'Óculos de Coração', price: 70, cur: 'shopping', build() { const h = new THREE.Group(); const k = M(0xff4081, { roughness: 0.3 });
    for (const s of [-1, 1]) { const c = mesh(h, new THREE.SphereGeometry(0.085, 10, 8), k, s * 0.13, 0.06, 0.33); c.scale.set(1, 0.9, 0.35); }
    mesh(h, new THREE.BoxGeometry(0.08, 0.02, 0.02), k, 0, 0.08, 0.35); return { head: h }; } },
  corrente: { slot: 'neck', name: 'Corrente Dourada', price: 260, cur: 'shopping', build() { const b = new THREE.Group(); const g = M(0xffd54f, { metalness: 0.9, roughness: 0.2 });
    mesh(b, new THREE.TorusGeometry(0.3, 0.025, 6, 24, Math.PI), g, 0, 0.9, 0.05, Math.PI / 2 + 0.7); mesh(b, new THREE.OctahedronGeometry(0.06), g, 0, 0.66, 0.44); return { body: b }; } },
  violao: { slot: 'back', name: 'Violão nas Costas', price: 300, cur: 'shopping', build() { const b = new THREE.Group(); const w = M(0xa1662f);
    mesh(b, new THREE.SphereGeometry(0.25, 14, 10), w, 0.05, 0.35, -0.52).scale.set(1, 1.15, 0.35);
    mesh(b, new THREE.BoxGeometry(0.07, 0.6, 0.04), M(0x5d4037), 0.05, 0.85, -0.52); mesh(b, new THREE.CylinderGeometry(0.07, 0.07, 0.02, 12), M(0x212121), 0.05, 0.38, -0.44, Math.PI / 2);
    return { body: b }; } },
  skateCostas: { slot: 'back', name: 'Skate nas Costas', price: 220, cur: 'shopping', build() { const b = new THREE.Group();
    mesh(b, new THREE.BoxGeometry(0.24, 0.9, 0.04), M(0x7e57c2), 0, 0.5, -0.5);
    for (const y of [0.15, 0.85]) for (const s of [-1, 1]) mesh(b, new THREE.CylinderGeometry(0.04, 0.04, 0.04, 10), M(0xfff176), s * 0.09, y, -0.55, Math.PI / 2);
    return { body: b }; } },
  asasBorboleta: { slot: 'back', name: 'Asas de Borboleta', price: 240, cur: 'shopping', build(c) { const b = new THREE.Group();
    for (const s of [-1, 1]) for (const [y, sc] of [[0.75, 1], [0.4, 0.7]]) mesh(b, new THREE.SphereGeometry(0.32 * sc, 12, 8), M(c, { transparent: true, opacity: 0.8, side: THREE.DoubleSide }), s * 0.3 * sc, y, -0.48, 0, 0, s * 0.5).scale.set(1, 1, 0.12);
    return { body: b }; } },

  // ---------- Prêmios do fliperama (cur 'ticket': trocados por fichas) ----------
  oculos3d: { slot: 'face', name: 'Óculos 3D', price: 30, cur: 'ticket', build() { const h = new THREE.Group();
    mesh(h, new THREE.BoxGeometry(0.17, 0.1, 0.03), M(0xe53935, { transparent: true, opacity: 0.8 }), -0.13, 0.06, 0.34); mesh(h, new THREE.BoxGeometry(0.17, 0.1, 0.03), M(0x1e88e5, { transparent: true, opacity: 0.8 }), 0.13, 0.06, 0.34);
    mesh(h, new THREE.BoxGeometry(0.46, 0.03, 0.03), M(0xffffff), 0, 0.12, 0.34); return { head: h }; } },
  medalhaArcade: { slot: 'neck', name: 'Medalha do Fliperama', price: 60, cur: 'ticket', build() { const b = new THREE.Group();
    mesh(b, new THREE.TorusGeometry(0.3, 0.02, 6, 20, Math.PI), M(0xff4081), 0, 0.92, 0.05, Math.PI / 2 + 0.6);
    mesh(b, new THREE.BoxGeometry(0.16, 0.16, 0.03), M(0x00e5ff, { emissive: 0x00e5ff, emissiveIntensity: 0.6 }), 0, 0.68, 0.43); return { body: b }; } },
  balao: { slot: 'back', name: 'Balão de Gás', price: 80, cur: 'ticket', build(c) { const b = new THREE.Group();
    mesh(b, new THREE.CylinderGeometry(0.008, 0.008, 1.3), M(0xffffff), 0.3, 1.25, -0.3); mesh(b, new THREE.SphereGeometry(0.28, 14, 10), M(c, { roughness: 0.3 }), 0.3, 2.05, -0.3).scale.set(1, 1.15, 1);
    return { body: b }; } },
  fantasiaFliperama: { slot: 'suit', name: 'Fantasia de Fliperama', price: 150, cur: 'ticket', shirt: 0x3949ab, pants: 0x283593, build() { const b = new THREE.Group();
    mesh(b, new THREE.BoxGeometry(0.5, 0.36, 0.05), M(0x111111, { emissive: 0x00e676, emissiveIntensity: 0.25 }), 0, 0.62, 0.42);
    mesh(b, new THREE.CylinderGeometry(0.03, 0.03, 0.16), M(0x212121), -0.12, 0.3, 0.46, 0.4); mesh(b, new THREE.SphereGeometry(0.05, 8, 6), M(0xe53935), -0.12, 0.38, 0.49);
    for (const [x, c] of [[0.06, 0xffeb3b], [0.16, 0x00e5ff]]) mesh(b, new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10), M(c), x, 0.3, 0.45, Math.PI / 2);
    return { body: b }; } },
  // ---------- Mais roupas dos shoppings (cada shopping vende as suas, ver CATALOGO_SHOPPING) ----------
  corrida: { slot: 'suit', name: 'Roupa de Corrida', price: 170, cur: 'shopping', shirt: 0xff5722, pants: 0x212121, build() { const b = new THREE.Group();
    mesh(b, new THREE.BoxGeometry(0.34, 0.26, 0.02), M(0xffffff), 0, 0.6, 0.44); mesh(b, new THREE.BoxGeometry(0.18, 0.03, 0.022), M(0x212121), 0, 0.64, 0.445); mesh(b, new THREE.BoxGeometry(0.1, 0.03, 0.022), M(0x212121), 0, 0.57, 0.445);
    band(b, 0.15, 0xffffff); return { body: b }; } },
  detetive: { slot: 'suit', name: 'Sobretudo de Detetive', price: 300, cur: 'shopping', shirt: 0xa1887f, pants: 0x5d4037, build() { const b = new THREE.Group();
    mesh(b, new THREE.TorusGeometry(0.3, 0.07, 6, 18), M(0x8d6e63), 0, 0.92, 0, Math.PI / 2); band(b, 0.38, 0x4e342e);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) mesh(b, new THREE.SphereGeometry(0.025, 6, 4), M(0x3e2723), s * 0.1, 0.78 - i * 0.18, 0.435);
    return { body: b }; } },
  cientista: { slot: 'suit', name: 'Jaleco de Cientista', price: 220, cur: 'shopping', shirt: 0xffffff, pants: 0x546e7a, build() { const b = new THREE.Group();
    mesh(b, new THREE.TorusGeometry(0.3, 0.05, 6, 18), M(0xeeeeee), 0, 0.92, 0, Math.PI / 2);
    mesh(b, new THREE.BoxGeometry(0.12, 0.12, 0.02), M(0xe0e0e0), -0.18, 0.66, 0.44); mesh(b, new THREE.CylinderGeometry(0.012, 0.012, 0.14), M(0x1e88e5), -0.15, 0.72, 0.45);
    mesh(b, new THREE.BoxGeometry(0.08, 0.1, 0.02), M(0x90caf9), 0.17, 0.66, 0.44); return { body: b }; } },
  chuva: { slot: 'suit', name: 'Capa de Chuva Amarela', price: 130, cur: 'shopping', shirt: 0xfdd835, pants: 0xf9a825, build() { const b = new THREE.Group();
    mesh(b, new THREE.TorusGeometry(0.3, 0.06, 6, 18), M(0xfbc02d), 0, 0.92, 0, Math.PI / 2);
    for (let i = 0; i < 4; i++) mesh(b, new THREE.SphereGeometry(0.03, 6, 4), M(0x37474f), 0, 0.8 - i * 0.17, 0.44); return { body: b }; } },
  fones: { slot: 'face', name: 'Fones de Ouvido', price: 120, cur: 'shopping', build(c) { const h = new THREE.Group();
    mesh(h, new THREE.TorusGeometry(0.36, 0.03, 6, 20, Math.PI), M(0x424242), 0, 0.02, 0, 0, Math.PI / 2, 0);
    for (const s of [-1, 1]) mesh(h, new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), M(c), s * 0.36, 0, 0, 0, 0, Math.PI / 2); return { head: h }; } },
  oculosNatacao: { slot: 'face', name: 'Óculos de Natação', price: 60, cur: 'shopping', build() { const h = new THREE.Group(); const lente = M(0x29b6f6, { transparent: true, opacity: 0.75, roughness: 0.1 });
    for (const s of [-1, 1]) mesh(h, new THREE.CylinderGeometry(0.08, 0.08, 0.05, 14), lente, s * 0.13, 0.06, 0.33, Math.PI / 2);
    mesh(h, new THREE.TorusGeometry(0.35, 0.015, 6, 24), M(0x0277bd), 0, 0.06, 0, Math.PI / 2); return { head: h }; } },
  monoculo: { slot: 'face', name: 'Monóculo', price: 150, cur: 'shopping', build() { const h = new THREE.Group(); const ouro = M(0xffd54f, { metalness: 0.9, roughness: 0.2 });
    mesh(h, new THREE.TorusGeometry(0.075, 0.012, 6, 18), ouro, 0.13, 0.06, 0.34); mesh(h, new THREE.CylinderGeometry(0.004, 0.004, 0.3), ouro, 0.2, -0.1, 0.32, 0, 0, 0.4); return { head: h }; } },
  apito: { slot: 'neck', name: 'Apito de Treinador', price: 45, cur: 'shopping', build(c) { const b = new THREE.Group();
    mesh(b, new THREE.TorusGeometry(0.3, 0.012, 6, 24, Math.PI), M(c), 0, 0.9, 0.05, Math.PI / 2 + 0.7);
    mesh(b, new THREE.CylinderGeometry(0.035, 0.035, 0.12, 10), M(0xb0bec5, { metalness: 0.8, roughness: 0.25 }), 0, 0.64, 0.46, 0, 0, Math.PI / 2); return { body: b }; } },
  guardachuva: { slot: 'back', name: 'Guarda-chuva nas Costas', price: 110, cur: 'shopping', build(c) { const b = new THREE.Group();
    mesh(b, new THREE.CylinderGeometry(0.02, 0.02, 1.1), M(0x5d4037), 0.15, 0.55, -0.5, 0, 0, 0.15);
    mesh(b, new THREE.ConeGeometry(0.16, 0.7, 8), M(c), 0.1, 0.8, -0.5, 0, 0, 0.15); return { body: b }; } },
  raquete: { slot: 'back', name: 'Raquete nas Costas', price: 140, cur: 'shopping', build(c) { const b = new THREE.Group();
    mesh(b, new THREE.TorusGeometry(0.2, 0.025, 6, 20), M(c), 0, 0.85, -0.5).scale.set(1, 1.25, 1);
    mesh(b, new THREE.CircleGeometry(0.19, 16), M(0xfafafa, { transparent: true, opacity: 0.5, side: THREE.DoubleSide }), 0, 0.85, -0.5).scale.set(1, 1.25, 1);
    mesh(b, new THREE.CylinderGeometry(0.03, 0.03, 0.4), M(0x212121), 0, 0.45, -0.5); return { body: b }; } },
  pranchaSurf: { slot: 'back', name: 'Prancha de Surfe', price: 260, cur: 'shopping', build(c) { const b = new THREE.Group();
    const p = mesh(b, new THREE.CapsuleGeometry(0.17, 0.95, 4, 12), M(c), 0, 0.55, -0.5); p.scale.set(1, 1, 0.18);
    mesh(b, new THREE.BoxGeometry(0.04, 1.0, 0.04), M(0xffffff), 0, 0.55, -0.47); return { body: b }; } },
});

// Cada shopping vende 12 peças diferentes: 4 roupas (Moda), 4 chapéus (Chapelaria) e 4 acessórios (Acessórios).
// São 15 shoppings (5 em Bento City, 5 em Queres City e 5 em Lunópolis) = 180 peças, nenhuma repetida.
// As peças novas são as mesmas formas em outras cores, cada uma com o seu nome ("Moletom com Capuz (verde)").
export const SHOPPINGS = ['shopping', 'shopping2', 'shopping3', 'shopping6', 'shopping9', 'shopping13', 'shopping4', 'shopping7',
  'shopping11', 'shopping14', 'shopping17', 'shopping18', 'shopping19', 'shopping20', 'shopping21'];
const CORES = [['vermelho', 0xe53935], ['azul', 0x1e88e5], ['verde', 0x43a047], ['roxo', 0x8e24aa], ['laranja', 0xfb8c00],
  ['rosa', 0xec407a], ['amarelo', 0xfdd835], ['preto', 0x212121], ['branco', 0xfafafa], ['turquesa', 0x00acc1]];
// formas que mudam de cor (roupas: camisa e calça; chapéus e acessórios: a cor da peça)
const BASE_ROUPAS = ['jaqueta', 'moletom', 'havaiana', 'esqueitista', 'smoking', 'gamer', 'pijama', 'time', 'corrida', 'detetive', 'cientista', 'chuva'];
const BASE_CHAPEUS = ['bucket', 'boina', 'capaceteSkate', 'orelhasGato', 'faixa', 'chapeuDetetive', 'antenas', 'cap', 'beanie', 'wizardhat', 'sombrero', 'party'];
const BASE_ACESSORIOS = ['fones', 'apito', 'guardachuva', 'raquete', 'pranchaSurf', 'asasBorboleta', 'mustache', 'heromask', 'tie', 'bowtie', 'scarf', 'backpack', 'cape'];
const escura = (c) => { const k = new THREE.Color(c).multiplyScalar(0.55); return k.getHex(); };
// HATS vem do character.js (passado no montarCatalogo para não criar import circular)
function variante(tipo, base, k, b, HATS) {
  const tabela = tipo === 'hat' ? HATS : ITEMS, orig = tabela[base];
  // a peça original do shopping (sem cor fixa) aparece no primeiro shopping que a vende
  if (k === 0 && orig.cur === 'shopping') return base;
  const [nomeCor, cor] = CORES[(b * 3 + k * 7) % CORES.length];
  const id = `${base}_${nomeCor}`;
  if (!tabela[id]) {
    const preco = Math.round(((orig.cur === 'shopping' ? orig.price : orig.price * 1.3) + k * 15) / 5) * 5;
    const nome = `${orig.name} (${nomeCor})`;
    if (tipo === 'hat') tabela[id] = { name: nome, price: preco, cur: 'shopping', base, cor };
    else if (tipo === 'suit') tabela[id] = { ...orig, name: nome, price: preco, cur: 'shopping', shirt: cor, pants: escura(cor) };
    else tabela[id] = { ...orig, name: nome, price: preco, cur: 'shopping', build: () => orig.build(cor) };
  }
  return id;
}
export const CATALOGO_SHOPPING = {};
export function montarCatalogo(HATS) {
  if (Object.keys(CATALOGO_SHOPPING).length) return CATALOGO_SHOPPING;
  SHOPPINGS.forEach((loja, s) => {
    const lista = (tipo, bases) => Array.from({ length: 4 }, (_, j) => { const n = s * 4 + j, b = n % bases.length; return variante(tipo, bases[b], Math.floor(n / bases.length), b, HATS); });
    CATALOGO_SHOPPING[loja] = { moda: lista('suit', BASE_ROUPAS), chapelaria: lista('hat', BASE_CHAPEUS), acessorios: lista('acc', BASE_ACESSORIOS) };
  });
  return CATALOGO_SHOPPING;
}
