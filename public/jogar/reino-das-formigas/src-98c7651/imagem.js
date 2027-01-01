// O acabamento da imagem: sombra nos cantinhos, brilho suave, foco de câmera e cores mais ricas.
// Só liga em aparelho que aguenta; no modo leve o jogo desenha direto na tela.
import * as THREE from '../vendor/three/three.min.js';
import { GLSL_RUIDO } from './util.js';

const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const passe = (uniforms, frag, defs = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: VS, fragmentShader: 'varying vec2 v;\n' + frag, defines: defs, toneMapped: false });
const u = value => ({ value });

// "revelação" da foto: contraste e cor de câmera, iguais em todos os modos (também no leve, que desenha direto na tela)
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) { vec3 c=AgXToneMapping(color); float l=dot(c,vec3(.3,.59,.11)); c=max(vec3(0.),mix(vec3(l),c,1.26)); c=pow(c,vec3(1.22)); return mix(c,c*c*(3.-2.*c),.8); }`);
export class Imagem {
  constructor(r) {
    this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.cena = new THREE.Scene(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.cena.add(this.quad); this.w = 0;
    const H = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.tudo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.tudo.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.canto = new THREE.WebGLRenderTarget(4, 4, { ...H, type: THREE.UnsignedByteType }); this.canto2 = this.canto.clone(); this.niveis = [0, 1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(4, 4, H)); this.sobe = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, H));
    const D = 'uniform sampler2D d; uniform mat4 inv; uniform float perto,longe; float zl(vec2 p){ float z=texture2D(d,p).x*2.-1.; return 2.*perto*longe/(longe+perto-z*(longe-perto)); } vec3 pos(vec2 p){ float z=zl(p); vec4 q=inv*vec4(p*2.-1.,-1.,1.); vec3 e=q.xyz/q.w; return e*(z/-e.z); }\n';
    this.uCam = { d: u(this.tudo.depthTexture), inv: u(new THREE.Matrix4()), perto: u(.2), longe: u(420) };
    // sombra de contato: olha em volta de cada ponto e escurece onde tem coisa encostada
    this.mCanto = passe({ ...this.uCam, px: u(new THREE.Vector2()), raio: u(1.3), foco: u(1), alt: u(1) }, D + `uniform vec2 px; uniform float raio,foco,alt;
      void main(){ vec3 p=pos(v); if(-p.z>300.){ gl_FragColor=vec4(1.); return; } vec3 a=pos(v+vec2(px.x,0.))-p, b=p-pos(v-vec2(px.x,0.)), c=pos(v+vec2(0.,px.y))-p, e=p-pos(v-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b, abs(c.z)<abs(e.z)?c:e));
        float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853, R=min(raio*foco/-p.z*.5,.16), s=0.; 
        for(int i=0;i<N;i++){ float k=(float(i)+.5)/float(N), t=g+float(i)*2.399963; vec3 q=pos(v+vec2(cos(t)*alt,sin(t))*R*k)-p; float l=dot(q,q), h=dot(q,n)-.02-.0016*-p.z; s+=max(0.,h)/(l+.06)*smoothstep(raio*raio*1.6,0.,l)*1.; }
        gl_FragColor=vec4(vec3(clamp(1.-s*2.1/float(N)*raio,0.,1.)),1.); }`, { N: 14 });
    this.mBorra = passe({ ...this.uCam, t: u(null), dir: u(new THREE.Vector2()) }, D + `uniform sampler2D t; uniform vec2 dir; void main(){ float z=zl(v), s=texture2D(t,v).r, w=1.; for(int i=1;i<4;i++){ for(int k=-1;k<2;k+=2){ vec2 p=v+dir*float(i*k)*1.35; float g=(1.-float(i)*.2)*max(0.,1.-abs(zl(p)-z)*1.6/(1.+z*.02)); s+=texture2D(t,p).r*g; w+=g; } } gl_FragColor=vec4(vec3(s/w),1.); }`);
    this.mDesce = passe({ t: u(null), px: u(new THREE.Vector2()), corta: u(0) }, `uniform sampler2D t; uniform vec2 px; uniform float corta; vec3 L(vec2 o){ vec3 x=texture2D(t,v+o*px).rgb; float s=x.r+x.g+x.b; return s>=0.&&s<1e6?min(x,vec3(corta>.5?14.:60.)):vec3(0.); } void main(){ vec3 c=L(vec2(0.))*.25+(L(vec2(-1.,-1.))+L(vec2(1.,-1.))+L(vec2(-1.,1.))+L(vec2(1.,1.)))*.125+(L(vec2(-2.,0.))+L(vec2(2.,0.))+L(vec2(0.,-2.))+L(vec2(0.,2.)))*.0625; gl_FragColor=vec4(c,1.); }`);
    this.mSobe = passe({ t: u(null), b: u(null), px: u(new THREE.Vector2()), k: u(.6) }, `uniform sampler2D t,b; uniform vec2 px; uniform float k; vec3 L(vec2 o){ return texture2D(b,v+o*px).rgb; } void main(){ vec3 c=(L(vec2(-1.,-1.))+L(vec2(1.,-1.))+L(vec2(-1.,1.))+L(vec2(1.,1.)))+2.*(L(vec2(-1.,0.))+L(vec2(1.,0.))+L(vec2(0.,-1.))+L(vec2(0.,1.)))+4.*L(vec2(0.)); gl_FragColor=vec4(mix(texture2D(t,v).rgb,c/16.,k),1.); }`);
    // junta tudo e acerta as cores
this.uFim = { ...this.uCam, t: u(this.tudo.texture), ao: u(this.canto.texture), bl: u(null), b1: u(null), px: u(new THREE.Vector2()), dist: u(30), dentro: u(0), frio: u(0), r: u(0), temAo: u(1), mundo: u(new THREE.Matrix4()), solD: u(new THREE.Vector3(-.42, .8, .34).normalize()), corS: u(new THREE.Color()), corN: u(new THREE.Color()), nev: u(0), tempo: u(0), alt: u(1) };
    this.mFim = passe(this.uFim, D + GLSL_RUIDO + `uniform sampler2D t,ao,bl,b1; uniform vec2 px; uniform float dist,dentro,frio,r,temAo,nev,tempo,alt; uniform mat4 mundo; uniform vec3 solD,corS,corN;
      float cir(float z){ return min(max(0.,abs(z-dist)/z-.16)*.015,.0075); }
      void main(){ vec2 qc=(v-.5)*.0011*dot(v-.5,v-.5)*4.; vec3 c=texture2D(t,v).rgb; c.r=texture2D(t,v+qc).r; c.b=texture2D(t,v-qc).b; if(!(c.r+c.g+c.b>=0.)) c=texture2D(b1,v).rgb; vec3 viz=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25; float z=zl(v), k0=cir(z), g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        float bo=smoothstep(.0009,.003,k0); c=max(vec3(0.),c+(c-viz)*.3*(1.-bo));
        // desfoque de lente: junta os pontos vizinhos num disco, como numa câmera de verdade
        vec3 so=min(texture2D(b1,v).rgb,vec3(9.)); float w=1., per=0.; int N=temAo>.5?34:14; for(int i=0;i<34;i++){ if(i>=N) break; float f=(float(i)+.5)/float(N), R=sqrt(f)*.0075, a=float(i)*2.399963+g*6.28; vec2 q=v+vec2(cos(a)*alt,sin(a))*R; float zs=zl(q), ks=cir(zs); if(zs>z) ks=min(ks,k0*1.6); float m=smoothstep(R-.0012,R+.0012,ks); so+=min(texture2D(b1,q).rgb,vec3(9.))*m; w+=m; if(zs<z-.4) per+=m; }
        c=mix(c,so/w,max(bo,smoothstep(0.,.35,per/float(N))));
        float a=mix(1.,texture2D(ao,v).r,temAo); c*=mix(vec3(.16,.11,.09),vec3(1.),a);
        // névoa rasteira com raios de sol passando pelas folhas
        if(nev>.01){ vec3 ro=mundo[3].xyz, rd=(mundo*vec4(pos(v),1.)).xyz-ro; float L=min(length(rd),150.); rd=normalize(rd); const float H=11.; float t0=ro.y>H?(rd.y<-.001?(H-ro.y)/rd.y:L):0.; t0=min(t0,L); int M=temAo>.5?9:4; float dt=(L-t0)/float(M), T=1., fz=.55+.9*pow(max(0.,dot(rd,solD)),4.); vec3 s=vec3(0.);
          for(int i=0;i<9;i++){ if(i>=M) break; vec3 p=ro+rd*(t0+dt*(float(i)+g)); float d=exp(-max(p.y,0.)*.3)*(.04+.3*smoothstep(1.,1.8,nev)+1.9*(1.-.5*smoothstep(1.,1.8,nev))*smoothstep(.44,.8,qf(p.xz*.05+vec2(tempo*.021,tempo*.012)+p.y*.07))); vec2 b=p.xz-solD.xz/solD.y*p.y; float luz=smoothstep(.42,.72,qn(b*.17)*.7+qn(b*.47+5.)*.3); float e=exp(-d*nev*.062*dt); s+=T*(1.-e)*(corN*.46+corS*luz*fz*1.15); T*=e; } c=c*T+s; }
        vec3 b=texture2D(bl,v).rgb; c=mix(c,b,.07)+b*smoothstep(.7,2.8,max(b.r,max(b.g,b.b)))*.09;
        vec2 q=(v-.5)*vec2(1.,.92); float vi=smoothstep(.3,.85,length(q)); c*=1.-vi*mix(.26,.45,dentro);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        c=gl_FragColor.rgb; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.-.08*dentro); c+=vec3(.012,.004,-.01)*smoothstep(.25,.8,l)*(1.-frio)+vec3(-.004,.0,.007)*(1.-smoothstep(0.,.3,l)); c=max(vec3(0.),c);
        float gr=fract(sin(dot(gl_FragCoord.xy+r*13.,vec2(12.9898,78.233)))*43758.5453)-.5; gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb+=gr*.02*(1.-.5*l); }`); this.mFim.toneMapped = true;
  }
  tamanho(w, h) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.tudo.setSize(w, h); const a = Math.max(2, w >> 1), b = Math.max(2, h >> 1); this.canto.setSize(a, b); this.canto2.setSize(a, b); this.niveis.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); this.sobe.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
  }
  faz(mat, alvo) { this.quad.material = mat; this.r.setRenderTarget(alvo); this.r.render(this.cena, this.cam); }
  // "simples": sem a sombra de contato, para placas de vídeo mais fracas
  desenha(cena, cam, dist, { dentro = 0, frio = 0, simples = false, nevoa = 0, tempo = 0, corSol, corNevoa } = {}) {
    const r = this.r, F = this.uFim, C = this.uCam; r.setRenderTarget(this.tudo); r.clear(); r.render(cena, cam); C.inv.value.copy(cam.projectionMatrixInverse); C.perto.value = cam.near; C.longe.value = cam.far;
    if (!simples) { const m = this.mCanto.uniforms, B = this.mBorra.uniforms; m.px.value.set(1 / this.w, 1 / this.h); m.foco.value = cam.projectionMatrix.elements[5]; m.alt.value = this.h / this.w; m.raio.value = 1.3; this.faz(this.mCanto, this.canto); B.t.value = this.canto.texture; B.dir.value.set(2 / this.w, 0); this.faz(this.mBorra, this.canto2); B.t.value = this.canto2.texture; B.dir.value.set(0, 2 / this.h); this.faz(this.mBorra, this.canto); }
    let ant = this.tudo; const D = this.mDesce.uniforms; for (const [i, n] of this.niveis.entries()) { D.t.value = ant.texture; D.px.value.set(1 / ant.width, 1 / ant.height); D.corta.value = i ? 0 : 1; this.faz(this.mDesce, n); ant = n; }
    const S = this.mSobe.uniforms; let b = this.niveis[4]; for (let i = 3; i >= 0; i--) { S.t.value = this.niveis[i].texture; S.b.value = b.texture; S.px.value.set(1 / b.width, 1 / b.height); S.k.value = .62; this.faz(this.mSobe, this.sobe[i]); b = this.sobe[i]; }
    F.bl.value = this.sobe[0].texture; F.b1.value = this.niveis[0].texture; F.px.value.set(1 / this.w, 1 / this.h); F.dist.value = dist; F.nev.value = nevoa; F.tempo.value = tempo; F.alt.value = this.h / this.w; F.mundo.value.copy(cam.matrixWorld); if (corSol) F.corS.value.copy(corSol); if (corNevoa) F.corN.value.copy(corNevoa); F.dentro.value = dentro; F.frio.value = frio; F.r.value = (F.r.value + 7.3) % 97; F.temAo.value = simples ? 0 : 1; this.faz(this.mFim, null);
  }
}
