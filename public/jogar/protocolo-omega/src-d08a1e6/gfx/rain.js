// Chuva: riscos de água caindo em volta da câmera e gotas batendo no chão (tudo calculado na placa de vídeo).
import * as THREE from 'three';

export class Rain {
  constructor(scene, quality) {
    const n = [900, 1700, 3200, 4500][quality], B = 34, H = 22;
    this.u = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uK: { value: 0 }, uLight: { value: 1 }, uY: { value: 0 } };
    const mk = (count, corners, vs, fs) => {
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const p = new Float32Array(count * 4); for (let i = 0; i < p.length; i++) p[i] = Math.random(); g.setAttribute('iP', new THREE.InstancedBufferAttribute(p, 4)); g.instanceCount = count;
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: vs, fragmentShader: fs }));
      m.frustumCulled = false; m.renderOrder = 9; m.visible = false; scene.add(m); return m;
    };
    this.drops = mk(n, [-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], `attribute vec4 iP; uniform float uTime, uK; uniform vec3 uCam; varying float vA; varying vec2 vUv;
      void main(){ vec3 b = vec3(${B}.0, ${H}.0, ${B}.0); float sp = 17.0 + iP.w * 7.0; vec3 p = iP.xyz * b; p.y -= uTime * sp; p.x += uTime * 2.2;
        p = mod(p - uCam + b * 0.5, b) - b * 0.5 + uCam; float len = 0.55 + iP.w * 0.5; vec3 dir = normalize(vec3(-2.2, sp, 0.0));
        vec3 toC = normalize(uCam - p); vec3 side = normalize(cross(dir, toC)); float dist = length(uCam - p);
        vec3 w = p + dir * position.y * len + side * position.x * (0.006 + dist * 0.0011);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); vUv = position.xy + vec2(0.5, 0.0);
        vA = step(iP.z, uK) * smoothstep(${(B / 2).toFixed(1)}, ${(B / 2 - 5).toFixed(1)}, dist) * smoothstep(0.4, 1.6, dist); }`,
      `uniform float uLight; varying float vA; varying vec2 vUv; void main(){ float a = (1.0 - abs(vUv.x - 0.5) * 2.0) * smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.6, vUv.y); gl_FragColor = vec4(vec3(0.72, 0.8, 0.9) * uLight, a * vA * 0.34); }`);
    // pingos no chão: anelzinho que abre e some
    this.splash = mk(Math.round(n * 0.35), [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], `attribute vec4 iP; uniform float uTime, uK, uY; uniform vec3 uCam; varying float vT; varying float vA; varying vec2 vUv;
      void main(){ float t = uTime * (1.7 + iP.w) + iP.z * 10.0; float c = floor(t); vT = fract(t); vec2 r = fract(vec2(iP.x + c * 0.618, iP.y + c * 0.377)); vec2 q = (r - 0.5) * 22.0; q = mod(q - uCam.xz + 11.0, 22.0) - 11.0 + uCam.xz;
        vec3 w = vec3(q.x, uY + 0.02, q.y) + position * (0.02 + vT * 0.11); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); vUv = position.xz; vA = step(iP.w, uK) * smoothstep(11.0, 7.0, length(w - uCam)); }`,
      `uniform float uLight; varying float vT; varying float vA; varying vec2 vUv; void main(){ float r = length(vUv); float a = smoothstep(0.62, 0.82, r) * smoothstep(1.0, 0.86, r) * (1.0 - vT); gl_FragColor = vec4(vec3(0.8, 0.87, 0.95) * uLight, a * vA * 0.5); }`);
  }
  update(dt, cam, k, night, groundY, hidden) {
    const on = k > 0.03 && !hidden; this.drops.visible = on; this.splash.visible = on; if (!on) return;
    this.u.uTime.value = (this.u.uTime.value + dt) % 1000; this.u.uCam.value.copy(cam.position); this.u.uK.value = k; this.u.uLight.value = 1 - night * 0.78; this.u.uY.value = groundY;
  }
}
