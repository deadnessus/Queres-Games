// Ovos e gosma alienígena espalhados pela cidade. Os ovos estouram com tiro, soco ou explosão;
// alguns chocam quando o jogador chega perto e soltam filhotes.
import * as THREE from 'three';
import { Audio } from '../core/audio.js';
import { G, Bus } from './ctx.js';

function veinTexture() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#5d6b3a'); g.addColorStop(0.55, '#3e4a26'); g.addColorStop(1, '#262c18'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  // manchas
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${120 + Math.random() * 60},${110 + Math.random() * 50},${60 + Math.random() * 30},${0.08 + Math.random() * 0.12})`; x.beginPath(); x.ellipse(Math.random() * S, Math.random() * S, 3 + Math.random() * 14, 2 + Math.random() * 8, Math.random() * 3, 0, 7); x.fill(); }
  // veias que sobem da base e se ramificam
  const vein = (px, py, ang, w, len) => {
    x.lineCap = 'round';
    for (let k = 0; k < len; k++) {
      const nx = px + Math.cos(ang) * 4, ny = py + Math.sin(ang) * 4;
      x.strokeStyle = `rgba(170,40,60,${0.55 * w})`; x.lineWidth = 3.2 * w; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
      x.strokeStyle = `rgba(255,140,120,${0.35 * w})`; x.lineWidth = 1.1 * w; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
      px = nx; py = ny; ang += (Math.random() - 0.5) * 0.6;
      if (w > 0.35 && Math.random() < 0.07) vein(px, py, ang + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6), w * 0.6, len * 0.5);
    }
  };
  for (let i = 0; i < 9; i++) vein(Math.random() * S, S, -Math.PI / 2 + (Math.random() - 0.5) * 0.6, 1, 40 + Math.random() * 25);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

// relevo da gosma: bolhas e escorridos, para o brilho não ficar liso como tinta
function gooNormal() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const h = new Float32Array(S * S);
  for (let k = 0; k < 140; k++) { const cx = Math.random() * S, cy = Math.random() * S, r = 3 + Math.random() * 16, a = 0.4 + Math.random() * 0.8;
    for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) { const d = Math.hypot(xx, yy) / r; if (d > 1) continue; const px = (Math.floor(cx + xx) + S) % S, py = (Math.floor(cy + yy) + S) % S; h[py * S + px] += a * Math.cos(d * Math.PI / 2) ** 2; } }
  const img = x.createImageData(S, S);
  for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) {
    const hl = h[yy * S + (xx + S - 1) % S], hr = h[yy * S + (xx + 1) % S], hu = h[((yy + S - 1) % S) * S + xx], hd = h[((yy + 1) % S) * S + xx];
    let nx = (hl - hr) * 2.2, ny = (hu - hd) * 2.2, nz = 1; const L = Math.hypot(nx, ny, nz); const i = (yy * S + xx) * 4;
    img.data[i] = (nx / L * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / L * 0.5 + 0.5) * 255; img.data[i + 2] = (nz / L * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function gooColor() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  // gosma ácida cor de âmbar: laranja forte, partes mais escuras (grossas) e veios amarelos
  x.fillStyle = '#7a3206'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 180; i++) { const c = Math.random(); x.fillStyle = c < 0.45 ? `rgba(230,120,20,${0.15 + Math.random() * 0.25})` : c < 0.75 ? `rgba(70,22,4,${0.2 + Math.random() * 0.3})` : `rgba(255,200,60,${0.12 + Math.random() * 0.2})`; x.beginPath(); x.ellipse(Math.random() * S, Math.random() * S, 4 + Math.random() * 22, 3 + Math.random() * 12, Math.random() * 3, 0, 7); x.fill(); }
  x.lineCap = 'round'; for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(255,215,90,${0.15 + Math.random() * 0.25})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); let px = Math.random() * S, py = Math.random() * S; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (Math.random() - 0.5) * 30; py += (Math.random() - 0.5) * 30; x.lineTo(px, py); } x.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export class Eggs {
  constructor(scene, world, plan, fx) {
    this.scene = scene; this.world = world; this.fx = fx; this.aliens = null; this.player = null;
    this.list = []; this.burst = new Set(); this.t = 0;
    this.buildGoo(plan.goo || []);
    this.buildEggs(plan.eggs || []);
  }
  buildGoo(list) {
    const pos = [], idx = []; let base = 0;
    const blob = (cx, cz, r, sx, rot, y) => {
      const N = 20; pos.push(cx, y + Math.min(0.07, r * 0.035), cz); const c0 = base; base++;
      const ph = Math.random() * 6.28, ph2 = Math.random() * 6.28;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2; const rr = r * (0.72 + 0.18 * Math.sin(a * 3 + ph) + 0.12 * Math.sin(a * 5 + ph2));
        const lx = Math.cos(a) * rr * sx, lz = Math.sin(a) * rr;
        pos.push(cx + lx * Math.cos(rot) - lz * Math.sin(rot), y, cz + lx * Math.sin(rot) + lz * Math.cos(rot)); base++;
      }
      for (let i = 0; i < N; i++) idx.push(c0, c0 + 1 + ((i + 1) % N), c0 + 1 + i);
    };
    for (const g of list) {
      const y = this.world.groundBase(g.x, g.z) + 0.035;
      blob(g.x, g.z, g.s, g.trail ? 2.6 : 1.15, g.rot, y);
      const nd = 2 + Math.floor(Math.random() * 4);
      for (let k = 0; k < nd; k++) { const a = Math.random() * 6.28, r = g.s * (1.1 + Math.random() * 0.9); blob(g.x + Math.cos(a) * r, g.z + Math.sin(a) * r, g.s * (0.12 + Math.random() * 0.18), 1, 0, y + 0.002); }
    }
    if (!pos.length) return;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] * 0.45, pos[i + 2] * 0.45); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const nm = gooNormal(); const cm = gooColor();
    const mat = new THREE.MeshPhysicalMaterial({ map: cm, color: 0xffffff, normalMap: nm, normalScale: new THREE.Vector2(1.1, 1.1), emissive: 0xff6a10, emissiveMap: cm, emissiveIntensity: 0.14, roughness: 0.06, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.93, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
    this.gooMesh = new THREE.Mesh(geo, mat); this.gooMesh.receiveShadow = true; this.gooMesh.renderOrder = 1; this.scene.add(this.gooMesh); this.gooMat = mat;
    // bolhas na gosma (estouram e voltam devagar)
    const bub = []; for (const g of list) { const nb = Math.floor(g.s * 2.2); for (let k = 0; k < nb; k++) { const a = Math.random() * 6.28, r = Math.random() * g.s * 0.8; bub.push({ x: g.x + Math.cos(a) * r, z: g.z + Math.sin(a) * r, y: this.world.groundBase(g.x, g.z) + 0.04, s: 0.04 + Math.random() * 0.12, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.9 }); } }
    if (bub.length) {
      const bg = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      const bm = new THREE.MeshPhysicalMaterial({ color: 0xffa040, emissive: 0xff7a1a, emissiveIntensity: 0.25, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.75, depthWrite: false });
      this.bubbles = new THREE.InstancedMesh(bg, bm, bub.length); this.bubbles.renderOrder = 2; this.bubList = bub; this.scene.add(this.bubbles); this._bm = new THREE.Matrix4();
    }
  }
  buildEggs(list) {
    const total = list.reduce((a, e) => a + e.n, 0); if (!total) return;
    const shellGeo = new THREE.SphereGeometry(0.42, 26, 18); shellGeo.scale(1, 1.38, 1); shellGeo.translate(0, 0.5, 0);
    // pontinha murcha no alto do ovo (onde ele abre)
    const p = shellGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.96) { const k = (y - 0.96) / 0.12; p.setX(i, p.getX(i) * (1 - 0.25 * k)); p.setZ(i, p.getZ(i) * (1 - 0.25 * k)); } }
    shellGeo.computeVertexNormals();
    const tex = veinTexture();
    this.shellMat = new THREE.MeshPhysicalMaterial({ map: tex, color: 0xb8b8a8, emissive: 0xff8a2a, emissiveMap: tex, emissiveIntensity: 0.1, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.5, sheenColor: new THREE.Color(0xd09050), transparent: true, opacity: 0.82 });
    const coreGeo = new THREE.SphereGeometry(0.22, 12, 10); coreGeo.scale(1, 1.4, 1); coreGeo.translate(0, 0.48, 0);
    this.coreMat = new THREE.MeshBasicMaterial({ color: 0xffb030, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    this.shell = new THREE.InstancedMesh(shellGeo, this.shellMat, total); this.shell.castShadow = true; this.shell.receiveShadow = true;
    this.core = new THREE.InstancedMesh(coreGeo, this.coreMat, total);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3();
    let k = 0;
    for (const d of list) {
      const y = this.world.groundBase(d.x, d.z);
      const c = { id: d.id, x: d.x, z: d.z, y, hatch: d.hatch, alive: true, hp: 30, i0: k, n: d.n, mats: [] };
      for (let i = 0; i < d.n; i++) {
        const a = d.rot + (i / d.n) * Math.PI * 2 + Math.random() * 0.4, r = i === 0 ? 0 : 0.45 + Math.random() * 0.45;
        const sc = (i === 0 ? 1.15 : 0.75 + Math.random() * 0.35);
        e.set((Math.random() - 0.5) * 0.35, Math.random() * 6.28, (Math.random() - 0.5) * 0.35); q.setFromEuler(e); s.setScalar(sc);
        v.set(d.x + Math.cos(a) * r, y - 0.05, d.z + Math.sin(a) * r); m.compose(v, q, s);
        this.shell.setMatrixAt(k, m); this.core.setMatrixAt(k, m); c.mats.push(m.clone()); k++;
      }
      c.pos = new THREE.Vector3(d.x, y + 0.5, d.z); c.r = 1.15;
      c.hit = (dmg) => { if (!c.alive) return; c.hp -= dmg; Bus.dmgNum(c.pos.clone().setY(c.pos.y + 0.4), dmg, false); if (c.hp <= 0) this.pop(c, false); };
      this.list.push(c);
    }
    this.shell.instanceMatrix.needsUpdate = true; this.core.instanceMatrix.needsUpdate = true;
    this.shell.computeBoundingSphere(); this.core.computeBoundingSphere();
    this.scene.add(this.shell); this.scene.add(this.core);
  }
  register(combat) { this.combat = combat; for (const c of this.list) combat.targets.push(c); }
  hide(c) {
    const z = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < c.n; i++) { this.shell.setMatrixAt(c.i0 + i, z); this.core.setMatrixAt(c.i0 + i, z); }
    this.shell.instanceMatrix.needsUpdate = true; this.core.instanceMatrix.needsUpdate = true;
  }
  // estoura o ovo; hatch = chocou sozinho (solta filhotes)
  pop(c, hatch, silent = false) {
    if (!c.alive) return; c.alive = false; this.burst.add(c.id); this.hide(c);
    if (silent) return;
    this.fx.acidSplash(c.pos); this.fx.acidSplash(c.pos.clone().setY(c.pos.y + 0.3));
    Audio.play('alienDeath', { pos: c.pos, vol: 0.55 });
    if (hatch && this.aliens) {
      this.aliens.wave(Math.random() < 0.7 ? ['rastejador', 'rastejador'] : ['rastejador', 'peconhento'], c.x, c.z);
      Bus.notify('Os ovos chocaram!', 'bad');
    }
  }
  update(dt, P) {
    this.t += dt;
    if (this.bubbles && P) {
      // só as bolhas perto do jogador mexem (as outras ficam paradas)
      const m = this._bm; let ch = false;
      for (let i = 0; i < this.bubList.length; i++) {
        const b = this.bubList[i]; if (this._bInit && Math.abs(b.x - P.p.x) + Math.abs(b.z - P.p.z) > 60) continue;
        const c = (this.t * b.sp + b.ph) % 1; const s = b.s * (c < 0.85 ? c / 0.85 : 0.01);
        m.makeScale(s, s * 0.8, s); m.setPosition(b.x, b.y, b.z); this.bubbles.setMatrixAt(i, m); ch = true;
      }
      this._bInit = true; if (ch) { this.bubbles.instanceMatrix.needsUpdate = true; if (!this._bSph) { this.bubbles.computeBoundingSphere(); this._bSph = true; } }
    }
    if (this.gooMat) this.gooMat.emissiveIntensity = 0.11 + 0.05 * Math.sin(this.t * 1.3);
    if (this.shellMat) { const k = 0.5 + 0.5 * Math.sin(this.t * 1.7); this.shellMat.emissiveIntensity = 0.06 + 0.12 * k; this.coreMat.opacity = 0.55 + 0.4 * k; }
    if (!P || P.level || P.dead) return;
    for (const c of this.list) {
      if (!c.alive || !c.hatch) continue;
      const dx = c.x - P.p.x, dz = c.z - P.p.z; if (dx * dx + dz * dz > 30) continue;
      this.pop(c, true);
    }
  }
  save() { return [...this.burst]; }
  load(ids) { for (const id of ids || []) { const c = this.list.find((x) => x.id === id); if (c) this.pop(c, false, true); } }
}
