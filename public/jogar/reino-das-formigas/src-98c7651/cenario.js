// Liga a placa de vídeo, muda as cores conforme a estação e desenha a câmera pequena.
import * as THREE from '../vendor/three/three.min.js';
import { tempoNaTela } from './clima.js';
import { U, TX, MAT, LEVE, MEDIO, preparaMateriais, carregaTexturas } from './molde.js';
import { UC } from './plantas.js';
import { ESTACOES } from './dados.js';
import { Imagem } from './imagem.js';

export const leve = LEVE, qAuto = LEVE ? 0 : MEDIO ? 1 : 2; // a beleza que cada aparelho começa usando
const C = c => new THREE.Color(c);
// a foto 360° guarda o brilho comprimido; aqui ele volta ao normal e vira luz e reflexo
function luzDoCeu(r) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { t: TX.ceu }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; uniform sampler2D t; void main(){ vec3 n=normalize(d); vec3 c=texture2D(t,vec2(atan(n.z,n.x)/6.2831853+.5,asin(n.y)/3.14159265+.5)).rgb*3.; c=c*c*c; c=mix(c,vec3(dot(c,vec3(.33))),.45); if(n.y>.15) c+=vec3(.5,.56,.62)*smoothstep(.15,.8,n.y); gl_FragColor=vec4(c,1.); }' })));
  const pm = new THREE.PMREMGenerator(r), t = pm.fromScene(s, .02).texture; pm.dispose(); return t;
}
export class Cenario {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.CustomToneMapping; r.toneMappingExposure = 1.5; r.autoClear = false;
    this.maxDpr = Math.min(devicePixelRatio || 1, leve || MEDIO ? 1.5 : 2); this.dpr = this.maxDpr; this.minDpr = Math.min(.85, this.maxDpr); this.lento = 0; this.rapido = 0; this.modo = 'auto'; this.q = qAuto; // q: 2 lindo, 1 médio, 0 leve
    this.alvoPip = new THREE.WebGLRenderTarget(480, 300, { type: THREE.HalfFloatType, samples: leve ? 0 : 4 });
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quadCena = new THREE.Scene();
    this.quadCena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: this.alvoPip.texture } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 v; void main(){ gl_FragColor=texture2D(t,v);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })));
    this.quadCena.children[0].frustumCulled = false; this.n = 0; this.tamanho(); addEventListener('resize', () => this.tamanho()); this.mistura = null;
  }
  // carrega as fotos de textura e faz a luz de floresta que ilumina tudo
  async prepara3D() { await carregaTexturas(leve, this.r); preparaMateriais(); this.env = luzDoCeu(this.r); }
  tamanho() { this.w = innerWidth; this.h = innerHeight; this.r.setPixelRatio(this.dpr); this.r.setSize(this.w, this.h, false); }
  // baixa a nitidez sozinho se o aparelho não der conta, e sobe de novo se sobrar
  ajustaPeso(dt) {
    if (dt > .2) return; if (dt > 1 / 36) { this.lento += dt; this.rapido = 0; } else { this.lento = Math.max(0, this.lento - dt * .7); if (dt < 1 / 55) this.rapido += dt; }
    if (this.modo === 'leve') this.q = 0; else if (this.modo === 'lindo') this.q = 2; else if (this.lento > 1.6 && this.q && this.dpr < this.maxDpr * .8) { this.q--; this.lento = 0; this.dpr = this.maxDpr; this.tamanho(); }
    if (this.lento > 1.6 && this.dpr > this.minDpr) { this.dpr = Math.max(this.minDpr, this.dpr * .84); this.lento = 0; this.tamanho(); } else if (this.rapido > 14 && this.dpr < this.maxDpr) { this.dpr = Math.min(this.maxDpr, this.dpr * 1.12); this.rapido = 0; this.tamanho(); }
  }
  prepara(cena) { cena.environment = this.env; cena.environmentIntensity = .8; }
  // muda as cores aos poucos (dt < 0: na hora)
  estacao(e, dt, cenas, dentro) {
    for (const o of cenas) tempoNaTela.passo(e, dt, o, dentro);
    this.nev = dentro ? 0 : e.nevoa; const k = dt < 0 ? 1 : 1 - Math.exp(-dt * .9), mv = (u, v) => { u.value += (v - u.value) * k; }, mc = (u, v) => (u.value || u).lerp(v, k); const c = e._c ||= { g1: C(e.grama[0]), g2: C(e.grama[1]), f: C(e.folha), ch: C(e.chao), c1: C(e.ceu[0]), c2: C(e.ceu[1]), s: C(e.sol), d: C(e.dentro), f2: C('#1a100a') }; const sol = dentro ? c.d : c.s, nevoa = dentro ? c.f2 : c.c2;
    mv(U.uNeve, e.neve * (dentro ? 0 : 1)); mv(U.uFlor, e.flor); mc(U.uGrama1, c.g1); mc(U.uGrama2, c.g2); mc(U.uFolha, c.f); mc(U.uChao, c.ch); mc(UC.uCeu1, c.c1); mc(UC.uCeu2, c.c2); mc(UC.uCorSol, c.s);
    for (const o of cenas) { o.sol.color.lerp(sol, k); o.cena.fog.color.lerp(nevoa, k); o.sol.intensity += ((dentro ? 3.5 : e.forcaSol) - o.sol.intensity) * k; o.luz.intensity += ((dentro ? .62 : e.luz * .8) - o.luz.intensity) * k; o.cena.environmentIntensity = dentro ? .55 : .85 - .35 * e.neve; if (o.nevoa) { mc(o.nevoa.u.uCor, c.c2); mv(o.nevoa.u.uF, e.nevoa * .2); for (const q of o.nevoa.o) q.visible = !dentro; } if (o.malhaFlores) { o.malhaFlores.visible = U.uFlor.value > .06; o.malhaFlores.scale.y = Math.min(1, .25 + U.uFlor.value); } if (o._cai !== e.id) { o._cai = e.id; o.caindo.estacao(e); } if (o.arco) { const a = o.arco.userData.f; a.value += ((e.clima === 'arco' && !dentro ? 1 : 0) - a.value) * k; o.arco.visible = a.value > .01; } }
  }
  // tira uma foto da paisagem lá de fora, para aparecer no buraco da saída
  fotografa(cena, cam) {
    const r = this.r; this.foto ||= new THREE.WebGLRenderTarget(leve ? 384 : 640, leve ? 312 : 520, { type: THREE.HalfFloatType, samples: leve ? 0 : 4 }); U.uCam.value.copy(cam.position); U.uCorte.value = 999; U.uJog.value.set(0, -99, 0); r.setRenderTarget(this.foto); r.clear(); r.render(cena, cam); r.setRenderTarget(null); return this.foto.texture;
  }
  desenha(cena, cam, foco, pip) {
    const r = this.r; if (pip && this.n++ % (leve ? 7 : 3) === 0) { const w = Math.round(pip.w * Math.min(this.dpr, 1.5)), h = Math.round(pip.h * Math.min(this.dpr, 1.5)); if (this.alvoPip.width !== w || this.alvoPip.height !== h) this.alvoPip.setSize(w, h); U.uCam.value.copy(pip.cam.position); U.uCorte.value = pip.cam.userData.corte ?? 999; U.uJog.value.copy(pip.foco); pip.antes?.(); r.setRenderTarget(this.alvoPip); r.clear(); r.render(pip.cena, pip.cam); r.setRenderTarget(null); pip.depois?.(); }
    U.uCam.value.copy(cam.position); U.uCorte.value = cam.userData.corte ?? 999; U.uJog.value.copy(foco); r.setViewport(0, 0, this.w, this.h); if (this.q) { const I = this.im ||= new Imagem(r); I.tamanho(Math.round(this.w * this.dpr), Math.round(this.h * this.dpr)); I.desenha(cena, cam, this.dist || 30, { dentro: this.dentro ? 1 : 0, frio: U.uNeve.value, simples: this.q < 2, nevoa: this.dentro ? 0 : this.nev || 0, tempo: U.uR.value, corSol: UC.uCorSol.value, corNevoa: UC.uCeu2.value }); r.setRenderTarget(null); } else { r.clear(); r.render(cena, cam); }
    if (pip) { r.setViewport(pip.x, this.h - pip.y - pip.h, pip.w, pip.h); r.render(this.quadCena, this.quadCam); r.setViewport(0, 0, this.w, this.h); }
  }
}
// mostruário: um segundo desenho pequeno, para fotos de menu e para ver a formiga girando na ficha
export class Mostruario {
  constructor() {
    this.tela = document.createElement('canvas'); this.tela.className = 'mostruario'; const r = this.r = new THREE.WebGLRenderer({ canvas: this.tela, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.CustomToneMapping; r.toneMappingExposure = 1.35;
    this.cena = new THREE.Scene(); this.cena.environment = luzDoCeu(r); this.cena.environmentIntensity = 1.3; this.cena.add(new THREE.HemisphereLight('#fff6e6', '#a98a60', 1.1)); const s = new THREE.DirectionalLight('#fff2d8', 3); s.position.set(3, 5, 4); this.cena.add(s); const t = new THREE.DirectionalLight('#bfe0ff', 1.4); t.position.set(-4, 2, -3); this.cena.add(t);
    this.cam = new THREE.PerspectiveCamera(28, 1, .1, 60); this.pivo = new THREE.Group(); this.cena.add(this.pivo); this.fotos = {}; this.ang = .7; this.tam(300, 300);
  }
  tam(w, h) { if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  poe(obj) { this.pivo.clear(); if (!obj) return; const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3()); obj.position.sub(c); this.pivo.add(obj); this.raio = Math.max(t.y * .62, Math.hypot(t.x, t.z) * .5); this.obj = obj; }
  mira(folga = 1) { const f = Math.tan(this.cam.fov * Math.PI / 360) * Math.min(1, this.cam.aspect), d = this.raio / f * folga; this.cam.position.set(0, d * .36, d * .96); this.cam.lookAt(0, 0, 0); }
  quadro(dt, giro = .5) { if (!this.obj) return; this.ang += dt * giro; this.pivo.rotation.y = this.ang; const u = this.obj.userData.u; if (u) { u.uT.value += dt * 7; u.uAnda.value = .55; } this.mira(.95); this.r.render(this.cena, this.cam); }
  foto(nome, obj, ang = .75, t = 128) { if (this.fotos[nome]) return this.fotos[nome]; const w = this.w, h = this.h, pr = this.r.getPixelRatio(); this.r.setPixelRatio(1); this.r.setSize(t, t, false); this.cam.aspect = 1; this.cam.updateProjectionMatrix(); this.poe(obj); this.pivo.rotation.y = ang; this.mira(.7); this.r.render(this.cena, this.cam); const u = this.tela.toDataURL('image/png'); this.r.setPixelRatio(pr); this.w = 0; this.tam(w, h); this.poe(null); this.obj = null; return (this.fotos[nome] = u); }
}
