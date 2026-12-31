// O acabamento da imagem: sombra nos cantinhos, brilho suave, foco de câmera e cores mais ricas.
// Só liga em aparelho que aguenta; no modo leve o jogo desenha direto na tela.
import * as THREE from '../vendor/three/three.min.js';

const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const passe = (uniforms, frag, defs = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: VS, fragmentShader: 'varying vec2 v;\n' + frag, defines: defs, toneMapped: false });
const u = value => ({ value });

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
    this.mDesce = passe({ t: u(null), px: u(new THREE.Vector2()), corta: u(0) }, `uniform sampler2D t; uniform vec2 px; uniform float corta; vec3 L(vec2 o){ return min(texture2D(t,v+o*px).rgb,vec3(corta>.5?14.:60.)); } void main(){ vec3 c=L(vec2(0.))*.25+(L(vec2(-1.,-1.))+L(vec2(1.,-1.))+L(vec2(-1.,1.))+L(vec2(1.,1.)))*.125+(L(vec2(-2.,0.))+L(vec2(2.,0.))+L(vec2(0.,-2.))+L(vec2(0.,2.)))*.0625; gl_FragColor=vec4(c,1.); }`);
    this.mSobe = passe({ t: u(null), b: u(null), px: u(new THREE.Vector2()), k: u(.6) }, `uniform sampler2D t,b; uniform vec2 px; uniform float k; vec3 L(vec2 o){ return texture2D(b,v+o*px).rgb; } void main(){ vec3 c=(L(vec2(-1.,-1.))+L(vec2(1.,-1.))+L(vec2(-1.,1.))+L(vec2(1.,1.)))+2.*(L(vec2(-1.,0.))+L(vec2(1.,0.))+L(vec2(0.,-1.))+L(vec2(0.,1.)))+4.*L(vec2(0.)); gl_FragColor=vec4(mix(texture2D(t,v).rgb,c/16.,k),1.); }`);
    // junta tudo e acerta as cores
    this.uFim = { ...this.uCam, t: u(this.tudo.texture), ao: u(this.canto.texture), bl: u(null), b1: u(null), px: u(new THREE.Vector2()), dist: u(30), dentro: u(0), frio: u(0), r: u(0), temAo: u(1) };
    this.mFim = passe(this.uFim, D + `uniform sampler2D t,ao,bl,b1; uniform vec2 px; uniform float dist,dentro,frio,r,temAo;
      void main(){ vec3 c=texture2D(t,v).rgb, viz=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25; float z=zl(v);
        float bo=smoothstep(.16,.62,abs(z-dist)/dist)*.85; c=max(vec3(0.),c+(c-viz)*.35*(1.-bo)); vec3 fo=texture2D(b1,v).rgb; c=mix(c,fo,bo);
        float a=mix(1.,texture2D(ao,v).r,temAo); c*=mix(vec3(.2,.13,.11),vec3(1.),a);
        vec3 b=texture2D(bl,v).rgb; c=mix(c,b,.075)+b*smoothstep(.55,2.6,max(b.r,max(b.g,b.b)))*.12;
        vec2 q=(v-.5)*vec2(1.,.92); float vi=smoothstep(.28,.82,length(q)); c*=1.-vi*mix(.3,.52,dentro);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        c=gl_FragColor.rgb; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.13); c+=vec3(.02,.007,-.016)*smoothstep(.25,.8,l)*(1.-frio)+vec3(-.006,.0,.014)*(1.-smoothstep(0.,.35,l)); c=max(vec3(0.),c); c=mix(c,c*c*(3.-2.*c),.32*(1.-.85*frio)); c*=1.-.06*frio;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+r,vec2(.06711056,.00583715))))-.5)/255.; }`); this.mFim.toneMapped = true;
  }
  tamanho(w, h) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.tudo.setSize(w, h); const a = Math.max(2, w >> 1), b = Math.max(2, h >> 1); this.canto.setSize(a, b); this.canto2.setSize(a, b); this.niveis.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); this.sobe.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
  }
  faz(mat, alvo) { this.quad.material = mat; this.r.setRenderTarget(alvo); this.r.render(this.cena, this.cam); }
  // "simples": sem a sombra de contato, para placas de vídeo mais fracas
  desenha(cena, cam, dist, { dentro = 0, frio = 0, simples = false } = {}) {
    const r = this.r, F = this.uFim, C = this.uCam; r.setRenderTarget(this.tudo); r.clear(); r.render(cena, cam); C.inv.value.copy(cam.projectionMatrixInverse); C.perto.value = cam.near; C.longe.value = cam.far;
    if (!simples) { const m = this.mCanto.uniforms, B = this.mBorra.uniforms; m.px.value.set(1 / this.w, 1 / this.h); m.foco.value = cam.projectionMatrix.elements[5]; m.alt.value = this.h / this.w; m.raio.value = 1.3; this.faz(this.mCanto, this.canto); B.t.value = this.canto.texture; B.dir.value.set(2 / this.w, 0); this.faz(this.mBorra, this.canto2); B.t.value = this.canto2.texture; B.dir.value.set(0, 2 / this.h); this.faz(this.mBorra, this.canto); }
    let ant = this.tudo; const D = this.mDesce.uniforms; for (const [i, n] of this.niveis.entries()) { D.t.value = ant.texture; D.px.value.set(1 / ant.width, 1 / ant.height); D.corta.value = i ? 0 : 1; this.faz(this.mDesce, n); ant = n; }
    const S = this.mSobe.uniforms; let b = this.niveis[4]; for (let i = 3; i >= 0; i--) { S.t.value = this.niveis[i].texture; S.b.value = b.texture; S.px.value.set(1 / b.width, 1 / b.height); S.k.value = .62; this.faz(this.mSobe, this.sobe[i]); b = this.sobe[i]; }
    F.bl.value = this.sobe[0].texture; F.b1.value = this.niveis[1].texture; F.px.value.set(1 / this.w, 1 / this.h); F.dist.value = dist; F.dentro.value = dentro; F.frio.value = frio; F.r.value = (F.r.value + 7.3) % 97; F.temAo.value = simples ? 0 : 1; this.faz(this.mFim, null);
  }
}
