// "Peso" dos golpes e tiros: parada curta no impacto (hit stop), flash vermelho no alvo, tela tremendo,
// rastro do golpe (slash) e faíscas. Sem sangue.
import * as THREE from 'three';
import { G } from '../game/ctx.js';

export class HitFeel {
  constructor(scene, fx) {
    this.scene = scene; this.fx = fx; this.slashes = [];
    // rastro em arco: um pedaço de anel achatado, mais forte na ponta, que some rápido
    const g = new THREE.RingGeometry(0.75, 1.25, 28, 1, -1.15, 2.3);
    const n = g.attributes.position.count; const a = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = g.attributes.position.getX(i), y = g.attributes.position.getY(i); const ang = Math.atan2(y, x); a[i] = (ang + 1.15) / 2.3; }
    g.setAttribute('aT', new THREE.BufferAttribute(a, 1)); g.rotateX(-Math.PI / 2);
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uCol: { value: new THREE.Color(1, 0.9, 0.75) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'attribute float aT; varying float vT; varying vec2 vUv; void main(){ vT = aT; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform float uT; uniform vec3 uCol; varying float vT; varying vec2 vUv;
        void main(){ float r = length(vUv - 0.5) * 2.0; float edge = smoothstep(0.6, 0.92, r) * (1.0 - smoothstep(0.92, 1.0, r));
          float head = smoothstep(uT - 0.55, uT, vT) * (1.0 - smoothstep(uT, uT + 0.05, vT));
          float a = (edge * 0.9 + 0.15) * head * (1.0 - uT * 0.6); gl_FragColor = vec4(uCol * a * 1.6, a); }`,
    });
    // flash vermelho nas bordas da tela quando você acerta forte
    this.el = document.getElementById('hitFlash');
    this.flashT = 0;
  }
  // parada curta: o jogo quase congela por alguns centésimos de segundo
  stop(t) { G.hitStop = Math.max(G.hitStop || 0, t); }
  shake(s) { G.fxShake = Math.max(G.fxShake || 0, s); }
  screenFlash(s) { this.flashT = Math.max(this.flashT, s); }
  // rastro do golpe na frente do personagem
  slash(pos, yaw, side = 1, big = false, color) {
    const m = new THREE.Mesh(this.geo, this.mat.clone()); m.frustumCulled = false; m.renderOrder = 6;
    m.material.uniforms.uCol.value.set(color ?? (big ? 0xffd9a0 : 0xffffff));
    m.position.set(pos.x - Math.sin(yaw) * 0.15, pos.y + 1.25, pos.z - Math.cos(yaw) * 0.15);
    m.rotation.order = 'YXZ'; m.rotation.set(0, yaw + (side > 0 ? 0 : Math.PI), side === 2 ? 1.25 : side * 0.45);
    const s = big ? 1.5 : 1.15; m.scale.set(s, s, s);
    this.scene.add(m); this.slashes.push({ m, t: 0, life: big ? 0.26 : 0.2 });
  }
  // faíscas que voam do ponto do impacto
  sparks(p, n = 14, dir = null, hot = true) {
    const fx = this.fx; if (!fx?.add) return;
    for (let i = 0; i < n; i++) {
      const vx = (Math.random() - 0.5) * 9 + (dir ? dir.x * 5 : 0), vy = Math.random() * 6 + 1, vz = (Math.random() - 0.5) * 9 + (dir ? dir.z * 5 : 0);
      fx.add.spawn(p.x, p.y, p.z, vx, vy, vz, 0.25 + Math.random() * 0.35, 0.09, 0.02, hot ? 1.6 : 1.3, hot ? 0.85 : 1.1, hot ? 0.35 : 1.4, 1, 14, 0.6);
    }
    fx.add.spawn(p.x, p.y, p.z, 0, 0, 0, 0.07, 0.15, 0.55, 1.0, 0.8, 0.6, 0.8); // clarão no ponto
    fx.flash?.(p.x, p.y, p.z, 0xffb070, 8, 5, 0.05);
  }
  // pacote completo de um golpe que acertou
  hit(p, from, power = 1, opts = {}) {
    const dir = from ? new THREE.Vector3(p.x - from.x, 0, p.z - from.z).normalize() : null;
    this.sparks(p, Math.round(8 + power * 10), dir, true);
    this.stop(opts.stop ?? 0.05 + power * 0.06);
    this.shake(0.12 + power * 0.3);
    if (power >= 0.6) this.screenFlash(0.25 + power * 0.25);
  }
  update(dt) {
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const s = this.slashes[i]; s.t += dt; const k = s.t / s.life;
      s.m.material.uniforms.uT.value = Math.min(1.2, k * 1.4);
      if (k >= 1) { this.scene.remove(s.m); s.m.material.dispose(); this.slashes.splice(i, 1); }
    }
    if (this.el) { this.flashT = Math.max(0, this.flashT - dt * 3.5); this.el.style.opacity = this.flashT.toFixed(3); }
  }
}
