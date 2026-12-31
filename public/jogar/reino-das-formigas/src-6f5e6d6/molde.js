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

// ---------- fotos de textura ----------
const vazia = () => { const t = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); t.needsUpdate = true; return t; };
export const TX = {}; for (const n of ['terra', 'musgo', 'casca', 'pedra', 'areia']) { TX[n] = { value: vazia() }; TX[n + 'R'] = { value: vazia() }; } TX.folhas = { value: null }; TX.ceu = { value: null };
export async function carregaTexturas(leve, r) {
  const base = new URL('../texturas/', import.meta.url), img = n => new Promise((ok, ruim) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ruim(Error('textura ' + n)); i.src = new URL(n + '.webp', base); });
  const faz = async (n, cor, repete = true) => { let i = await img(n); if (leve && i.width > 512) { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 512, 512); i = c; } const t = new THREE.Texture(i); if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = leve ? 2 : Math.min(8, r.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; };
  await Promise.all([...['terra', 'musgo', 'casca', 'pedra', 'areia'].flatMap(n => [faz(n, true).then(t => (TX[n].value = t)), faz(n + '-relevo', false).then(t => (TX[n + 'R'].value = t))]), faz('folhas', true, false).then(t => (TX.folhas.value = t)), img('ceu-floresta').then(i => { const t = new THREE.Texture(i); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; TX.ceu.value = t; })]);
}
// lê a mesma foto em duas escalas e mistura, para não dar para ver que ela repete
export const GLSL_FOTO = `
vec4 foto(sampler2D t, vec2 p, float m){ vec4 a=texture2D(t,p), b=texture2D(t,vec2(p.y*.61-p.x*.13,-p.x*.61-p.y*.13)+.37); return mix(a,b,m); }
vec3 tripla(sampler2D t, vec3 p, vec3 w, float e){ return texture2D(t,p.zy*e).rgb*w.x+texture2D(t,p.xz*e).rgb*w.y+texture2D(t,p.xy*e).rgb*w.z; }
vec3 triplaR(sampler2D t, vec3 p, vec3 n, vec3 w, float e, float f){ vec2 a=texture2D(t,p.zy*e).xy*2.-1., b=texture2D(t,p.xz*e).xy*2.-1., c=texture2D(t,p.xy*e).xy*2.-1.;
  return normalize(n+f*(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z)); }
vec3 pesos(vec3 n){ vec3 w=pow(abs(n),vec3(4.)); return w/(w.x+w.y+w.z); }
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
`;

// ---------- materiais ----------
export const U = { // valores que todos os materiais dividem; a estação do ano muda estes números
  uR: { value: 0 }, uNeve: { value: 0 }, uFolha: { value: new THREE.Color('#86c95a') }, uGrama1: { value: new THREE.Color('#4f8f2f') }, uGrama2: { value: new THREE.Color('#a9d75a') },
  uChao: { value: new THREE.Color('#6d5a3a') }, uFlor: { value: 1 }, uJog: { value: new THREE.Vector3(0, -99, 0) }, uCam: { value: new THREE.Vector3(0, 50, 0) }, uCorte: { value: 999 }, // acima desta altura as coisas somem, para a câmera de cima enxergar o chão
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
// casca dos insetos: dura, com relevo fininho, manchas e reflexo do céu
export function materialBicho(rugoso = .38) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rugoso, metalness: 0, envMapIntensity: 1.5 });
  const u = m.userData.u = { uT: { value: 0 }, uAnda: { value: 0 }, uMord: { value: 0 }, uPisca: { value: 0 }, uR: U.uR, uCorpo: { value: new THREE.Vector2() }, uMarca: { value: new THREE.Vector3() }, uCorMarca: { value: new THREE.Color('#ffffff') } }; // corpo e manchinhas de cada formiga
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying float vRabo; uniform vec2 uCorpo;\n' + DECL).replace('#include <begin_vertex>', 'vec3 transformed=mexe(position); vO=position; vRabo=step(5.5,aAnim.w); { float kr=vRabo*smoothstep(-.5,-.66,position.z)*uCorpo.x; transformed+=(transformed-vec3(0.,.48,-.62))*vec3(kr,kr*.8,kr*.7); float kc=uCorpo.y*smoothstep(.36,.46,position.z)*(1.-step(.5,aAnim.w)*(1.-step(1.5,aAnim.w))); transformed+=(transformed-vec3(0.,.54,.42))*kc; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPisca; uniform vec3 uMarca,uCorMarca; varying vec3 vO; varying float vRabo;' + GLSL_RUIDO)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float g1=qf(vO.xz*7.+vO.y*5.), g2=qn(vO.xz*46.+vO.y*37.), g3=qn(vec2(atan(vO.x,vO.y-.45)*26.,vO.z*7.))*.6+.4*qn(vO.xz*110.+vO.y*90.); diffuseColor.rgb*=(.62+.55*g1)*(.8+.22*g2+.2*g3);
        if(uMarca.x>.5){ float mk=0.,cima=smoothstep(.5,.6,vO.y);
          if(uMarca.x<1.5){ vec2 q=vO.xz*vec2(8.5,7.)+uMarca.y, c=floor(q); vec2 f=fract(q)-.5; mk=vRabo*(1.-smoothstep(.24,.32,length(f+.12*sin(c.yx*5.))))*step(.35,fract(sin(dot(c,vec2(12.9,78.2)))*43758.5)); }
          else if(uMarca.x<2.5) mk=vRabo*(1.-smoothstep(.035,.055,abs(vO.x+.015*sin(vO.z*22.))));
          else if(uMarca.x<3.5) mk=vRabo*(1.-smoothstep(.11,.14,length(vec2(vO.x*1.15,vO.z+.93)+.02*sin(vO.zx*30.+uMarca.y))))*cima;
          else if(uMarca.x<4.5) mk=(1.-vRabo)*(1.-smoothstep(.07,.1,length(vec2(vO.x,vO.z-.58))))*cima;
          else mk=vRabo*smoothstep(-1.05,-1.13,vO.z+.02*sin(vO.x*40.));
          diffuseColor.rgb=mix(diffuseColor.rgb,uCorMarca*(.55+.5*g1),mk*uMarca.z); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(roughness*(.72+.5*g1+.2*g2+.15*g3),.27,1.);')
      .replace('#include <normal_fragment_maps>', `vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition); float hh=(g2*.0015+g3*.001+g1*.01); vec3 r1=cross(py,normal), r2=cross(normal,px); float dt=dot(px,r1);
        normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2)*.55);`)
      .replace('#include <opaque_fragment>', `float borda=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),4.);
        outgoingLight+=borda*diffuseColor.rgb*vec3(1.5,.8,.4); outgoingLight=mix(outgoingLight,vec3(1.,.9,.75),uPisca*.24);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'bicho4'; return m;
}
// coisas paradas do mundo, com foto de pedra, casca ou folha por cima; no inverno a neve pousa em cima delas
export function materialMundo({ rugoso = .85, neve = 1, dois = false, folhagem = false, brilho = 0, foto = 'pedra', forca = .6, relevo = .5, escala = .23, preso = false, deitado = false, copa = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rugoso, metalness: 0, side: dois ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: 1.1 }); if (copa) { m.colorWrite = m.depthWrite = false; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNeve: U.uNeve, uFolha: U.uFolha, uR: U.uR, uCorte: U.uCorte, tF: TX[foto], tN: TX[foto + 'R'] });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMun; varying vec3 vNor; varying vec3 vPt; varying vec3 vNo; uniform float uR;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wq=vec4(position,1.); vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq; wn=mat3(instanceMatrix)*wn;
      #endif
      wq=modelMatrix*wq; vMun=wq.xyz; vNor=normalize(mat3(modelMatrix)*wn); vPt=${preso ? 'position' : 'wq.xyz'}; vNo=${preso ? 'objectNormal' : 'vNor'};
      ${folhagem ? 'transformed.y+=sin(uR*1.1+wq.x*.13+wq.z*.17)*.12;' : ''}`);
    const P = deitado ? 'vPt.yxz' : 'vPt', N = deitado ? 'vNo.yxz' : 'vNo';
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMun; varying vec3 vNor; varying vec3 vPt; varying vec3 vNo; uniform float uNeve,uCorte; uniform vec3 uFolha; uniform sampler2D tF,tN;' + GLSL_RUIDO + GLSL_FOTO)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if(vMun.y>uCorte && smoothstep(uCorte,uCorte+7.,vMun.y)>qh(floor(gl_FragCoord.xy))*.98) discard;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${folhagem ? 'diffuseColor.rgb*=uFolha*.8;' : ''}
      vec3 nW=normalize(vNo), pw=pesos(${deitado ? 'nW.yxz' : 'nW'}); float rr=qf(vMun.xz*.9+vMun.y*.7); vec3 fo=tripla(tF,${P},pw,${escala.toFixed(3)}); float fl=lum(fo);
      diffuseColor.rgb*=mix(vec3(1.),${foto === 'casca' ? 'fo*vec3(2.2,1.8,1.45)' : 'vec3(fl*3.5)'},${forca.toFixed(2)})*(.84+.3*rr);
      float nv=uNeve*${neve.toFixed(2)}*smoothstep(.35,.7,vNor.y+(rr-.5)*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),nv);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=clamp(roughness*(1.18-fl*1.4),.08,1.);`)
      .replace('#include <normal_fragment_maps>', `vec3 nT=triplaR(tN,${P},${N},pw,${escala.toFixed(3)},${relevo.toFixed(2)}*(1.-.6*nv)); ${deitado ? 'nT=nT.yxz;' : ''}
        vec3 dn=nT-normalize(${'vNo'}); normal=normalize(normal+(viewMatrix*vec4(dn,0.)).xyz*${dois ? 'faceDirection' : '1.'});`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n ${brilho ? `totalEmissiveRadiance+=diffuseColor.rgb*${brilho.toFixed(2)};` : folhagem || dois ? 'totalEmissiveRadiance+=diffuseColor.rgb*diffuseColor.rgb*.12;' : ''}`);
  };
  m.customProgramCacheKey = () => 'mundo' + [neve, dois, folhagem, brilho, foto, forca, relevo, escala, preso, deitado]; return m;
}
export const MAT = {};
export function preparaMateriais() {
  MAT.mundo = materialMundo({ relevo: .8 }); MAT.liso = materialMundo({ rugoso: .42, forca: .22, relevo: .16, escala: .11 }); MAT.dentro = materialMundo({ neve: 0, relevo: .8 }); MAT.dentroDois = materialMundo({ neve: 0, dois: true, rugoso: .6, forca: .3, relevo: .3 });
  MAT.casca = materialMundo({ foto: 'casca', forca: .92, relevo: 1.1, escala: .075 }); MAT.tronco = materialMundo({ foto: 'casca', forca: .92, relevo: 1.1, escala: .085, deitado: true });
  MAT.folhagem = materialMundo({ folhagem: true, dois: true, neve: .8, rugoso: .62, forca: .3, relevo: .3 }); MAT.copa = materialMundo({ folhagem: true, dois: true, copa: true }); MAT.dois = materialMundo({ dois: true, rugoso: .6, forca: .22, relevo: .2 }); MAT.luz = materialMundo({ neve: 0, brilho: .1, rugoso: .5, forca: .25 });
  MAT.lampada = new THREE.MeshBasicMaterial({ vertexColors: true }); MAT.lampada.color.setScalar(1.25);
  MAT.coisa = materialMundo({ neve: 0, dois: true, rugoso: .55, preso: true, forca: .4, relevo: .45, escala: .6 });
}
