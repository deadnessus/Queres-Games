// Céu, chão, grama, flores, árvores e o que cai do céu em cada estação.
import * as THREE from '../vendor/three/three.min.js';
import { Molde, formas, U, MAT, TX, LEVE, GLSL_FOTO } from './molde.js';
import { mix, florzinha } from './modelos.js';
import { GLSL_RUIDO, TAU, nuvem, sorteio } from './util.js';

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
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uR; uniform vec3 uJog,uCam; varying float vH; varying float vS; varying vec2 vG;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(normal);')
      .replace('#include <project_vertex>', `vec3 bs=instanceMatrix[3].xyz; vec3 wp=(instanceMatrix*vec4(position,1.)).xyz; float h=position.y; float alt=length(instanceMatrix[1].xyz);
        wp.xz+=vec2(sin(uR*1.3+bs.x*.17+bs.z*.13),cos(uR*1.05+bs.z*.19+bs.x*.07))*.075*h*h*alt;
        vH=h; vG=uv; vS=fract(sin(dot(bs.xz,vec2(12.98,78.23)))*43758.5);
        vec4 mvPosition=viewMatrix*vec4(wp,1.); gl_Position=projectionMatrix*mvPosition;`)
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition=vec4(wp,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uG1,uG2; uniform float uNeve; varying float vH; varying float vS; varying vec2 vG; float lum3(vec3 c){ return dot(c,vec3(.3,.59,.11)); }')
      .replace('#include <color_fragment>', `vec3 cg=mix(uG1*.3,mix(uG1,uG2,.55)*.8,vH*.9+vS*.18-.05); cg=mix(cg,vec3(.42,.33,.15)*(.4+.7*vH),step(.86,vS)*.75); cg=mix(cg,vec3(.62,.66,.72),uNeve*smoothstep(.4,1.,vH)*.7); cg*=.7+.45*vS; float nerv=abs(vG.x-.5)*2.; cg*=.84+.2*step(.5,fract(vG.x*6.))*(1.-smoothstep(.1,.4,fwidth(vG.x*6.)))+.22*smoothstep(.22,.05,nerv); cg=mix(cg,vec3(.36,.27,.12)*(.6+.5*vS),smoothstep(.86,1.,vG.y+vS*.08)*.7); cg=mix(cg,vec3(lum3(cg)),.12); diffuseColor.rgb=cg;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=cg*(cg*1.6+vec3(.012,.02,0.))*smoothstep(.1,.9,vG.y)*.75;')
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;');
  };
  return m;
}
let geoFio, geoLonge;
// de longe, cada fio é uma tirinha simples (bem mais leve)
function fioLonge() { if (geoLonge) return geoLonge; const p = [], n = [], u = [], x = [], r = sorteio(8); for (let k = 0; k < 5; k++) { const a = k * 2.4 + r(), c = Math.cos(a), s = Math.sin(a), h = .5 + r() * .5, q = .15 + r() * .4, ox = (r() - .5) * .3, oz = (r() - .5) * .3, b = p.length / 3; for (const [t, w] of [[0, .035], [.55, .035], [1, .002]]) for (const e of [-1, 1]) { const z = t * t * q * h; p.push(ox + e * w * c + z * s, h * (t - .2 * q * t * t), oz - e * w * s + z * c); n.push(e * c * .4, 1, -e * s * .4); u.push(e * .5 + .5, t); } for (const e of [0, 2]) x.push(b + e, b + e + 1, b + e + 2, b + e + 1, b + e + 3, b + e + 2); } const g = geoLonge = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(x); g.userData.fixo = true; return g; }
export const detalheGrama = (o, perto) => { const g = perto ? fio() : fioLonge(); if (o.geometry !== g) o.geometry = g; };
function fio() { // um tufo com sete fios dobrados no meio, cada um com o seu tamanho e a sua queda
  if (geoFio) return geoFio; const pos = [], nor = [], uv = [], idx = [], N = LEVE ? 3 : 5, r = sorteio(5), Q = LEVE ? 5 : 7;
  for (let k = 0; k < Q; k++) { const a = k * 2.4 + r() * .8, c = Math.cos(a), s = Math.sin(a), h = .4 + r() * .6, cai = .12 + r() * r() * 1.1, W = .02 + r() * .026, torce = (r() - .5) * 1.4, ox = (r() - .5) * .34, oz = (r() - .5) * .34, b = pos.length / 3;
    for (let i = 0; i <= N; i++) { const t = i / N, w = W * Math.min(1, .55 + t * 2) * (1 - Math.pow(t, 2.6) * .97), z = t * t * cai * h, y = h * (t - .3 * cai * t * t * t), T = torce * t, ct = Math.cos(T), st = Math.sin(T); for (const q of [-1, 0, 1]) { const lx = q * w * ct, lz = q * w * st + (q ? 0 : -w * .55), x = lx, zz = z + lz; pos.push(ox + x * c + zz * s, y, oz - x * s + zz * c); const nx = q * .85; nor.push(nx * c + s * .25, .9, -nx * s + c * .25); uv.push(q * .5 + .5, t); } }
    for (let i = 0; i < N; i++) for (const e of [0, 1]) { const q = b + i * 3 + e; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } }
  geoFio = new THREE.BufferGeometry(); geoFio.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geoFio.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geoFio.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geoFio.setIndex(idx); geoFio.userData.fixo = true; return geoFio;
}
// pontos: [[x, y, z, altura], ...]
export function grama(cena, pontos, r, larg = 1) {
  if (!pontos.length) return; const m = new THREE.InstancedMesh(fioLonge(), materialGrama(), pontos.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3();
  pontos.forEach((p, i) => { q.setFromEuler(e.set((r() - .5) * .35, r() * TAU, (r() - .5) * .35)); m.setMatrixAt(i, M.compose(a.set(p[0], p[1] - .05, p[2]), q, b.set(p[3] * larg, p[3], p[3] * larg))); });
  m.computeBoundingSphere(); m.boundingSphere.radius += 3; m.receiveShadow = true; cena.add(m); return m;
}

export function materialChao(quintal = false) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .8 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNeve: U.uNeve, uG1: U.uGrama1, uG2: U.uGrama2, uChao: U.uChao, tT: TX.chao, tTn: TX.chaoR, tM: TX.mata, tMn: TX.mataR, tR: TX.trilha, tRn: TX.trilhaR, tG: TX.gramado, tNn: TX.neveR, uMolha: U.uMolha, uChuva: U.uChuva, uR: U.uR, uGr: { value: quintal ? 1 : 0 }, tA: TX.graos, tAn: TX.graosR, tP: TX.pedra, tPn: TX.pedraR });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aTipo; varying vec3 vNc; varying vec3 vTipo; varying vec3 vMun;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTipo=aTipo; vNc=normal; vMun=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNc; varying vec3 vTipo; varying vec3 vMun; uniform float uNeve,uMolha,uChuva,uR,uGr; uniform vec3 uG1,uG2,uChao; uniform sampler2D tT,tTn,tM,tMn,tA,tAn,tP,tPn,tR,tRn,tG,tNn; vec2 n2d(sampler2D t,vec2 q){ return texture2D(t,q).xy*2.-1.; }' + GLSL_RUIDO + GLSL_FOTO)
      .replace('#include <color_fragment>', `vec2 p=vMun.xz; float n1=qf(p*.07), n2=qf(p*.6), mis=smoothstep(.35,.65,qf(p*.21+4.)); vec2 rel; const float longe=1.;
        vec3 P3=vMun, W3=pesos(normalize(vNc)), gT,rT,gG,rG; float vT,aT,vG,aG; grao(tT,tTn,P3,W3,.165,mis,gT,rT,vT,aT); grao(tT,tTn,P3.zyx+7.,W3.zyx,.043,0.,gG,rG,vG,aG); rG=rG.zyx; vec3 md=vec3(.196,.131,.077);
        vec3 fT=mix(vec3(lum(gT)/.146),gT/md,.7)*mix(.3,1.12,vT)*mix(vec3(1.),mix(vec3(lum(gG)/.146),gG/md,.5)*mix(.7,1.05,vG),.45),
          fM=mix(texture2D(tM,p/17.).rgb,texture2D(tM,vec2(p.y*.61-p.x*.13,-p.x*.61-p.y*.13)/13.+.37).rgb,mis); if(uGr>.5) fM=mix(fM,mix(texture2D(tG,p/15.).rgb,texture2D(tG,vec2(-p.y,p.x)/12.+.3).rgb,mis),smoothstep(.3,.6,n1*.6+n2*.4)); // foto do chão da mata: gravetos, musgo e folhinhas
        vec3 pR=mix(texture2D(tR,p/14.).rgb,texture2D(tR,vec2(p.y,-p.x)/11.+.2).rgb,mis); float aR=lum(pR)*3.2; // foto de trilha: pedrinhas encravadas na terra
        vec3 terra=fT*vec3(.17,.12,.075)*(uChao*2.6+.55)*(.8+.4*n2); float kr=smoothstep(.3,.62,qf(p*.16+31.)+(aR-.8)*.16); terra=mix(terra,pR*mix(.75,1.3,lum(fT)*.5)*(uChao*2.2+.5)*.66,kr*.8); vec3 gu=mix(uG1,uG2,.3+.4*n1); vec3 mato=mix(fM*.62,vec3(lum(fM))*gu/max(.02,lum(gu))*.56,.42)*mix(vec3(1.),gu/max(.02,lum(gu)),.18)*(.62+.55*n2)*mix(.72,1.12,lum(fT)*.55);
        float km=smoothstep(.38,.6,n1*.6+n2*.25+(lum(fM)-.24)*.9+.07-(aT-.4)*.22)*(1.-vTipo.z)*longe; terra*=mix(.78,1.,longe); vec3 c=mix(terra,mato,km*.9); rel=mix(mix(rT.xz*1.1+rG.xz*.7,n2d(tRn,p/14.)*(1.-mis)*1.5+rT.xz*.5,kr*.8),n2d(tMn,p/17.)*1.5*(1.-.6*mis)+rT.xz*.45,km); float asp=1.;
        float ka=smoothstep(.35,.65,vTipo.y+(n2-.5)*.35); if(ka>.01){ vec3 fA,rA; float vA,aA; grao(tA,tAn,P3,W3,.3,mis,fA,rA,vA,aA); fA*=mix(.5,1.1,vA)*vec3(.86,.9,.95); float on=p.x*2.1+p.y*1.2+qf(p*.22)*13.; c=mix(c,fA*(.94+.07*sin(on)+.1*(n2-.5)),ka); rel=mix(rel,rA.xz*.9+vec2(.87,.5)*cos(on)*.2,ka); }
        float kp=smoothstep(.45,.55,vTipo.x); if(kp>.01){ vec2 lt=p/13.; vec2 f=abs(fract(lt)-.5); float junta=smoothstep(.476,.488,max(f.x,f.y)); vec2 lj=floor(lt); float q=qh(lj+3.); vec3 fP=texture2D(tP,p/19.+q*7.).rgb;
          vec3 piso=mix(vec3(.4,.2,.125),vec3(.46,.34,.235),step(.5,q))*(.4+lum(fP)*1.5); piso=mix(piso,terra,junta); c=mix(c,piso,kp); rel=mix(rel,mix((texture2D(tPn,p/19.+q*7.).xy*2.-1.)*vec2(1.,-1.)*.35,rT.xz,junta),kp); asp=mix(1.,mix(.55,1.,junta),kp*(1.-uNeve)); }
        float nv=uNeve*smoothstep(.2,.44,n1*.45+n2*.45+.24-lum(c)*.1)*(1.-.35*vTipo.x); nv=mix(uNeve*smoothstep(.3,.55,qf(p*.4)+.12),nv,longe); c=mix(c,vec3(.66,.7,.76)*(.9+.12*n2),nv); vec2 bN=vec2(.153,.155), rN=mix(n2d(tNn,p/12.)-bN,(n2d(tNn,vec2(p.y*.8+p.x*.6,-p.x*.8+p.y*.6)/10.+.37)-bN).yx,mis)*1.5+(n2d(tNn,p.yx/4.3)-bN)*.5; c=mix(c,c*(.78+.34*smoothstep(-.5,.5,rN.x+rN.y))*mix(vec3(.9,.95,1.04),vec3(1.),n1),nv); rel=mix(rel,rN+rel*.25,nv);
        // chuva: a terra escurece, junta água nos lugares baixos e os pingos fazem rodinhas
        float mol=uMolha*(1.-nv), poc=mol*smoothstep(.56,.6,qf(p*.11+70.)*.8+qn(p*.5+9.)*.14-(aT-.4)*.12+uMolha*.05)*(1.-.0*kp)*smoothstep(.93,.985,normalize(vNc).y);
        c*=1.-.5*mol; c=mix(c,c*.45+vec3(.006,.008,.009),poc); rel*=1.-.94*poc; asp=mix(asp,mix(.55,.04,poc),mol);
        if(uChuva>.01){ for(int i=0;i<2;i++){ vec2 q=p*(i==0?1.1:1.7)+float(i)*13.7; vec2 g=floor(q); float h=qh(g), t=uR*(1.3+h)+h*9.; vec2 o=vec2(qh(g+floor(t)),qh(g+floor(t)+5.))*.5-.25; vec2 d=fract(q)-.5-o; float l=length(d), f=fract(t), w=sin((l-f*.42)*30.)*exp(-abs(l-f*.42)*13.)*(1.-f)*(1.-f)*step(1.-uChuva*.9,qh(g+floor(t)+2.)); rel+=d/max(l,.01)*w*(.04+.5*poc)*mol; } }
        diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(asp,.75,nv);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(rel.x,0.,rel.y,0.)).xyz*.9);');
  };
  m.customProgramCacheKey = () => 'chao8'; return m;
}

// poça: água parada que espelha o céu, com o fundo de lama aparecendo na beirada
export function materialPoca() {
  const m = new THREE.MeshStandardMaterial({ color: '#1c1a12', roughness: .05, metalness: 0, transparent: true, envMapIntensity: 2.4 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uR: U.uR, uChuva: U.uChuva, uNeve: U.uNeve, c1: UC.uCeu1, c2: UC.uCeu2 }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMun; varying vec2 vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMun=(modelMatrix*vec4(position,1.)).xyz; vC=uv*2.-1.;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMun; varying vec2 vC; uniform float uR,uChuva,uNeve; uniform vec3 c1,c2;' + GLSL_RUIDO)
      .replace('#include <color_fragment>', 'float bd=length(vC), gelo=uNeve*smoothstep(.3,.6,qf(vMun.xz*.5)*.5+.4); diffuseColor.rgb=mix(mix(vec3(.02,.018,.011),vec3(.085,.062,.036),smoothstep(.55,1.,bd)),vec3(.5,.58,.64),gelo); diffuseColor.a=1.-smoothstep(.94,1.,bd+(qn(vMun.xz*2.)-.5)*.07);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.05,.35,gelo);')
      .replace('#include <normal_fragment_maps>', `vec2 p=vMun.xz, o=vec2(qn(p*1.1+uR*.35)-.5,qn(p*1.1+9.-uR*.3)-.5)*.05+vec2(qn(p*4.+uR*.7)-.5,qn(p*4.+5.+uR*.6)-.5)*.02; for(int i=0;i<2;i++){ vec2 q=p*(i==0?.9:1.4)+float(i)*7.3, g=floor(q); float h=qh(g), t=uR*(1.1+h)+h*9., f=fract(t); vec2 k=vec2(qh(g+floor(t)),qh(g+floor(t)+5.))*.4-.2, d=fract(q)-.5-k; float l=length(d); o+=d/max(l,.01)*sin((l-f*.45)*44.)*exp(-abs(l-f*.45)*20.)*(1.-f)*.5*step(1.-max(.06,uChuva),qh(g+floor(t)+2.)); } o*=1.-gelo; normal=normalize(normal+(viewMatrix*vec4(o.x,0.,o.y,0.)).xyz);`)
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(cameraPosition-vMun), N=normalize((vec4(normal,0.)*viewMatrix).xyz), R=reflect(-V,N); float fr=.07+.93*pow(1.-max(0.,dot(V,N)),4.); vec3 cu=mix(c2,c1,smoothstep(0.,.7,R.y))*(.75+.5*smoothstep(.45,.75,qf(R.xz/(R.y+.3)*2.2+uR*.01))); cu*=mix(1.,.3,smoothstep(.42,.6,qf(R.xz/(R.y+.35)*3.+vMun.xz*.02+3.))); outgoingLight+=cu*cu*fr*(1.-gelo)*1.1; }
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'poca1'; return m;
}
// folhas secas caídas: foto recortada numa folhinha enrolada
export function folhasSecas(cena, pontos, r) {
  const m = new THREE.MeshStandardMaterial({ map: TX.folhas.value, alphaTest: .5, side: THREE.DoubleSide, roughness: .7 });
  m.onBeforeCompile = s => { s.uniforms.uNeve = U.uNeve; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPm=(instanceMatrix*vec4(position,1.)).xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPm; uniform float uNeve;' + GLSL_RUIDO).replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.4,.5,.1)))*vec3(1.3,.95,.56),.34)*(.95+.65*qn(vPm*.5+7.))*mix(vec3(1.1,1.,.86),vec3(.95,.82,.64),qn(vPm*.23)),vec3(.66,.7,.76),uNeve*.85*smoothstep(.52,.6,qf(vPm*1.6)));').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { const vec3 lh=vec3(.4); float h=dot(texture2D(map,vMapUv).rgb,lh), hx=dot(texture2D(map,vMapUv+dFdx(vMapUv)).rgb,lh)-h, hy=dot(texture2D(map,vMapUv+dFdy(vMapUv)).rgb,lh)-h; vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float dt=dot(px,r1); normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*.3); }').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*diffuseColor.rgb*.2;'); };
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let k = 0; k < 4; k++) {
    const l = pontos.filter((p, i) => i % 4 === k); if (!l.length) continue; const g = new THREE.PlaneGeometry(1, 1, 8, 8); g.rotateX(-Math.PI / 2); const P = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, .05 + x * x * (.22 + k * .05) + Math.max(0, z) * z * .16 + Math.sin(z * 9 + k) * .008); uv.setXY(i, uv.getX(i) * .5 + (k % 2) * .5, uv.getY(i) * .5 + (k < 2 ? .5 : 0)); } g.computeVertexNormals();
    const o = new THREE.InstancedMesh(g, m, l.length); l.forEach((p, i) => o.setMatrixAt(i, M.compose(a.set(p[0], p[1], p[2]), q.setFromEuler(e.set((r() - .5) * .16, r() * TAU, (r() - .5) * .16)), b.setScalar(p[3])))); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); cena.add(o);
  }
}

// ---------- plantas e enfeites (entram num Molde que depois vira uma malha só) ----------
export function arvore(casca, copa, x, z, y, r, alt, sem, folhas = 130, chao) {
  const rr = sorteio(sem), pt = [], K = 6, fa = Array.from({ length: K }, (_, i) => i / K * TAU + rr() * .6); for (let i = 0; i <= 6; i++) { const t = i / 6; pt.push([x + (rr() - .5) * r * .5 * t, y - 1 + alt * t, z + (rr() - .5) * r * .5 * t]); }
  const perto = !!chao, g = (a, b) => { const d = Math.abs(((a - b) % TAU + TAU * 1.5) % TAU - Math.PI); return Math.exp(-((d / .34) ** 2)); };
  casca.madeira(pt, r, r * .5, '#ffffff', { seg: perto ? (LEVE ? 26 : 56) : 10, lados: perto ? (LEVE ? 34 : 76) : 14, passo: 1.9, meio: t => r * (.62 + .62 * Math.pow(1 - Math.min(1, t * 5), 2.2) - .25 * t), forma: (a, t) => { let s = 0; for (const f of fa) s += g(a, f); return 1 + (s * .34 - .1) * Math.pow(1 - Math.min(1, t * 5.5), 1.6); } });
  if (perto) for (let i = 0; i < K + 2; i++) { const a0 = rr() * TAU, L = r * (1.5 + rr() * 1.9), N = 9, p = []; let a = a0, X = x + Math.sin(a) * r * .5, Z = z + Math.cos(a) * r * .5; for (let q = 0; q <= N; q++) { const t = q / N; p.push([X, chao(X, Z) + r * (.62 * Math.pow(1 - t, 2.6) - .02 - .16 * t) + Math.sin(q * 1.9 + i) * r * .03, Z]); a += (rr() - .5) * .42; X += Math.sin(a) * L / N; Z += Math.cos(a) * L / N; } const w = r * (.13 + rr() * .1); casca.madeira(p, w, w * .15, '#ffffff', { seg: LEVE ? 16 : 34, lados: LEVE ? 8 : 16, meio: t => w * (1.35 - 1.2 * t) }); if (i % 2) { const q = p[4], b = a0 + (rr() - .5) * 2.2, l = L * .5, s = [q]; for (let e = 1; e < 5; e++) { const X1 = q[0] + Math.sin(b + e * .12) * l * e / 4, Z1 = q[2] + Math.cos(b + e * .12) * l * e / 4; s.push([X1, chao(X1, Z1) + w * (.5 - e * .16), Z1]); } casca.madeira(s, w * .6, w * .08, '#ffffff', { seg: LEVE ? 8 : 16, lados: LEVE ? 6 : 10 }); } }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + rr(), h = alt * (.55 + i * .08), L = r * 5; casca.madeira([[x, y + h, z], [x + Math.sin(a) * L * .5, y + h + L * .3, z + Math.cos(a) * L * .5], [x + Math.sin(a) * L, y + h + L * .4, z + Math.cos(a) * L]], r * .28, r * .06, '#ffffff', { seg: 6, lados: 7 }); }
  for (let i = 0; i < folhas; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * r * 6.5, h = alt * (.68 + rr() * .4); copa.junta(formas.folha(.25, .3, 6, .46), { pos: [x + Math.sin(a) * d, y + h + r * 1.5 - d * .12, z + Math.cos(a) * d], rot: [rr() * 1.2 - .3, rr() * TAU, rr() - .5], esc: r * (1.1 + rr()), cor: ['#ffffff', '#d4e0c4', '#f2f4d0'][i % 3] }); }
}
// largura do tronco em cada altura (para as formigas subirem)
export const larguraTronco = (r, alt, h) => r * (.62 + .75 * Math.pow(1 - Math.min(1, Math.max(0, (h + 1) / alt) * 5), 2.2) - .25 * h / alt);
export function flor(m, x, z, y, h, cor, miolo = '#ffd34d', r = .9) {
  const s = sorteio(Math.round(Math.abs(x * 17 + z * 5)) + 1); m.cano([[x, y - .1, z], [x + .12, y + h * .5, z + .08], [x, y + h - .04, z]], .055 + r * .02, .042, '#5a7038', { seg: 7, lados: 7 });
  for (let i = 0; i < 3; i++) m.junta(formas.folha(.45, .35, 6, .2), { pos: [x + .06, y + h * (.12 + i * .16), z], rot: [-.75, x * 7 + i * 2.3, 0], esc: [1, .9, 1.35 - i * .25], cor: (a, b, c) => mix('#3f5a28', '#7c9150', c) });
  const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y + h, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(.55 + s() * .5, s() * TAU, 0, 'YXZ')), new THREE.Vector3(1, 1, 1)), N = 26;
  for (let i = 0; i < N; i++) { const fora = i % 2, a = i / N * TAU + (s() - .5) * .16, L = r * (.86 + s() * .2) * (fora ? 1 : .88); m.junta(formas.folha(.16 + (i % 3) * .05, .32, 6, .17), { matriz: M, pos: [0, fora ? -.02 : .015, 0], rot: [-.1 - s() * .16 - (fora ? 0 : .1), a, (s() - .5) * .35], esc: [r * .92, r, L], cor: (px, py, pz) => mix(mix(cor, '#5a4a30', .5 - pz * 1.6), mix(cor, '#ffffff', .22), pz * .8) }); }
  for (let i = 0; i < 9; i++) m.junta(formas.folha(.2, .3, 4, .3), { matriz: M, pos: [0, -.05, 0], rot: [.1, i / 9 * TAU, 0], esc: [r * .3, r * .3, r * .36], cor: '#5f7a3a' });
  m.bola([0, .03, 0], [r * .23, r * .11, r * .23], mix(miolo, '#4a2a10', .45), { a: 16, b: 10, matriz: M }); const F = LEVE ? 20 : 44; for (let i = 0; i < F; i++) { const d = Math.sqrt(i / F), a = i * 2.39996; m.junta(formas.cone(4), { matriz: M, pos: [Math.sin(a) * d * r * .22, .03 + r * .115 * Math.sqrt(1 - d * d * .8), Math.cos(a) * d * r * .22], rot: [Math.cos(a) * d * .8, 0, -Math.sin(a) * d * .8], esc: [r * .016, r * .06, r * .016], cor: mix(miolo, '#8a5210', d < .45 ? .45 : .08) }); }
}
export function samambaia(m, x, z, y, t, r) {
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + r() * .5, L = t * (.8 + r() * .35), P = k => [x + Math.sin(a) * L * k, y + L * (1.05 * k - .82 * k * k * k), z + Math.cos(a) * L * k]; m.cano([P(0), P(.3), P(.6), P(.85), P(1.1)], .07, .015, '#9aa06a', { seg: 10, lados: 5 }); const K = LEVE ? 11 : 20;
    for (let k = 2; k < K; k++) for (const s of [-1, 1]) { const q = k / K * 1.06, l = L * .36 * Math.sin(Math.PI * Math.min(1, .16 + q * .82)) ** .8; m.junta(formas.folha(.22, .25, LEVE ? 3 : 5, .15), { pos: P(q), rot: [.12 + q * .3, a + s * 1.22, 0], esc: [l * 1.05, l, l], cor: (u, v, w) => mix(i % 3 ? '#7f9660' : '#a79a5a', i % 3 ? '#c3cf98' : '#d3c388', w) }); } }
}
export function pedra(m, x, z, y, t, s) { m.junta(formas.pedra(s % 9 + 1, t < 1 ? undefined : LEVE ? 3 : t > 2.5 ? 9 : 5), { pos: [x, y + t * .25, z], rot: [0, s, 0], esc: [t, t * .68, t * .85], cor: (a, b, c) => { const q = nuvem(a * 2.2 + s, c * 2.2 + b); return mix(mix('#6f6b63', '#a19a8c', q + b * .2), '#5c6a34', b > .1 ? Math.max(0, nuvem(a * 1.6 + 9, c * 1.6 + s) - .55) * 3 : 0); } }); }
export { florzinha };
export { cogumelo } from './natureza.js';

// ---------- o que cai do céu: pétalas, pólen, folhas ou neve ----------
export class Caindo {
  constructor(cena, n = 260, caixa = [44, 24, 44]) {
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position);
    const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.u = { uR: U.uR, uCentro: { value: new THREE.Vector3() }, uCor: { value: new THREE.Color() }, uTipo: { value: 0 }, uCaixa: { value: new THREE.Vector3(...caixa) }, uF: { value: 1 }, uVento: { value: 0 } }; this.n = n;
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 aS; uniform float uR,uTipo,uVento; uniform vec3 uCentro,uCaixa; varying vec2 vP; varying float vB; varying float vA;
        void main(){ float vel=uTipo<.5?.8:uTipo<1.5?-.12:uTipo<2.5?1.3:uTipo<3.5?1.5:30.; vec3 p=aS.xyz*uCaixa; if(uTipo<3.5){ p.y-=uR*vel*(.6+aS.w*.8); p.x+=sin(uR*(.4+aS.w)+aS.x*40.)*1.3+uR*(.25+uVento*7.); p.z+=cos(uR*(.3+aS.w*.7)+aS.z*40.)*1.1+uR*uVento*1.6; } else { p.y-=uR*vel*(.85+aS.w*.3); p.x-=(p.y)*(.05+uVento*.16); }
        p=mod(p-uCentro,uCaixa)-uCaixa*.5+uCentro; float dd=length(p-uCentro)/(uCaixa.x*.5); vA=1.-smoothstep(.75,1.,dd);
        float t=uTipo<.5?.17:uTipo<1.5?.075:uTipo<2.5?.42:uTipo<3.5?.085:1.; t*=.7+aS.w*.7; vP=position.xy*2.; vB=aS.w; vec3 o=vec3(position.xy*t,0.);
        if(uTipo<.5||(uTipo>1.5&&uTipo<2.5)){ float a=uR*(1.+aS.w)+aS.x*30.; float c=cos(a),s=sin(a); o=vec3(o.x*c,o.y*cos(a*.7)+o.x*s*.4,o.x*s+o.y*sin(a*.7)); gl_Position=projectionMatrix*viewMatrix*vec4(p+o,1.); }
        else if(uTipo>3.5){ vec3 e=normalize(p-cameraPosition), q=normalize(vec3(-.05-uVento*.16,1.,0.)), l=normalize(cross(e,q)); float cp=length(p-cameraPosition); gl_Position=projectionMatrix*viewMatrix*vec4(p+l*position.x*(.012+.0009*cp)+q*position.y*(1.3+aS.w*1.1),1.); }
        else { vec4 v=viewMatrix*vec4(p,1.); v.xy+=o.xy; gl_Position=projectionMatrix*v; } }`,
      fragmentShader: `uniform vec3 uCor; uniform float uTipo,uR,uF; varying vec2 vP; varying float vB,vA; void main(){ float d; float a=1.;
        if(uTipo<.5) d=length(vP*vec2(1.25+vP.y*.55,1.))-.9+.16*smoothstep(.25,0.,abs(vP.x))*step(.5,vP.y); else if(uTipo<1.5){ d=length(vP)-1.; a=(1.-length(vP))*(.5+.5*sin(uR*2.+vB*40.)); } else if(uTipo<2.5) d=length(vP*vec2(1.9+vP.y*.9,1.))-.95; else if(uTipo<3.5){ d=length(vP)-1.; a=1.-length(vP)*.7; } else { d=-1.; a=(1.-abs(vP.x))*(1.-vP.y*vP.y)*.34; }
        if(d>0.) discard; vec3 c=uCor*(.75+.45*vB); if(uTipo<.5) c*=mix(vec3(.95,.62,.7),vec3(1.),smoothstep(-.9,.3,vP.y))*(.82+.18*smoothstep(0.,.5,abs(vP.x+.1*vP.y)))*(.93+.07*sin(vP.x*38.)); if(uTipo>1.5&&uTipo<2.5) c*=1.-.35*step(abs(vP.x),.07); gl_FragColor=vec4(c,a*vA*uF);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` });
    this.malha = new THREE.Mesh(g, m); this.malha.frustumCulled = false; this.malha.renderOrder = 5; cena.add(this.malha);
  }
  estacao(e) { this.u.uTipo.value = { petala: 0, polen: 1, folha: 2, neve: 3, chuva: 4 }[e.cai]; this.u.uCor.value.set(e.corCai); this.u.uVento.value = e.vento || 0; this.malha.geometry.instanceCount = Math.ceil(this.n * (e.muito || .25)); }
}
