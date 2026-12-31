// Personagem realista: modelo 3D com esqueleto (soldado de armadura) dirigido pela animação procedural do jogo.
// O "boneco" procedural continua calculando todas as poses (andar, mirar, rolar, mortal, deslizar, falar...)
// e cada osso do modelo copia a rotação da articulação correspondente.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { armorUniforms, patchBody, partMats, curvatureOf } from './armormat.js';
import { armorLook } from './armorlook.js';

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
  const U = armorUniforms(); let PM = null; const visorMats = [];
  // amigo da sala online: usa as mesmas imagens e a mesma malha do seu soldado (só a cor é dele), para não gastar memória
  if (o.mate) for (const m of meshes) { const g0 = m.geometry, g = new THREE.BufferGeometry(); for (const k in g0.attributes) if (k !== 'color' && k !== 'aReg') g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); g.boundingSphere = g0.boundingSphere; g.boundingBox = g0.boundingBox; m.geometry = g; m.material = /visor/i.test(m.name) ? o.mate.visor : o.mate.body; }
  // materiais: placas pintadas (a textura original é bege), metal levemente brilhante
  const recolored = new Map();
  if (!o.mate) for (const m of meshes) {
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mt of mats) {
      if (!mt) continue;
      const visor = /visor/i.test(m.name) || /visor/i.test(mt.name);
      let t = null; if (mt.map) { t = recolored.get(mt.map); if (t === undefined) { t = recolorTexture(mt.map, [1, 1, 1], mt.normalMap); recolored.set(mt.map, t); } }
      if (t) mt.map = t.map;
      if (visor) { visorMats.push(mt); mt.roughness = 0.12; mt.metalness = 0.85; mt.envMapIntensity = 1.4; mt.needsUpdate = true; continue; }
      mt.vertexColors = true;
      if (t && (o.quality ?? 2) >= 1) {
        // placas pintadas com verniz, painéis e parafusos; tecido trançado, tiras de couro e fivelas com a cor delas; metal nas quinas gastas
        const pm = new THREE.MeshPhysicalMaterial({ map: t.map, normalMap: mt.normalMap, normalScale: new THREE.Vector2(1.25, 1.25), roughnessMap: t.orm, metalnessMap: t.orm, roughness: 1, metalness: 1,
          clearcoat: 0.45, clearcoatMap: t.orm, clearcoatRoughness: 0.32, envMapIntensity: 1.1, color: mt.color.clone(), vertexColors: true });
        patchBody(pm, U);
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
    if (o.mate) { const z = o.mate.paint[paint.length]; const col = new THREE.Float32BufferAttribute(new Float32Array(z.n * 3).fill(1), 3); g.setAttribute('color', col); paint.push({ ...z, col }); continue; }
    const si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    let y0 = Infinity, y1 = -Infinity; for (let i = 0; i < n; i++) { const y = P.getY(i); if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const helm = new Float32Array(n), hgt = new Float32Array(n), leg = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      hgt[i] = (P.getY(i) - y0) / Math.max(1e-6, y1 - y0);
      if (si && sw) { let w = 0, wl = 0; for (let k = 0; k < 4; k++) { const bi = si.getComponent(i, k), ww = sw.getComponent(i, k); if (headIdx.has(bi)) w += ww; if (legIdx.has(bi)) wl += ww; } helm[i] = Math.min(1, w * 1.15); leg[i] = Math.min(1 - helm[i], Math.max(0, (wl - 0.35) / 0.4)); }
    }
    const col = new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3); g.setAttribute('color', col);
    const reg = new Float32Array(n * 2), zone = new Uint8Array(n), uv = g.attributes.uv;
    for (let i = 0; i < n; i++) { reg[i * 2] = helm[i]; reg[i * 2 + 1] = leg[i]; zone[i] = uv ? zoneOf(uv.getX(i), uv.getY(i), Math.abs(P.getX(i)), P.getZ(i)) : 0; }
    g.setAttribute('aReg', new THREE.BufferAttribute(reg, 2));
    paint.push({ col, helm, hgt, leg, zone, n });
  }
  const lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); // a cor da peça (como aparece na tela) vira fator linear sobre a placa neutra
  const vc = (c) => [Math.min(2, lin(Math.min(1, c[0])) / 0.8), Math.min(2, lin(Math.min(1, c[1])) / 0.8), Math.min(2, lin(Math.min(1, c[2])) / 0.8)];
  // cada região (peitoral, capacete, calça) tem a cor principal (a), a segunda cor (b) e as zonas que usam a segunda cor (z)
  const pal = (c, look) => ({ a: vc(c), b: vc(look.t2 || c.map((v) => v * 0.7)), z: look.zones || 0 });
  const SUITC = { a: [0.035, 0.036, 0.04], b: [0.03, 0.03, 0.034], z: 0 };
  const L0 = armorLook(null); let cur = { B: pal([0.6, 0.68, 0.46], L0), H: pal([0.6, 0.68, 0.46], L0), L: pal([0.6, 0.68, 0.46], L0) };
  const pick = (p, z) => (z && (p.z >> (z - 1)) & 1 ? p.b : p.a);
  const writeColors = (from, to, prog) => {
    for (const pt of paint) {
      const a = pt.col.array;
      for (let i = 0; i < pt.n; i++) {
        const w = pt.helm[i], wl = pt.leg[i], h = pt.hgt[i], z = pt.zone[i];
        // de baixo para cima: a parte abaixo da "linha" já está com a armadura nova
        const k = prog >= 1 ? 1 : prog <= 0 ? 0 : Math.max(0, Math.min(1, (prog * 1.2 - h) / 0.08 + 0.5));
        const edge = prog > 0 && prog < 1 ? Math.max(0, 1 - Math.abs(prog * 1.2 - h) / 0.035) : 0;
        const fB = pick(from.B, z), fH = pick(from.H, z), fL = pick(from.L, z), tB = pick(to.B, z), tH = pick(to.H, z), tL = pick(to.L, z);
        for (let c = 0; c < 3; c++) {
          const f = fB[c] + (fH[c] - fB[c]) * w + (fL[c] - fB[c]) * wl, t = tB[c] + (tH[c] - tB[c]) * w + (tL[c] - tB[c]) * wl;
          a[i * 3 + c] = f + (t - f) * k + edge * (c === 2 ? 0.9 : 1.3);
        }
      }
      pt.col.needsUpdate = true;
    }
  };
  // cor do traje, das listras, camuflagem e desgaste de cada região
  const setLook = (ids) => {
    [ids.body, ids.head || ids.body, ids.legs || null].forEach((id, k) => { const L = armorLook(id);
      U.uAcc.value[k].setRGB(...L.accent, THREE.SRGBColorSpace); U.uSuit.value[k].setRGB(...L.suit); U.uC1.value[k].setRGB(...(L.c1 || [0, 0, 0]), THREE.SRGBColorSpace); U.uC2.value[k].setRGB(...(L.c2 || [0, 0, 0]), THREE.SRGBColorSpace); U.uCamo.value.setComponent(k, L.camo || 0); U.uWear.value.setComponent(k, L.wear ?? 1); });
    const H = armorLook(ids.head || ids.body); for (const v of visorMats) { v.emissive?.setRGB(...(H.visor || [0.02, 0.05, 0.06])); v.emissiveIntensity = 1; }
  };
  writeColors(cur, cur, 1); setLook({});
  // juntas de peças: tudo que é do mesmo material vira uma malha só, presa nos ossos do soldado
  const bodyMesh = meshes.find((m) => m.isSkinnedMesh && !/visor/i.test(m.name)); const boneIdx = new Map(skel ? skel.bones.map((b, i) => [b, i]) : []);
  const toMesh = bodyMesh ? new THREE.Matrix4().copy(rs(bodyMesh)).invert() : null; const slots = {}; // slot → { nodes, geos }
  function buildParts(list) {
    if (!PM) PM = partMats(U, o.quality ?? 2); const by = new Map(), nodes = [];
    for (const it of list || []) {
      const b = bones[it.bone]; if (!b) continue;
      if (it.obj) { // coisa solta (arma guardada): pendurada no osso
        const local = new THREE.Matrix4().copy(restM[it.bone]).invert().multiply(it.m); const g = new THREE.Group(); local.decompose(g.position, g.quaternion, g.scale); g.add(it.obj); b.add(g); nodes.push(g); continue;
      }
      if (!bodyMesh || !toMesh) continue; const bi = boneIdx.get(b), rg = it.region === 'head' ? [1, 0] : it.region === 'legs' ? [0, 1] : [0, 0];
      for (const q of it.ps) {
        const mat = typeof q.m === 'string' ? PM[q.m] : q.m; if (!mat) continue; const g = q.g.index ? q.g.toNonIndexed() : q.g.clone(); if (q.mx) g.applyMatrix4(q.mx); if (q.mx && q.mx.determinant() < 0) flip(g);
        const n = g.attributes.position.count; if (q.m !== 'decal' && !q.keepUV) boxUV(g, PM.uvk[q.m] || 4); g.applyMatrix4(toMesh);
        const c = q.c || [1, 1, 1], col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), ar = new Float32Array(n * 2);
        for (let i = 0; i < n; i++) { col.set(c, i * 3); si[i * 4] = bi; sw[i * 4] = 1; ar.set(rg, i * 2); }
        for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
        g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setAttribute('aReg', new THREE.BufferAttribute(ar, 2)); g.morphAttributes = {};
        if (!by.has(mat)) by.set(mat, []); by.get(mat).push(g);
      }
    }
    for (const [mat, gs] of by) { const g = mergeGeometries(gs, false); for (const x of gs) x.dispose(); if (!g) continue;
      const m = new THREE.SkinnedMesh(g, mat); m.castShadow = mat !== PM.decal; m.receiveShadow = true; m.frustumCulled = false; bodyMesh.parent.add(m); m.position.copy(bodyMesh.position); m.quaternion.copy(bodyMesh.quaternion); m.scale.copy(bodyMesh.scale); m.bind(skel, bodyMesh.bindMatrix); if (mat === PM.decal) m.renderOrder = 1; nodes.push(m); }
    return nodes;
  }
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
  const palOf = (body, head, legs, ids) => ({ B: pal(body, armorLook(ids.body)), H: pal(head || body, armorLook(ids.head || ids.body)), L: pal(legs || body, armorLook(ids.legs)) });
  // tinta clara (branca) brilha menos como metal e mais como tinta
  const metalOf = (p) => { const tb = p.B.a, lum = (tb[0] + tb[1] + tb[2]) / 3, met = lum > 0.95 ? 0.35 : lum > 0.6 ? 0.7 : 1; for (const mt of allMats()) if (mt.metalnessMap) mt.metalness = met; };
  const ctl = {
    holder, bones, meshes, scale, paint,
    // pinta a armadura: body/head = cor das placas; prog (0..1) = troca animada em andamento
    setArmor(body, head, prog = 1, legs, ids = {}) {
      const to = palOf(body, head, legs, ids); if (prog >= 0.5) setLook(ids);
      writeColors(cur, to, prog); if (prog >= 1) cur = to;
      if (prog >= 0.5) metalOf(to);
    },
    // troca em 2 partes: 1) as placas que mudaram saem e aparece o traje escuro do corpo; 2) a peça nova cobre o corpo de novo
    setArmorSwap(body, head, legs, changed, t, ids = {}) {
      const to = palOf(body, head, legs, ids); const mid = { B: changed.b ? SUITC : cur.B, H: changed.h ? SUITC : cur.H, L: changed.l ? SUITC : cur.L };
      if (t < 0.5) writeColors(cur, mid, Math.min(1, t / 0.42)); else { setLook(ids); writeColors(mid, to, Math.min(1, Math.max(0, (t - 0.55) / 0.4))); }
      if (t >= 1) cur = to; if (t >= 0.75) metalOf(to);
    },
    grip: 0, // 0 mão aberta, 1 fechada (segurando arma / soco)
    refreshHidden: hideProc,
    // peças extras (ombreiras, mochila, bolsos, armas guardadas...): 'slot' separa a armadura das coisas que você carrega
    setParts(list, slot = 'armor') {
      for (const n of slots[slot] || []) { n.parent?.remove(n); if (n.isSkinnedMesh) n.geometry.dispose(); else n.traverse?.((o) => { if (o.isMesh) o.geometry.dispose(); }); }
      return (slots[slot] = buildParts(list));
    },
    partNodes: () => Object.values(slots).flat(),
    restM,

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
      const useMoc = hasMocap && st.wLow > 0.002; const kc = loco.kick, kick = kc && Math.abs(kc.bx.x) + Math.abs(kc.bz.x) + Math.abs(kc.by.x) > 0.004 ? kc : null;
      for (const b of order) {
        const r = rec.get(b); const pw = b === bones.Hips ? parentQ : world.get(b.parent) || parentQ;
        // pose do boneco: orientação absoluta (o osso fica onde o boneco manda, mesmo que o pai venha da gravação)
        if (r) { tmpB.copy(jw(r.a)); if (r.b) tmpB.slerp(jw(r.b), r.w); b.quaternion.copy(pw).invert().multiply(tmpB.multiply(r.Qrest)); }
        else b.quaternion.copy(bindLocal.get(b));
        if (useMoc) {
          const nm = nameOf.get(b) || ''; const wb = LOWER.has(nm) ? st.wLow : SPINE.has(nm) ? st.wSpine * (nm === 'Head' ? 0.6 : 1) : st.wUp;
          if (wb > 0.002) b.quaternion.slerp(mocapQ.get(b), wb);
        }
        // andando de lado: quadril e pernas giram para a direção do passo
        if (b === bones.Hips && useMoc && Math.abs(loco.twist || 0) > 0.02) { const W = pw.clone().multiply(b.quaternion); kickQ.setFromAxisAngle(UPV, loco.twist * st.wLow); b.quaternion.copy(pw).invert().multiply(kickQ.multiply(W)); }
        // pancada: tronco, pescoço e cabeça chicoteiam (a cabeça mais que o tronco)
        const kw = kick ? KICK[nameOf.get(b)] : 0; if (kw) { const W = pw.clone().multiply(b.quaternion); kickE.set(kick.bx.x * kw, kick.by.x * kw, kick.bz.x * kw); kickQ.setFromEuler(kickE); b.quaternion.copy(pw).invert().multiply(kickQ.multiply(W)); }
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

const KICK = { Spine: 0.3, Spine1: 0.55, Spine2: 0.85, Neck: 1.05, Head: 1.45, LeftArm: 0.6, RightArm: 0.6 }, kickE = new THREE.Euler(), kickQ = new THREE.Quaternion(), UPV = new THREE.Vector3(0, 1, 0);
// projeta a textura em metros pela direção de cada face: os detalhes têm o mesmo tamanho em todas as peças
function boxUV(g, k) {
  const P = g.attributes.position, N = g.attributes.normal, n = P.count, uv = new Float32Array(n * 2);
  for (let t = 0; t < n; t += 3) { let x = 0, y = 0, z = 0; for (let i = t; i < t + 3; i++) { x += N.getX(i); y += N.getY(i); z += N.getZ(i); } x = Math.abs(x); y = Math.abs(y); z = Math.abs(z);
    for (let i = t; i < t + 3; i++) { const u = x > y && x > z ? P.getZ(i) : P.getX(i), v = y > x && y > z ? P.getZ(i) : P.getY(i); uv[i * 2] = u * k; uv[i * 2 + 1] = v * k; } }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
function flip(g) { for (const k of ['position', 'normal', 'uv']) { const A = g.attributes[k]; if (!A) continue; const s = A.itemSize, a = A.array; for (let i = 0; i < A.count; i += 3) for (let c = 0; c < s; c++) { const t = a[(i + 1) * s + c]; a[(i + 1) * s + c] = a[(i + 2) * s + c]; a[(i + 2) * s + c] = t; } } }
// pedaços da textura que recebem a segunda cor: 1 ombro, 2 antebraço, 3 barras do ombro, 4 botas, 5 canela, 6 gola, 7 topo do capacete, 8 mãos, 9 costas
const Z = [[1, 0.528, 0.722, 0.675, 0.921], [1, 0.873, 0.453, 0.989, 0.61], [2, 0.448, 0.523, 0.676, 0.704], [3, 0.659, 0.42, 0.887, 0.597], [3, 0.005, 0.689, 0.047, 0.997], [4, 0.364, 0.698, 0.536, 0.994], [5, 0.69, 0.265, 0.779, 0.403], [5, 0.24, 0.916, 0.36, 0.999], [6, 0.413, 0.004, 0.78, 0.095], [6, 0.814, 0.003, 0.992, 0.115], [6, 0.892, 0.668, 0.992, 0.825], [7, 0.002, 0.003, 0.224, 0.173], [8, 0.674, 0.834, 0.814, 0.994], [8, 0.869, 0.835, 0.993, 0.987], [9, 0.832, 0.067, 0.994, 0.417]];
function zoneOf(u, v, ax, z) { // ax = distância do meio (cm), z = altura (cm)
  for (const [k, u0, v0, u1, v1] of Z) { if (u < u0 || u > u1 || v < v0 || v > v1) continue; if (k === 1 && (ax < 18 || ax > 44)) continue; if (k === 2 && ax < 40) continue; if (k === 3 && (ax > 20 || z < 130)) continue; if ((k === 4 || k === 5) && z > 34) continue; if (k === 8 && ax < 62) continue; return k; }
  return 0;
}
// Deixa as placas neutras (a cor vem da armadura) e separa os materiais: placa, tecido, tira de couro, fivela de metal
function recolorTexture(tex, col = [0.6, 0.68, 0.46], normalTex = null) {
  const img = tex.image; if (!img || !img.width) return null;
  try {
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
    const d = cx.getImageData(0, 0, cv.width, cv.height); const a = d.data;
    // mapa de material: R = verniz (placas), G = aspereza, B = metal
    const q = new Uint8Array(cv.width * cv.height * 4); let curv = null; try { if (normalTex?.image?.width) curv = curvatureOf(normalTex.image, cv.width, cv.height); } catch (e) { /* sem curvatura */ }
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255; const lum0 = 0.3 * r + 0.59 * g + 0.11 * b;
      const warm = r - b; const plate = warm >= 0.08 && r >= 0.22 && g >= r * 0.55; const red = r > 0.3 && g < r * 0.55;
      const t = plate ? Math.min(1, (warm - 0.08) / 0.14) : 0;
      if (plate) { const lum = Math.min(0.95, lum0 * 1.45); a[i] = 255 * (r + (lum * col[0] - r) * t); a[i + 1] = 255 * (g + (lum * col[1] - g) * t); a[i + 2] = 255 * (b + (lum * col[2] - b) * t); }
      // tecido verde do traje fica cinza neutro (a cor do traje vem da armadura); fivelas e ferragens azuladas viram metal
      const green = !plate && !red && g > r * 1.04 && g > b * 1.1 && lum0 > 0.12, buckle = !plate && !red && b >= r * 1.05 && lum0 > 0.24;
      if (green) { const v = 255 * Math.min(1, lum0 * 1.15); a[i] = a[i + 1] = a[i + 2] = v; } else if (buckle) { const v = 255 * Math.min(1, lum0 * 1.5); a[i] = v; a[i + 1] = v; a[i + 2] = v * 1.02; }
      // partes escuras: tecido e borracha (fosco, sem metal); placas: pintura acetinada; arranhões claros: metal exposto
      const scratch = plate && lum0 > 0.78 ? Math.min(1, (lum0 - 0.78) / 0.15) : 0;
      const rough = plate ? 0.5 - scratch * 0.18 : red ? 0.45 : buckle ? 0.38 : lum0 < 0.16 ? 0.82 : 0.78;
      const metal = plate ? 0.18 + scratch * 0.6 : buckle ? 0.9 : 0.03;
      q[i] = 255 * (plate ? t * (1 - scratch) : red ? 0.8 : 0.0); q[i + 1] = 255 * rough; q[i + 2] = 255 * metal; q[i + 3] = curv ? curv[i >> 2] : 128;
    }
    cx.putImageData(d, 0, 0); 
    const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.flipY = tex.flipY; t.colorSpace = srgb ? tex.colorSpace : THREE.NoColorSpace; t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.anisotropy = 8; t.needsUpdate = true; return t; };
    const orm = new THREE.DataTexture(q, cv.width, cv.height, THREE.RGBAFormat); orm.flipY = tex.flipY; orm.wrapS = tex.wrapS; orm.wrapT = tex.wrapT; orm.magFilter = THREE.LinearFilter; orm.minFilter = THREE.LinearMipmapLinearFilter; orm.generateMipmaps = true; orm.anisotropy = 8; orm.needsUpdate = true;
    return { map: mk(cv, true), orm };
  } catch (e) { return null; }
}
