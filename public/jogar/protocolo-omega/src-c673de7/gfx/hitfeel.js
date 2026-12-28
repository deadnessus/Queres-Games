// "Peso" dos golpes e tiros: parada curta no impacto (hit stop), flash vermelho no alvo, tela tremendo,
// rastro do golpe (slash) e faíscas. Sem sangue.
import * as THREE from 'three';
import { G } from '../game/ctx.js';
import { CamFeel } from './camfeel.js';

// clarão em estrela e onda de choque do golpe forte (desenhados na hora, sem imagem)
function starTex() { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.translate(n / 2, n / 2); const g = x.createRadialGradient(0, 0, 0, 0, 0, n * 0.3); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,225,170,.75)'); g.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = g; x.fillRect(-n / 2, -n / 2, n, n); x.globalCompositeOperation = 'lighter'; for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283 + (k % 3) * 0.17, L = n * (0.3 + ((k * 37) % 17) / 17 * 0.2), w = 2 + (k % 3); x.save(); x.rotate(a); const q = x.createLinearGradient(0, 0, L, 0); q.addColorStop(0, 'rgba(255,240,210,.95)'); q.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = q; x.beginPath(); x.moveTo(0, -w); x.lineTo(L, 0); x.lineTo(0, w); x.fill(); x.restore(); } return new THREE.CanvasTexture(c); }
function ringTex() { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); const g = x.createRadialGradient(n / 2, n / 2, n * 0.3, n / 2, n / 2, n * 0.5); g.addColorStop(0, 'rgba(255,230,190,0)'); g.addColorStop(0.72, 'rgba(255,235,205,.28)'); g.addColorStop(0.88, 'rgba(255,250,240,1)'); g.addColorStop(1, 'rgba(255,220,170,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); return new THREE.CanvasTexture(c); }

export class HitFeel {
  constructor(scene, fx) {
    this.scene = scene; this.fx = fx; this.slashes = []; this.sprites = []; this.cam = new CamFeel(); this.hitPt = null; this.hurtK = 0; this.hurtA = 0;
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
    // brilho vermelho na borda da tela, do lado de onde veio a pancada
    this.hEl = document.createElement('div'); this.hEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;mix-blend-mode:normal'; document.body.appendChild(this.hEl);
  }
  sprite(kind, p, s0, s1, life, col = 0xffffff, op = 1) {
    if (!this.tex) this.tex = { star: starTex(), ring: ringTex() };
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex[kind], color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, rotation: Math.random() * 6.28, opacity: op })); m.position.copy(p); m.scale.setScalar(s0); m.renderOrder = 7; this.scene.add(m); this.sprites.push({ m, t: 0, s0, s1, life, op });
  }
  // você levou uma pancada: câmera e corpo vão para o lado certo, faíscas e lascas da armadura, borda vermelha daquele lado
  hurt(P, dmg, kind, side, from, block) {
    const k = this.cam.hurt(dmg, side, kind, { block }); this.hurtK = Math.max(this.hurtK, Math.min(1, k)); this.hurtA = side; this.hitPt = null;
    const L = from ? Math.hypot(from.x - P.p.x, from.z - P.p.z) || 1 : 1, dx = from ? (from.x - P.p.x) / L : -Math.sin(P.yaw), dz = from ? (from.z - P.p.z) / L : -Math.cos(P.yaw);
    const c = new THREE.Vector3(P.p.x + dx * 0.28, P.p.y + 1.2 + (Math.random() - 0.5) * 0.3, P.p.z + dz * 0.28); const S = this.fx?.smoke; if (!S || kind === 'fall') return k;
    if (P.inv?.equip?.body && kind !== 'toxic' && kind !== 'frost' && dmg > 3) this.sparks(c, Math.round(4 + k * 10), { x: -dx * 0.4, z: -dz * 0.4 });
    for (let i = 0; i < 3 + k * 7; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 2.6; S.spawn(c.x, c.y, c.z, Math.cos(a) * v - dx * 1.4, 0.6 + Math.random() * 2.6, Math.sin(a) * v - dz * 1.4, 0.45 + Math.random() * 0.4, 0.035, 0.03, 0.2, 0.2, 0.19, 1, 11, 0.4, 8); } // lascas de tinta e metal
    for (let i = 0; i < 2 + k * 4; i++) S.spawn(c.x, c.y, c.z, -dx * (0.6 + Math.random()) + (Math.random() - 0.5), 0.3 + Math.random() * 0.6, -dz * (0.6 + Math.random()) + (Math.random() - 0.5), 0.6 + Math.random() * 0.4, 0.12, 0.55, 0.42, 0.39, 0.34, 0.32, -0.1, 1.6); // poeira que sai da roupa
    return k;
  }
  // golpe muito forte que você deu: onda de choque, clarão, poeira, lascas e a câmera acompanha
  heavy(p, from, power = 1, o = {}) {
    const k = Math.min(1.4, power), S = this.fx?.smoke; if (o.shot) this.cam.shot(k); else this.cam.dealt(k, o.side ?? 1, { overhead: o.overhead }); this.hitPt = p.clone();
    this.sprite('star', p, 0.5 + k * 0.5, 1.5 + k * 1.1, 0.11); this.sprite('ring', p, 0.25, 1.9 + k * 1.7, 0.3, 0xffe9cf, 0.75); if (k > 0.8) this.sprite('ring', p, 0.15, 1.2 + k, 0.42, 0xffc890, 0.45);
    this.sparks(p, Math.round(12 + k * 16), from ? { x: (p.x - from.x) * 0.5, z: (p.z - from.z) * 0.5 } : null);
    if (S) { for (let i = 0; i < 8 + k * 12; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 4 * k; S.spawn(p.x, p.y, p.z, Math.cos(a) * v, 1 + Math.random() * 4, Math.sin(a) * v, 0.5 + Math.random() * 0.5, 0.05 + Math.random() * 0.04, 0.03, 0.13, 0.13, 0.14, 1, 12, 0.3, 9); } // pedaços da casca
      const gy = (o.ground ?? p.y - 0.8) + 0.12; for (let i = 0; i < 9 + k * 9; i++) { const a = i / (9 + k * 9) * 6.283, v = 2.2 + k * 2.2; S.spawn(p.x + Math.cos(a) * 0.3, gy, p.z + Math.sin(a) * 0.3, Math.cos(a) * v, 0.25 + Math.random() * 0.4, Math.sin(a) * v, 0.6 + Math.random() * 0.4, 0.25, 1.0, 0.44, 0.4, 0.34, 0.3, -0.05, 3.2); } }
    this.screenFlash(0.12 + k * 0.16);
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
    for (let i = this.sprites.length - 1; i >= 0; i--) { const s = this.sprites[i]; s.t += dt; const k = Math.min(1, s.t / s.life), e = 1 - (1 - k) * (1 - k); s.m.scale.setScalar(s.s0 + (s.s1 - s.s0) * e); s.m.material.opacity = s.op * (1 - k); if (k >= 1) { this.scene.remove(s.m); s.m.material.dispose(); this.sprites.splice(i, 1); } }
    this.cam.update(dt); if (G.fxShake > 0) G.fxShake = Math.max(0, G.fxShake - dt * (0.9 + G.fxShake * 1.6)); // o tremor diminui sozinho
    if (this.hurtK > 0) { this.hurtK = Math.max(0, this.hurtK - dt * 2.3); const x = 50 - Math.sin(this.hurtA) * 62, y = 50 - Math.cos(this.hurtA) * 58; if (this.hurtK > 0) this.hEl.style.background = `radial-gradient(ellipse 75% 80% at ${x.toFixed(0)}% ${y.toFixed(0)}%, rgba(215,24,10,.72), rgba(170,8,4,.3) 42%, rgba(120,0,0,0) 70%)`; this.hEl.style.opacity = (this.hurtK * this.hurtK * 0.95).toFixed(3); }
    if (this.el) { this.flashT = Math.max(0, this.flashT - dt * 3.5); this.el.style.opacity = this.flashT.toFixed(3); }
  }
}
