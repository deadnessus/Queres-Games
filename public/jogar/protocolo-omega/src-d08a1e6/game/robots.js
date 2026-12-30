// Modelos dos robôs de segurança da Corporação Vértice (na Terra). Usam os mesmos nomes de peças da Sentinela,
// do Vigia e do Colosso, então andam, miram e batem com as mesmas animações.
import * as THREE from 'three';

const W = [0.86, 0.88, 0.9], G1 = [0.3, 0.32, 0.35], G2 = [0.12, 0.13, 0.15], OR = [0.95, 0.42, 0.08];
// lataria pintada com metal nas juntas (a cor vem dos vértices)
export function robotMat() {
  return new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2, emissive: new THREE.Color(0, 0, 0), emissiveIntensity: 0.8 });
}
export function buildRobot(species, B, root, body, H) {
  const { mk, grp, geo, merge, box, cyl, sphere } = H; const mat = B.mat, glow = B.glowMat; const GL = [3.0, 1.1, 0.2];
  // placa arredondada com friso escuro embaixo
  const plate = (w, h, d, x, y, z, c = W, o = {}) => box(w, h, d, x, y, z, 0, c, 1, o);
  const joint = (r, x, y, z) => cyl(r, r, r * 2.4, 16, x - r * 1.2, y, z, G2, 1, { rz: -Math.PI / 2 });
  if (species === 'robo') {
    const hips = grp(body, 0, 1.0, 0); B.hips = hips;
    mk(geo('rb_pelvis', () => merge([plate(0.32, 0.18, 0.22, 0, -0.12, 0, G1), plate(0.12, 0.2, 0.24, 0, -0.16, 0, W), joint(0.06, -0.14, -0.08, 0), joint(0.06, 0.14, -0.08, 0)])), mat, hips);
    const torso = grp(hips, 0, 0.05, 0); B.torso = torso;
    mk(geo('rb_torso', () => merge([
      cyl(0.09, 0.11, 0.2, 16, 0, -0.02, 0, G2, 1), cyl(0.12, 0.12, 0.03, 16, 0, 0.04, 0, G1, 1), cyl(0.12, 0.12, 0.03, 16, 0, 0.1, 0, G1, 1),
      plate(0.46, 0.4, 0.28, 0, 0.16, 0, W), plate(0.34, 0.24, 0.08, 0, 0.26, 0.14, W, { rx: -0.12 }), plate(0.5, 0.07, 0.26, 0, 0.5, -0.01, G1),
      plate(0.26, 0.34, 0.12, 0, 0.18, -0.18, G1), plate(0.08, 0.3, 0.05, -0.08, 0.2, -0.26, G2), plate(0.08, 0.3, 0.05, 0.08, 0.2, -0.26, G2),
      plate(0.18, 0.03, 0.02, 0, 0.42, 0.185, OR), cyl(0.07, 0.08, 0.1, 14, 0, 0.55, 0, G2, 1)])), mat, torso);
    mk(geo('rb_tg', () => merge([plate(0.05, 0.05, 0.02, 0, 0.32, 0.19, GL), plate(0.02, 0.2, 0.01, -0.2, 0.24, 0.145, GL), plate(0.02, 0.2, 0.01, 0.2, 0.24, 0.145, GL)])), glow, torso);
    const head = grp(torso, 0, 0.66, 0.0); B.head = head;
    mk(geo('rb_head', () => merge([sphere(0.15, 0, 0.12, 0, W, { sx: 0.92, sy: 1.05, sz: 1.1 }), plate(0.22, 0.1, 0.1, 0, 0.06, 0.1, G2), plate(0.05, 0.12, 0.12, -0.14, 0.06, 0, G1), plate(0.05, 0.12, 0.12, 0.14, 0.06, 0, G1), cyl(0.008, 0.008, 0.16, 6, 0.13, 0.18, -0.03, G2, 1)])), mat, head);
    mk(geo('rb_visor', () => merge([plate(0.21, 0.035, 0.05, 0, 0.13, 0.135, GL), sphere(0.012, 0.13, 0.345, -0.03, GL, { ws: 8, hs: 6 })])), glow, head);
    B.arms = [];
    for (const s of [1, -1]) {
      const sh = grp(torso, s * 0.31, 0.46, 0);
      mk(geo('rb_up', () => merge([sphere(0.1, 0, 0.0, 0, W, { sy: 0.9 }), plate(0.11, 0.3, 0.12, 0, -0.38, 0, W), cyl(0.045, 0.045, 0.12, 12, 0, -0.16, 0, G2, 1)])), mat, sh);
      const el = grp(sh, 0, -0.42, 0);
      mk(geo(s < 0 ? 'rb_gun' : 'rb_fore', () => s < 0
        ? merge([joint(0.05, 0, 0, 0), plate(0.13, 0.3, 0.14, 0, -0.34, 0, W), cyl(0.05, 0.06, 0.28, 16, 0, -0.62, 0, G1, 1), cyl(0.034, 0.034, 0.06, 12, 0, -0.66, 0, G2, 1), plate(0.05, 0.22, 0.05, 0.07, -0.56, 0.05, G2)])
        : merge([joint(0.05, 0, 0, 0), plate(0.1, 0.3, 0.11, 0, -0.34, 0, W), plate(0.08, 0.1, 0.06, 0, -0.44, 0, G1), ...[-0.03, 0, 0.03].map((x) => cyl(0.011, 0.012, 0.09, 8, x, -0.52, 0.012, G2, 1)), cyl(0.012, 0.012, 0.06, 8, 0.045, -0.47, 0.03, G2, 1, { rz: 0.6 })])), mat, el);
      if (s < 0) { mk(geo('rb_mz', () => sphere(0.03, 0, -0.66, 0, GL, { ws: 10, hs: 8 })), glow, el); B.muzzle = grp(el, 0, -0.7, 0); }
      B.arms.push({ sh, el, s });
    }
    B.legs = [];
    for (const s of [1, -1]) {
      const th = grp(hips, s * 0.13, -0.08, 0); mk(geo('rb_th', () => merge([plate(0.15, 0.4, 0.17, 0, -0.44, 0, W), cyl(0.05, 0.05, 0.46, 12, 0, -0.46, 0, G2, 1), plate(0.02, 0.24, 0.1, s * 0.08, -0.38, 0, OR)])), mat, th);
      const kn = grp(th, 0, -0.46, 0); mk(geo('rb_sh', () => merge([joint(0.065, 0, 0, 0), plate(0.13, 0.36, 0.14, 0, -0.4, 0, W), plate(0.1, 0.12, 0.05, 0, -0.06, 0.08, G1), cyl(0.04, 0.04, 0.1, 10, 0, -0.46, 0, G2, 1), plate(0.15, 0.07, 0.3, 0, -0.52, 0.05, G1), plate(0.13, 0.05, 0.1, 0, -0.46, 0.13, W)])), mat, kn); B.legs.push({ th, kn, s });
    }
    B.hipY = 1.0;
  } else if (species === 'drone') {
    const core = grp(body, 0, 0, 0); B.torso = core;
    mk(geo('dr_shell', () => merge([
      sphere(0.36, 0, 0, 0, W, { sy: 0.62, sz: 1.2 }), plate(0.5, 0.06, 0.6, 0, -0.03, -0.02, G1), plate(0.2, 0.1, 0.3, 0, 0.16, -0.08, G1), plate(0.12, 0.02, 0.2, 0, 0.255, -0.08, OR),
      ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].flatMap(([sx, sz]) => [cyl(0.025, 0.03, 0.42, 10, sx * 0.18, 0.02, sz * 0.18, G2, 1, { rz: -sx * Math.PI / 2, ry: 0 }), cyl(0.23, 0.23, 0.05, 24, sx * 0.62, 0.02, sz * 0.34, G1, 1, { open: true }), cyl(0.05, 0.05, 0.09, 12, sx * 0.62, 0, sz * 0.34, G2, 1)])])), mat, core);
    // hélices (discos claros que giram)
    mk(geo('dr_prop', () => merge([[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => box(0.42, 0.012, 0.05, sx * 0.62, 0.07, sz * 0.34, sx * 0.7 + sz, G2, 1)))), mat, core);
    B.eye = mk(geo('dr_eye', () => sphere(0.15, 0, -0.02, 0.36, [1, 1, 1], { sz: 0.7 })), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.1, 0.2) }), core);
    B.tent = []; for (let i = 0; i < 3; i++) { const t = grp(core, (i - 1) * 0.18, -0.16, 0); if (i !== 1) mk(geo('dr_leg', () => merge([cyl(0.015, 0.015, 0.22, 8, 0, -0.22, 0, G2, 1), plate(0.03, 0.02, 0.34, 0, -0.24, 0, G2)])), mat, t); B.tent.push(t); }
    B.coneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.4, 0.1), transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    B.cone = new THREE.Mesh(H.cone(), B.coneMat); B.cone.position.z = 0.4; core.add(B.cone);
  } else { // Titã: robô gigante com punhos de prensa e um reator nas costas (ponto fraco)
    const torso = grp(body, 0, 2.4, 0); B.torso = torso;
    mk(geo('tt_torso', () => merge([
      plate(2.0, 1.25, 1.35, 0, -0.35, 0, W), plate(1.5, 0.7, 0.35, 0, 0.1, 0.65, W, { rx: -0.18 }), plate(2.3, 0.3, 1.2, 0, 0.85, -0.05, G1), cyl(0.5, 0.42, 0.7, 24, 0, -1.0, 0, G2, 1), cyl(0.56, 0.56, 0.1, 24, 0, -0.9, 0, G1, 1), cyl(0.56, 0.56, 0.1, 24, 0, -0.65, 0, G1, 1),
      plate(1.2, 0.12, 0.05, 0, 0.45, 0.93, OR), plate(0.35, 0.9, 0.3, -0.75, -0.2, -0.75, G1), plate(0.35, 0.9, 0.3, 0.75, -0.2, -0.75, G1), cyl(0.56, 0.62, 0.22, 24, 0, 0.75, -0.62, G2, 1, { rx: -Math.PI / 2 })])), mat, torso);
    mk(geo('tt_tg', () => merge([plate(0.7, 0.06, 0.03, 0, 0.18, 0.92, GL), plate(0.05, 0.5, 0.03, -0.85, 0.0, 0.69, GL), plate(0.05, 0.5, 0.03, 0.85, 0.0, 0.69, GL)])), glow, torso);
    B.weak = mk(geo('tt_weak', () => sphere(0.5, 0, 0.75, -1.0, GL)), glow, torso);
    const head = grp(torso, 0, 0.12, 1.05); B.head = head;
    mk(geo('tt_head', () => merge([plate(0.7, 0.42, 0.5, 0, -0.18, 0.02, W), plate(0.6, 0.12, 0.2, 0, -0.3, 0.2, G2), plate(0.1, 0.3, 0.3, -0.38, -0.12, 0, G1), plate(0.1, 0.3, 0.3, 0.38, -0.12, 0, G1)])), mat, head);
    mk(geo('tt_eyes', () => plate(0.5, 0.09, 0.06, 0, 0.0, 0.26, GL)), glow, head);
    B.arms = [];
    for (const s of [1, -1]) {
      const sh = grp(torso, s * 1.3, 0.55, 0.15); mk(geo('tt_up', () => merge([sphere(0.5, 0, 0, 0, W, { sy: 0.9 }), cyl(0.22, 0.22, 1.1, 20, 0, -1.2, 0, G2, 1), plate(0.5, 0.8, 0.52, 0, -1.05, 0, W)])), mat, sh);
      const el = grp(sh, 0, -1.25, 0); mk(geo('tt_fore', () => merge([cyl(0.26, 0.26, 0.6, 20, -0.3, 0, 0, G2, 1, { rz: -Math.PI / 2 }), plate(0.62, 0.95, 0.64, 0, -1.1, 0, W), plate(0.74, 0.5, 0.76, 0, -1.6, 0.02, G1), plate(0.76, 0.08, 0.78, 0, -1.2, 0.02, OR), cyl(0.07, 0.07, 0.9, 10, 0.3, -1.05, 0.3, G2, 1)])), mat, el);
      B.arms.push({ sh, el, s });
    }
    B.legs = [];
    for (const s of [1, -1]) {
      const th = grp(body, s * 0.6, 1.6, -0.1); mk(geo('tt_th', () => merge([sphere(0.36, 0, 0, 0, G2, {}), plate(0.56, 0.75, 0.6, 0, -0.82, 0, W)])), mat, th);
      const kn = grp(th, 0, -0.85, 0); mk(geo('tt_sh', () => merge([cyl(0.24, 0.24, 0.6, 20, -0.3, 0, 0, G2, 1, { rz: -Math.PI / 2 }), plate(0.54, 0.62, 0.58, 0, -0.66, 0, W), plate(0.72, 0.2, 1.0, 0, -0.76, 0.14, G1), plate(0.62, 0.12, 0.3, 0, -0.6, 0.46, OR)])), mat, kn); B.legs.push({ th, kn, s });
    }
  }
}
