// Luta corpo a corpo vista de perto: braços com mãos em 1ª pessoa (soco, gancho, chute, golpe com ferramenta e
// smash) e a ferramenta presa na mão do soldado em 3ª pessoa.
import * as THREE from 'three';
import { buildTool } from './tools.js';
import { ITEMS } from './items.js';
import { humanMats } from './humans.js';

// velocidade da animação e momento do impacto (0 a 1) de cada jeito de bater
export const SWING = {
  jab: { rate: 1.9, hit: 0.26, delay: 140 }, stab: { rate: 1.9, hit: 0.26, delay: 140 },
  swing: { rate: 1.6, hit: 0.32, delay: 200 }, overhead: { rate: 1.25, hit: 0.36, delay: 290 }, butt: { rate: 1.9, hit: 0.26, delay: 140 },
};
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const ease = (k) => k * k * (3 - 2 * k), fast = (k) => k * k;
// Uma pose: p = lugar da mão (câmera olha para -z), f = para onde os nós dos dedos apontam, t = lado do polegar (é para onde a ferramenta aponta)
const P = (p, f, t) => ({ p: V(p), f: V(f), t: V(t) });
const mir = (o) => ({ p: new THREE.Vector3(-o.p.x, o.p.y, o.p.z), f: new THREE.Vector3(-o.f.x, o.f.y, o.f.z), t: new THREE.Vector3(-o.t.x, o.t.y, o.t.z) });
const mix = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), f: a.f.clone().lerp(b.f, k), t: a.t.clone().lerp(b.t, k) });

const GUARD = P([0.17, -0.19, -0.46], [-0.18, 0.5, -0.85], [-0.6, 0.75, 0.3]);
const REST = P([0.21, -0.29, -0.44], [-0.1, 0.2, -1], [-0.6, 0.8, 0.1]);
const JAB0 = P([0.23, -0.2, -0.32], [-0.1, 0.25, -1], [-0.7, 0.7, 0]);
const JAB1 = P([0.045, -0.075, -0.8], [-0.03, 0.04, -1], [-1, 0.12, 0]);
const HOOK0 = P([0.38, -0.16, -0.36], [-0.3, 0.2, -1], [-0.2, 1, 0.1]);
const HOOK1 = P([-0.04, -0.06, -0.62], [-0.85, 0.15, -0.55], [-0.05, 1, 0.1]);
const HOOK2 = P([-0.2, -0.1, -0.5], [-1, 0.1, -0.1], [0, 1, 0.1]);
const T_IDLE = P([0.23, -0.25, -0.5], [-0.25, 0.1, -1], [0.16, 0.92, -0.38]);
const K_IDLE = P([0.19, -0.2, -0.46], [-0.2, -0.7, -0.7], [-0.16, 0.62, -0.78]);
const STAB0 = P([0.25, -0.17, -0.3], [-0.1, -1, -0.2], [-0.12, 0.25, -1]);
const STAB1 = P([0.04, -0.1, -0.74], [0, -1, -0.15], [-0.03, 0.1, -1]);
const SLASH0 = P([0.34, 0.02, -0.4], [-0.6, -0.5, -0.6], [0.55, 0.6, -0.6]);
const SLASH1 = P([0.0, -0.09, -0.6], [-1, -0.1, -0.2], [0.05, 0.25, -1]);
const SLASH2 = P([-0.26, -0.2, -0.45], [-0.6, -0.2, 0.7], [-0.85, 0.0, -0.55]);
const SWING0 = P([0.4, 0.0, -0.36], [-0.4, 0.3, -0.8], [0.72, 0.62, 0.32]);
const SWING1 = P([0.04, -0.08, -0.64], [-1, -0.1, -0.15], [0.05, 0.2, -1]);
const SWING2 = P([-0.27, -0.17, -0.48], [-0.5, -0.2, 0.8], [-0.92, -0.05, -0.42]);
const OVER0 = P([0.1, 0.17, -0.38], [-0.05, 0.6, -0.8], [0.12, 0.8, 0.6]);
const OVER1 = P([0.04, -0.17, -0.62], [0, -1, -0.12], [0, 0.18, -1]);
const OVER2 = P([0.04, -0.34, -0.55], [0, -0.8, 0.55], [0, -0.5, -0.86]);
const FIST0 = P([0.055, 0.17, -0.42], [-0.05, 0.75, -0.6], [-0.9, 0.2, 0.3]);
const FIST1 = P([0.06, -0.33, -0.56], [0, -0.75, -0.65], [-1, 0, 0]);
const BLOCK = P([0.1, -0.07, -0.42], [-0.45, 0.88, -0.12], [-0.75, -0.2, 0.6]);
const T_BLOCK = P([0.25, -0.08, -0.48], [0, 0.35, -1], [-1, 0.16, 0]);

// guarda → preparação → impacto → passa do ponto → guarda
function strike(base, a, b, c, t, hit, from) {
  const w = hit * 0.42, thr = hit + 0.14;
  if (t < w) return mix(from || base, a, ease(t / w));
  if (t < hit) return mix(a, b, fast((t - w) / (hit - w)));
  if (t < thr) return mix(b, c, ease((t - hit) / (thr - hit)));
  return mix(c, base, ease(Math.min(1, (t - thr) / (0.98 - thr))));
}

const paint = (geo, c) => { const n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };

// mão fechada com luva: palma, 4 dedos dobrados e polegar. Frente (nós dos dedos) = -z, dorso = +y, polegar = -x (mão direita)
function fistMesh(side, glove, plate) {
  const g = new THREE.Group(); const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x * side, y, z); o.rotation.set(rx, ry * side, rz * side); g.add(o); return o; };
  const palm = new THREE.SphereGeometry(0.05, 18, 14); palm.scale(0.86, 0.6, 1.0); add(palm, glove, 0, 0, 0.022);
  for (let k = 0; k < 4; k++) { const x = -0.031 + k * 0.0205, r = k === 3 ? 0.0098 : 0.0112, dz = [0.002, 0, 0.002, 0.007][k];
    add(new THREE.CapsuleGeometry(r, 0.026, 4, 10), glove, x, 0.012, -0.022 + dz, Math.PI / 2 - 0.12); // primeira falange (dorso)
    add(new THREE.SphereGeometry(r * 1.12, 10, 8), glove, x, 0.014, -0.038 + dz);
    add(new THREE.CapsuleGeometry(r * 0.97, 0.022, 4, 10), glove, x, -0.004, -0.042 + dz, 0.08); // segunda (frente)
    add(new THREE.CapsuleGeometry(r * 0.92, 0.018, 4, 10), glove, x, -0.02, -0.024 + dz, Math.PI / 2 + 0.2); } // ponta dobrada na palma
  add(new THREE.CapsuleGeometry(0.0125, 0.026, 4, 10), glove, -0.042, -0.004, 0.0, Math.PI / 2 - 0.2, 0.25);
  add(new THREE.CapsuleGeometry(0.0115, 0.022, 4, 10), glove, -0.03, -0.018, -0.032, 0.4, 0, 1.0);
  const kp = new THREE.BoxGeometry(0.076, 0.009, 0.022, 4, 1, 1); { const p = kp.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - Math.pow(p.getX(i) / 0.038, 2) * 0.005); kp.computeVertexNormals(); } add(paint(kp, [0.1, 0.105, 0.1]), plate, 0, 0.027, -0.02, 0.1); // proteção dos nós
  const bk = new THREE.SphereGeometry(0.033, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); bk.scale(1, 0.42, 1.05); add(paint(bk, [0.1, 0.105, 0.1]), plate, 0, 0.022, 0.022);
  const cf = new THREE.CylinderGeometry(0.034, 0.031, 0.045, 16); cf.rotateX(Math.PI / 2); add(cf, glove, 0, 0, 0.07);
  g.traverse((o) => { o.castShadow = false; });
  g.scale.setScalar(1.14); return g;
}

export class FPMelee {
  constructor(camera, player) { this.cam = camera; this.P = player; this.root = new THREE.Group(); camera.add(this.root); this.root.visible = false; this.key = ''; this.fight = 0; this.sway = 0; this.T = null;
    this.hold = new THREE.Group(); player.scene.add(this.hold); this.hold.visible = false; this.holdId = null; }
  build(toolId) {
    this.root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); while (this.root.children.length) this.root.remove(this.root.children[0]);
    const mt = humanMats(); const bid = this.P.inv.equip.body?.id; const tint = ITEMS[bid]?.tint; const armored = !!bid;
    const cloth = [0.13, 0.14, 0.13], col = tint ? tint.map((v) => Math.min(1, v * 0.42)) : [0.17, 0.225, 0.13];
    this.glove ||= new THREE.MeshStandardMaterial({ color: 0x25272a, roughness: 0.72, metalness: 0.05 });
    this.arms = [1, -1].map((side) => {
      const fist = fistMesh(side, this.glove, mt.gear); const fore = new THREE.Group();
      const sl = new THREE.CylinderGeometry(0.03, 0.046, 0.5, 18, 6); sl.rotateX(Math.PI / 2); sl.translate(0, 0, 0.32); fore.add(new THREE.Mesh(paint(sl, cloth), mt.cloth));
      if (armored) { // placa do antebraço, na cor da armadura
        const pg = new THREE.CylinderGeometry(0.036, 0.049, 0.24, 18, 1, true, -1.25, 2.5); pg.rotateX(Math.PI / 2); pg.rotateZ(Math.PI); pg.translate(0, 0, 0.28); if (!this.plate) { this.plate = mt.metal.clone(); this.plate.roughness = 0.62; this.plate.metalness = 0.35; this.plate.envMapIntensity = 0.7; this.plate.side = THREE.DoubleSide; } fore.add(new THREE.Mesh(paint(pg, col), this.plate));
        for (const z of [0.19, 0.36]) { const st = new THREE.TorusGeometry(z < 0.3 ? 0.038 : 0.045, 0.004, 6, 20); st.translate(0, 0, z); fore.add(new THREE.Mesh(paint(st, [0.05, 0.05, 0.05]), mt.gear)); } }
      this.root.add(fist, fore); return { side, fist, fore };
    });
    // perna para o chute: canela e bota (sola virada para a frente)
    const leg = new THREE.Group(); const sh = new THREE.CylinderGeometry(0.058, 0.085, 0.75, 16); sh.rotateX(Math.PI / 2); sh.translate(0, 0, 0.44); leg.add(new THREE.Mesh(paint(sh, cloth), mt.cloth));
    const bt = new THREE.CylinderGeometry(0.066, 0.07, 0.17, 16); bt.rotateX(Math.PI / 2); bt.translate(0, 0, 0.1); leg.add(new THREE.Mesh(bt, this.glove));
    const ft = new THREE.CapsuleGeometry(0.052, 0.15, 6, 14); ft.scale(0.95, 1, 0.85); ft.translate(0, 0.075, 0.0); leg.add(new THREE.Mesh(ft, this.glove));
    const so = new THREE.CapsuleGeometry(0.056, 0.15, 4, 14); so.scale(1, 1.02, 0.28); so.translate(0, 0.075, -0.042); this.sole ||= new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: 0.95 }); leg.add(new THREE.Mesh(so, this.sole));
    for (let k = 0; k < 6; k++) { const b = new THREE.BoxGeometry(0.085, 0.009, 0.01); b.translate(0, -0.03 + k * 0.042, -0.06); leg.add(new THREE.Mesh(b, this.sole)); }
    this.root.add(leg); this.leg = leg; leg.visible = false;
    this.tool = toolId ? buildTool(toolId) : null; if (this.tool) { this.tool.traverse((o) => { o.castShadow = false; }); this.root.add(this.tool); }
    this.root.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  }
  // a mão com os nós para f e o polegar para t; com ferramenta, o cabo manda (ela aponta certinho para t)
  place(A, o, tooled) {
    const z = o.f.clone().normalize().negate(), x = o.t.clone().normalize().multiplyScalar(-A.side);
    if (tooled) z.addScaledVector(x, -z.dot(x)).normalize(); else x.addScaledVector(z, -x.dot(z)).normalize();
    const y = new THREE.Vector3().crossVectors(z, x).normalize(); const m = new THREE.Matrix4().makeBasis(x, y, z);
    A.fist.quaternion.setFromRotationMatrix(m); A.fist.position.copy(o.p);
    const wrist = o.p.clone().addScaledVector(z, 0.055); const el = new THREE.Vector3(0.4 * A.side, -0.66, -0.02); const d = el.sub(wrist).normalize();
    A.fore.position.copy(wrist).addScaledVector(d, -0.045); A.fore.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
  }
  update(dt, on, toolId) {
    const Pl = this.P, A = Pl.anim; this.root.visible = on; if (!on) { this.T = null; return; }
    const key = (toolId || '-') + '|' + (Pl.inv.equip.body?.id || ''); if (key !== this.key) { this.key = key; this.build(toolId); this.T = null; }
    const style = toolId ? ITEMS[toolId].melee.style : null; const two = toolId && toolId !== 'faca' && toolId !== 'pe_de_cabra' && toolId !== 'espada';
    if (A.punch > 0 || A.kick > 0 || A.block || Pl.smash) this.fight = 4; else this.fight = Math.max(0, this.fight - dt);
    // guarda alta se lutou agora há pouco; senão as mãos descansam mais embaixo. Balança com o passo.
    const sp = Math.min(1, (Pl.speedNow || 0) / 5), ph = Pl.model.phase || 0, tm = performance.now() / 1000;
    const idle = style === 'stab' ? K_IDLE : style ? T_IDLE : this.fight > 0 ? GUARD : REST; let R = mix(idle, idle, 0), L = mir(style === 'stab' || style === 'swing' || !style ? (this.fight > 0 ? GUARD : REST) : REST);
    const bob = Pl.onGround ? sp : 0, run = Pl.sprint ? 1 : 0;
    R.p.y += Math.sin(tm * 1.7) * 0.004 + Math.abs(Math.sin(ph)) * 0.014 * bob - run * 0.05; L.p.y += Math.sin(tm * 1.7 + 0.6) * 0.004 + Math.abs(Math.sin(ph)) * 0.014 * bob - run * 0.05;
    R.p.z += Math.sin(ph) * (0.02 + run * 0.07) * bob; L.p.z -= Math.sin(ph) * (0.02 + run * 0.07) * bob; R.p.x += Math.cos(ph) * 0.008 * bob; L.p.x += Math.cos(ph) * 0.008 * bob;
    // base suave: sem trancos quando muda de guarda
    if (!this.T) this.T = { R, L }; else { const k = 1 - Math.exp(-dt * 12); this.T = { R: mix(this.T.R, R, k), L: mix(this.T.L, L, k) }; } R = this.T.R; L = this.T.L;
    if (A.block) { this.bk = Math.min(1, (this.bk || 0) + dt * 9); } else this.bk = Math.max(0, (this.bk || 0) - dt * 7);
    if (this.bk > 0) { R = mix(R, style ? T_BLOCK : BLOCK, ease(this.bk)); L = mix(L, mir(BLOCK), ease(this.bk)); }
    const t = A.punch, H = (SWING[A.punchStyle] || SWING.jab).hit;
    if (t > 0 && (t < (this.lt || 0) || !this.lt)) this.from = this.last; this.lt = t; const fR = this.from?.R, fL = this.from?.L; // golpe novo
    if (t > 0) {
      const back = A.punchSide === -1;
      if (style === 'stab') R = back || A.punchSide === 2 ? strike(R, SLASH0, SLASH1, SLASH2, t, H, fR) : strike(R, STAB0, STAB1, STAB1, t, H, fR);
      else if (style === 'swing') R = back ? strike(R, SWING2, SWING1, SWING0, t, H, fR) : strike(R, SWING0, SWING1, SWING2, t, H, fR);
      else if (style === 'overhead') R = strike(R, OVER0, OVER1, OVER2, t, H, fR);
      else if (back) L = strike(L, mir(JAB0), mir(JAB1), mir(JAB1), t, H, fL);
      else if (A.punchSide === 2) R = strike(R, HOOK0, HOOK1, HOOK2, t, H, fR);
      else R = strike(R, JAB0, JAB1, JAB1, t, H, fR);
      if (!style) { const g = Math.sin(Math.min(1, t / 0.6) * Math.PI) * 0.05; (back ? R : L).p.z += g; } // a outra mão recua
    }
    // smash: junta as mãos no alto enquanto cai e desce tudo na batida
    if (Pl.smash) { this.sk = Math.min(1, (this.sk || 0) + dt * 8); this.sl = 0; } else if (A.smashLand > 0) this.sl = 1 - A.smashLand / 0.55; else { this.sk = 0; this.sl = 0; }
    if (this.sk > 0) { const up = style ? OVER0 : FIST0, dn = style ? OVER2 : FIST1; let a = mix(R, up, ease(this.sk)), b = mix(L, mir(FIST0), ease(this.sk));
      if (!Pl.smash) { const k = this.sl; if (k < 0.16) { const q = fast(k / 0.16); a = mix(up, dn, q); b = mix(mir(FIST0), mir(FIST1), q); } else if (k < 0.45) { a = mix(dn, dn, 0); b = mir(FIST1); } else { const q = ease((k - 0.45) / 0.55); a = mix(dn, R, q); b = mix(mir(FIST1), L, q); } }
      R = a; L = b; }
    if (A.throwT > 0) { const q = A.throwT; const up = P([0.3, 0.06, -0.3], [0, 0.8, 0.4], [-0.8, 0.2, -0.4]), fw = P([0.08, -0.08, -0.75], [0, -0.1, -1], [-1, 0, 0]); R = q < 0.4 ? mix(R, up, ease(q / 0.4)) : q < 0.55 ? mix(up, fw, fast((q - 0.4) / 0.15)) : mix(fw, R, ease((q - 0.55) / 0.45)); }
    if (two && !(A.throwT > 0)) { // segunda mão no cabo, logo abaixo da primeira
      const td = R.t.clone().normalize(); L = { p: R.p.clone().addScaledVector(td, -0.1), f: R.f.clone(), t: td.clone() }; }
    this.last = { R, L };
    this.place(this.arms[0], R, !!style); this.place(this.arms[1], L, !!two);
    if (this.tool) { this.tool.visible = !(A.throwT > 0); const f = this.arms[0].fist; const zx = new THREE.Vector3(0, 0, -1).applyQuaternion(f.quaternion), yy = new THREE.Vector3(-1, 0, 0).applyQuaternion(f.quaternion), zz = new THREE.Vector3().crossVectors(zx, yy);
      this.tool.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(zx, yy, zz)); this.tool.position.copy(f.position).addScaledVector(zz, -0.006).addScaledVector(zx, 0.022); }
    // chute
    const kk = A.kick; this.leg.visible = kk > 0 && kk < 0.8; if (this.leg.visible) { const e = kk < 0.28 ? fast(kk / 0.28) : 1 - ease(Math.min(1, (kk - 0.28) / 0.45)); const p = new THREE.Vector3(0.16, -0.95, -0.35).lerp(new THREE.Vector3(0.07, -0.3, -1.0), e); const hip = new THREE.Vector3(0.15, -0.85, 0.1); this.leg.position.copy(p); this.leg.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(hip, p, new THREE.Vector3(0, 1, 0))); }
  }
  // 3ª pessoa: ferramenta na mão direita do soldado (segue os ossos da mão, do mindinho ao indicador)
  updateHeld(toolId, show) {
    const Pl = this.P; if (toolId !== this.holdId) { this.holdId = toolId; while (this.hold.children.length) this.hold.remove(this.hold.children[0]); if (toolId) this.hold.add(buildTool(toolId)); }
    this.hold.visible = !!(show && toolId); if (!this.hold.visible) return;
    const B = Pl.skin && Pl.skin.bones; const w = (n) => n.getWorldPosition(new THREE.Vector3()); let pos, up, fwd;
    if (B && B.RightHand && B.RightHandIndex1 && B.RightHandPinky1 && B.RightHandMiddle1) {
      Pl.model.root.updateMatrixWorld(true); const h = w(B.RightHand), i = w(B.RightHandIndex1), k = w(B.RightHandPinky1), m = w(B.RightHandMiddle1); up = i.sub(k).normalize(); fwd = m.clone().sub(h); fwd.addScaledVector(up, -fwd.dot(up)).normalize();
      const nr = new THREE.Vector3().crossVectors(fwd, up); if (B.RightHandMiddle3) { const c = w(B.RightHandMiddle3).sub(m); if (c.dot(nr) < 0) nr.negate(); } pos = m.addScaledVector(nr, 0.032).addScaledVector(fwd, -0.012);
    } else { const e = Pl.model.elR; e.updateWorldMatrix(true, false); const a = new THREE.Vector3(0, 0, 0).applyMatrix4(e.matrixWorld), b = new THREE.Vector3(0, -0.3, 0).applyMatrix4(e.matrixWorld); fwd = b.clone().sub(a).normalize(); const r = new THREE.Vector3(Math.cos(Pl.bodyYaw), 0, -Math.sin(Pl.bodyYaw)); up = new THREE.Vector3().crossVectors(r, fwd).normalize(); pos = b; }
    let tl = toolId === 'faca' ? 0.75 : 0.35; { const A = Pl.anim, t = A.punch, H = (SWING[A.punchStyle] || SWING.jab).hit; let e = t > 0 ? (t < H * 0.6 ? 0 : t < H ? (t - H * 0.6) / (H * 0.4) : Math.max(0, 1 - (t - H - 0.12) / 0.4)) : 0; if (A.smashLand > 0) e = Math.max(e, Math.min(1, A.smashLand / 0.25)); tl += Math.min(1, e) * (toolId === 'faca' ? 0.5 : 0.95); } // na hora do golpe a ferramenta vira para a frente
    { const u = up.clone(); up.multiplyScalar(Math.cos(tl)).addScaledVector(fwd, Math.sin(tl)); fwd.multiplyScalar(Math.cos(tl)).addScaledVector(u, -Math.sin(tl)); }
    this.hold.position.copy(pos); this.hold.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fwd, up, new THREE.Vector3().crossVectors(fwd, up)));
  }
}
