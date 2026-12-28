// Memória: depois que uma malha ou uma imagem vai para a placa de vídeo, a cópia que ficou na página não serve mais
// para desenhar. No celular e no tablet o navegador fecha a página que usa memória demais, então as cópias são jogadas fora.
import * as THREE from 'three';

let R = null, gl = null, scene = null, cam = null, rt = null, probe = null;
export function initMem(renderer) {
  R = renderer; gl = renderer.getContext(); scene = new THREE.Scene(); cam = new THREE.Camera(); rt = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  probe = new THREE.MeshBasicMaterial({ colorWrite: false, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
}
function drop() { // chamado pelo three.js logo depois de mandar os dados (o buffer ainda está ligado)
  if (!this.array || !this.array.length) return; const idx = this.isIdx; this.glb = gl.getParameter(idx ? gl.ELEMENT_ARRAY_BUFFER_BINDING : gl.ARRAY_BUFFER_BINDING);
  if (this.glb) { this.len = this.array.length; this.kind = this.array.constructor; this.array = new this.kind(0); }
}
const parts = (g) => { const s = new Set(); for (const k in g.attributes) { const a = g.attributes[k]; s.add(a.isInterleavedBufferAttribute ? a.data : a); } if (g.index) { g.index.isIdx = true; s.add(g.index); } return s; };
// a malha não muda mais: a cópia da página some assim que ela for desenhada (ou enviada por upload)
export function lean(g) {
  if (!g || g.userData.lean || !R) return g; g.userData.lean = true; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();
  for (const a of parts(g)) a.onUpload(drop); return g;
}
// manda já para a placa de vídeo, sem esperar a malha aparecer na tela
export function upload(list) {
  if (!R || !list.length) return; const old = R.getRenderTarget(), ac = R.autoClear, sh = R.shadowMap.enabled, dr = [];
  for (const g of list) { if (!g) continue; dr.push([g, g.drawRange.start, g.drawRange.count]); g.setDrawRange(0, 3); const m = new THREE.Mesh(g, probe); m.frustumCulled = false; m.matrixAutoUpdate = false; scene.add(m); }
  R.shadowMap.enabled = false; R.autoClear = false; R.setRenderTarget(rt); try { R.render(scene, cam); } finally { R.setRenderTarget(old); R.autoClear = ac; R.shadowMap.enabled = sh; scene.clear(); for (const [g, s, c] of dr) g.setDrawRange(s, c); }
}
// traz de volta os dados de uma malha (granada abrindo buraco na parede)
export function restore(g) {
  if (!g.userData.lean) return; for (const a of parts(g)) { if (!a.glb || (a.array && a.array.length)) continue; const arr = new a.kind(a.len);
    gl.bindBuffer(gl.COPY_READ_BUFFER, a.glb); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, arr); gl.bindBuffer(gl.COPY_READ_BUFFER, null); a.array = arr; }
}
// malhas prontas que ficam paradas (placas, montanhas, aeroporto...)
export function leanTree(root) { root.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || !o.geometry || o.geometry.morphAttributes.position) return; for (const k in o.geometry.attributes) { const a = o.geometry.attributes[k]; if ((a.data || a).usage !== THREE.StaticDrawUsage) return; } lean(o.geometry); }); }

// imagens: manda para a placa de vídeo e apaga o desenho que ficou na página
const texOf = (m, out) => { for (const k in m) { const t = m[k]; if (t && t.isTexture) out.add(t); } if (m.uniforms) for (const k in m.uniforms) { const t = m.uniforms[k].value; if (t && t.isTexture) out.add(t); } for (const k in m.userData || {}) { const u = m.userData[k]; if (u && typeof u === 'object') for (const j in u) { const t = u[j] && (u[j].value || u[j]); if (t && t.isTexture) out.add(t); } } };
export function freeTextures(roots, extra = []) {
  if (!R) return 0; const set = new Set(); let n = 0;
  for (const r of roots) r.traverse((o) => { const ms = o.material; if (ms) for (const m of Array.isArray(ms) ? ms : [ms]) texOf(m, set); }); for (const e of extra) { if (!e) continue; if (e.isTexture) set.add(e); else if (e.isMaterial) texOf(e, set); }
  const by = new Map(); for (const t of set) { const c = t.image; if (!(c instanceof HTMLCanvasElement) || c.width < 128 || t.userData.live) continue; let a = by.get(t.source); if (!a) by.set(t.source, a = []); a.push(t); }
  for (const [s, ts] of by) { for (const t of ts) R.initTexture(t); const c = s.data; n += c.width * c.height * 4; mini(ts, c); c.width = c.height = 1; }
  return n;
}
// miniatura da imagem (para a cor da versão de longe dos objetos), guardada antes de a imagem sair da página
const MS = 48; let mc = null;
function mini(ts, im) {
  if (ts[0].colorSpace !== THREE.SRGBColorSpace) return; if (!mc) { mc = [0, 1].map(() => document.createElement('canvas')); mc[0].width = mc[0].height = MS; mc[1].width = mc[1].height = 192; } const x = mc[0].getContext('2d', { willReadFrequently: true }), y = mc[1].getContext('2d');
  for (const k of [x, y]) { k.imageSmoothingQuality = 'high'; k.globalCompositeOperation = 'copy'; } y.drawImage(im, 0, 0, 192, 192); x.drawImage(mc[1], 0, 0, MS, MS); const d = x.getImageData(0, 0, MS, MS).data; for (const t of ts) t.userData.mini = d;
}
// uma imagem de cada vez, logo depois de ficar pronta (mandar todas juntas faz o Safari guardar cópias demais)
const sent = new Set();
export function sendNew(TEX) { for (const v of Object.values(TEX)) for (const t of Array.isArray(v) ? v.flatMap((o) => (o && o.isTexture ? o : Object.values(o || {}))) : [v]) if (t && t.isTexture && !sent.has(t)) { sent.add(t); freeTextures([], [t]); } }
// outra textura usando a mesma imagem (só muda a repetição), sem mandar tudo de novo
export function share(t, rx, ry) {
  const n = new THREE.Texture(); n.source = t.source; for (const k of ['wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'format', 'type', 'colorSpace', 'generateMipmaps', 'premultiplyAlpha', 'flipY', 'unpackAlignment', 'internalFormat']) n[k] = t[k];
  n.repeat.set(rx, ry); n.version = Math.max(1, t.version); return n;
}
