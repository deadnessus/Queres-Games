// O tempo lá fora: sol, chuva, tempestade, calorão, ventania, neblina, neve e arco-íris. Cada um muda a luz, o chão
// e o jeito de jogar. Dura menos de um minuto e depois vem outro, sorteado conforme a estação.
import * as THREE from '../vendor/three/three.min.js';
import { acaso, limita, amortece } from './util.js';
import { U } from './molde.js';
import { som } from './som.js';

// luz: quanto do sol passa; cinza: quanto o céu fecha; agua: água que entra por segundo; sede: quanto se bebe a mais;
// anda: velocidade lá fora; come: fome a mais; acha: comida que aparece; xp: o que se aprende
export const CLIMAS = {
  sol: { nome: 'Sol', luz: 1, cinza: 0, dura: [34, 52] },
  nublado: { nome: 'Nublado', luz: .42, cinza: .6, dura: [24, 36], anda: 1.05 },
  chuva: { nome: 'Chuva', luz: .26, cinza: .8, dura: [34, 48], chuva: .6, agua: .55, anda: .88, aviso: 'Está chovendo! A água da toca vai encher, mas lá fora o chão fica escorregadio.' },
  tempestade: { nome: 'Tempestade', luz: .12, cinza: 1, dura: [30, 42], chuva: 1, raio: 1, vento: 1, agua: .9, anda: .72, aviso: 'Tempestade com raios! Enche de água, mas é melhor deixar as formigas na toca.' },
  calor: { nome: 'Calorão', luz: 1.22, cinza: -.3, dura: [34, 48], calor: 1, sede: 2.6, anda: .86, acha: 1.25, aviso: 'Que calorão! Todo mundo bebe bem mais água. Cuide para ela não acabar.' },
  vento: { nome: 'Ventania', luz: .8, cinza: .25, dura: [26, 38], vento: 1, anda: .93, folhas: .22, aviso: 'Ventania! O vento derruba folhas pertinho da toca: elas entram sozinhas.' },
  neblina: { nome: 'Neblina', luz: .34, cinza: .7, dura: [28, 40], nevoa: 1.5, calmo: 1, aviso: 'Neblina! Os bichos quase não enxergam: é uma boa hora para buscar comida.' },
  neve: { nome: 'Neve', luz: .6, cinza: .5, dura: [34, 48], neve: 1, anda: .9 },
  nevasca: { nome: 'Nevasca', luz: .2, cinza: .9, dura: [28, 40], neve: 2, vento: 1, nevoa: 1.4, come: 1.35, anda: .68, aviso: 'Nevasca! Está gelado: as formigas comem mais e andam devagar lá fora.' },
  arco: { nome: 'Arco-íris', luz: 1, cinza: 0, dura: [24, 34], xp: 1.5, arco: 1, aviso: 'Olha o arco-íris! As formigas ficam contentes e aprendem mais rápido.' },
};
const SORTE = [ // primavera, verão, outono, inverno
  { sol: 5, nublado: 2, chuva: 4, neblina: 1.5, vento: 1, tempestade: .6 }, { sol: 4, calor: 5, tempestade: 2, nublado: 1, chuva: 1 },
  { sol: 3, vento: 4, neblina: 3, chuva: 2.5, nublado: 2, tempestade: .7 }, { neve: 5, nevasca: 2.4, sol: 2.2, nublado: 1.5, neblina: 1 },
];
const DEPOIS = { nublado: { chuva: 3, tempestade: 2 }, chuva: { arco: 3 }, tempestade: { arco: 5, nublado: 1 } }; // o que costuma vir em seguida
export const climaDe = J => CLIMAS[J.clima] || CLIMAS.sol;
const cinzento = (cor, k, alvo) => '#' + new THREE.Color(cor).lerp(new THREE.Color(alvo), k).getHexString();
const ceus = new Map();
// junta as cores da estação com as do tempo
export function ceuDe(e, k = 'sol') {
  const chave = e.id + k; if (ceus.has(chave)) return ceus.get(chave); const c = CLIMAS[k] || CLIMAS.sol, g = Math.max(0, c.cinza), esc = c.raio ? '#59636b' : '#98a3a9', q = { ...e, _c: undefined, id: chave, clima: k };
  q.ceu = [cinzento(e.ceu[0], g * .85, esc), cinzento(e.ceu[1], g * .75, c.raio ? '#78838a' : c.nevoa ? '#cfd6d6' : '#b3bbbe')]; q.sol = c.calor ? '#ffe2ae' : cinzento(e.sol, g * .7, '#cfd8e2'); q.forcaSol = e.forcaSol * c.luz; q.luz = e.luz * (1 + g * .28 - (c.raio ? .3 : 0)); q.nevoa = e.nevoa * (c.nevoa || (c.calor ? .3 : 1)) + (c.nevoa || 0) * .5; q.chuva = c.chuva || 0;
  q.dentro = e.dentro; if (c.chuva) { q.cai = 'chuva'; q.corCai = '#c9d8e2'; } else if (c.neve) { q.cai = 'neve'; q.corCai = '#ffffff'; } else if (c.vento) { q.cai = 'folha'; q.corCai = e.id === 'primavera' ? '#a8b45a' : '#b9752e'; } q.muito = c.chuva ? c.chuva : c.neve === 2 ? 1 : c.vento ? .5 : .28; q.vento = c.vento || 0; ceus.set(chave, q); return q;
}
export const Clima = {
  get clima() { return climaDe(this.J); },
  get ceu() { return ceuDe(this.est, this.J.clima); },
  mudaClima(k) { const J = this.J, c = CLIMAS[k]; J.clima = k; J.tClima = acaso(...c.dura); J.marcas['viu' + k] = 1; if (k === 'chuva' || k === 'tempestade') J.marcas.chuvas = (J.marcas.chuvas || 0) + 1; this._avisaClima(k); },
  _avisaClima(k) { if (this.acabou) return; som(CLIMAS[k].raio ? 'trovao' : 'vento'); this.fala('clima', k); },
  vidaClima(dt) {
    const J = this.J, c = this.clima; J.tClima -= dt; if (J.tClima <= 0) { const s = { ...SORTE[J.estacao] }, d = DEPOIS[J.clima]; for (const k in d) if (k === 'arco' ? J.estacao !== 3 : s[k]) s[k] = (s[k] || 0) + d[k] * 3; delete s[J.clima]; if (J.tempo < 150) { delete s.tempestade; delete s.calor; } let t = Object.values(s).reduce((a, b) => a + b, 0) * Math.random(), q = 'sol'; for (const k in s) if ((t -= s[k]) <= 0) { q = k; break; } this.mudaClima(q); }
    if (c.agua) J.agua = limita(J.agua + c.agua * dt, 0, this.capAgua); if (c.folhas) J.folhas = Math.min(99, J.folhas + c.folhas * dt);
    if (c.raio && (this._tRaio = (this._tRaio ?? 5) - dt) <= 0) { this._tRaio = acaso(5, 11); this.fala('raio'); }
  },
};
// o que muda na tela aos poucos: chão molhado, pingos, clarão do raio e arco-íris
export const tempoNaTela = {
  clarao: 0, molha: 0,
  passo(q, dt, cena, dentro) { const c = q.chuva || 0; U.uChuva.value = dentro ? 0 : dt < 0 ? c : amortece(U.uChuva.value, c, 1.2, dt); this.molha = dt < 0 ? Math.min(1, c * 1.5) : limita(this.molha + dt * (c ? .09 * (1 + c) : -.022), 0, 1); U.uMolha.value = this.molha; this.clarao = Math.max(0, this.clarao - Math.max(0, dt) * 3.2); if (this.clarao > 0 && !dentro) { const f = this.clarao > .55 && this.clarao < .7 ? .15 : this.clarao; cena.sol.intensity += f * 5; cena.luz.intensity += f * 2.4; } },
  raio() { this.clarao = 1; },
};
// o arco-íris no céu e uma faixa de cor de leve no ar
export function arcoIris() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending, uniforms: { uF: { value: 0 } }, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 p; uniform float uF; void main(){ float t=(length(p.xy)-96.)/8.; vec3 c=clamp(abs(fract(vec3(.0,.667,.333)+(1.-t)*.78)*6.-3.)-1.,0.,1.); gl_FragColor=vec4(c*c,smoothstep(0.,.25,t)*smoothstep(1.,.75,t)*uF*.1*smoothstep(4.,40.,p.y)); }' });
  const o = new THREE.Mesh(new THREE.RingGeometry(96, 104, 90, 1, 0, Math.PI), m); o.visible = false; o.frustumCulled = false; o.onBeforeRender = (r, c, cam) => { o.quaternion.copy(cam.quaternion); o.position.set(0, -86, -62).applyQuaternion(cam.quaternion).add(cam.position); o.updateMatrixWorld(); o.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, o.matrixWorld); }; o.renderOrder = 4; o.userData.f = m.uniforms.uF; return o;
}
// desenhos pequenos do tempo, para a caixa da estação
const NUVEM = '<path d="M8 24a6 6 0 0 1 .6-12A8.500 8.500 0 0 1 25 11.500a6.300 6.300 0 0 1-.5 12.500z" fill="#e6ecef" stroke="#3a2416" stroke-width="1.4"/>', SOL = (x, y, r, c = '#ffc93f') => `<g stroke="${c}" stroke-width="2.200" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `<path d="M${(x + Math.cos(a) * r * 1.45).toFixed(1)} ${(y + Math.sin(a) * r * 1.45).toFixed(1)}L${(x + Math.cos(a) * r * 1.9).toFixed(1)} ${(y + Math.sin(a) * r * 1.9).toFixed(1)}"/>`; }).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`, risco = (l, c) => l.map(([x, y]) => `<path d="M${x} ${y}l-2 5" stroke="${c}" stroke-width="2.200" stroke-linecap="round"/>`).join('');
const D = { sol: SOL(16, 16, 7), nublado: SOL(22, 10, 5) + NUVEM, chuva: NUVEM + risco([[11, 26], [17, 26], [23, 26]], '#6cc4ff'), tempestade: NUVEM + '<path d="M17 20l-5 7h4l-2 5 7-8h-4l2-4z" fill="#ffd23f" stroke="#3a2416" stroke-width=".8"/>', calor: SOL(16, 16, 8, '#ff8a3a'), vento: '<g fill="none" stroke="#d8eef5" stroke-width="2.600" stroke-linecap="round"><path d="M4 12h15a4 4 0 1 0-4-4"/><path d="M4 18h21a4 4 0 1 1-4 4"/><path d="M4 24h10"/></g>', neblina: '<g stroke="#dde5e6" stroke-width="3" stroke-linecap="round"><path d="M6 9h18M4 15h22M8 21h20M5 27h14"/></g>', neve: NUVEM + '<g fill="#fff"><circle cx="11" cy="28" r="1.900"/><circle cx="17" cy="30" r="1.900"/><circle cx="23" cy="28" r="1.900"/></g>', nevasca: '<g stroke="#fff" stroke-width="2.200" stroke-linecap="round"><path d="M16 4v24M5.600 10l20.800 12M26.400 10L5.600 22"/></g>', arco: ['#ff6a5a', '#ffc93f', '#6fd06a', '#5ab4ff'].map((c, i) => `<path d="M${4 + i * 2.600} 25a${12 - i * 2.600} ${12 - i * 2.600} 0 0 1 ${24 - i * 5.200} 0" fill="none" stroke="${c}" stroke-width="2.600"/>`).join('') };
export const iconeClima = k => `<svg class="clima" viewBox="0 0 32 32" role="img" aria-label="${CLIMAS[k]?.nome || 'Sol'}">${D[k] || D.sol}</svg>`;
