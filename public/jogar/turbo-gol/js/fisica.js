// FÍSICA: formato da arena, carros e bola.
// Ajuste os números de CFG para mudar como o jogo se comporta.
const CFG = {
  // arena (meia largura, meio comprimento, altura, raio das rampas, raio dos cantos)
  W: 82, L: 112, H: 32, R: 10, CANTO: 26,
  // gol (meia largura, altura, profundidade)
  GW: 17, GH: 12.5, GD: 12,
  GRAVIDADE: 28, GRAV_BOLA: 31,   // bola pesada: cai rápido e voa pouco
  VEL_MAX: 33, VEL_TURBO: 52, ACEL: 33, ACEL_TURBO: 38,
  GASTO_TURBO: 22,          // % por segundo (tanque cheio dura uns 4,5 s)
  CRISTAL: 25,              // cada cristal recupera um quarto
  CRISTAL_VOLTA: 7,         // segundos até o cristal reaparecer
  VEL_PAREDE: 11,           // velocidade mínima para ficar na parede
  VEL_TETO: 32,             // no teto só com turbo (maior que VEL_MAX)
  TEMPO_PAREDE: 6, TEMPO_TETO: 3,
  PULO: 11.5, ALTURA: 0.72, BOLA_R: 3,
};
const V3 = THREE.Vector3, UP = new V3(0, 1, 0);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

// Distância até a superfície mais próxima, por dentro da arena.
// a, b = o quanto o ponto passa do início da curva em cada direção.
function curva(a, b, r) {
  return r - Math.hypot(Math.max(a, 0), Math.max(b, 0)) - Math.min(Math.max(a, b), 0);
}
function dist(x, y, z) {
  const c = CFG;
  const qx = Math.abs(x) - (c.W - c.CANTO), qz = Math.abs(z) - (c.L - c.CANTO);
  const plano = curva(qx, qz, c.CANTO);
  const arena = curva(c.R - plano, Math.abs(y - c.H / 2) - (c.H / 2 - c.R), c.R);
  const az = Math.abs(z);
  if (az < c.L - 14) return arena;
  const r = 2, z0 = c.L - 14, z1 = c.L + c.GD;
  const gx = c.GW - Math.abs(x), gz = Math.min(az - z0, z1 - az);
  const gol = curva(r - curva(r - gx, r - gz, r), Math.abs(y - c.GH / 2) - (c.GH / 2 - r), r);
  return Math.max(arena, gol);
}
function normal(p, out) {
  const e = 0.02;
  return out.set(
    dist(p.x + e, p.y, p.z) - dist(p.x - e, p.y, p.z),
    dist(p.x, p.y + e, p.z) - dist(p.x, p.y - e, p.z),
    dist(p.x, p.y, p.z + e) - dist(p.x, p.y, p.z - e)).normalize();
}

const _n = new V3(), _t = new V3(), _p = new V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();

class Carro {
  constructor(time, bot) {
    this.time = time; this.bot = bot;
    this.pos = new V3(); this.vel = new V3(); this.q = new THREE.Quaternion();
    this.up = new V3(0, 1, 0); this.frente = new V3(0, 0, 1); this.esq = new V3(1, 0, 0);
    this.n = new V3(0, 1, 0);
    this.in = { ac: 0, dir: 0, turbo: false, pulo: false, empinar: 0 };
    this.atributos(); this.morto = 0; this.voando = 0; this.giroLouco = new V3(1, 0, 0);
    this.zerar(0, 0, 0);
  }
  // notas de 1 a 5 (3 é o normal)
  atributos(a = [3, 3, 3, 3, 3]) {
    const [vel, curvaN, res, que, pul] = a;
    this.mVel = 1 + (vel - 3) * 0.07; this.mCurva = 1 + (curvaN - 3) * 0.13; this.mPulo = 1 + (pul - 3) * 0.13; this.res = res; this.que = que;
  }
  zerar(x, z, ang) {
    this.pos.set(x, CFG.ALTURA, z); this.vel.set(0, 0, 0);
    this.q.setFromAxisAngle(UP, ang); this.eixos();
    this.turbo = 100; this.aderencia = 1; this.chao = true; this.soltou = 0; this.semParede = 0;
    this.turboT = 0; this.turboSolto = 0; this.pulos = 0; this.puloAntes = false; this.dirSuave = 0; this.queimando = false;
    this.voando = 0; this.morto = 0; this.n.copy(UP); this.toque = 0; this.preso = 0; this.re = 0;
  }
  eixos() {
    this.up.set(0, 1, 0).applyQuaternion(this.q);
    this.frente.set(0, 0, 1).applyQuaternion(this.q);
    this.esq.set(1, 0, 0).applyQuaternion(this.q);
  }
  alinhar(alvo, k) {
    _q.setFromUnitVectors(this.up, alvo);
    _q2.identity().slerp(_q, k);
    this.q.premultiply(_q2).normalize(); this.eixos();
  }
  girar(eixo, ang) { this.q.premultiply(_q.setFromAxisAngle(eixo, ang)).normalize(); this.eixos(); }

  passo(dt) {
    const c = CFG, i = this.in, v = this.vel, n = this.n;
    const vmax = c.VEL_MAX * this.mVel, vturbo = c.VEL_TURBO * this.mVel;
    this.voando = Math.max(0, this.voando - dt);
    this.soltou = Math.max(0, this.soltou - dt);
    this.semParede = Math.max(0, this.semParede - dt);
    this.toque = Math.max(0, this.toque - dt);
    this.dirSuave += (i.dir - this.dirSuave) * (1 - Math.exp(-12 * dt));
    this.queimando = i.turbo && this.turbo > 0;
    // há quantos segundos o turbo está ligado (vale para quebrar outro carro)
    if (this.queimando) { this.turboT += dt; this.turboSolto = 0; }
    else if ((this.turboSolto += dt) > 0.25) this.turboT = 0;
    if (this.queimando) this.turbo = Math.max(0, this.turbo - c.GASTO_TURBO * dt);

    let d = dist(this.pos.x, this.pos.y, this.pos.z);
    normal(this.pos, n);
    const vn = v.dot(n), inclinado = n.y < 0.45;
    let gruda = d < c.ALTURA + 0.4 && this.up.dot(n) > 0.4 && vn < 4 && this.soltou <= 0;

    // Paredes e teto: precisa de velocidade, e mesmo assim só por um tempo.
    if (gruda && inclinado) {
      const precisa = n.y < 0 ? lerp(c.VEL_PAREDE, c.VEL_TETO, -n.y) : c.VEL_PAREDE * (1 - n.y / 0.45);
      this.aderencia -= dt / (n.y < -0.5 ? c.TEMPO_TETO : c.TEMPO_PAREDE);
      if (this.semParede > 0) gruda = false;
      else if (v.length() < precisa || this.aderencia <= 0) {
        gruda = false; this.semParede = 0.9; v.addScaledVector(n, 5);
      }
    }
    this.aderencia = clamp(this.aderencia, 0, 1);
    this.chao = gruda;

    if (gruda) {
      if (n.y > 0.7) this.aderencia = Math.min(1, this.aderencia + dt * 1.5);
      this.pulos = 0;
      v.addScaledVector(n, -vn);
      this.pos.addScaledVector(n, (c.ALTURA - d) * (d < c.ALTURA ? 1 : 1 - Math.exp(-20 * dt)));
      this.alinhar(n, 1 - Math.exp(-20 * dt));
      // direções "coladas" na superfície, para não perder velocidade nas curvas
      const fr = _p.copy(this.frente).addScaledVector(n, -this.frente.dot(n)).normalize();
      let f = v.dot(fr);
      const af = Math.abs(f);
      this.girar(n, this.dirSuave * this.mCurva * Math.min(af / 8, 1) * lerp(2.8, 1.75, clamp(af / vturbo, 0, 1)) * (f < -0.5 ? -1 : 1) * dt);
      fr.copy(this.frente).addScaledVector(n, -this.frente.dot(n)).normalize();
      const es = _t.crossVectors(n, fr);
      f = v.dot(fr);
      const lado = v.dot(es), lado2 = lado * Math.exp(-(this.queimando ? 5 : 8) * dt);
      const antes = Math.hypot(f, lado);
      if (af > 3) f += Math.sign(f) * 0.8 * (antes - Math.hypot(f, lado2));
      if (this.queimando) { if (f < vturbo) f = Math.min(vturbo, f + c.ACEL_TURBO * this.mVel * dt); }
      else if (i.ac > 0) { if (f < vmax) f = Math.min(vmax, f + (f < 0 ? 60 : c.ACEL * this.mVel * (1.15 - f / vmax)) * i.ac * dt); }
      else if (i.ac < 0) f = Math.max(-17, f - (f > 0 ? 55 : 24) * dt);
      else f -= Math.sign(f) * Math.min(Math.abs(f), 9 * dt);
      if (f > vmax && !this.queimando) f -= 5 * dt;
      v.copy(fr).multiplyScalar(f).addScaledVector(es, lado2);
      if (n.y < 0.95) { // a gravidade puxa para baixo na rampa e na parede
        const g = c.GRAVIDADE * 0.5 * dt;
        v.y -= g; v.addScaledVector(n, g * n.y);
      }
    } else {
      v.y -= c.GRAVIDADE * dt;
      if (this.queimando) v.addScaledVector(this.frente, c.ACEL_TURBO * dt);
      if (v.length() > vturbo + 3 && this.voando <= 0) v.setLength(vturbo + 3);
      this.girar(this.up, this.dirSuave * 2.4 * this.mCurva * dt);
      if (this.voando > 0) this.girar(this.giroLouco, 7 * dt);
      const perto = d < c.ALTURA + 0.8;
      if (this.voando > 0.3) { /* rodopiando depois do gol */ }
      else if (perto && this.soltou <= 0 && (n.y > 0.3 || (this.semParede <= 0 && v.length() > 14))) this.alinhar(n, 1 - Math.exp(-9 * dt));
      else if (i.empinar) this.girar(_t.copy(this.esq), -i.empinar * 2.8 * dt);
      else this.alinhar(UP, 1 - Math.exp(-2.6 * dt));
      if (d < c.ALTURA) {
        this.pos.addScaledVector(n, c.ALTURA - d);
        if (vn < 0) v.addScaledVector(n, -vn * 1.15);
      }
    }
    // pulo e pulo duplo
    if (i.pulo && !this.puloAntes) {
      if (gruda) { v.addScaledVector(n, c.PULO * this.mPulo); this.pulos = 1; this.soltou = 0.18; if (inclinado) this.semParede = 0.6; this.pulou = true; }
      else if (this.pulos < 2) { v.y = Math.max(v.y, 0) + c.PULO * this.mPulo; this.pulos = 2; this.pulou = true; }
    }
    this.puloAntes = i.pulo;
    // o bico e a traseira não podem atravessar as paredes
    for (const s of [2, -2]) {
      _p.copy(this.pos).addScaledVector(this.frente, s);
      const dn = dist(_p.x, _p.y, _p.z);
      if (dn < 0.2) {
        normal(_p, _n);
        if (_n.dot(this.up) > 0.4) continue; // é só a rampa, deixa subir
        this.pos.addScaledVector(_n, 0.2 - dn);
        const k = v.dot(_n); if (k < 0) v.addScaledVector(_n, -k);
      }
    }
    this.pos.addScaledVector(v, dt);
  }
}

class Bola {
  constructor() { this.pos = new V3(); this.vel = new V3(); this.q = new THREE.Quaternion(); this.giro = new V3(); this.zerar(); }
  zerar() { this.pos.set(0, CFG.BOLA_R, 0); this.vel.set(0, 0, 0); this.giro.set(0, 0, 0); this.batida = 0; }
  passo(dt) {
    const v = this.vel, r = CFG.BOLA_R;
    v.y -= CFG.GRAV_BOLA * dt; v.multiplyScalar(1 - 0.12 * dt);
    if (v.length() > 56) v.setLength(56);
    this.pos.addScaledVector(v, dt);
    const d = dist(this.pos.x, this.pos.y, this.pos.z);
    if (d < r) {
      normal(this.pos, _n);
      this.pos.addScaledVector(_n, r - d);
      const vn = v.dot(_n);
      if (vn < 0) { v.addScaledVector(_n, -vn * (vn < -4 ? 1.42 : 1)); if (vn < -6) this.batida = -vn; }
      v.multiplyScalar(1 - 0.4 * dt);
      _t.crossVectors(_n, v).divideScalar(r); this.giro.lerp(_t, 0.2);
    }
    const w = this.giro.length();
    if (w > 0.01) this.q.premultiply(_q.setFromAxisAngle(_t.copy(this.giro).divideScalar(w), w * dt)).normalize();
  }
}

const CAIXA = new V3(1.25, 0.65, 2.2), _c = new V3(), _r = new V3();
// Carro bate na bola. Devolve a força da batida (0 = não tocou).
function carroBola(c, b) {
  _p.copy(b.pos).sub(c.pos);
  if (_p.lengthSq() > 42) return 0;
  _q.copy(c.q).invert(); _p.applyQuaternion(_q);
  _c.set(clamp(_p.x, -CAIXA.x, CAIXA.x), clamp(_p.y, -CAIXA.y, CAIXA.y), clamp(_p.z, -CAIXA.z, CAIXA.z));
  _n.copy(_p).sub(_c);
  const d = _n.length();
  if (d >= CFG.BOLA_R) return 0;
  if (d < 1e-3) _n.set(0, 1, 0); else _n.divideScalar(d);
  _n.applyQuaternion(c.q);
  b.pos.addScaledVector(_n, CFG.BOLA_R - d);
  const vn = _r.copy(c.vel).sub(b.vel).dot(_n);
  if (vn <= 0) return 0;
  b.vel.addScaledVector(_n, vn * 0.95);
  c.vel.addScaledVector(_n, -vn * 0.15);
  if (c.toque > 0) return 0;
  c.toque = 0.15;
  // empurrão extra: quanto mais rápido o carro, mais a bola voa
  _t.copy(b.pos).sub(c.pos); _t.y *= 0.4; _t.normalize();
  b.vel.addScaledVector(_t, vn * 0.3); b.vel.y += vn * 0.07;
  return vn;
}
function carroCarro(a, b) {
  _n.copy(b.pos).sub(a.pos);
  const d = _n.length(), m = 3;
  if (d >= m || d < 1e-3) return 0;
  _n.divideScalar(d);
  a.pos.addScaledVector(_n, (d - m) / 2); b.pos.addScaledVector(_n, (m - d) / 2);
  const vn = _r.copy(a.vel).sub(b.vel).dot(_n);
  if (vn <= 0) return 0;
  a.vel.addScaledVector(_n, -vn * 0.75); b.vel.addScaledVector(_n, vn * 0.75);
  return vn;
}
