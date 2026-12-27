// Personagem realista: modelo 3D com esqueleto (soldado de armadura) dirigido pela animação procedural do jogo.
// O "boneco" procedural continua calculando todas as poses (andar, mirar, rolar, mortal, deslizar, falar...)
// e cada osso do modelo copia a rotação da articulação correspondente.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// o .glb fica no repositório; a versão .json (o mesmo arquivo em base64) serve para hospedagens que não entregam .glb
const URLS = ['models/soldado.glb', 'models/soldado.json'];
let pending = null;
const SNAP = ['Head', 'Spine2', 'Hips', 'LeftShoulder', 'RightShoulder', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'];
export function loadSoldier() {
  if (pending) return pending;
  const loader = new GLTFLoader();
  pending = (async () => {
    for (const url of URLS) {
      try {
        if (url.endsWith('.json')) {
          const r = await fetch(url); if (!r.ok) continue; const j = await r.json();
          const bin = atob(j.glb); const buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
          const g = await loader.parseAsync(buf.buffer, ''); if (g?.scene) return g;
        } else { const g = await loader.loadAsync(url); if (g?.scene) return g; }
      } catch (e) { /* tenta o próximo */ }
    }
    return null;
  })();
  return pending;
}

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _m = new THREE.Matrix4(), _s = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0);

// h: boneco procedural (buildHuman). Retorna o controlador ou null.
export function attachSkin(h, gltf, o = {}) {
  const scene = gltf.scene;
  const bones = {}; let meshes = [];
  scene.traverse((n) => {
    if (n.isBone) bones[n.name.replace('mixamorig:', '').replace('mixamorig', '')] = n;
    if (n.isMesh || n.isSkinnedMesh) { meshes.push(n); n.castShadow = true; n.receiveShadow = true; n.frustumCulled = false; }
  });
  if (!bones.Hips || !bones.LeftArm || !bones.LeftUpLeg) return null;
  // escala: quadril na mesma altura do boneco (0.95 m)
  const holder = new THREE.Group(); holder.add(scene); h.root.add(holder);
  holder.rotation.y = Math.PI; // o modelo vem olhando para -Z; o boneco olha para +Z
  holder.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(h.root.matrixWorld).invert();
  const rs = (n) => _m.multiplyMatrices(rootInv, n.matrixWorld); // matriz no espaço do personagem
  const hipY = new THREE.Vector3().setFromMatrixPosition(rs(bones.Hips)).y;
  const scale = (o.hipHeight || 0.95) / hipY; holder.scale.setScalar(scale);
  holder.updateMatrixWorld(true); rootInv.copy(h.root.matrixWorld).invert();
  // pose de repouso de cada osso no espaço do personagem (para prender peças extras de armadura)
  const restM = {}; for (const k in bones) restM[k] = rs(bones[k]).clone();
  const restP = (k) => new THREE.Vector3().setFromMatrixPosition(restM[k]);
  let parts = [];
  // materiais: placas pintadas de verde-oliva (a textura original é bege), metal levemente brilhante
  const recolored = new Map();
  for (const m of meshes) {
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mt of mats) {
      if (!mt) continue;
      const visor = /visor/i.test(m.name) || /visor/i.test(mt.name);
      let t = null; if (mt.map) { t = recolored.get(mt.map); if (t === undefined) { t = recolorTexture(mt.map, [1, 1, 1]); recolored.set(mt.map, t); } }
      if (t) mt.map = t.map;
      if (visor) { mt.roughness = 0.12; mt.metalness = 0.85; mt.envMapIntensity = 1.4; mt.needsUpdate = true; continue; }
      mt.vertexColors = true;
      if (t && (o.quality ?? 2) >= 1) {
        // placas pintadas com verniz (brilho nas bordas), traje de tecido fosco por baixo, metal gasto nos arranhões
        const pm = new THREE.MeshPhysicalMaterial({ map: t.map, normalMap: mt.normalMap, normalScale: new THREE.Vector2(1.15, 1.15), roughnessMap: t.orm, metalnessMap: t.orm, roughness: 1, metalness: 1,
          clearcoat: 0.55, clearcoatMap: t.orm, clearcoatRoughness: 0.32, envMapIntensity: 1.1, color: mt.color.clone(), vertexColors: true });
        // realismo: poeira e lama nas botas e pernas, sujeira nas dobras, desgaste fino que varia o brilho
        m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
        pm.sheen = 0.25; pm.sheenRoughness = 0.8; pm.sheenColor = new THREE.Color(0.35, 0.34, 0.3);
        pm.onBeforeCompile = (sh) => {
          sh.uniforms.uY0 = { value: bb.min.y }; sh.uniforms.uY1 = { value: bb.max.y }; sh.uniforms.uSz = { value: Math.max(1e-3, bb.max.y - bb.min.y) };
          sh.vertexShader = 'varying vec3 vOP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vOP = position;');
          sh.fragmentShader = 'varying vec3 vOP;\nuniform float uY0; uniform float uY1; uniform float uSz;\n'
            + 'float hh(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }\n'
            + 'float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(hh(i), hh(i+vec3(1,0,0)), f.x), mix(hh(i+vec3(0,1,0)), hh(i+vec3(1,1,0)), f.x), f.y), mix(mix(hh(i+vec3(0,0,1)), hh(i+vec3(1,0,1)), f.x), mix(hh(i+vec3(0,1,1)), hh(i+vec3(1,1,1)), f.x), f.y), f.z); }\n'
            + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 q = vOP / uSz; float y = (vOP.y - uY0) / uSz;
    float n1 = vn(q * 9.0), n2 = vn(q * 38.0), n3 = vn(q * 3.0);
    float mud = (1.0 - smoothstep(0.02, 0.32, y + (n1 - 0.5) * 0.12)) * (0.55 + 0.45 * n2);   // lama nas botas e canelas
    float dust = smoothstep(0.45, 0.85, n3 * 0.7 + n2 * 0.3) * 0.35;                           // manchas de poeira pelo corpo
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.25, 0.19), mud * 0.7);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.58, 0.50) * (0.9 + 0.2 * n2), dust * 0.45);
    diffuseColor.rgb *= 0.9 + 0.12 * n2; }`)
              .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  { vec3 q = vOP / uSz; float y = (vOP.y - uY0) / uSz; roughnessFactor = clamp(roughnessFactor + (vn(q * 38.0) - 0.5) * 0.18 + (1.0 - smoothstep(0.02, 0.3, y)) * 0.25, 0.05, 1.0); }`)
              .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { // relevo fino de tecido e de pintura gasta (bump procedural), e bordas das placas com desgaste
    vec3 q = vOP / uSz; float fd = clamp(1.0 - length(fwidth(q * 70.0)) * 1.6, 0.0, 1.0); float b = vn(q * 70.0) * fd;
    vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float bx = dFdx(b), by = dFdy(b);
    vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
    vec3 grad = sign(det) * (bx * r1 + by * r2); normal = normalize(abs(det) * normal - grad * 0.12); }`)
              .replace('#include <lights_physical_fragment>', `{ // cavidades mais escuras (sujeira acumulada) e quinas com tinta gasta
    float cv = clamp(length(fwidth(normalize(vNormal))) * 2.0 - 0.1, 0.0, 1.0);
    vec3 q = vOP / uSz; float n = vn(q * 60.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.7, cv * (0.3 + 0.3 * n)); }
#include <lights_physical_fragment>`);
        };
        pm.customProgramCacheKey = () => 'soldierGrime';
        if (Array.isArray(m.material)) m.material[mats.indexOf(mt)] = pm; else m.material = pm;
        mt.dispose();
      } else { mt.roughness = 0.62; mt.metalness = 0.28; mt.envMapIntensity = 1.0; mt.needsUpdate = true; }
    }
  }
  // tinta: refaz a lista de materiais
  const allMats = () => meshes.flatMap((m) => (Array.isArray(m.material) ? m.material : [m.material])).filter(Boolean);
  const wq = (n) => { rs(n).decompose(_v, _q, _s); return _q.clone(); };
  const wp = (n) => new THREE.Vector3().setFromMatrixPosition(rs(n));
  // mapeamento osso → articulação do boneco (peso para misturar com a articulação anterior)
  const J = { hips: h.hips, torso: h.torso, head: h.head, shL: h.shL, elL: h.elL, shR: h.shR, elR: h.elR, thL: h.thL, knL: h.knL, ftL: h.ftL, thR: h.thR, knR: h.knR, ftR: h.ftR };
  const MAP = [
    ['Hips', 'hips'], ['Spine', 'hips', 'torso', 0.35], ['Spine1', 'hips', 'torso', 0.7], ['Spine2', 'torso'], ['Neck', 'torso', 'head', 0.5], ['Head', 'head'],
    ['LeftArm', 'shL', null, 0, true], ['LeftForeArm', 'elL', null, 0, true], ['LeftHand', 'elL', null, 0, true],
    ['RightArm', 'shR', null, 0, true], ['RightForeArm', 'elR', null, 0, true], ['RightHand', 'elR', null, 0, true],
    ['LeftUpLeg', 'thL'], ['LeftLeg', 'knL'], ['LeftFoot', 'ftL'], ['RightUpLeg', 'thR'], ['RightLeg', 'knR'], ['RightFoot', 'ftR'],
  ];
  const child = (b) => b.children.find((c) => c.isBone);
  const rec = new Map();
  for (const [bn, ja, jb, w, armDown] of MAP) {
    const b = bones[bn]; if (!b) continue;
    let Qrest = wq(b);
    if (armDown) { // modelo em T: braços abertos → no boneco os braços ficam caídos ao lado do corpo
      const c = /Hand$/.test(bn) ? bones[bn + 'Middle1'] || child(b) : child(b); if (c) { const d = wp(c).sub(wp(b)).normalize(); _q2.setFromUnitVectors(d, DOWN); Qrest = _q2.clone().multiply(Qrest); }
    }
    rec.set(b, { a: J[ja], b: jb ? J[jb] : null, w: w || 0, Qrest });
  }
  // dedos: guardam a rotação original para poder fechar a mão
  const fingers = [];
  for (const side of ['Left', 'Right']) for (const f of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) for (let k = 1; k <= 3; k++) {
    const b = bones[side + 'Hand' + f + k]; if (b) fingers.push({ b, q0: b.quaternion.clone(), side: side === 'Left' ? 1 : -1, thumb: f === 'Thumb', k });
  }
  const hipsBind = wp(bones.Hips);
  const hipsParent = bones.Hips.parent; const parentRS = rs(hipsParent).clone(); const parentInv = parentRS.clone().invert();
  const parentQ = new THREE.Quaternion(); parentRS.decompose(_v, parentQ, _s);
  // ordem de cima para baixo
  const order = []; bones.Hips.traverse((n) => { if (n.isBone) order.push(n); });
  const bindLocal = new Map(order.map((b) => [b, b.quaternion.clone()]));
  // meshes do boneco procedural ficam invisíveis (a arma e o paraquedas continuam)
  const hideProc = () => {
    const walk = (n) => { if (n === h.gunMount) return; if (n.isMesh) n.visible = false; for (const c of n.children) walk(c); };
    walk(h.hips);
  };
  hideProc();
  // animações gravadas de pessoas reais (parado, andando, correndo) para as pernas e o corpo
  const mixer = new THREE.AnimationMixer(scene); const acts = {};
  for (const clip of gltf.animations || []) {
    const k = clip.name.toLowerCase(); if (!['idle', 'walk', 'run'].includes(k)) continue;
    const a = mixer.clipAction(clip); a.play(); a.setEffectiveWeight(k === 'idle' ? 1 : 0); acts[k] = a;
  }
  const hasMocap = !!(acts.idle && acts.walk && acts.run);
  const LOWER = new Set(['Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase', 'LeftToe_End', 'RightToe_End']);
  const SPINE = new Set(['Spine', 'Spine1', 'Spine2', 'Neck', 'Head']);
  const nameOf = new Map(Object.entries(bones).map(([k, b]) => [b, k]));
  const mocapQ = new Map(order.map((b) => [b, new THREE.Quaternion()])); const mocapHips = new THREE.Vector3();
  const procHips = new THREE.Vector3();
  const st = { wLow: 0, wUp: 0, wSpine: 0 };
  const jq = new Map(); const tmpA = new THREE.Quaternion(), tmpB = new THREE.Quaternion();
  const rootQinv = new THREE.Quaternion();
  // regiões da armadura (capacete x corpo) e altura de cada vértice, para pintar e para a troca animada
  const headIdx = new Set(); const skel = meshes.find((m) => m.isSkinnedMesh)?.skeleton;
  const legIdx = new Set();
  if (skel) skel.bones.forEach((b, i) => { if (/Head|HeadTop/.test(b.name)) headIdx.add(i); if (/UpLeg|Leg$|Foot|Toe|Hips$/.test(b.name)) legIdx.add(i); });
  const paint = [];
  for (const m of meshes) {
    if (/visor/i.test(m.name) || !m.geometry?.attributes?.position) continue;
    const g = m.geometry; const P = g.attributes.position; const n = P.count;
    const si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    let y0 = Infinity, y1 = -Infinity; for (let i = 0; i < n; i++) { const y = P.getY(i); if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const helm = new Float32Array(n), hgt = new Float32Array(n), leg = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      hgt[i] = (P.getY(i) - y0) / Math.max(1e-6, y1 - y0);
      if (si && sw) { let w = 0, wl = 0; for (let k = 0; k < 4; k++) { const bi = si.getComponent(i, k), ww = sw.getComponent(i, k); if (headIdx.has(bi)) w += ww; if (legIdx.has(bi)) wl += ww; } helm[i] = Math.min(1, w * 1.15); leg[i] = Math.min(1 - helm[i], Math.max(0, (wl - 0.35) / 0.4)); }
    }
    const col = new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3); g.setAttribute('color', col);
    paint.push({ col, helm, hgt, leg, n });
  }
  const lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); // a cor da peça (como aparece na tela) vira fator linear sobre a placa neutra
  const vc = (c) => [Math.min(2, lin(Math.min(1, c[0])) / 0.8), Math.min(2, lin(Math.min(1, c[1])) / 0.8), Math.min(2, lin(Math.min(1, c[2])) / 0.8)];
  let curBody = vc([0.6, 0.68, 0.46]), curHead = curBody, curLegs = curBody;
  const writeColors = (fb, fh, tb, th, prog, fl = fb, tl = tb) => {
    for (const pt of paint) {
      const a = pt.col.array;
      for (let i = 0; i < pt.n; i++) {
        const w = pt.helm[i]; const wl = pt.leg[i]; const h = pt.hgt[i];
        // de baixo para cima: a parte abaixo da "linha" já está com a armadura nova
        const k = prog >= 1 ? 1 : prog <= 0 ? 0 : Math.max(0, Math.min(1, (prog * 1.2 - h) / 0.08 + 0.5));
        const edge = prog > 0 && prog < 1 ? Math.max(0, 1 - Math.abs(prog * 1.2 - h) / 0.035) : 0;
        for (let c = 0; c < 3; c++) {
          const from = fb[c] + (fh[c] - fb[c]) * w + (fl[c] - fb[c]) * wl, to = tb[c] + (th[c] - tb[c]) * w + (tl[c] - tb[c]) * wl;
          a[i * 3 + c] = from + (to - from) * k + edge * (c === 2 ? 0.9 : 1.3);
        }
      }
      pt.col.needsUpdate = true;
    }
  };
  writeColors(curBody, curHead, curBody, curHead, 1);
  // IK de dois ossos (ombro-cotovelo-mão) até um ponto no mundo; o cotovelo aponta para baixo e para fora
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _t = new THREE.Vector3(), _pole = new THREE.Vector3(), _ax = new THREE.Vector3(), _qw = new THREE.Quaternion(), _qp = new THREE.Quaternion(), _qd = new THREE.Quaternion();
  const rotW = (bone, axis, ang) => { if (!ang || !isFinite(ang)) return; bone.parent.getWorldQuaternion(_qp); bone.getWorldQuaternion(_qw); _qd.setFromAxisAngle(axis, ang); _qw.premultiply(_qd); bone.quaternion.copy(_qp.invert().multiply(_qw)); bone.updateMatrixWorld(true); };
  const ang = (u, v) => Math.acos(Math.max(-1, Math.min(1, u.dot(v))));
  function armIK(nA, nB, nC, target, side) {
    const A = bones[nA], B = bones[nB], C = bones[nC]; if (!A || !B || !C) return;
    A.updateMatrixWorld(true);
    A.getWorldPosition(_a); B.getWorldPosition(_b); C.getWorldPosition(_c); _t.copy(target);
    const lab = _b.distanceTo(_a), lcb = _c.distanceTo(_b); const lat = Math.max(0.01, Math.min(lab + lcb - 0.002, _t.distanceTo(_a)));
    const ac = _c.clone().sub(_a).normalize(), ab = _b.clone().sub(_a).normalize(), ba = _a.clone().sub(_b).normalize(), bc = _c.clone().sub(_b).normalize(), at = _t.clone().sub(_a).normalize();
    const ac_ab0 = ang(ac, ab), ba_bc0 = ang(ba, bc), ac_at0 = ang(ac, at);
    const ac_ab1 = Math.acos(Math.max(-1, Math.min(1, (lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat))));
    const ba_bc1 = Math.acos(Math.max(-1, Math.min(1, (lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb))));
    // dobra no plano que contém o cotovelo atual (puxado um pouco para baixo e para fora)
    h.root.getWorldQuaternion(_qp); _pole.set(side * 0.6, -1, -0.2).applyQuaternion(_qp).normalize();
    const bend = _b.clone().sub(_a).normalize().add(_pole.multiplyScalar(0.6));
    _ax.crossVectors(ac, bend); if (_ax.lengthSq() < 1e-8) return; _ax.normalize();
    rotW(A, _ax, ac_ab1 - ac_ab0);
    rotW(B, _ax, ba_bc1 - ba_bc0);
    A.getWorldPosition(_a); C.getWorldPosition(_c); const ac2 = _c.clone().sub(_a).normalize(); const at2 = _t.clone().sub(_a).normalize();
    const ax2 = new THREE.Vector3().crossVectors(ac2, at2); if (ax2.lengthSq() > 1e-10) rotW(A, ax2.normalize(), ang(ac2, at2));
  }
  const ctl = {
    holder, bones, meshes, scale,
    // pinta a armadura: body/head = cor das placas; prog (0..1) = troca animada em andamento
    setArmor(body, head, prog = 1, legs) {
      const tb = vc(body), th = vc(head || body), tl = vc(legs || body);
      writeColors(curBody, curHead, tb, th, prog, curLegs, tl);
      if (prog >= 1) { curBody = tb; curHead = th; curLegs = tl; }
      // tinta clara (branca) brilha menos como metal e mais como tinta
      const lum = (tb[0] + tb[1] + tb[2]) / 3; const met = lum > 0.95 ? 0.35 : lum > 0.6 ? 0.7 : 1;
      if (prog >= 0.5) for (const mt of allMats()) if (mt.metalnessMap) mt.metalness = met;
    },
    // troca em 2 partes: 1) as placas que mudaram saem e aparece o traje escuro do corpo; 2) a peça nova cobre o corpo de novo
    setArmorSwap(body, head, legs, changed, t) {
      const tb = vc(body), th = vc(head || body), tl = vc(legs || body);
      const SUIT = [0.035, 0.036, 0.04];
      const ab = changed.b ? SUIT : curBody, ah = changed.h ? SUIT : (changed.b ? curHead : curHead), al = changed.l ? SUIT : curLegs;
      if (t < 0.5) writeColors(curBody, curHead, ab, ah, Math.min(1, t / 0.42), curLegs, al);
      else writeColors(ab, ah, tb, th, Math.min(1, Math.max(0, (t - 0.55) / 0.4)), al, tl);
      if (t >= 1) { curBody = tb; curHead = th; curLegs = tl; }
      const lum = (tb[0] + tb[1] + tb[2]) / 3; const met = lum > 0.95 ? 0.35 : lum > 0.6 ? 0.7 : 1;
      if (t >= 0.75) for (const mt of allMats()) if (mt.metalnessMap) mt.metalness = met;
    },
    grip: 0, // 0 mão aberta, 1 fechada (segurando arma / soco)
    refreshHidden: hideProc,
    // peças extras (ombreiras, capacete maior, lanterna...): cada uma presa a um osso, posicionada no espaço do personagem
    setParts(list) {
      for (const p of parts) p.parent?.remove(p); parts = [];
      for (const it of list || []) {
        const b = bones[it.bone]; if (!b || !restM[it.bone]) continue;
        const base = it.mid ? restP(it.mid[0]).lerp(restP(it.mid[1]), it.mid[2]) : restP(it.at || it.bone);
        const pos = base.add(new THREE.Vector3(...(it.off || [0, 0, 0])));
        const q = new THREE.Quaternion();
        if (it.align) { const d = restP(it.align[1]).sub(restP(it.align[0])).normalize(); q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); }
        if (it.rot) q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...it.rot)));
        const want = new THREE.Matrix4().compose(pos, q, new THREE.Vector3(1, 1, 1));
        const local = new THREE.Matrix4().copy(restM[it.bone]).invert().multiply(want);
        const g = new THREE.Group(); local.decompose(g.position, g.quaternion, g.scale); g.add(it.obj); b.add(g); parts.push(g);
      }
      return parts;
    },

    tint() { /* a cor agora vem de setArmor */ },
    // loco: { on: só locomoção comum, speed, back: andando de costas, upper: braços livres, dt }
    update(loco = {}) {
      const dt = Math.min(0.05, loco.dt || 0.016);
      const ex = (k) => 1 - Math.exp(-k * dt);
      const on = hasMocap && loco.on;
      st.wLow += ((on ? 1 : 0) - st.wLow) * ex(9);
      st.wUp += ((on && loco.upper ? 1 : 0) - st.wUp) * ex(7);
      st.wSpine += ((on ? (loco.upper ? 1 : 0.0) : 0) - st.wSpine) * ex(7);
      if (hasMocap && st.wLow > 0.002) {
        const sp = loco.speed || 0;
        st.wRun = (st.wRun || 0) + ((loco.run ? Math.min(1, Math.max(0, (sp - 3) / 2)) : 0) - (st.wRun || 0)) * ex(6);
        const wRun = st.wRun, wMove = Math.min(1, sp / 0.9);
        acts.idle.setEffectiveWeight(1 - wMove); acts.walk.setEffectiveWeight(wMove * (1 - wRun)); acts.run.setEffectiveWeight(wMove * wRun);
        const dir = loco.back ? -1 : 1;
        acts.walk.setEffectiveTimeScale(dir * Math.min(2.5, Math.max(0.6, sp / 1.6)) * (loco.tired ? 0.9 : 1));
        acts.run.setEffectiveTimeScale(dir * Math.min(1.85, Math.max(0.8, sp / 3.9)));
        mixer.update(dt);
        for (const b of order) mocapQ.get(b).copy(b.quaternion);
        mocapHips.copy(bones.Hips.position);
      }
      h.root.updateMatrixWorld(true);
      rootQinv.copy(h.root.getWorldQuaternion(tmpA)).invert();
      jq.clear();
      const jw = (j) => { let q = jq.get(j); if (!q) { q = j.getWorldQuaternion(new THREE.Quaternion()).premultiply(rootQinv); jq.set(j, q); } return q; };
      const world = new Map();
      const useMoc = hasMocap && st.wLow > 0.002;
      for (const b of order) {
        const r = rec.get(b); const pw = b === bones.Hips ? parentQ : world.get(b.parent) || parentQ;
        // pose do boneco: orientação absoluta (o osso fica onde o boneco manda, mesmo que o pai venha da gravação)
        if (r) { tmpB.copy(jw(r.a)); if (r.b) tmpB.slerp(jw(r.b), r.w); b.quaternion.copy(pw).invert().multiply(tmpB.multiply(r.Qrest)); }
        else b.quaternion.copy(bindLocal.get(b));
        if (useMoc) {
          const nm = nameOf.get(b) || ''; const wb = LOWER.has(nm) ? st.wLow : SPINE.has(nm) ? st.wSpine * (nm === 'Head' ? 0.6 : 1) : st.wUp;
          if (wb > 0.002) b.quaternion.slerp(mocapQ.get(b), wb);
        }
        world.set(b, pw.clone().multiply(b.quaternion));
      }
      // posição do quadril (acompanha agachar, pular, rolar, mortal)
      h.hips.getWorldPosition(_v).applyMatrix4(rootInv.copy(h.root.matrixWorld).invert());
      _v2.copy(_v).sub(new THREE.Vector3(0, 0.95, 0)).add(hipsBind);
      const hipsRoot = _v2.clone();
      procHips.copy(_v2.applyMatrix4(parentInv));
      bones.Hips.position.copy(procHips); if (useMoc) bones.Hips.position.lerp(mocapHips, st.wLow);
      // rolando: encosta o corpo no chão (nem afunda, nem flutua)
      if (loco.snap) {
        h.root.updateMatrixWorld(true); rootInv.copy(h.root.matrixWorld).invert();
        let mn = 1e9;
        for (const nm of SNAP) { const b = bones[nm]; if (!b) continue; b.getWorldPosition(_v).applyMatrix4(rootInv); mn = Math.min(mn, _v.y - (nm === 'Head' ? 0.12 : 0.08)); }
        if (mn < 1e8) { hipsRoot.y += Math.max(-0.6, Math.min(0.6, -mn)); bones.Hips.position.copy(hipsRoot.applyMatrix4(parentInv)); }
      }
      // pés nunca entram no chão (aterrissar, agachar, deslizar, pegar do chão)
      else if (loco.lift) {
        h.root.updateMatrixWorld(true); rootInv.copy(h.root.matrixWorld).invert();
        let mn = 1e9;
        for (const nm of ['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase']) { const b = bones[nm]; if (!b) continue; b.getWorldPosition(_v).applyMatrix4(rootInv); mn = Math.min(mn, _v.y - (nm.includes('Toe') ? 0.03 : 0.07)); }
        if (mn < 0 && mn > -0.6) { hipsRoot.y -= mn; bones.Hips.position.copy(hipsRoot.applyMatrix4(parentInv)); }
      }
      // mãos presas na arma: IK de dois ossos no braço do modelo (o boneco tem braços de tamanho diferente)
      if (loco.gripR) { armIK('RightArm', 'RightForeArm', 'RightHand', loco.gripR, -1); }
      if (loco.gripL) { armIK('LeftArm', 'LeftForeArm', 'LeftHand', loco.gripL, 1); }
      // dedos
      const g = this.grip;
      for (const f of fingers) {
        const ang = g * (f.thumb ? 0.45 : 0.75 + f.k * 0.12);
        _q.setFromAxisAngle(f.thumb ? _v.set(0, 0, f.side) : _v.set(0, 0, f.side), ang);
        f.b.quaternion.copy(f.q0).multiply(_q);
      }
    },
  };
  return ctl;
}

// Troca o bege das placas por verde-oliva, mantendo sombras, arranhões e as partes escuras
function recolorTexture(tex, col = [0.6, 0.68, 0.46]) {
  const img = tex.image; if (!img || !img.width) return null;
  try {
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
    const d = cx.getImageData(0, 0, cv.width, cv.height); const a = d.data;
    // mapa de material: R = verniz (placas), G = aspereza, B = metal
    const ov = document.createElement('canvas'); ov.width = cv.width; ov.height = cv.height; const ox = ov.getContext('2d'); const od = ox.createImageData(cv.width, cv.height); const q = od.data;
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255; const lum0 = 0.3 * r + 0.59 * g + 0.11 * b;
      const warm = r - b; const plate = warm >= 0.08 && r >= 0.22 && g >= r * 0.55; const red = r > 0.3 && g < r * 0.55;
      const t = plate ? Math.min(1, (warm - 0.08) / 0.14) : 0;
      if (plate) { const lum = Math.min(0.95, lum0 * 1.45); a[i] = 255 * (r + (lum * col[0] - r) * t); a[i + 1] = 255 * (g + (lum * col[1] - g) * t); a[i + 2] = 255 * (b + (lum * col[2] - b) * t); }
      // partes escuras: tecido e borracha (fosco, sem metal); placas: pintura acetinada; arranhões claros: metal exposto
      const scratch = plate && lum0 > 0.78 ? Math.min(1, (lum0 - 0.78) / 0.15) : 0;
      const rough = plate ? 0.5 - scratch * 0.18 : red ? 0.45 : lum0 < 0.16 ? 0.8 : 0.66;
      const metal = plate ? 0.18 + scratch * 0.6 : lum0 < 0.16 ? 0.05 : 0.35;
      q[i] = 255 * (plate ? t * (1 - scratch) : red ? 0.8 : 0.0); q[i + 1] = 255 * rough; q[i + 2] = 255 * metal; q[i + 3] = 255;
    }
    cx.putImageData(d, 0, 0); ox.putImageData(od, 0, 0);
    const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.flipY = tex.flipY; t.colorSpace = srgb ? tex.colorSpace : THREE.NoColorSpace; t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.anisotropy = 8; t.needsUpdate = true; return t; };
    return { map: mk(cv, true), orm: mk(ov, false) };
  } catch (e) { return null; }
}
