// Câmera com peso: cada batida empurra a câmera para o lado certo e ela volta como uma mola (balança e para).
// Levar dano joga a visão para longe de quem bateu; acertar um golpe muito forte joga a câmera junto com o golpe.
// O corpo do soldado usa outra mola: tronco, pescoço e cabeça chicoteiam para o lado contrário da pancada.
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
class Sp { constructor(k, c) { this.k = k; this.c = c; this.x = 0; this.v = 0; } hit(v) { this.v += v; } step(dt) { this.v += (-this.k * this.x - this.c * this.v) * dt; this.x += this.v * dt; } }
const noise = (t, s) => Math.sin(t * 31 + s) * 0.5 + Math.sin(t * 47.3 + s * 2.1) * 0.3 + Math.sin(t * 73.7 + s * 0.7) * 0.2;

export class CamFeel {
  constructor() {
    this.pitch = new Sp(150, 13); this.yaw = new Sp(150, 13); this.roll = new Sp(120, 11);
    this.x = new Sp(130, 13); this.y = new Sp(150, 14); this.z = new Sp(130, 13); this.zoom = new Sp(210, 18);
    this.bx = new Sp(95, 9.5); this.bz = new Sp(95, 9.5); this.by = new Sp(95, 9.5); // corpo: frente/trás, lados, giro
    this.trauma = 0; this.t = 0; this.blur = 0; this.last = 0;
  }
  get all() { return this._a || (this._a = [this.pitch, this.yaw, this.roll, this.x, this.y, this.z, this.zoom]); }
  // levou dano: 'side' = de que lado veio (ângulo em volta de você, + = esquerda, 0 = frente)
  hurt(dmg, side, kind, o = {}) {
    let k = cl(0.22 + dmg / 34, 0.22, 1.35); if (o.block) k *= 0.4; if (o.dot) k = Math.min(k, 0.2); const l = Math.sin(side), f = Math.cos(side), r = () => 0.8 + Math.random() * 0.4;
    this.pitch.hit(f * 2.5 * k * r()); this.roll.hit(-l * 3.0 * k * r() + (Math.random() - 0.5) * 0.9 * k); this.yaw.hit(-l * 1.9 * k * r() + (Math.random() - 0.5) * 0.7 * k);
    this.x.hit(l * 3.2 * k); this.z.hit(f * 3.4 * k); this.y.hit(-1.3 * k); this.zoom.hit(-1.3 * k); this.trauma = cl(this.trauma + 0.3 * k, 0, 1);
    if (kind === 'blast') { this.y.hit(3.2 * k); this.roll.hit((Math.random() < 0.5 ? -1 : 1) * 2.6 * k); this.trauma = cl(this.trauma + 0.4 * k, 0, 1); }
    else if (kind === 'fall') { this.y.hit(-4.5 * k); this.pitch.hit(-3 * k); this.z.x *= 0.3; }
    this.blur = Math.max(this.blur, k * 0.8); return k;
  }
  // corpo: 'side' é de onde veio em volta do corpo (0 = frente, + = esquerda)
  body(k, side, block) { if (block) k *= 0.45; const l = Math.sin(side), f = Math.cos(side); this.bx.hit(-f * 7.5 * k); this.bz.hit(l * 7 * k); this.by.hit(-l * 4 * k + (Math.random() - 0.5) * 1.6 * k); }
  // deu um golpe muito forte: side = 1 direita→esquerda, -1 esquerda→direita, 2 de cima para baixo / para a frente
  dealt(power, side = 1, o = {}) {
    const k = cl(power, 0.25, 1.4), s = side === 2 ? 0 : side; const down = o.overhead ? 1 : 0;
    this.yaw.hit(s * 1.5 * k); this.roll.hit(s * 2.0 * k + (s ? 0 : (Math.random() - 0.5) * 1.6 * k)); this.pitch.hit(-(0.7 + down * 2.4) * k); this.z.hit(-3.4 * k); this.y.hit(-(0.8 + down * 2.2) * k); this.zoom.hit(1.9 * k);
    this.trauma = cl(this.trauma + 0.3 * k, 0, 1); this.blur = Math.max(this.blur, k * 0.75);
  }
  // tiro muito forte: só um tranco curto para a frente
  shot(power) { const k = cl(power, 0.2, 1); this.zoom.hit(1.1 * k); this.roll.hit((Math.random() - 0.5) * 1.4 * k); this.trauma = cl(this.trauma + 0.14 * k, 0, 1); this.blur = Math.max(this.blur, k * 0.4); }
  update(dt) {
    this.t += dt; dt = Math.min(dt, 0.1); const n = Math.max(1, Math.ceil(dt / 0.009)), h = dt / n; for (let i = 0; i < n; i++) for (const s of this.all) s.step(h);
    this.trauma = Math.max(0, this.trauma - dt * 1.5); this.blur = Math.max(0, this.blur - dt * 4.2);
  }
  stepBody(dt) { dt = Math.min(dt, 0.1); const n = Math.max(1, Math.ceil(dt / 0.009)), h = dt / n; for (let i = 0; i < n; i++) { this.bx.step(h); this.bz.step(h); this.by.step(h); } }
  // aplica na câmera depois de ela já estar no lugar · extra = tremor antigo (explosões, nave caindo...)
  apply(cam, fp, extra = 0) {
    const r = fp ? 1 : 0.62, p = fp ? 0.42 : 1, sh = this.trauma * this.trauma, a = sh * 0.05 + extra * 0.16, b = sh * 0.05, t = this.t; const cy = Math.cos(cam.rotation.y), sy = Math.sin(cam.rotation.y);
    const dx = cl(this.x.x, -0.5, 0.5) * p + noise(t, 5) * b, dz = cl(this.z.x, -0.45, 0.5) * p, dy = cl(this.y.x, -0.45, 0.45) * p + noise(t, 9) * b;
    cam.position.x += cy * dx + sy * dz; cam.position.z += -sy * dx + cy * dz; cam.position.y += dy;
    cam.rotation.x += cl(this.pitch.x, -0.4, 0.4) * r + noise(t, 1) * a; cam.rotation.y += cl(this.yaw.x, -0.35, 0.35) * r + noise(t, 2) * a; cam.rotation.z += cl(this.roll.x, -0.4, 0.4) * r + noise(t, 3) * a * 0.8;
    const z = 1 + cl(this.zoom.x, -0.16, 0.2); if (Math.abs(z - cam.zoom) > 0.0004) { cam.zoom = z; cam.updateProjectionMatrix(); }
  }
}
