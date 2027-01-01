// O voo: quando o reino aprende a voar, as formigas chegam a lugares altos, presos nos troncos das árvores.
// A colmeia e o vespeiro são lutas no ar; a flor alta, o cacho de frutas e o ninho de passarinho dão coisas boas.
import * as THREE from '../vendor/three/three.min.js';
import { BICHOS, FORMIGAS, vidaDoBicho, forcaDoBicho } from './dados.js';
import { NIVEL_VOAR } from './especies.js';
import { larguraTronco } from './plantas.js';
import { novoBicho, novaCoisa, abreAsas } from './modelos.js';
import { acaso, escolhe, limita, amortece, sorteio } from './util.js';
import { som } from './som.js';


const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), CIMA = V(0, 1, 0);
export const ALTOS = {
  colmeiao: { luta: true }, vespeiro: { luta: true },
  floralta: { nome: 'Flor do alto', texto: 'Uma flor enorme presa no tronco, cheia de néctar doce. Só quem voa chega nela.', q: 6, volta: 150 },
  cacho: { nome: 'Cacho de frutas', texto: 'Frutinhas maduras penduradas bem lá em cima. Cada formiga traz uma bem grande.', q: 8, volta: 170 },
  ninhoave: { nome: 'Ninho vazio', texto: 'Um passarinho morou aqui e já foi embora. Ficaram penas e sementes.', q: 5, volta: 220 },
};
const ORDEM = ['colmeiao', 'floralta', 'cacho', 'ninhoave', 'vespeiro', 'floralta', 'colmeiao', 'cacho'];

export const Voo = {
  get sabeVoar() { return this.J.nv >= NIVEL_VOAR; },
  podeVoar(f) { return this.sabeVoar || !!FORMIGAS[f.tipo].voa; },
  get alguemVoa() { return this.sabeVoar || this.J.formigas.some(f => FORMIGAS[f.tipo].voa); },
  // escolhe os troncos uma vez só; depois fica guardado no reino
  preparaAltos() {
    const J = this.J, T = this.fora.arvores; if (!Array.isArray(J.altos) || J.altos.some(A => !ALTOS[A?.k] || !T[A.a])) {
      const r = sorteio(J.lugar.length * 31 + 5), l = T.map((t, i) => [i, Math.hypot(t.x, t.z)]).sort((a, b) => a[1] - b[1]).map(q => q[0]);
      J.altos = ORDEM.map((k, i) => ({ id: J.prox++, k, a: l[i % l.length], g: (i % 2 ? -1 : 1) * (.15 + r() * .5) + (i >= l.length ? .9 : 0), h: 5.6 + r() * 2.4, q: ALTOS[k].q || 0, nivel: k === 'vespeiro' ? 6 : i ? 5 : 2, volta: 0 }));
    }
    for (const A of J.altos) this.poeAlto(A, true);
  },
  lugarAlto(A) { const t = this.fora.arvores[A.a], R = larguraTronco(t.R, t.alt, A.h) + (ALTOS[A.k].luta ? .75 : .12); return V(t.x + Math.sin(A.g) * R, this.fora.altura(t.x, t.z) + A.h, t.z + Math.cos(A.g) * R); },
  poeAlto(A) {
    A._p ||= this.lugarAlto(A); const cheio = !(A.volta > (this.J.tempo || 0));
    if (ALTOS[A.k].luta) { if (!cheio || this.espelho || this.bichos.some(b => b.alto === A)) return; const b = { id: 'b' + A.id, tipo: A.k, nivel: A.nivel, vida: limita(A.vida || 1e9, 1, vidaDoBicho(A.k, A.nivel)), alto: A }; this.corpoBicho(b, 'fora'); this.prendeAlto(b); return; }
    if (!A._o) { A._o = novaCoisa(A.k); A._o.position.copy(A._p); A._o.rotation.y = A.g; this.fora.cena.add(A._o); } A._o.userData.cheio = cheio && A.q > 0;
  },
  prendeAlto(b) { const A = b.alto; b._p.copy(A._p ||= this.lugarAlto(A)); b._casa = b._p.clone(); b._fr.set(Math.sin(A.g), 0, Math.cos(A.g)); b._o.position.copy(b._p); b._o.scale.setScalar(1 + Math.min(.35, b.nivel * .03)); this.poeGuardas(b); },
  // as abelhas (ou vespas) que rodam em volta
  poeGuardas(b) { const g = b._guardas = new THREE.Group(), t = b.tipo === 'vespeiro' ? 'vespa' : 'abelha', n = 4 + Math.min(4, b.nivel >> 1); for (let i = 0; i < n; i++) { const o = novoBicho(t, t === 'vespa' ? .46 : .5); o.userData.i = i; o.castShadow = false; g.add(o); } this.fora.cena.add(g); },
  vivePendurado(b, dt) {
    const o = b._o, u = o.userData.u, t = performance.now() * .001, bravo = b._em.length > 0 || b._bravo > 0, F = b._est === 'foge'; b._bote = Math.max(0, (b._bote || 0) - dt * 3); u.uPisca.value = Math.max(0, u.uPisca.value - dt * 4);
    if (F) { b._q = (b._q || 0) + dt * 14; b._p.y = Math.max(this.fora.altura(b._p.x, b._p.z) + .4, b._p.y - b._q * dt); if (b._t > 1.2) o.scale.multiplyScalar(1 - dt * 3); } const k = b._ergue || 0;
    o.position.copy(b._p); o.rotation.set(Math.sin(t * (1.3 + k * 26)) * (.03 + k * .05) + (F ? b._t * .8 : 0), b.alto?.g ?? o.rotation.y, Math.sin(t * (1.7 + k * 31)) * (.03 + k * .05));
    b._guardas?.children.forEach((q, i) => { const w = (bravo ? 2.6 : .8) * (i % 2 ? 1 : -1), a = t * w + i * 2.4, R = BICHOS[b.tipo].raio * (F ? 1.6 + b._t * 5 : bravo ? 1.5 + .5 * Math.sin(t * 3 + i * 2) : 1.35 + (i % 3) * .25), y = Math.sin(t * 1.3 + i * 1.9) * 1.1 + (F ? b._t * 4 : 0); q.position.set(b._p.x + Math.sin(a) * R, b._p.y - .5 + y, b._p.z + Math.cos(a) * R); q.rotation.y = a + (w > 0 ? 1 : -1) * Math.PI / 2; q.userData.u.uMord.value = bravo ? 1 : 0; });
  },
  // a colmeia e o vespeiro não andam: picam quem chega perto e juntam força para o enxame
  vidaAlto(b, dt) {
    if (b._est === 'foge') { this.larga(b); this.vivePendurado(b, dt); if (b._t > 2.3) { b._fim = true; this.someGuardas(b); this.fora.cena.remove(b._o); b._o.material.dispose(); this.bichos.splice(this.bichos.indexOf(b), 1); } return; }
    b._bravo = Math.max(0, (b._bravo || 0) - dt); const D = BICHOS[b.tipo], l = b._em.filter(f => f._p.distanceTo(b._p) < D.raio + 3.6);
    if ((l.length || b._arma) && this.golpao(b, l, dt)) { /* o enxame está se juntando */ } else if (l.length) { b._cd -= dt; if (b._cd < 0) { b._cd = 1.3; b._bote = 1; this.machuca(escolhe(l), forcaDoBicho(b.tipo, b.nivel) * acaso(.85, 1.15), b); } } else if (!b._bravo) b.vida = Math.min(vidaDoBicho(b.tipo, b.nivel), b.vida + dt * 4);
    this.vivePendurado(b, dt);
  },
  someGuardas(b) { if (!b._guardas) return; b._guardas.removeFromParent(); b._guardas.children.forEach(q => q.material.dispose()); b._guardas = null; },
  venceuAlto(b) { const A = b.alto, J = this.J; A.volta = J.tempo + 300; A.nivel = Math.min(12, A.nivel + 1); A.vida = 0; J.marcas.colmeias = (J.marcas.colmeias || 0) + 1; for (let i = 0; i < 4; i++) this.faiscas.fora.solta(_a.copy(b._p), 'estrela', 12, 2); },
  vidaVoo(dt) {
    for (const A of this.J.altos || []) { if (A._o) { const s = amortece(A._o.scale.x, A._o.userData.cheio ? 1 : .55, 3, dt); A._o.scale.setScalar(s); } A._res = 0; } if (this.espelho || (this._tVoo = (this._tVoo || 0) - dt) > 0) return; this._tVoo = 1; const J = this.J;
    for (const A of J.altos) { if (A.volta && A.volta <= J.tempo) { A.volta = 0; A.q = ALTOS[A.k].q || 0; } const b = ALTOS[A.k].luta && this.bichos.find(q => q.alto === A); if (b) { const m = vidaDoBicho(b.tipo, b.nivel) / 10; A.vida = Math.ceil(b.vida / m) * m; } this.poeAlto(A); }
  },
  // no aparelho de quem visita: só mostra
  espelhaAltos(velhos) { for (const A of this.J.altos || []) { const v = velhos?.find(q => q.id === A.id); if (v && v !== A) { A._o = v._o; A._p = v._p; } } for (const A of this.J.altos || []) this.poeAlto(A); },

  // ---------- uma formiga voando ----------
  asas(f, abre) { const o = f._o, tem = o.userData.asas; if (abre ? tem?.userData.voando : !tem?.userData.voando) return; if (FORMIGAS[f.tipo].voa) return; const fixa = this.especie.V?.asas; if (!abre && !fixa) { tem.removeFromParent(); o.userData.asas = null; } else abreAsas(o, f.tipo, abre, fixa || 1.3); },
  // vai pelo ar até um ponto; primeiro sobe, depois segue; devolve verdadeiro quando chega
  voaAte(f, x, y, z, dt, perto = .5) {
    const dx = x - f._p.x, dz = z - f._p.z, d = Math.hypot(dx, dz), chao = this.fora.altura(f._p.x, f._p.z), alvo = d > 5 ? Math.max(y, chao + 6.5) : y, v = this.vel(f) * 1.55 * limita((f._p.y - chao) / 2, .25, 1); if (d > .02) { const p = Math.min(d, v * dt); f._p.x += dx / d * p; f._p.z += dz / d * p; f._v = d > .4 ? v : 0; if (d > .5) f._fr.lerp(_b.set(dx / d, limita((alvo - f._p.y) * .1, -.3, .3), dz / d), 1 - Math.exp(-4 * dt)); }
    f._p.y += limita(alvo - f._p.y, -5.5 * dt, 4.6 * dt); return d < perto && Math.abs(y - f._p.y) < .6;
  },
  // devolve verdadeiro se cuidou da formiga neste instante
  formigaAr(f, dt) {
    const b = f.missao === 'atacar' && f._alvo?.alto ? f._alvo : null, quer = !f.tonta && this.podeVoar(f) && ((b && b._est !== 'foge') || f.missao === 'voar');
    if (!f._ar) { if (!quer) return false; if (f._lug !== 'fora') return false; if (Math.hypot(f._p.x, f._p.z) < 3) { this.anda(f, f._p.x * 3 + .1, f._p.z * 3 + .1, dt, .2); } f._ar = { t: 0 }; this.asas(f, true); if (f._lug === this.lug) som('corre'); }
    const S = f._ar; S.t += dt; f._v = 0; f._ci.lerp(CIMA, 1 - Math.exp(-5 * dt));
    if (quer && !f._carga) { if (b) this.lutaAr(f, b, dt); else this.colheAr(f, dt); }
    else if (f._carga && !f.tonta) { if (this.voaAte(f, 0, this.fora.altura(0, 0) + .8, 0, dt, 1.4)) { this.pousou(f); this.entra(f); return true; } } // leva para casa pelo ar
    else { const chao = this.fora.altura(f._p.x, f._p.z), sai = 2.2 * dt; for (const t of this.fora.arvores) { const dx = f._p.x - t.x, dz = f._p.z - t.z, d = Math.hypot(dx, dz); if (d < t.R * 1.12 + 1.2) { f._p.x += dx / d * sai; f._p.z += dz / d * sai; } } f._p.y -= 5 * dt; if (f._p.y <= chao + .1) { f._p.y = chao; this.pousou(f); } }
    if (f._ar) { this.longeDosOutros(f, dt); if (!quer || f._carga) this.fora.empurra(f._p, .3); f.vida = Math.min(1, f.vida + dt / 160); f._cd -= dt; this.mostra(f, dt, Math.max(2, f._v)); } return true;
  },
  pousou(f) { f._ar = null; f._cam = null; this.asas(f, false); },
  longeDosOutros(f, dt) { for (const g of this.J.formigas) if (g !== f && g._ar) { _b.copy(f._p).sub(g._p); const d = _b.lengthSq(); if (d < 1.4 && d > 1e-4) f._p.addScaledVector(_b.normalize(), (1.2 - Math.sqrt(d)) * dt * 3); } },
  // no ar, cada uma fica num ponto da bolha em volta da colmeia, avança, morde e volta
  lutaAr(f, b, dt) {
    const A = b.alto, R = BICHOS[b.tipo].raio * b._o.scale.x, a = A.g + Math.sin(f.id * 2.4 + performance.now() * .0004) * 1.15, y = b._p.y + Math.sin(f.id * 1.7) * 1.3; let r = R + 1.25; b._em.push(f);
    if (this.recua > 0) r = R + 5.2; else if (f._salto) { f._salto.t += dt; if (f._salto.t > 0) r = R * .7; if (f._salto.t > .5) { f._salto = null; f._bote = 1; f._cd = 1; this.fere(b, this.forcaDe(f) * 2.3, f, true); } } else if (f._cd < .25) r = R + .2;
    const x = b._p.x + Math.sin(a) * r, z = b._p.z + Math.cos(a) * r, d = f._p.distanceTo(b._p); this.voaAte(f, x, y, z, dt); if (d < R + 6) { if (this.recua > 0 || f._salto) f._p.lerp(_a.set(x, y, z), 1 - Math.exp(-5 * dt)); f._fr.lerp(_a.copy(b._p).sub(f._p).setY(0).normalize(), 1 - Math.exp(-9 * dt)); }
    if (f._cd < 0 && d < R + 1.9 && !(this.recua > 0) && b._est !== 'foge') { f._cd = acaso(1, 1.3); f._bote = 1; this.fere(b, this.forcaDe(f) * acaso(.85, 1.15), f); }
  },
  altoLivre(f) { let m = 1e9, r = null; for (const A of this.J.altos) if (!ALTOS[A.k].luta && A.q > (A._res || 0) && !A.volta) { const d = A._p.distanceTo(f._p) + (A._res || 0) * 9; if (d < m) { m = d; r = A; } } return r; },
  colheAr(f, dt) {
    let A = f._alvo?.k && ALTOS[f._alvo.k] ? f._alvo : null; if (A && (A.q < 1 || A.volta)) A = f._alvo = null; if (!A) A = f._alvo = this.altoLivre(f);
    if (!A) { if (!f._anda || this.voaAte(f, f._anda[0], this.fora.altura(...f._anda) + 5 + f.id % 3, f._anda[1], dt, 1.5)) { if (f._anda && Math.random() < .22) { f._carga = { tipo: escolhe(['petala', 'pena', 'semente', 'semente', 'casca']), qtd: 1, item: true }; this.faiscas.fora.solta(f._p, 'estrela', 6); } f._anda = this.ponto(14, 92, 1); } return; } // nada no alto: dá uma volta e às vezes acha algo no ar
    A._res = (A._res || 0) + 1; const a = A.g + (f.id % 5 - 2) * .3, x = A._p.x + Math.sin(a) * .9, z = A._p.z + Math.cos(a) * .9; if (!this.voaAte(f, x, A._p.y + .35 + (f.id % 3) * .25, z, dt, .7)) return; f._fr.lerp(_a.copy(A._p).sub(f._p).setY(0).normalize(), 1 - Math.exp(-6 * dt)); f._pega = (f._pega || 0) + dt;
    if (f._cd < 0) { f._cd = .55; f._bote = 1; this.faiscas.fora.solta(_a.copy(A._p), A.k === 'ninhoave' ? 'casca' : 'migalha', 3); } if (f._pega < 2) return; f._pega = 0; A.q--; if (A.q < 1) A.volta = this.J.tempo + ALTOS[A.k].volta; const r = Math.random(), item = t => ({ tipo: t, qtd: 1, item: true });
    f._carga = A.k === 'floralta' ? (r < .3 ? item('petala') : r < .6 ? item('mel') : { tipo: 'fruto', qtd: Math.round(this.carga(f) * 1.5) }) : A.k === 'cacho' ? { tipo: 'fruto', qtd: Math.round(this.carga(f) * 2.2) } : item(r < .6 ? 'pena' : 'semente');
    f._alvo = null; this.J.marcas.voou = (this.J.marcas.voou || 0) + 1; this.ganhaXp(3); this.xp(f, 2);
  },
};
