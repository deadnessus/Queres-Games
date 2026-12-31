// "Molde": junta muitas formas simples numa malha só (rápido de desenhar) e guarda, em cada ponto,
// a cor e o jeito que ele se mexe (perna, antena, asa...). A placa de vídeo faz a animação.
import * as THREE from '../vendor/three/three.min.js';
import { GLSL_RUIDO, TAU } from './util.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _s = new THREE.Vector3(), _nm = new THREE.Matrix3(), _c = new THREE.Color();
export const PERNA = 1, ANTENA = 2, PINCA = 3, ASA = 4, ONDA = 5, RABO = 6;

const cache = {};
const g = (k, f) => cache[k] || (cache[k] = f());
export const formas = {
  bola: (a = 18, b = 14) => g('b' + a + b, () => new THREE.SphereGeometry(1, a, b)),
  cubo: () => g('c', () => new THREE.BoxGeometry(1, 1, 1)),
  tubo: (r1 = 1, r2 = 1, n = 14, aberto = false) => g('t' + [r1, r2, n, aberto], () => new THREE.CylinderGeometry(r1, r2, 1, n, 1, aberto)),
  cone: (n = 12) => g('k' + n, () => new THREE.ConeGeometry(1, 1, n, 1)),
  rosca: (r = .3, a = 10, b = 28, arco = TAU) => g('r' + [r, a, b, arco], () => new THREE.TorusGeometry(1, r, a, b, arco)),
  pedra: s => g('p' + s, () => {
    const o = new THREE.IcosahedronGeometry(1, 2), p = o.attributes.position;
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i);
      const k = .86 + .16 * Math.sin(_v.x * 3.1 + s) * Math.cos(_v.y * 2.7 + s * 2) + .1 * Math.sin(_v.z * 4.3 + s * 3);
      p.setXYZ(i, _v.x * k, _v.y * k, _v.z * k);
    }
    // junta as normais dos pontos repetidos, para a pedra ficar redondinha
    const soma = new Map(), ch = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join();
    o.computeVertexNormals(); const nn = o.attributes.normal;
    for (let i = 0; i < p.count; i++) { const k = ch(i), t = soma.get(k) || new THREE.Vector3(); t.x += nn.getX(i); t.y += nn.getY(i); t.z += nn.getZ(i); soma.set(k, t); }
    for (let i = 0; i < p.count; i++) { const t = soma.get(ch(i)); _n.copy(t).normalize(); nn.setXYZ(i, _n.x, _n.y, _n.z); }
    return o;
  }),
  // cano que segue uma linha, com grossura mudando do começo ao fim
  cano(pontos, r0, r1, seg = 8, lados = 7, meio) {
    const curva = new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p)));
    const pos = [], nor = [], idx = [], fr = curva.computeFrenetFrames(seg, false);
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, p = curva.getPoint(t), r = meio ? meio(t) : r0 + (r1 - r0) * t;
      for (let j = 0; j <= lados; j++) {
        const a = j / lados * TAU, cx = Math.cos(a), sx = Math.sin(a);
        _n.copy(fr.normals[i]).multiplyScalar(cx).addScaledVector(fr.binormals[i], sx);
        pos.push(p.x + _n.x * r, p.y + _n.y * r, p.z + _n.z * r); nor.push(_n.x, _n.y, _n.z);
      }
    }
    const w = lados + 1;
    for (let i = 0; i < seg; i++) for (let j = 0; j < lados; j++) { const a = i * w + j; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setIndex(idx);
    return o;
  },
  // folha de verdade: contorno pontudo, nervura funda e pontas curvadas
  folha(curva = .25, dobra = .25, n = 10, larg = .42) {
    return g('f' + [curva, dobra, n, larg], () => {
      const pos = [], idx = [], m = n > 6 ? 6 : 2;
      for (let i = 0; i <= n; i++) {
        const t = i / n, w = larg * Math.pow(Math.sin(Math.PI * Math.min(1, t * .97 + .03)), .8) * (1 - t * .35);
        for (let j = 0; j <= m; j++) { const u = j / m * 2 - 1; pos.push(u * w, Math.abs(u) * w * dobra * 1.6 - curva * t * t + Math.sin(t * 22) * Math.abs(u) * .012, t); }
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; idx.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); }
      const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(idx); o.computeVertexNormals(); return o;
    });
  },
};

export class Molde {
  constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.f = []; this.i = []; }
  // cor: texto '#rrggbb' ou função (x,y,z da forma, de -1 a 1) => '#rrggbb'
  junta(geo, { pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, cor = '#ffffff', anim = 0, pivo, fase = 0, matriz } = {}) {
    const e = typeof esc === 'number' ? [esc, esc, esc] : esc, base = this.p.length / 3;
    _m.compose(_v.set(...pos), _q.setFromEuler(_e.set(...rot)), _s.set(...e)); if (matriz) _m.premultiply(matriz);
    _nm.getNormalMatrix(_m); const vira = _m.determinant() < 0;
    const P = geo.attributes.position, N = geo.attributes.normal, pv = pivo || pos; const fixa = typeof cor === 'function' ? null : _c.set(cor).toArray();
    for (let i = 0; i < P.count; i++) {
      const c = fixa || _c.set(cor(P.getX(i), P.getY(i), P.getZ(i))).toArray();
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); _n.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize();
      this.p.push(_v.x, _v.y, _v.z); this.n.push(_n.x, _n.y, _n.z); this.c.push(c[0], c[1], c[2]); this.a.push(pv[0], pv[1], pv[2], anim); this.f.push(fase);
    }
    const I = geo.index, t = I ? I.count : P.count, k = I ? j => I.getX(j) : j => j;
    for (let i = 0; i < t; i += 3) { const a = base + k(i), b = base + k(i + 1), c = base + k(i + 2); if (vira) this.i.push(a, c, b); else this.i.push(a, b, c); }
    return this;
  }
  bola(pos, esc, cor, o = {}) { return this.junta(formas.bola(o.a, o.b), { pos, esc, cor, ...o }); }
  cano(pts, r0, r1, cor, o = {}) { return this.junta(formas.cano(pts, r0, r1, o.seg, o.lados, o.meio), { cor, ...o, pos: o.pos || [0, 0, 0], pivo: o.pivo || pts[0] }); }
  geometria(animada = true) {
    const o = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute;
    o.setAttribute('position', new F(this.p, 3)); o.setAttribute('normal', new F(this.n, 3)); o.setAttribute('color', new F(this.c, 3));
    if (animada) { o.setAttribute('aAnim', new F(this.a, 4)); o.setAttribute('aFase', new F(this.f, 1)); }
    o.setIndex(this.i); o.computeBoundingSphere(); return o;
  }
}

// ---------- materiais ----------
export const U = { // valores que todos os materiais dividem; a estação do ano muda estes números
  uR: { value: 0 }, uNeve: { value: 0 }, uFolha: { value: new THREE.Color('#86c95a') }, uGrama1: { value: new THREE.Color('#4f8f2f') }, uGrama2: { value: new THREE.Color('#a9d75a') },
  uChao: { value: new THREE.Color('#6d5a3a') }, uFlor: { value: 1 }, uJog: { value: new THREE.Vector3(0, -99, 0) }, uCam: { value: new THREE.Vector3(0, 50, 0) },
};
const DECL = `attribute vec4 aAnim; attribute float aFase; uniform float uR,uT,uAnda,uMord;
mat2 gira(float a){ float s=sin(a),c=cos(a); return mat2(c,s,-s,c); }
vec3 mexe(vec3 p){ float k=aAnim.w; if(k<.5) return p; vec3 q=p-aAnim.xyz;
 if(k<1.5){ float s=sin(uT+aFase)*.4*uAnda, l=max(0.,cos(uT+aFase))*.2*uAnda; float d=smoothstep(0.,.5,length(q.xz)); q.xz=gira(-s*sign(aAnim.x+.0001))*q.xz; q.y+=l*d; }
 else if(k<2.5){ q.xy=gira(sin(uR*2.1+aFase)*.12)*q.xy; q.yz=gira(sin(uR*1.3+aFase*2.)*.13-uMord*.3)*q.yz; }
 else if(k<3.5){ q.xz=gira(aFase*(.05+.05*sin(uR*1.7)+.55*uMord))*q.xz; }
 else if(k<4.5){ q.xy=gira(sin(uR*62.)*.75*aFase)*q.xy; }
 else if(k<5.5){ q.x+=sin(uT*.55-p.z*1.5)*.16*(.25+uAnda); q.y+=max(0.,sin(uT*.55-p.z*1.5+1.))*.05*uAnda; }
 else { q.yz=gira(sin(uR*1.6+aFase)*.05+uMord*.5)*q.yz; }
 return aAnim.xyz+q; }`;
export function materialBicho(rugoso = .38) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rugoso, metalness: 0 });
  const u = m.userData.u = { uT: { value: 0 }, uAnda: { value: 0 }, uMord: { value: 0 }, uPisca: { value: 0 }, uR: U.uR };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DECL).replace('#include <begin_vertex>', 'vec3 transformed=mexe(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPisca;')
      .replace('#include <opaque_fragment>', `float borda=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
        outgoingLight+=borda*(.12+.35*diffuseColor.rgb); outgoingLight=mix(outgoingLight,vec3(1.,.96,.85),uPisca*.75);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'bicho'; return m;
}
// coisas paradas do mundo; no inverno a neve pousa em cima delas
export function materialMundo({ rugoso = .8, neve = 1, dois = false, folhagem = false, brilho = 0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rugoso, metalness: 0, side: dois ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNeve: U.uNeve, uFolha: U.uFolha, uR: U.uR });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMun; varying vec3 vNor; uniform float uR;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wq=vec4(position,1.); vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq; wn=mat3(instanceMatrix)*wn;
      #endif
      wq=modelMatrix*wq; vMun=wq.xyz; vNor=normalize(mat3(modelMatrix)*wn);
      ${folhagem ? 'transformed.y+=sin(uR*1.1+wq.x*.13+wq.z*.17)*.12;' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMun; varying vec3 vNor; uniform float uNeve; uniform vec3 uFolha;' + GLSL_RUIDO)
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${folhagem ? 'diffuseColor.rgb*=uFolha*1.5;' : ''}
      float rr=qf(vMun.xz*.9+vMun.y*.7); diffuseColor.rgb*=.86+.28*rr;
      float nv=uNeve*${neve.toFixed(2)}*smoothstep(.35,.7,vNor.y+(rr-.5)*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),nv);`)
      .replace('#include <emissivemap_fragment>', brilho ? `#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*${brilho.toFixed(2)};` : '#include <emissivemap_fragment>');
  };
  m.customProgramCacheKey = () => 'mundo' + [neve, dois, folhagem, brilho]; return m;
}
export const MAT = {};
export function preparaMateriais() {
  MAT.mundo = materialMundo(); MAT.liso = materialMundo({ rugoso: .35 }); MAT.dentro = materialMundo({ neve: 0 }); MAT.dentroDois = materialMundo({ neve: 0, dois: true, rugoso: .6 });
  MAT.folhagem = materialMundo({ folhagem: true, dois: true, neve: .8 }); MAT.dois = materialMundo({ dois: true, rugoso: .6 }); MAT.luz = materialMundo({ neve: 0, brilho: .9 });
}
