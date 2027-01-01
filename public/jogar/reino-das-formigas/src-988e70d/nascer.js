// O nascimento: o ovo chacoalha, a casca racha aos poucos, os pedaços caem e a formiguinha
// põe a cabeça para fora, olha em volta e sai andando.
import * as THREE from '../vendor/three/three.min.js';
import { OZ } from './toca.js';
import { PEDACOS } from './modelos.js';
import { limita } from './util.js';
import { som } from './som.js';

const v = new THREE.Vector3(), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), um = new THREE.Vector3(1, 1, 1);
const suave = (t, a, b) => { const k = limita((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
// onde a formiguinha está em cada momento: empurra, para, puxa o corpo e anda (segundos, distância)
const PASSEIO = [[4, 0], [4.5, .03], [5, .17], [5.7, .19], [6.1, .4], [6.35, .42], [6.8, .74], [7.9, 1.6], [8.6, 1.6]];
const onde = t => { for (let i = 1; i < PASSEIO.length; i++) if (t < PASSEIO[i][0]) { const [a, x] = PASSEIO[i - 1], [b, y] = PASSEIO[i]; return x + (y - x) * (i === 7 ? limita((t - a) / (b - a), 0, 1) : suave(t, a, b)); } return 1.6; };
// a rachadura anda aos trancos: um empurrão, uma paradinha
const racha = t => .3 * suave(t, 1.5, 1.7) + .22 * suave(t, 2.3, 2.45) + .24 * suave(t, 2.95, 3.1) + .24 * suave(t, 3.5, 3.8);
const tranco = t => { let f = 0; for (const [a, k] of [[.25, .5], [.95, .7], [1.55, 1], [2.3, .9], [2.95, 1.1], [3.5, 1.3]]) if (t > a && t < a + .5) f += k * Math.sin((t - a) / .5 * Math.PI); return f; };

function quebra(N, u) {
  u.mat.userData.u.uAbre.value = 1; u.pedacos.visible = true; N.ped = PEDACOS.map((c, i) => ({ c: new THREE.Vector3(c[0] * u.r, c[1] * u.h, c[2] * u.r), d: new THREE.Vector3(), v: new THREE.Vector3(c[0] * .5, .5 + Math.random() * .4, c[2] * .4 - .7), g: new THREE.Vector3(), w: new THREE.Vector3(Math.random() * 5 - 2, Math.random() * 3 - 1.5, Math.random() * 5 - 2.5), t: i ? 4.05 + i * .13 + Math.random() * .12 : 4 }));
}
// cada pedaço de casca cai sozinho e para no chão ("para cima" aqui dentro é -z, porque o ovo está deitado)
function caem(N, u, t, dt) {
  N.ped.forEach((p, i) => {
    if (t > p.t && !p.fim) { p.v.z += 7 * dt; p.d.addScaledVector(p.v, dt); p.g.addScaledVector(p.w, dt); const ch = u.r * .93; if (p.c.z + p.d.z > ch) { p.d.z = ch - p.c.z; if (p.v.z > .8) { p.v.multiplyScalar(.3); p.v.z *= -.6; p.w.multiplyScalar(.4); } else p.fim = true; } }
    q.setFromEuler(e.set(p.g.x, p.g.y, p.g.z)); M4.compose(v.copy(p.c).add(p.d), q, um); M4.multiply(new THREE.Matrix4().makeTranslation(-p.c.x, -p.c.y, -p.c.z)); u.pedacos.setMatrixAt(i, M4);
  }); u.pedacos.instanceMatrix.needsUpdate = true;
}
// devolve true quando termina
export function cenaNascer(jogo, o, dt) {
  const R = jogo.reino, O = o._o, u = O.userData, N = o._n ||= { t: 0, toc: 0, x: O.position.x, y: O.position.y, z: O.position.z, ang: O.rotation.y }, t = N.t += dt, U = u.mat.userData.u, sx = Math.sin(N.ang), sz = Math.cos(N.ang);
  if (!N.ini) { N.ini = 1; N.esc = O.scale.x; R.chamaParteiras(o); jogo.ninho = null; document.body.classList.add('nascendo'); }
  R._berco = { x: N.x + sx * .5, y: OZ - N.z - sz * .5 };
  const anda = t > 4 ? onde(t) : 0; jogo.cine = { p: v.set(N.x + sx * (.25 + anda * .6), N.y + .25, N.z + sz * anda * .6 + .2).clone(), t: .3, inc: .98, d: 5.2 - suave(t, 0, 3) * 1.7 }; jogo.cine.p.nasce = true;
  { const g = R.rainha; if (!g.trono && !R.J.ovos.some(q => q.espera) && Math.hypot(g.x - N.x, g.y - (OZ - N.z)) < 4.5) { g._rota.length = 0; const y = OZ - N.z, k = 1 - Math.exp(-3 * dt); g.x += (N.x - sx * 1.9 - g.x) * k; g.y += (y + 2.9 - g.y) * k; g.frente.lerp(v.set(sx * .5, 0, 1).normalize(), k); g.t = Math.max(g.t, 4); } } // a rainha dá espaço e fica olhando
  U.uVivo.value = 1; U.uRac.value = racha(t);
  const f0 = tranco(t); O.position.y = N.y; O.rotation.set(Math.sin(t * 43) * .035 * f0, N.ang + Math.sin(t * 29) * .06 * f0, Math.sin(t * 34) * .17 * f0); O.scale.setScalar(N.esc * (1 + .018 * f0 * Math.sin(t * 21)));
  const n = [.25, .95, 1.55, 2.3, 2.95, 3.5].filter(a => t > a).length; if (n > N.toc) { N.toc = n; som('cava'); jogo.ctrl.treme(.1 + n * .04, 70); }
  if (t < 4) return false;
  if (!N.f) { N.f = R.nasce(o, true); quebra(N, u); jogo.ctrl.treme(.35, 160); N.ant = 0; }
  caem(N, u, t, dt); U.uAbre.value = 1 + suave(t, 5.1, 5.8); R._bebe = N.f;
  { const f = N.f, M = f._o, w = M.userData.u, vel = (anda - N.ant) / Math.max(dt, .001), k = limita(vel * 1.6, 0, 1), fora = suave(anda, .5, 1), tam = M.scale.x; N.ant = anda;
    f.x = N.x + sx * anda; f.y = OZ - (N.z + sz * anda); f._fr.set(sx, 0, sz); f._t = 8; f._rota.length = 0; R.coloca(f); M.position.copy(f._p); M.position.y = Math.max(M.position.y, N.y - .04 * (1 - fora)) + (1 - fora) * .04;
    // olha para um lado e para o outro quando para; puxa o corpo quando anda
    const olha = (1 - k) * Math.sin(t * 3.1) * .1; M.rotation.set((1 - fora) * -.1 - k * (1 - fora) * .1, N.ang + olha + Math.sin(t * 17) * .05 * k * (1 - fora), 0);
    w.uBoca.value = anda > 1.3 ? -99 : (u.h * .12 * N.esc - anda) / tam; w.uAnda.value = k; w.uT.value += dt * vel * 9 / tam * .55; w.uMord.value = .35 * (1 - k) * (.5 + .5 * Math.sin(t * 8)); if (k > .2 && anda < .8) O.rotation.z = Math.sin(t * 23) * .035; }
  if (t < 8.6) return false;
  N.f._o.userData.u.uBoca.value = -99; N.f._t = 2; jogo.cine = null; R._bebe = R._berco = null; (jogo.restos ||= []).push({ O, t: 0 }); document.body.classList.remove('nascendo'); return true;
}
// a casca vazia fica um pouco no ninho e depois vira terra
export function limpaCascas(jogo, dt) {
  const l = jogo.restos; if (!l?.length) return; for (let i = l.length - 1; i >= 0; i--) { const r = l[i]; r.t += dt; const k = suave(r.t, 7, 9); r.O.scale.y = r.O.scale.x * Math.max(.01, 1 - k); r.O.position.y -= k * dt * .12; if (k < 1 && r.O.parent) continue; r.O.removeFromParent(); r.O.userData.mat.dispose(); r.O.userData.pedacos.dispose(); l.splice(i, 1); }
}
