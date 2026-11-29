// Terreno com altura (montanhas, morros, crateras) e florestas.
// O terreno é uma grade de alturas: o desenho e a "física" (onde o chão está) usam a MESMA grade,
// então ninguém flutua nem afunda nas montanhas.
import * as THREE from 'three';
import { mulberry32 } from './util.js';
import { folhagem, casca } from './textures.js';

// Junta geometrias sem índice (posição, normal, uv e, se tiver, cor) numa só.
export function mergeGeos(list) {
  const out = new THREE.BufferGeometry();
  const names = ['position', 'normal', 'uv', 'color'].filter((n) => list.every((g) => g.attributes[n]));
  for (const name of names) {
    const n = list[0].attributes[name].itemSize;
    let len = 0; for (const g of list) len += g.attributes[name].count * n;
    const arr = new Float32Array(len); let o = 0;
    for (const g of list) { const a = g.attributes[name]; arr.set(a.array.subarray(0, a.count * n), o); o += a.count * n; }
    out.setAttribute(name, new THREE.BufferAttribute(arr, n));
  }
  out.computeBoundingSphere();
  return out;
}
const semIndice = (g) => (g.index ? g.toNonIndexed() : g);

export class Terrain {
  // x0,z0: canto; cell: metros por quadradinho; nx,nz: quadradinhos; altura(x,z): função; pula(x0,z0,x1,z1): pedaço coberto por outra coisa
  constructor({ x0, z0, cell, nx, nz, altura, cor, mistura, material, pula, pedaco = 20, uvMetros = 8 }) {
    Object.assign(this, { x0, z0, cell, nx, nz });
    const W = nx + 1, H = this.H = new Float32Array(W * (nz + 1));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) H[j * W + i] = altura(x0 + i * cell, z0 + j * cell);
    this.group = new THREE.Group();
    this.pedacos = [];
    const h = (i, j) => H[Math.max(0, Math.min(nz, j)) * W + Math.max(0, Math.min(nx, i))];
    for (let cj = 0; cj < nz; cj += pedaco) for (let ci = 0; ci < nx; ci += pedaco) {
      const ni = Math.min(pedaco, nx - ci), nj = Math.min(pedaco, nz - cj);
      const ax = x0 + ci * cell, az = z0 + cj * cell, bx = ax + ni * cell, bz = az + nj * cell;
      if (pula && pula(ax, az, bx, bz)) continue;
      // pedaço todo plano (altura 0): menos triângulos
      let plano = true;
      for (let j = cj; j <= cj + nj && plano; j++) for (let i = ci; i <= ci + ni; i++) if (Math.abs(h(i, j)) > 0.001) { plano = false; break; }
      const passo = plano ? Math.max(1, Math.floor(ni / 4)) : 1;
      const vi = [], vj = [];
      for (let i = ci; i < ci + ni; i += passo) vi.push(i); vi.push(ci + ni);
      for (let j = cj; j < cj + nj; j += passo) vj.push(j); vj.push(cj + nj);
      const nv = vi.length * vj.length;
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3), mix = new Float32Array(nv * 2);
      let k = 0; const c3 = [1, 1, 1], m2 = [0, 0];
      for (const j of vj) for (const i of vi) {
        const x = x0 + i * cell, z = z0 + j * cell, y = h(i, j);
        pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
        const nx_ = -(h(i + 1, j) - h(i - 1, j)) / (2 * cell), nz_ = -(h(i, j + 1) - h(i, j - 1)) / (2 * cell), l = Math.hypot(nx_, 1, nz_);
        nor[k * 3] = nx_ / l; nor[k * 3 + 1] = 1 / l; nor[k * 3 + 2] = nz_ / l;
        uv[k * 2] = x / uvMetros; uv[k * 2 + 1] = -z / uvMetros;
        const inclinacao = 1 - 1 / l; // 0 plano, perto de 1 muito inclinado
        if (cor) cor(x, z, y, inclinacao, c3); col[k * 3] = c3[0]; col[k * 3 + 1] = c3[1]; col[k * 3 + 2] = c3[2];
        if (mistura) mistura(x, z, y, inclinacao, m2); mix[k * 2] = m2[0]; mix[k * 2 + 1] = m2[1];
        k++;
      }
      const idx = [], C = vi.length;
      for (let b = 0; b < vj.length - 1; b++) for (let a = 0; a < C - 1; a++) {
        const p = b * C + a, q = p + 1, r = p + C, s = r + 1;
        idx.push(p, r, q, q, r, s);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.setAttribute('blend', new THREE.BufferAttribute(mix, 2));
      g.setIndex(idx);
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, material);
      m.receiveShadow = true;
      m.userData.centro = [(ax + bx) / 2, (az + bz) / 2];
      this.group.add(m); this.pedacos.push(m);
    }
    // a física só usa a grade quando o passo foi 1; nos pedaços planos a grade também é 0, então tudo bate
  }
  // altura do chão em (x, z), igual ao desenho (mesmos triângulos); null fora do terreno
  alturaEm(x, z) {
    const fx = (x - this.x0) / this.cell, fz = (z - this.z0) / this.cell;
    if (fx < 0 || fz < 0 || fx >= this.nx || fz >= this.nz) return null;
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, W = this.nx + 1, H = this.H;
    const a = H[j * W + i], b = H[j * W + i + 1], c = H[(j + 1) * W + i], d = H[(j + 1) * W + i + 1];
    return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  }
  // esconde os pedaços longe da câmera (mais leve)
  atualizar(cx, cz, longe = 900) {
    for (const m of this.pedacos) { const [x, z] = m.userData.centro; m.visible = Math.abs(x - cx) < longe && Math.abs(z - cz) < longe; }
  }
}

// Material do terreno: grama embaixo, rocha nos barrancos (blend.x) e neve no alto (blend.y).
export function materialTerreno({ chao, rocha, neve = new THREE.Color(0xf4f7fb), normal = null, rugosidade = 1 }) {
  const m = new THREE.MeshStandardMaterial({ map: chao, vertexColors: true, roughness: rugosidade, normalMap: normal });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.mapaRocha = { value: rocha };
    sh.uniforms.corNeve = { value: neve };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 blend;\nvarying vec2 vBlend;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBlend = blend;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D mapaRocha;\nuniform vec3 corNeve;\nvarying vec2 vBlend;')
      .replace('#include <map_fragment>', `
#ifdef USE_MAP
  vec4 corChao = texture2D( map, vMapUv );
  vec4 corRocha = texture2D( mapaRocha, vMapUv * 0.5 );
  diffuseColor *= mix( corChao, corRocha, clamp( vBlend.x, 0.0, 1.0 ) );
#endif`)
      .replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb = mix( diffuseColor.rgb, corNeve * ( 0.92 + 0.08 * texture2D( mapaRocha, vMapUv * 0.25 ).r ), clamp( vBlend.y, 0.0, 1.0 ) );`);
  };
  m.customProgramCacheKey = () => 'terreno-v1';
  return m;
}

// ---------------------------------------------------------------- florestas
// Árvores em pedaços de 200 m (cada pedaço some quando fica longe da câmera).
const TIPOS = {};
function tipos() {
  if (TIPOS.redonda) return TIPOS;
  const tronco = new THREE.MeshStandardMaterial({ map: casca(), color: 0xb89a7c, roughness: 0.95 });
  const folha = new THREE.MeshStandardMaterial({ map: folhagem('folha'), color: 0xffffff, flatShading: true, roughness: 0.9 });
  const pinho = new THREE.MeshStandardMaterial({ map: folhagem('pinho'), color: 0xffffff, flatShading: true, roughness: 0.9 });
  const palma = new THREE.MeshStandardMaterial({ map: folhagem('pinho'), color: 0xffffff, side: THREE.DoubleSide, roughness: 0.85, emissive: 0x1c3a12, emissiveIntensity: 0.6 });
  const caule = new THREE.MeshStandardMaterial({ color: 0xd9d2f2, roughness: 0.6, emissive: 0x3a2a6a, emissiveIntensity: 0.6 });
  const chapeu = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.45, flatShading: true });
  // árvore redonda: tronco + copa grande + 2 copinhas
  const tR = new THREE.CylinderGeometry(0.25, 0.38, 2.8, 7); tR.translate(0, 1.4, 0);
  const c1 = semIndice(new THREE.IcosahedronGeometry(2.1, 1)).translate(0, 4.2, 0);
  const c2 = semIndice(new THREE.IcosahedronGeometry(1.3, 1)).translate(1.2, 3.6, 0.5);
  const c3 = semIndice(new THREE.IcosahedronGeometry(1.2, 1)).translate(-1.0, 3.8, -0.7);
  TIPOS.redonda = { partes: [[tR, tronco, false], [mergeGeos([c1, c2, c3]), folha, true]], raio: 0.45 };
  // pinheiro: 3 cones
  const tP = new THREE.CylinderGeometry(0.18, 0.3, 2.2, 6); tP.translate(0, 1.1, 0);
  const p1 = semIndice(new THREE.ConeGeometry(2.0, 3.0, 8)).translate(0, 2.9, 0);
  const p2 = semIndice(new THREE.ConeGeometry(1.55, 2.6, 8)).translate(0, 4.4, 0);
  const p3 = semIndice(new THREE.ConeGeometry(1.0, 2.2, 8)).translate(0, 5.8, 0);
  TIPOS.pinho = { partes: [[tP, tronco, false], [mergeGeos([p1, p2, p3]), pinho, true]], raio: 0.35 };
  // coqueiro (praia): tronco fino e inclinado + folhas abertas
  const tC = new THREE.CylinderGeometry(0.16, 0.26, 6.5, 6); tC.translate(0, 3.25, 0); tC.rotateZ(0.12);
  const folhas = [];
  for (let k = 0; k < 7; k++) {
    const f = semIndice(new THREE.PlaneGeometry(0.9, 3.4, 1, 3));
    const p = f.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -((y + 1.7) ** 2) * 0.09); }
    f.translate(0, 1.7, 0); f.rotateX(-1.1); f.rotateY(k / 7 * Math.PI * 2); f.translate(0.78, 6.4, 0);
    f.computeVertexNormals(); folhas.push(f);
  }
  TIPOS.coqueiro = { partes: [[tC, tronco, false], [mergeGeos(folhas), palma, true]], raio: 0.3 };
  // cogumelo gigante que brilha (Lunópolis)
  const st = new THREE.CylinderGeometry(0.45, 0.7, 4.2, 9); st.translate(0, 2.1, 0);
  const ch = semIndice(new THREE.SphereGeometry(2.6, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2)).scale(1, 0.62, 1).translate(0, 4.0, 0);
  TIPOS.cogumelo = { partes: [[st, caule, false], [ch, chapeu, true]], raio: 0.6 };
  return TIPOS;
}

// lista: [[x, y, z, escala, tipo, cor?], ...]. Devolve { group, atualizar(cx, cz) }
export function plantarFloresta(lista, seed = 5, pedaco = 200) {
  const T = tipos(), r = mulberry32(seed), group = new THREE.Group(), blocos = new Map();
  for (const a of lista) {
    const key = Math.floor(a[0] / pedaco) + ',' + Math.floor(a[2] / pedaco) + ',' + a[4];
    let b = blocos.get(key); if (!b) { b = []; blocos.set(key, b); } b.push(a);
  }
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  const pedacos = [];
  for (const [key, arr] of blocos) {
    const tipo = T[arr[0][4]], sub = new THREE.Group();
    let cx = 0, cz = 0; for (const a of arr) { cx += a[0]; cz += a[2]; } cx /= arr.length; cz /= arr.length;
    for (const [geo, mat, copa] of tipo.partes) {
      const im = new THREE.InstancedMesh(geo, mat, arr.length);
      arr.forEach(([x, y, z, sc, , cor], i) => {
        q.setFromAxisAngle(up, (x * 13.7 + z * 7.3) % 6.28);
        s.setScalar(sc); p.set(x, y, z);
        mtx.compose(p, q, s); im.setMatrixAt(i, mtx);
        if (copa) {
          if (cor != null) col.set(cor);
          else if (arr[0][4] === 'pinho') col.setHSL(0.31 + r() * 0.05, 0.42, 0.24 + r() * 0.08);
          else if (arr[0][4] === 'cogumelo') col.setHSL([0.5, 0.8, 0.9, 0.55][Math.floor(r() * 4)], 0.85, 0.6);
          else if (arr[0][4] === 'coqueiro') col.setHSL(0.26 + r() * 0.05, 0.6, 0.5 + r() * 0.08);
          else col.setHSL(0.23 + r() * 0.11, 0.55, 0.30 + r() * 0.13);
          im.setColorAt(i, col);
        } else if (arr[0][4] === 'cogumelo') { im.setColorAt(i, col.set(0xffffff)); }
      });
      im.castShadow = true; im.receiveShadow = copa;
      im.computeBoundingSphere();
      sub.add(im);
    }
    sub.userData.centro = [cx, cz];
    group.add(sub); pedacos.push(sub);
  }
  return {
    group,
    atualizar(x, z, longe = 620) { for (const g of pedacos) { const [a, b] = g.userData.centro; g.visible = Math.abs(a - x) < longe && Math.abs(b - z) < longe; } },
    raio: (tipo) => T[tipo].raio,
  };
}
