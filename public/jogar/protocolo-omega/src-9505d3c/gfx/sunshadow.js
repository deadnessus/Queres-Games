// Sombra preta do personagem: a silhueta dele (corpo, armadura e arma) deitada no chão,
// do lado contrário ao sol (ou à lua). Some na sombra dos prédios e dentro de lugares fechados.
import * as THREE from 'three';

export class SunShadow {
  constructor(scene, world) {
    this.scene = scene; this.world = world; this.map = new Map(); this.k = 0; this.t = 0; this.want = 0;
    this.u = { uL: { value: new THREE.Vector3(0, 1, 0) }, uY: { value: 0 } };
    // mistura "mínimo": nunca escurece duas vezes no mesmo ponto, então a silhueta fica lisa
    this.mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide, forceSinglePass: true, fog: false, toneMapped: false });
    this.mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, this.u);
      sh.vertexShader = 'uniform vec3 uL; uniform float uY;\n' + sh.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition = modelMatrix * vec4(transformed, 1.0);
        mvPosition.xyz -= uL * max(0.0, (mvPosition.y - uY) / uL.y); mvPosition = viewMatrix * mvPosition; mvPosition.xyz *= 0.997; gl_Position = projectionMatrix * mvPosition;`); };
  }
  update(dt, P, sunDir, night) {
    this.t -= dt; const L = this.u.uL.value; L.copy(sunDir); const flat = Math.hypot(L.x, L.z);
    if (this.t <= 0) { this.t = 0.12; const gy = P.groundY ?? P.p.y; let w = 0;
      if (!P.level && !P.indoor && P.mode !== 'drive' && P.mode !== 'swim' && P.mode !== 'para' && L.y > 0.12 && P.p.y - gy < 5) {
        const len = Math.min(4, 1.8 * flat / L.y), tx = P.p.x - L.x / flat * len, tz = P.p.z - L.z / flat * len; const at = (x, z) => this.world.col.groundAt(x, z, gy + 0.3, 0.05, 0.3, this.world.groundBase(x, z));
        const level = Math.abs(at(tx, tz) - gy) < 0.2 && Math.abs(at((tx + P.p.x) / 2, (tz + P.p.z) / 2) - gy) < 0.2;
        const hit = this.world.col.raycast(new THREE.Vector3(P.p.x, P.p.y + 1.2, P.p.z), L, 90); if (level && !hit) w = 1; }
      this.want = w; }
    this.k += (this.want - this.k) * Math.min(1, dt * 10); const on = this.k > 0.02 && P.model.root.visible !== false; const v = 1 + ((night > 0.5 ? 0.012 : 0.022) - 1) * this.k; this.mat.color.setRGB(v, v, v, THREE.LinearSRGBColorSpace); this.u.uY.value = (P.groundY ?? 0) + 0.012;
    for (const m of this.map.values()) m.visible = false;
    if (!on) return; P.model.root.updateMatrixWorld();
    P.model.root.traverseVisible((o) => { if (!o.isMesh || !o.castShadow || o.material.transparent) return;
      let m = this.map.get(o); if (!m) { if (o.isSkinnedMesh) { m = new THREE.SkinnedMesh(o.geometry, this.mat); m.bindMode = o.bindMode; m.bind(o.skeleton, o.bindMatrix); } else m = new THREE.Mesh(o.geometry, this.mat); m.frustumCulled = false; m.renderOrder = 3; m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.castShadow = m.receiveShadow = false; this.scene.add(m); this.map.set(o, m); }
      m.matrixWorld.copy(o.matrixWorld); m.visible = true; m.userData.seen = this.t; });
    if (this.map.size > 90) for (const [o, m] of this.map) if (!m.visible) { this.scene.remove(m); this.map.delete(o); }
  }
}
