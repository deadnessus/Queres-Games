// Céu, chão, grama, flores, árvores e o que cai do céu em cada estação.
import * as THREE from '../vendor/three/three.min.js';
import { Molde, formas, U, MAT, TX, GLSL_FOTO } from './molde.js';
import { mix, florzinha } from './modelos.js';
import { GLSL_RUIDO, TAU, sorteio } from './util.js';

export const UC = { uCeu1: { value: new THREE.Color('#8fd0f7') }, uCeu2: { value: new THREE.Color('#e9f7e4') }, uSol: { value: new THREE.Vector3(-.42, .8, .34) }, uCorSol: { value: new THREE.Color('#fff0d0') } };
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
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(normal);')
      .replace('#include <project_vertex>', `vec3 bs=instanceMatrix[3].xyz; vec3 wp=(instanceMatrix*vec4(position,1.)).xyz; float h=position.y; float alt=length(instanceMatrix[1].xyz);
        wp.xz+=vec2(sin(uR*1.3+bs.x*.17+bs.z*.13),cos(uR*1.05+bs.z*.19+bs.x*.07))*.075*h*h*alt;
        vH=h; vS=fract(sin(dot(bs.xz,vec2(12.98,78.23)))*43758.5);
        vec4 mvPosition=viewMatrix*vec4(wp,1.); gl_Position=projectionMatrix*mvPosition;`)
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition=vec4(wp,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uG1,uG2; uniform float uNeve; varying float vH; varying float vS;')
      .replace('#include <color_fragment>', `vec3 cg=mix(uG1*.3,mix(uG1,uG2,.55)*.8,vH*.9+vS*.18-.05); cg=mix(cg,vec3(.42,.33,.15)*(.4+.7*vH),step(.86,vS)*.75); cg=mix(cg,vec3(.8,.85,.92),uNeve*smoothstep(.4,1.,vH)*.7); cg*=.7+.45*vS; diffuseColor.rgb=cg;`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;');
  };
  return m;
}
let geoFio;
function fio() { // um tufo com cinco fios, cada um caindo para um lado
  if (geoFio) return geoFio; const pos = [], nor = [], idx = [], N = 4, r = sorteio(5);
  for (let k = 0; k < 5; k++) { const a = k * 2.5 + r(), c = Math.cos(a), s = Math.sin(a), h = .55 + r() * .45, cai = .25 + r() * .5, ox = (r() - .5) * .3, oz = (r() - .5) * .3, b = pos.length / 3;
    for (let i = 0; i <= N; i++) { const t = i / N, w = .036 * (1 - Math.pow(t, 2.2) * .97), z = t * t * cai * h, y = h * (t - .28 * cai * t * t * t); for (const q of [-1, 1]) { const x = q * w; pos.push(ox + x * c + z * s, y, oz - x * s + z * c); nor.push(q * c * .5, 1, -q * s * .5); } }
    for (let i = 0; i < N; i++) { const q = b + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  geoFio = new THREE.BufferGeometry(); geoFio.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geoFio.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geoFio.setIndex(idx); geoFio.userData.fixo = true; return geoFio;
}
// pontos: [[x, y, z, altura], ...]
export function grama(cena, pontos, r, larg = 1) {
  if (!pontos.length) return; const m = new THREE.InstancedMesh(fio(), materialGrama(), pontos.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3();
  pontos.forEach((p, i) => { q.setFromEuler(e.set((r() - .5) * .35, r() * TAU, (r() - .5) * .35)); m.setMatrixAt(i, M.compose(a.set(p[0], p[1] - .05, p[2]), q, b.set(p[3] * larg, p[3], p[3] * larg))); });
  m.computeBoundingSphere(); m.boundingSphere.radius += 3; m.receiveShadow = true; cena.add(m); return m;
}

export function materialChao() {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .8 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNeve: U.uNeve, uG1: U.uGrama1, uG2: U.uGrama2, uChao: U.uChao, tT: TX.terra, tTn: TX.terraR, tM: TX.musgo, tMn: TX.musgoR, tA: TX.areia, tAn: TX.areiaR, tP: TX.pedra, tPn: TX.pedraR });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aTipo; varying vec3 vTipo; varying vec3 vMun;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTipo=aTipo; vMun=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTipo; varying vec3 vMun; uniform float uNeve; uniform vec3 uG1,uG2,uChao; uniform sampler2D tT,tTn,tM,tMn,tA,tAn,tP,tPn;' + GLSL_RUIDO + GLSL_FOTO)
      .replace('#include <color_fragment>', `vec2 p=vMun.xz; float n1=qf(p*.07), n2=qf(p*.6), mis=smoothstep(.35,.65,qf(p*.21+4.)); vec2 rel; const float longe=1.;
        vec3 fT=foto(tT,p/17.,mis).rgb, fM=foto(tM,p/21.,mis).rgb;
        vec3 terra=fT*(uChao*2.6+.55)*(.8+.4*n2); vec3 mato=mix(vec3(lum(fM)),fM,.35)*mix(uG1,uG2,n1)*5.5*(.75+.5*n2);
        float km=smoothstep(.4,.62,n1*.55+n2*.25+lum(fM)*.9)*(1.-vTipo.z)*longe; terra*=mix(.78,1.,longe); vec3 c=mix(terra,mato,km*.9); rel=mix((texture2D(tTn,p/17.).xy*2.-1.)*1.2,(texture2D(tMn,p/21.).xy*2.-1.)*1.3,km)*(1.-.6*mis); float asp=1.;
        float ka=smoothstep(.35,.65,vTipo.y+(n2-.5)*.35); if(ka>.01){ vec3 fA=mix(textureLod(tA,p/15.,8.).rgb,foto(tA,p/15.,mis).rgb,.22); float on=p.x*2.1+p.y*1.2+qf(p*.22)*13.; float gr=qh(floor(p*42.)); c=mix(c,fA*(.74+.44*gr)*(.94+.07*sin(on)+.1*(n2-.5)),ka); rel=mix(rel,(texture2D(tAn,p/15.).xy*2.-1.)*.2+vec2(.87,-.5)*cos(on)*.2+(gr-.5)*.22,ka); }
        float kp=smoothstep(.45,.55,vTipo.x); if(kp>.01){ vec2 lt=p/13.; vec2 f=abs(fract(lt)-.5); float junta=smoothstep(.476,.488,max(f.x,f.y)); vec2 lj=floor(lt); float q=qh(lj+3.); vec3 fP=texture2D(tP,p/19.+q*7.).rgb;
          vec3 piso=mix(vec3(.4,.2,.125),vec3(.46,.34,.235),step(.5,q))*(.4+lum(fP)*1.5); piso=mix(piso,fT*.9,junta); c=mix(c,piso,kp); rel=mix(rel,(texture2D(tPn,p/19.+q*7.).xy*2.-1.)*mix(.35,1.,junta),kp); asp=mix(1.,mix(.55,1.,junta),kp*(1.-uNeve)); }
        float nv=uNeve*smoothstep(.2,.44,n1*.45+n2*.45+.24-lum(c)*.1)*(1.-.35*vTipo.x); nv=mix(uNeve*smoothstep(.3,.55,qf(p*.4)+.12),nv,longe); c=mix(c,vec3(.82,.87,.95)*(.9+.12*n2),nv); rel*=1.-.75*nv; diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(asp,.75,nv);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(rel.x,0.,-rel.y,0.)).xyz*.9);');
  };
  m.customProgramCacheKey = () => 'chao4'; return m;
}

// folhas secas caídas: foto recortada numa folhinha enrolada
export function folhasSecas(cena, pontos, r) {
  const m = new THREE.MeshStandardMaterial({ map: TX.folhas.value, alphaTest: .5, side: THREE.DoubleSide, roughness: .75 });
  m.onBeforeCompile = s => { s.uniforms.uNeve = U.uNeve; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPm=(instanceMatrix*vec4(position,1.)).xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPm; uniform float uNeve;' + GLSL_RUIDO).replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.4*qn(vPm*.3)),vec3(.82,.87,.95),uNeve*.85*smoothstep(.52,.6,qf(vPm*1.6)));'); };
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let k = 0; k < 4; k++) {
    const l = pontos.filter((p, i) => i % 4 === k); if (!l.length) continue; const g = new THREE.PlaneGeometry(1, 1, 8, 8); g.rotateX(-Math.PI / 2); const P = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, .012 + x * x * (.22 + k * .05) + Math.max(0, z) * z * .16 + Math.sin(z * 9 + k) * .008); uv.setXY(i, uv.getX(i) * .5 + (k % 2) * .5, uv.getY(i) * .5 + (k < 2 ? .5 : 0)); } g.computeVertexNormals();
    const o = new THREE.InstancedMesh(g, m, l.length); l.forEach((p, i) => o.setMatrixAt(i, M.compose(a.set(p[0], p[1], p[2]), q.setFromEuler(e.set((r() - .5) * .16, r() * TAU, (r() - .5) * .16)), b.setScalar(p[3])))); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); cena.add(o);
  }
}

// ---------- plantas e enfeites (entram num Molde que depois vira uma malha só) ----------
export function arvore(casca, copa, x, z, y, r, alt, sem, folhas = 130) {
  const rr = sorteio(sem), pt = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pt.push([x + (rr() - .5) * r * .5 * t, y - 1 + alt * t, z + (rr() - .5) * r * .5 * t]); }
  const cor = '#ffffff';
  casca.cano(pt, r, r * .5, cor, { seg: 18, lados: 28, meio: t => r * (.62 + .75 * Math.pow(1 - Math.min(1, t * 5), 2.2) - .25 * t) });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + rr(), L = r * (1.7 + rr() * 1.3); casca.cano([[x + Math.sin(a) * r * .32, y + r * 1.05, z + Math.cos(a) * r * .32], [x + Math.sin(a) * L * .75, y + r * .22, z + Math.cos(a) * L * .75], [x + Math.sin(a + .25) * L * 1.35, y - .7, z + Math.cos(a + .25) * L * 1.35]], r * .34, r * .06, '#ffffff', { seg: 8, lados: 9 }); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + rr(), h = alt * (.55 + i * .08), L = r * 5; casca.cano([[x, y + h, z], [x + Math.sin(a) * L * .5, y + h + L * .3, z + Math.cos(a) * L * .5], [x + Math.sin(a) * L, y + h + L * .4, z + Math.cos(a) * L]], r * .28, r * .06, '#ffffff', { seg: 6, lados: 7 }); }
  for (let i = 0; i < folhas; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * r * 6.5, h = alt * (.68 + rr() * .4); copa.junta(formas.folha(.25, .3, 6, .46), { pos: [x + Math.sin(a) * d, y + h + r * 1.5 - d * .12, z + Math.cos(a) * d], rot: [rr() * 1.2 - .3, rr() * TAU, rr() - .5], esc: r * (1.1 + rr()), cor: ['#ffffff', '#d4e0c4', '#f2f4d0'][i % 3] }); }
}
// largura do tronco em cada altura (para as formigas subirem)
export const larguraTronco = (r, alt, h) => r * (.62 + .75 * Math.pow(1 - Math.min(1, Math.max(0, (h + 1) / alt) * 5), 2.2) - .25 * h / alt);
export function cogumelo(m, x, z, y, t, cor = '#d94a3a') {
  m.cano([[x, y - .2, z], [x + t * .06, y + t * .5, z], [x, y + t, z]], t * .2, t * .13, '#cdbb9b', { seg: 6, lados: 14 });
  m.junta(formas.bola(24, 12), { pos: [x, y + t * .92, z], esc: [t * .62, t * .42, t * .62], cor: (a, b, c) => (b < -.05 ? '#d9bd94' : mix(mix(cor, '#4a2a18', .35), cor, .5 + .5 * Math.sin(a * 5 + c * 4))) });
  for (let i = 0; i < 7; i++) { const a = i * 2.4, b = .3 + (i % 3) * .33; m.bola([x + Math.sin(b) * Math.sin(a) * t * .61, y + t * .92 + Math.cos(b) * t * .41, z + Math.sin(b) * Math.cos(a) * t * .61], t * (.03 + i % 3 * .012), '#d9cdb4', { a: 8, b: 6 }); }
}
export function flor(m, x, z, y, h, cor, miolo = '#ffd34d', r = .9) {
  m.cano([[x, y - .1, z], [x + .15, y + h * .5, z + .1], [x, y + h, z]], .09, .06, '#4f7430', { seg: 5, lados: 6 });
  m.junta(formas.folha(.3, .3), { pos: [x + .1, y + h * .3, z], rot: [-.6, x * 7, 0], esc: [1, 1, 1.5], cor: '#4f7a30' });
  const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y + h, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(.75 + Math.sin(x * 9) * .3, Math.sin(x * 3 + z) * .9, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));
  for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + Math.sin(i * 5) * .06, L = r * (.92 + Math.sin(i * 7 + x) * .1); m.junta(formas.folha(.14, .3, 5, .22), { matriz: M, rot: [-.12 - (i % 2) * .16, a, Math.sin(i * 3) * .2], esc: [r * .8, r, L], cor: (px, py, pz) => mix(cor, '#3a2c20', .42 - pz * .3) }); }
  m.bola([0, .06, 0], [r * .26, r * .14, r * .26], (a, b, c) => mix(mix(miolo, '#4a2a10', .5), miolo, .5 + .5 * Math.sin(a * 23) * Math.sin(c * 23)), { a: 18, b: 12, matriz: M });
}
export function samambaia(m, x, z, y, t, r) {
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * .5, P = k => [x + Math.sin(a) * t * k, y + t * (1.1 * k - .85 * k * k * k), z + Math.cos(a) * t * k]; m.cano([P(0), P(.4), P(.75), P(1.1)], .09, .03, '#7a8f4a', { seg: 8, lados: 5 });
    for (let k = 1; k < 9; k++) for (const s of [-1, 1]) { const q = k / 8.5; m.junta(formas.folha(.15, .2, 4, .3), { pos: P(q * 1.05), rot: [.25, a + s * 1.25, 0], esc: t * .36 * (1.15 - q), cor: '#d5e0b8' }); } }
}
export function pedra(m, x, z, y, t, s) { m.junta(formas.pedra(s % 9 + 1), { pos: [x, y + t * .25, z], rot: [0, s, 0], esc: [t, t * .68, t * .85], cor: (a, b, c) => mix('#77736c', '#a8a297', b * .5 + .5) }); }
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
