// As batalhas: golpe forte com aviso no chão, investida, recuar, grito da rainha, números que pulam
// e a despedida das formigas que não voltam. Nada de sangue: quem morre vira uma florzinha.
import * as THREE from '../vendor/three/three.min.js';
import { BICHOS, FORMIGAS, forcaDoBicho } from './dados.js';
import { novaCoisa } from './modelos.js';
import { acaso, limita, TAU } from './util.js';
import { som } from './som.js';
import { tem } from './unica.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V();
export const ESPERA = { investida: 11, recuar: 5, grito: 26 };
function mira() { // círculo vermelho que enche antes do golpe forte
  const f = (g, o) => new THREE.Mesh(g.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff4a2e', transparent: true, opacity: o, depthWrite: false, depthTest: false, toneMapped: false })), G = new THREE.Group(); G.add(f(new THREE.RingGeometry(.94, 1, 60), .85), f(new THREE.CircleGeometry(1, 48), .28)); G.children.forEach(q => (q.renderOrder = 4)); return G;
}

export const Batalha = {
  mira,
  // quem está lutando com este bicho agora
  lutando(b) { return this.J.formigas.filter(f => f._alvo === b && f.missao === 'atacar' && !f.tonta && f._lug === b._lug && f._p.distanceTo(b._p) < 11); },
  vidaBatalha(dt) {
    const E = this.esperas ||= { investida: 0, recuar: 0, grito: 0 }; for (const k in E) E[k] = Math.max(0, E[k] - dt); this.recua = Math.max(0, (this.recua || 0) - dt); this.tGrito = Math.max(0, (this.tGrito || 0) - dt);
    if ((this._tBat = (this._tBat || 0) - dt) < 0) { // a luta mais importante perto de onde se está olhando
      this._tBat = .25; this.olhaBatalha();
    }
    this.vidaCaidas(dt);
  },
  olhaBatalha() {
    { let m = 1e9, r = null; for (const b of this.bichos) if (b._lug === this.lug && b._est !== 'foge' && b._em.length) { const d = b._p.distanceTo(this.luz) - b.nivel * 1.5 - (b.rival ? 12 : 0); if (b._p.distanceTo(this.luz) < 30 && d < m) { m = d; r = b; } } if (r && r !== this.batalha?.b) { this.batalha = { b: r }; } else if (!r) this.batalha = null; if (r) this.batalha.g = this.lutando(r); }
  },
  vidaCaidas(dt) {
    const l = this.caidas; if (l) for (let i = l.length - 1; i >= 0; i--) { const c = l[i], o = c.o; c.t += dt; const k = Math.min(1, c.t / .5); o.position.set(c.p.x, c.p.y + Math.max(0, c.alto - c.t * c.t * 22) + Math.sin(k * Math.PI) * .7 + k * .28, c.p.z); o.quaternion.copy(c.q).multiply(c.vira.setFromAxisAngle(_a.set(0, 0, 1), k * Math.PI)); if (c.t > .9 && !c.flor) { c.flor = novaCoisa('petala'); c.flor.position.copy(c.p); c.flor.scale.setScalar(.01); o.parent?.add(c.flor); this.faiscas.fora.solta(_b.copy(c.p).setY(c.p.y + .5), 'coracao', 5); } if (c.flor) c.flor.scale.setScalar(Math.max(.01, Math.min(1, (c.t - .9) * 1.6) * .8 * Math.min(1, (9 - c.t) * 1.5))); if (c.t > 3) o.scale.setScalar(Math.max(.001, c.s * (1 - (c.t - 3) / 1.4))); if (c.t > 9) { o.removeFromParent(); o.material.dispose(); c.flor.removeFromParent(); l.splice(i, 1); } }
  },
  // ---------- ordens durante a luta ----------
  investida() { const B = this.batalha; if (!B || this.esperas.investida > 0) return false; const g = this.lutando(B.b); if (!g.length) return false; this.esperas.investida = ESPERA.investida; g.forEach((f, i) => (f._salto = { t: -i * .06 })); som('estacao'); this.fala('grita', B.b, 'Investida!'); return true; },
  recuar() { const B = this.batalha; if (!B || this.esperas.recuar > 0) return false; this.esperas.recuar = ESPERA.recuar; this.recua = 1.6; som('corre'); return true; },
  gritar() { const B = this.batalha; if (!B || this.esperas.grito > 0) return false; this.esperas.grito = ESPERA.grito; this.tGrito = 9; for (const f of this.J.formigas) if (f.missao === 'atacar' && !f.tonta) { f.vida = Math.min(1, f.vida + .4); this.faiscas.fora.solta(f._p, 'coracao', 2); } som('vence'); this.fala('grita', B.b, 'Coragem!'); return true; },
  // o pulo da investida: todo mundo salta e bate junto
  salta(f, b, dt) { const S = f._salto; if (!S) return false; S.t += dt; if (S.t < 0) return false; const k = S.t / .5, dx = b._p.x - f._p.x, dz = b._p.z - f._p.z, d = Math.hypot(dx, dz) || 1, q = Math.max(0, Math.min(d - BICHOS[b.tipo].raio * b._o.scale.x - .5, 13 * dt)); if (f._lug === 'toca') { f.x += dx / d * q; f.y -= dz / d * q; } else { f._p.x += dx / d * q; f._p.z += dz / d * q; } f._fr.lerp(_a.copy(b._p).sub(f._p).setY(0).normalize(), .3); if (k >= 1) { f._salto = null; f._bote = 1; f._cd = acaso(.7, 1.1); this.fere(b, this.forcaDe(f) * 2.3, f, true); } return true; },
  // a cuspideira luta de longe
  cospe(f, b) { const m = novaCoisa('gota', false); m.scale.setScalar(.32); this.fora.cena.add(m); (this.tiros ||= []).push({ m, a: V(f._p.x, f._p.y + .8, f._p.z), b, t: 0, d: this.forcaDe(f) * acaso(.95, 1.25), f }); f._bote = .35; if (f._lug === this.lug) som('corre'); },
  // foge do golpe por um instante, sem abandonar a luta
  afasta(f, b, dt) { if (!(this.recua > 0)) return false; const R = BICHOS[b.tipo].raio * b._o.scale.x + 4.4, dx = f._p.x - b._p.x, dz = f._p.z - b._p.z, d = Math.hypot(dx, dz) || 1; if (d < R) { const v = Math.max(5, this.vel(f) * 1.9) * dt; if (f._lug === 'toca') { f.x += dx / d * v; f.y -= dz / d * v; } else { f._p.x += dx / d * v; f._p.z += dz / d * v; } f._v = 6; } f._fr.lerp(_a.set(-dx, 0, -dz).normalize(), .2); return true; },
  // ---------- o golpe forte dos bichos ----------
  golpao(b, alvos, dt) {
    const D = BICHOS[b.tipo]; if (b.tipo === 'ninho' || b.tipo === 'rival' || b.tipo === 'pulgao' || b.nivel < 2) return false; let A = b._arma;
    if (!A) { if (!alvos.length) return false; b._gp = (b._gp ?? acaso(3, 5)) - dt; if (b._gp > 0) return false; A = b._arma = { t: 0, R: D.raio * b._o.scale.x + 2.5 + Math.min(1.1, b.nivel * .1), m: mira() }; A.m.position.copy(b._p); A.m.position.y += .3; A.m.scale.setScalar(A.R); this.fora.cena.add(A.m); if (b._lug === this.lug) { som('nao'); this.fala('golpe', b); } }
    A.t += dt; const k = Math.min(1, A.t / 1.35); A.m.position.x = b._p.x; A.m.position.z = b._p.z; A.m.children[1].scale.setScalar(k); A.m.children[0].material.opacity = .6 + .4 * Math.sin(A.t * 18); b._ergue = k; b._o.userData.u.uMord.value = k; if (k < 1) return true;
    this.larga(b); b._gp = acaso(5.5, 8.5); b._bote = 1; b._cd = 1; let n = 0, fugiu = 0; const F = forcaDoBicho(b.tipo, b.nivel) * 1.5; for (const f of [...this.J.formigas]) { if (f._lug !== b._lug || f.tonta || f._sobe) continue; const d = f._p.distanceTo(b._p); if (d > A.R + .3) { if (d < A.R + 3 && f._alvo === b) fugiu++; continue; } if (f._salto || Math.random() < .22 + FORMIGAS[f.tipo].veloz * .045) { fugiu++; this.dano(f._p, 'Desviou!', 'boa'); continue; } n++; this.machuca(f, F * acaso(.85, 1.1), b, 1.5); }
    if (this.recua > 0 && fugiu > 1 && !n) this.ganhaXp(4); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; this.faiscas.fora.solta(_a.set(b._p.x + Math.sin(a) * A.R * .7, b._p.y + .2, b._p.z + Math.cos(a) * A.R * .7), 'terra', 2, .4); } if (b._lug === this.lug) { som('bate'); som('cava'); this.fala('tremor', b._p, .55); } return true;
  },
  larga(b) { if (b._arma) { b._arma.m.removeFromParent(); b._arma.m.children.forEach(q => { q.geometry.dispose(); q.material.dispose(); }); b._arma = null; } b._ergue = 0; },
  dano(p, t, cls) { this.eco?.(p, t, cls); if (this.lug === (p.z > 440 ? 'toca' : 'fora')) this.fala('dano', p, t, cls); },
  // empurrão que volta sozinho: dá peso às mordidas
  empurra1(q, de, f) { const E = q._emp ||= V(); _b.copy(q._p).sub(de).setY(0); if (_b.lengthSq() > 1e-4) E.addScaledVector(_b.normalize(), f).clampLength(0, 1.6); },
  mostraEmp(q, p, dt) { const E = q._emp; if (!E || E.lengthSq() < 1e-4) return; p.add(E); E.multiplyScalar(Math.exp(-7 * dt)); },

  // ---------- quando a energia de uma formiga acaba ----------
  // às vezes ela escapa por pouco e vai descansar; a enfermaria e as curandeiras ajudam muito
  chanceEscapar(f) { return limita((tem(f, 'esperta') ? .5 : .3) + this.soma('enfermaria') * .1 + (this.J.formigas.some(f => f.tipo === 'curandeira' && !f.tonta) ? .12 : 0), 0, .8); },
  cai(f, quem) { if (Math.random() < this.chanceEscapar(f)) { f.vida = 0; f.tonta = true; f.missao = 'livre'; f._alvo = null; f._rota = []; f._salto = null; this.faiscas.fora.solta(f._p, 'tonta', 5); this.avisoRaro('tonta', `${f.nome} escapou por pouco e foi descansar.`, 9); return; } this.morre(f, quem); },
  morre(f, quem) {
    const J = this.J, i = J.formigas.indexOf(f); if (i < 0) return; J.formigas.splice(i, 1); J.marcas.perdas = (J.marcas.perdas || 0) + 1; this.tomba(f); som('ai'); (J.saudades ||= []).push([f.nome, f.tipo, f.nivel, J.ano]); if (J.saudades.length > 30) J.saudades.shift(); this.fala('morreu', f, quem); this.salva();
  },
  // cai de lado e vira uma florzinha
  tomba(f) {
    const ch = f._ar || f._voa ? this.fora.altura(f._p.x, f._p.z) : f._p.y; f._fim = true; f._alvo = null; for (const b of this.bichos) { if (b._pega === f) b._pega = null; if (b._quem === f) b._quem = null; } if (f._no) f._no = null; const o = f._o; if (f._leva) o.remove(f._leva); o.userData.u.uAnda.value = 0; o.userData.u.uPisca.value = 0; (this.caidas ||= []).push({ o, p: f._p.clone().setY(ch), alto: f._p.y - ch, q: o.quaternion.clone(), vira: new THREE.Quaternion(), s: o.scale.x, t: 0, flor: null });
  },
};

