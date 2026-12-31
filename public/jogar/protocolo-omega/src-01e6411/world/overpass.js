// Viadutos elevados cruzando a cidade (como na imagem do Jojô): pilares com travessas, pista de asfalto
// com faixas, muretas, postes de luz e placas verdes. Cada viaduto tem vãos que desabaram; num deles a
// laje caiu inclinada até o chão e vira uma rampa para subir na pista.
import * as THREE from 'three';
import { RNG } from '../core/utils.js';
import { MAP, roadX, inRefuge, CRATER_R } from './layout.js';
import { box, cyl, merge } from './geom.js';

const D = 9.5, W = 13, SPAN = 30; // altura da pista, largura, comprimento de cada vão

export class Overpasses {
  constructor(scene, world) {
    const rng = new RNG(9191); const M = world.M; const col = world.col;
    const parts = { concrete: [], asphalt: [], plain: [], metal: [], glow: [] };
    const add = (m, g) => parts[m].push(g);
    const gy = (x, z) => (world.groundBase ? world.groundBase(x, z) : 0);
    const C = (o) => col.add({ rot: 0, kind: 'prop', ...o });
    const CONC = [0.62, 0.61, 0.58], DARK = [0.35, 0.34, 0.32], RAIL = [0.55, 0.56, 0.55];
    const routes = [ { ax: 'x', c: roadX(7), a0: -MAP.HALF + 10, a1: MAP.HALF - 10 }, { ax: 'z', c: roadX(8), a0: -MAP.HALF + 10, a1: MAP.COAST - 20 }, { ax: 'x', c: roadX(2), a0: -MAP.HALF + 10, a1: MAP.HALF - 10 } ];
    this.ramps = []; let nSpan = 0;
    // converte (ao longo, de lado, altura) para mundo
    for (const R of routes) {
      const P = (u, v) => (R.ax === 'x' ? [u, R.c + v] : [R.c + v, u]);
      const okAt = (u) => { const [x, z] = P(u, 0); return gy(x, z) === 0 && !inRefuge(x, z, 48) && Math.hypot(x, z) > CRATER_R - 20 && z < MAP.COAST - 10; };
      const n = Math.floor((R.a1 - R.a0) / SPAN); // (cobre também o anel de fora)
      const piers = []; for (let i = 0; i <= n; i++) piers.push(R.a0 + i * SPAN);
      const okPier = piers.map(okAt);
      // vãos desabados: 2 por viaduto (um vira rampa)
      const broken = new Set(); const cand = []; for (let i = 1; i < n - 1; i++) if (okPier[i] && okPier[i + 1]) cand.push(i);
      const b1 = cand[Math.floor(cand.length * rng.range(0.2, 0.4))], b2 = cand[Math.floor(cand.length * rng.range(0.6, 0.85))]; if (b1 != null) broken.add(b1); if (b2 != null) broken.add(b2);
      const rampSpan = b1;
      // pilares com travessa
      for (let i = 0; i <= n; i++) { if (!okPier[i]) continue; const u = piers[i];
        for (const v of [-4.6, 4.6]) { const [x, z] = P(u, v); add('concrete', box(1.3, D - 1.1, 1.3, x, 0, z, 0, CONC, 0.25)); C({ x, z, hx: 0.65, hz: 0.65, y0: 0, y1: D - 1.1 }); }
        const [cx, cz] = P(u, 0); add('concrete', box(R.ax === 'x' ? 1.6 : W - 1, 1.0, R.ax === 'x' ? W - 1 : 1.6, cx, D - 2.1, cz, 0, sc(CONC, 0.92), 0.25));
        for (let k = 0; k < 3; k++) { const [x, z] = P(u + rng.range(-0.5, 0.5), rng.range(-4, 4)); add('plain', box(0.6, 0.02, 0.9, x, rng.range(1, D - 3), z, rng.range(0, 3), [0.2, 0.19, 0.17], 1, { rz: 1.57 })); } // manchas escuras
      }
      // vãos
      for (let i = 0; i < n; i++) {
        if (!okPier[i] || !okPier[i + 1]) continue; const u0 = piers[i], u1 = piers[i + 1], um = (u0 + u1) / 2;
        const [mx, mz] = P(um, 0); const L = SPAN, ws = R.ax === 'x' ? [L, W] : [W, L];
        if (broken.has(i)) {
          // pedaços quebrados presos nos pilares, com ferros para fora
          for (const [ue, dir] of [[u0, 1], [u1, -1]]) { const stub = rng.range(2, 5); const [sx, sz] = P(ue + dir * stub / 2, 0); add('concrete', box(R.ax === 'x' ? stub : W, 1.0, R.ax === 'x' ? W : stub, sx, D - 1, sz, 0, CONC, 0.25)); C({ x: sx, z: sz, hx: R.ax === 'x' ? stub / 2 : W / 2, hz: R.ax === 'x' ? W / 2 : stub / 2, y0: D - 1, y1: D });
            for (let k = 0; k < 7; k++) { const v = rng.range(-6, 6); const [ax2, az2] = P(ue + dir * stub, v); const len = rng.range(0.6, 1.8); add('metal', box(R.ax === 'x' ? len : 0.05, 0.05, R.ax === 'x' ? 0.05 : len, ax2 + (R.ax === 'x' ? dir * len / 2 : 0), D - rng.range(0.3, 0.9), az2 + (R.ax === 'z' ? dir * len / 2 : 0), 0, [0.35, 0.22, 0.15], 1, { rz: rng.range(-0.4, 0.4) })); } }
          if (i === rampSpan) {
            // a laje caiu inclinada: uma ponta no pilar, a outra no chão (rampa para subir)
            const ang = Math.atan2(D - 0.6, L - 3); const lenS = Math.hypot(L - 3, D - 0.6);
            const g = box(R.ax === 'x' ? lenS : W - 0.6, 0.9, R.ax === 'x' ? W - 0.6 : lenS, 0, -0.45, 0, 0, sc(CONC, 0.95), 0.25);
            const gA = box(R.ax === 'x' ? lenS : W - 1.6, 0.06, R.ax === 'x' ? W - 1.6 : lenS, 0, 0.02, 0, 0, [0.3, 0.3, 0.31], 1 / 14);
            const rot = new THREE.Matrix4(); if (R.ax === 'x') rot.makeRotationZ(ang); else rot.makeRotationX(-ang);
            const [rx, rz] = P(u0 + 1.5 + (L - 3) / 2, 0); const tr = new THREE.Matrix4().makeTranslation(rx, (D - 0.6) / 2 + 0.15, rz);
            for (const gg of [g, gA]) { gg.applyMatrix4(rot); gg.applyMatrix4(tr); } add('concrete', g); add('asphalt', gA);
            // degraus invisíveis para conseguir subir andando
            const steps = 36; for (let s = 0; s < steps; s++) { const t = (s + 0.5) / steps; const u = u1 - 1.5 - (L - 3) * t; const y = 0.05 + (D - 0.35) * (1 - t);
              const [x, z] = P(u, 0); C({ x, z, hx: R.ax === 'x' ? (L - 3) / steps / 2 + 0.02 : (W - 1) / 2, hz: R.ax === 'x' ? (W - 1) / 2 : (L - 3) / steps / 2 + 0.02, y0: y - 0.6, y1: y }); }
            const [ex, ez] = P(u1 - 1.5, 0); const [tx, tz] = P(u0 + 1.5, 0);
            // até onde a pista continua inteira depois da rampa (onde os aliens conseguem chegar)
            let k2 = i + 1; while (k2 < n && !broken.has(k2) && okPier[k2] && okPier[k2 + 1]) k2++;
            const sgn = R.ax === 'x' ? 1 : 1; void sgn;
            this.ramps.push({ bottom: [tx, tz], top: [ex, ez], ax: R.ax, c: R.c, u0, u1, uEnd: piers[k2] + 4 });
            // entulho embaixo
            for (let k = 0; k < 10; k++) { const [x, z] = P(rng.range(u0, u1), rng.range(-7, 7)); add('concrete', box(rng.range(0.5, 2), rng.range(0.3, 1), rng.range(0.5, 2), x, 0, z, rng.range(0, 3), sc(CONC, rng.range(0.7, 1)), 0.25, { rx: rng.range(-0.3, 0.3) })); }
          } else {
            // laje caída no chão, partida
            for (let k = 0; k < 3; k++) { const [x, z] = P(u0 + 5 + k * 7 + rng.range(-1, 1), rng.range(-2, 2)); add('concrete', box(R.ax === 'x' ? 6.5 : W - 2, 0.9, R.ax === 'x' ? W - 2 : 6.5, x, 0, z, rng.range(-0.2, 0.2), sc(CONC, 0.85), 0.25, { rx: rng.range(-0.15, 0.15), rz: rng.range(-0.15, 0.15) })); }
          }
          continue;
        }
        nSpan++;
        add('concrete', box(ws[0], 1.0, ws[1], mx, D - 1, mz, 0, CONC, 0.25));                                   // laje
        for (const vv of [-3.8, 0, 3.8]) { const [gx, gz] = P(um, vv); add('concrete', box(R.ax === 'x' ? L : 1.2, 0.6, R.ax === 'x' ? 1.2 : L, gx, D - 1.6, gz, 0, sc(CONC, 0.8), 0.25)); } // vigas
        add('asphalt', box(R.ax === 'x' ? L : W - 1.4, 0.05, R.ax === 'x' ? W - 1.4 : L, mx, D, mz, 0, [0.32, 0.32, 0.33], 1 / 14)); // asfalto
        C({ x: mx, z: mz, hx: ws[0] / 2, hz: ws[1] / 2, y0: D - 1.0, y1: D + 0.05 });
        for (let s = 0; s < 6; s++) { const [x, z] = P(u0 + 2 + s * 5, 0); add('plain', box(R.ax === 'x' ? 2.4 : 0.15, 0.01, R.ax === 'x' ? 0.15 : 2.4, x, D + 0.05, z, 0, [0.85, 0.8, 0.5], 1)); } // faixa
        for (const v of [-W / 2 + 0.25, W / 2 - 0.25]) { // muretas (com pedaços quebrados)
          const [x, z] = P(um, v); const gap = rng.chance(0.25);
          if (!gap) { add('concrete', box(R.ax === 'x' ? L : 0.45, 0.95, R.ax === 'x' ? 0.45 : L, x, D, z, 0, sc(CONC, 1.05), 0.25)); C({ x, z, hx: R.ax === 'x' ? L / 2 : 0.25, hz: R.ax === 'x' ? 0.25 : L / 2, y0: D, y1: D + 0.95 }); }
          else for (const half of [-1, 1]) { const [hx2, hz2] = P(um + half * L * 0.32, v); add('concrete', box(R.ax === 'x' ? L * 0.36 : 0.45, 0.95, R.ax === 'x' ? 0.45 : L * 0.36, hx2, D, hz2, 0, sc(CONC, 1.05), 0.25)); C({ x: hx2, z: hz2, hx: R.ax === 'x' ? L * 0.18 : 0.25, hz: R.ax === 'x' ? 0.25 : L * 0.18, y0: D, y1: D + 0.95 }); }
          const [rx, rz] = P(um, v); add('metal', box(R.ax === 'x' ? L : 0.08, 0.08, R.ax === 'x' ? 0.08 : L, rx, D + 1.15, rz, 0, RAIL, 1));
        }
        if (i % 2 === 0) { const v = (i % 4 === 0 ? 1 : -1) * (W / 2 - 0.3); const [x, z] = P(um, v); add('metal', cyl(0.09, 0.12, 7, 8, x, D + 0.95, z, [0.4, 0.41, 0.42], 0.5));
          const [hx3, hz3] = P(um, v - Math.sign(v) * 1.6); add('metal', box(R.ax === 'x' ? 0.2 : 1.8, 0.1, R.ax === 'x' ? 1.8 : 0.2, (x + hx3) / 2, D + 7.9, (z + hz3) / 2, 0, [0.4, 0.41, 0.42], 1)); add('plain', box(0.5, 0.12, 0.3, hx3, D + 7.8, hz3, 0, [0.15, 0.15, 0.14], 1)); }
        if (i % 7 === 3) { // placa verde de estrada sobre a pista
          for (const v of [-W / 2 + 0.4, W / 2 - 0.4]) { const [x, z] = P(um, v); add('metal', cyl(0.12, 0.12, 6.2, 8, x, D + 0.95, z, [0.45, 0.46, 0.47], 0.5)); }
          const [x, z] = P(um, 0); add('metal', box(R.ax === 'x' ? 0.3 : W, 0.3, R.ax === 'x' ? W : 0.3, x, D + 6.6, z, 0, [0.45, 0.46, 0.47], 1));
          const [sx2, sz2] = P(um, rng.range(-2.5, 2.5)); add('plain', box(R.ax === 'x' ? 0.15 : 4.2, 1.9, R.ax === 'x' ? 4.2 : 0.15, sx2, D + 5.0, sz2, 0, [0.06, 0.32, 0.16], 1)); }
        // carros abandonados e entulho na pista
        if (rng.chance(0.35)) { const [x, z] = P(um + rng.range(-10, 10), rng.range(-4, 4)); const burnt = rng.chance(0.6); const c = burnt ? [0.15, 0.12, 0.1] : [[0.5, 0.1, 0.08], [0.15, 0.2, 0.35], [0.7, 0.7, 0.68]][rng.int(0, 2)]; const ry = (R.ax === 'x' ? Math.PI / 2 : 0) + rng.range(-0.5, 0.5);
          add('metal', box(1.8, 0.75, 4.3, x, D + 0.3, z, ry, c, 0.5)); add('metal', box(1.6, 0.6, 2.2, x, D + 1.05, z, ry, burnt ? [0.08, 0.07, 0.06] : [0.06, 0.07, 0.08], 0.5));
          for (const [a, b] of [[0.75, 1.4], [-0.75, 1.4], [0.75, -1.4], [-0.75, -1.4]]) add('plain', cyl(0.32, 0.32, 0.24, 10, x + Math.cos(ry) * a + Math.sin(ry) * b, D + 0.32 - 0.32, z - Math.sin(ry) * a + Math.cos(ry) * b, [0.04, 0.04, 0.04], 0.5, { rz: Math.PI / 2, ry }));
          C({ x, z, hx: 0.95, hz: 2.2, rot: ry, y0: D, y1: D + 1.6 }); }
        for (let k = 0; k < 3; k++) { const [x, z] = P(rng.range(u0, u1), rng.range(-5, 5)); add('concrete', box(rng.range(0.3, 1.0), rng.range(0.15, 0.4), rng.range(0.3, 1.0), x, D, z, rng.range(0, 3), sc(CONC, 0.8), 0.25)); }
      }
    }
    this.group = new THREE.Group(); this.group.name = 'viadutos';
    for (const [m, arr] of Object.entries(parts)) { if (!arr.length) continue; const g = merge(arr); const mesh = new THREE.Mesh(g, M[m] || M.plain); mesh.castShadow = true; mesh.receiveShadow = true; this.group.add(mesh); }
    scene.add(this.group);
    this.stats = { vaos: nSpan, rampas: this.ramps.length };
    world.overpasses = this;
  }
  // em qual pista (alcançável pela rampa) o ponto está; -1 se não estiver em nenhuma
  deckOf(x, z, y) {
    if (y < D - 2) return -1;
    for (let k = 0; k < this.ramps.length; k++) { const r = this.ramps[k]; const u = r.ax === 'x' ? x : z, v = (r.ax === 'x' ? z : x) - r.c;
      if (Math.abs(v) < W / 2 + 0.5 && u > r.u1 - 2 && u < r.uEnd) return k; }
    return -1;
  }
  onRamp(x, z, k) { const r = this.ramps[k]; const u = r.ax === 'x' ? x : z, v = (r.ax === 'x' ? z : x) - r.c; return Math.abs(v) < W / 2 && u > r.u0 - 1 && u < r.u1 + 0.5; }
  // para onde um alien no chão deve ir para alcançar um alvo em cima do viaduto (ou ao contrário)
  waypoint(p, tx, tz, ty) {
    const kt = this.deckOf(tx, tz, ty), ka = this.deckOf(p.x, p.z, p.y);
    if (kt === ka) return null;
    const dirOf = (r) => { const dx = r.top[0] - r.bottom[0], dz = r.top[1] - r.bottom[1], L = Math.hypot(dx, dz); return [dx / L, dz / L]; };
    if (kt >= 0) { // subir: ir até o pé da rampa e depois rampa acima
      const r = this.ramps[kt]; const [ux, uz] = dirOf(r);
      if (this.onRamp(p.x, p.z, kt) || Math.hypot(p.x - r.bottom[0], p.z - r.bottom[1]) < 3) return [r.top[0] + ux * 4, r.top[1] + uz * 4];
      return [r.bottom[0] - ux * 2, r.bottom[1] - uz * 2];
    }
    // descer: voltar pela rampa até o chão
    const r = this.ramps[ka]; const [ux, uz] = dirOf(r);
    if (this.onRamp(p.x, p.z, ka) || Math.hypot(p.x - r.top[0], p.z - r.top[1]) < 3) return [r.bottom[0] - ux * 4, r.bottom[1] - uz * 4];
    return [r.top[0] - ux * 1, r.top[1] - uz * 1];
  }
}
function sc(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }
