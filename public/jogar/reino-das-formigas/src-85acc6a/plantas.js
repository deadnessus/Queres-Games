// Céu, chão, grama, flores, árvores e o que cai do céu em cada estação.
import * as THREE from '../vendor/three/three.min.js';
import { Molde, formas, U, MAT } from './molde.js';
import { mix, florzinha } from './modelos.js';
import { GLSL_RUIDO, TAU, sorteio } from './util.js';

export const UC = { uCeu1: { value: new THREE.Color('#8fd0f7') }, uCeu2: { value: new THREE.Color('#e9f7e4') }, uSol: { value: new THREE.Vector3(.4, .6, .3) }, uCorSol: { value: new THREE.Color('#fff0d0') } };
export function novoCeu(raio = 230) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...UC, uR: U.uR },
    vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vD; uniform vec3 uCeu1,uCeu2,uSol,uCorSol; uniform float uR;${GLSL_RUIDO}
      void main(){ vec3 d=normalize(vD); vec3 c=mix(uCeu2,uCeu1,smoothstep(-.02,.55,d.y)); float s=max(0.,dot(d,normalize(uSol)));
      c+=uCorSol*(pow(s,350.)*1.2+pow(s,14.)*.22); if(d.y>.02){ vec2 p=d.xz/(d.y+.18)*1.5+uR*.006; float n=smoothstep(.5,.78,qf(p)); c=mix(c,vec3(1.),n*.65*smoothstep(.02,.25,d.y)); }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(raio, 24, 16), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}

let matGrama;
function materialGrama() {
  if (matGrama) return matGrama;
  const m = matGrama = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uR: U.uR, uJog: U.uJog, uCam: U.uCam, uG1: U.uGrama1, uG2: U.uGrama2, uNeve: U.uNeve });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uR; uniform vec3 uJog,uCam; varying float vH; varying float vS;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <project_vertex>', `vec3 bs=instanceMatrix[3].xyz; vec3 wp=(instanceMatrix*vec4(position,1.)).xyz; float h=position.y; float alt=length(instanceMatrix[1].xyz);
        wp.xz+=vec2(sin(uR*1.3+bs.x*.17+bs.z*.13),cos(uR*1.05+bs.z*.19+bs.x*.07))*.075*h*h*alt;
        vec2 ab=uJog.xz-uCam.xz; float t=clamp(dot(bs.xz-uCam.xz,ab)/max(.01,dot(ab,ab)),0.,1.); float dd=length(bs.xz-uCam.xz-ab*t);
        wp.y=bs.y+(wp.y-bs.y)*mix(.1,1.,smoothstep(1.4,4.2,dd));
        vH=h; vS=fract(sin(dot(bs.xz,vec2(12.98,78.23)))*43758.5);
        vec4 mvPosition=viewMatrix*vec4(wp,1.); gl_Position=projectionMatrix*mvPosition;`)
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition=vec4(wp,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uG1,uG2; uniform float uNeve; varying float vH; varying float vS;')
      .replace('#include <color_fragment>', `vec3 cg=mix(uG1*.55,uG2,vH*.85+vS*.22-.05); cg=mix(cg,vec3(.95,.98,1.),uNeve*smoothstep(.45,1.,vH)*.75); cg*=.85+.3*vS; diffuseColor.rgb=cg;`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;');
  };
  return m;
}
let geoFio;
function fio() {
  if (geoFio) return geoFio; const pos = [], nor = [], idx = [], N = 4;
  for (let i = 0; i <= N; i++) { const t = i / N, w = .5 * (1 - t * t * .96), z = t * t * .34; for (const s of [-1, 1]) { pos.push(s * w, t * (1 - t * .1), z); nor.push(0, 1, 0); } }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geoFio = new THREE.BufferGeometry(); geoFio.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geoFio.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geoFio.setIndex(idx); geoFio.userData.fixo = true; return geoFio;
}
// pontos: [[x, y, z, altura], ...]
export function grama(cena, pontos, r, larg = .2) {
  if (!pontos.length) return; const m = new THREE.InstancedMesh(fio(), materialGrama(), pontos.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3();
  pontos.forEach((p, i) => { q.setFromEuler(e.set((r() - .5) * .35, r() * TAU, (r() - .5) * .35)); m.setMatrixAt(i, M.compose(a.set(p[0], p[1] - .05, p[2]), q, b.set(larg * (1.2 + r() * 1.6), p[3], p[3]))); });
  m.computeBoundingSphere(); m.boundingSphere.radius += 3; m.receiveShadow = true; cena.add(m); return m;
}

export function materialChao() {
  const m = new THREE.MeshStandardMaterial({ roughness: .95 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNeve: U.uNeve, uG1: U.uGrama1, uG2: U.uGrama2, uChao: U.uChao });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aTipo; varying vec3 vTipo; varying vec3 vMun;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTipo=aTipo; vMun=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTipo; varying vec3 vMun; uniform float uNeve; uniform vec3 uG1,uG2,uChao;' + GLSL_RUIDO)
      .replace('#include <color_fragment>', `vec2 p=vMun.xz; float n1=qf(p*.09), n2=qf(p*.7), n3=qn(p*5.);
        vec3 terra=uChao*(.6+.7*n2)*(.85+.3*n3); vec3 mato=mix(uG1,uG2,n1*.7+n2*.25)*(.55+.4*n2);
        vec3 c=mix(terra,mato,smoothstep(.38,.62,n1*.6+n2*.4+.06)*(1.-vTipo.z));
        vec3 areia=mix(vec3(.80,.62,.36),vec3(.98,.86,.6),n2*.6+n3*.4)*(.93+.1*sin(p.x*1.3+p.y*.8+n1*14.)); c=mix(c,areia,smoothstep(.35,.65,vTipo.y+(n2-.5)*.35));
        vec2 lt=p/13.; vec2 f=abs(fract(lt)-.5); float junta=smoothstep(.476,.488,max(f.x,f.y)); float q=mod(floor(lt.x)+floor(lt.y),2.);
        vec3 piso=mix(vec3(.80,.50,.36),vec3(.90,.80,.64),q)*(.86+.2*qf(p*.35))*(.96+.08*n3); piso=mix(piso,vec3(.55,.52,.46)*(.7+.5*n2),junta); c=mix(c,piso,smoothstep(.45,.55,vTipo.x));
        c=mix(c,vec3(.9,.94,1.)*(.93+.09*n2),uNeve*smoothstep(.22,.46,n1*.45+n2*.45+.22)*(1.-.35*vTipo.x)); diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.95,.5,smoothstep(.45,.55,vTipo.x)*(1.-uNeve));');
  };
  return m;
}

// ---------- plantas e enfeites (entram num Molde que depois vira uma malha só) ----------
export function arvore(casca, copa, x, z, y, r, alt, sem, folhas = 130) {
  const rr = sorteio(sem), pt = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pt.push([x + (rr() - .5) * r * .5 * t, y - 1 + alt * t, z + (rr() - .5) * r * .5 * t]); }
  const cor = (px, py, pz) => mix('#5a4030', '#8f7050', .5 + .5 * Math.sin(Math.atan2(px - x, pz - z) * 11 + Math.sin(py * .5) * 1.6));
  casca.cano(pt, r, r * .5, cor, { seg: 18, lados: 28, meio: t => r * (.62 + .75 * Math.pow(1 - Math.min(1, t * 5), 2.2) - .25 * t) });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + rr(), L = r * (1.7 + rr() * 1.3); casca.cano([[x + Math.sin(a) * r * .7, y + r * .8, z + Math.cos(a) * r * .7], [x + Math.sin(a) * L * .75, y + r * .22, z + Math.cos(a) * L * .75], [x + Math.sin(a + .25) * L * 1.35, y - .7, z + Math.cos(a + .25) * L * 1.35]], r * .34, r * .06, '#6b4d38', { seg: 8, lados: 9 }); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + rr(), h = alt * (.55 + i * .08), L = r * 5; casca.cano([[x, y + h, z], [x + Math.sin(a) * L * .5, y + h + L * .3, z + Math.cos(a) * L * .5], [x + Math.sin(a) * L, y + h + L * .4, z + Math.cos(a) * L]], r * .28, r * .06, '#6b4d38', { seg: 6, lados: 7 }); }
  for (let i = 0; i < folhas; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * r * 6.5, h = alt * (.68 + rr() * .4); copa.junta(formas.folha(.25, .3, 6, .46), { pos: [x + Math.sin(a) * d, y + h + r * 1.5 - d * .12, z + Math.cos(a) * d], rot: [rr() * 1.2 - .3, rr() * TAU, rr() - .5], esc: r * (1.1 + rr()), cor: ['#ffffff', '#d4e0c4', '#f2f4d0'][i % 3] }); }
}
export function cogumelo(m, x, z, y, t, cor = '#d94a3a') {
  m.cano([[x, y - .2, z], [x + t * .06, y + t * .5, z], [x, y + t, z]], t * .2, t * .13, '#f3e6cf', { seg: 6, lados: 12 });
  m.junta(formas.bola(24, 12), { pos: [x, y + t * .92, z], esc: [t * .62, t * .42, t * .62], cor: (a, b, c) => (b < -.05 ? '#f7dfc2' : mix(cor, '#ffb48a', b * .35)) });
  for (let i = 0; i < 7; i++) { const a = i * 2.4, b = .3 + (i % 3) * .33; m.bola([x + Math.sin(b) * Math.sin(a) * t * .61, y + t * .92 + Math.cos(b) * t * .41, z + Math.sin(b) * Math.cos(a) * t * .61], t * .07, '#fff6e8', { a: 8, b: 6 }); }
}
export function flor(m, x, z, y, h, cor, miolo = '#ffd34d', r = .9) {
  m.cano([[x, y - .1, z], [x + .15, y + h * .5, z + .1], [x, y + h, z]], .09, .06, '#5d9a3c', { seg: 5, lados: 6 });
  m.junta(formas.folha(.3, .3), { pos: [x + .1, y + h * .3, z], rot: [-.6, x * 7, 0], esc: [1, 1, 1.5], cor: '#6fb344' });
  const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y + h, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(.75 + Math.sin(x * 9) * .3, Math.sin(x * 3 + z) * .9, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; m.junta(formas.folha(-.12, .2, 5, .4), { matriz: M, rot: [-.25, a, 0], esc: [r * .85, r, r], cor: (px, py, pz) => mix(cor, '#ffffff', .5 - pz * .5) }); }
  m.bola([0, .1, 0], [r * .3, r * .2, r * .3], miolo, { a: 12, b: 8, matriz: M });
}
export function samambaia(m, x, z, y, t, r) {
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * .5, P = k => [x + Math.sin(a) * t * k, y + t * (1.1 * k - .85 * k * k * k), z + Math.cos(a) * t * k]; m.cano([P(0), P(.4), P(.75), P(1.1)], .09, .03, '#7a8f4a', { seg: 8, lados: 5 });
    for (let k = 1; k < 9; k++) for (const s of [-1, 1]) { const q = k / 8.5; m.junta(formas.folha(.15, .2, 4, .3), { pos: P(q * 1.05), rot: [.25, a + s * 1.25, 0], esc: t * .36 * (1.15 - q), cor: '#e6f2cc' }); } }
}
export function pedra(m, x, z, y, t, s) { m.junta(formas.pedra(s % 9 + 1), { pos: [x, y + t * .25, z], rot: [0, s, 0], esc: [t, t * .68, t * .85], cor: (a, b, c) => mix('#6f7680', '#b9bfc4', b * .5 + .5) }); }
export { florzinha };

// ---------- o que cai do céu: pétalas, pólen, folhas ou neve ----------
export class Caindo {
  constructor(cena, n = 260, caixa = [44, 24, 44]) {
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position);
    const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.u = { uR: U.uR, uCentro: { value: new THREE.Vector3() }, uCor: { value: new THREE.Color() }, uTipo: { value: 0 }, uCaixa: { value: new THREE.Vector3(...caixa) }, uF: { value: 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 aS; uniform float uR,uTipo; uniform vec3 uCentro,uCaixa; varying vec2 vP; varying float vB; varying float vA;
        void main(){ float vel=uTipo<.5?.8:uTipo<1.5?-.12:uTipo<2.5?1.3:1.5; vec3 p=aS.xyz*uCaixa; p.y-=uR*vel*(.6+aS.w*.8); p.x+=sin(uR*(.4+aS.w)+aS.x*40.)*1.3+uR*.25; p.z+=cos(uR*(.3+aS.w*.7)+aS.z*40.)*1.1;
        p=mod(p-uCentro,uCaixa)-uCaixa*.5+uCentro; float dd=length(p-uCentro)/(uCaixa.x*.5); vA=1.-smoothstep(.75,1.,dd);
        float t=uTipo<.5?.22:uTipo<1.5?.075:uTipo<2.5?.42:.085; t*=.7+aS.w*.7; vP=position.xy*2.; vB=aS.w; vec3 o=vec3(position.xy*t,0.);
        if(uTipo<.5||(uTipo>1.5&&uTipo<2.5)){ float a=uR*(1.+aS.w)+aS.x*30.; float c=cos(a),s=sin(a); o=vec3(o.x*c,o.y*cos(a*.7)+o.x*s*.4,o.x*s+o.y*sin(a*.7)); gl_Position=projectionMatrix*viewMatrix*vec4(p+o,1.); }
        else { vec4 v=viewMatrix*vec4(p,1.); v.xy+=o.xy; gl_Position=projectionMatrix*v; } }`,
      fragmentShader: `uniform vec3 uCor; uniform float uTipo,uR,uF; varying vec2 vP; varying float vB,vA; void main(){ float d; float a=1.;
        if(uTipo<.5) d=length(vP*vec2(1.5,1.))-.9; else if(uTipo<1.5){ d=length(vP)-1.; a=(1.-length(vP))*(.5+.5*sin(uR*2.+vB*40.)); } else if(uTipo<2.5) d=length(vP*vec2(1.9+vP.y*.9,1.))-.95; else { d=length(vP)-1.; a=1.-length(vP)*.7; }
        if(d>0.) discard; vec3 c=uCor*(.75+.45*vB); if(uTipo>1.5&&uTipo<2.5) c*=1.-.35*step(abs(vP.x),.07); gl_FragColor=vec4(c,a*vA*uF);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` });
    this.malha = new THREE.Mesh(g, m); this.malha.frustumCulled = false; this.malha.renderOrder = 5; cena.add(this.malha);
  }
  estacao(e) { this.u.uTipo.value = { petala: 0, polen: 1, folha: 2, neve: 3 }[e.cai]; this.u.uCor.value.set(e.corCai); }
}
