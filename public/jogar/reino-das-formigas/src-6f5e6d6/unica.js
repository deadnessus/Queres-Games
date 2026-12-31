// Cada formiga é única: tamanho, corpo, tom da casca, manchinhas, um enfeite achado por aí e um jeitinho só dela.
// Tudo sai do número (id) da formiga: ela é sempre igual a si mesma e nada a mais precisa ser guardado.
import * as THREE from '../vendor/three/three.min.js';
import { FORMIGAS } from './dados.js';
import { novoBicho, novaCoisa } from './modelos.js';
import { sorteio } from './util.js';

export const JEITOS = [
  { k: 'valente', nome: 'Valente', texto: 'Não tem medo de nada: luta 15% melhor.' },
  { k: 'ligeira', nome: 'Apressada', texto: 'Vive correndo: anda 12% mais rápido.' },
  { k: 'dura', nome: 'Casca-dura', texto: 'Aguenta 20% mais golpes.' },
  { k: 'esperta', nome: 'Esperta', texto: 'Escapa das lutas perigosas com mais facilidade.' },
  { k: 'forte', nome: 'Comilona', texto: 'Come bem e carrega 20% mais.' },
  { k: 'cavadora', nome: 'Curiosa', texto: 'Adora ver o que tem na terra: cava 25% mais rápido.' },
  { k: 'aluna', nome: 'Estudiosa', texto: 'Aprende rápido: sobe de nível com menos trabalho.' },
  { k: 'mansa', nome: 'Carinhosa', texto: 'Perto dos ovos, eles nascem mais rápido.' },
];
export const jeito = f => JEITOS[Math.floor(sorteio(f.id * 37 + 11)() * JEITOS.length)];
export const tem = (f, k) => (f._jt ||= jeito(f).k) === k;
const MARCAS = ['#f2dcb0', '#ffb347', '#e8e2d8', '#2a120a', '#d8593a', '#9fc46a'], ENFEITES = ['florinha1', 'florinha2', 'florinha3', 'folhinha', 'chapeuzinho', 'semente'];

export function corpoDe(f) {
  const r = sorteio(f.id * 7919 + 7), F = FORMIGAS[f.tipo], base = F.tam || (f.tipo === 'gigante' ? 1.12 : .82), o = (r(), r(), novoBicho)(f.tipo, base * (.88 + r() * .24) * (1 + (f.nivel - 1) * .014)), u = o.userData.u;
  const claro = .6 + r() * .85, quente = (r() - .5) * .5; o.userData.tom = [claro * (1 + quente), claro, claro * (1 - quente)]; o.material.color.setRGB(...o.userData.tom); if (F.amigo) return o;
  u.uCorpo.value.set((r() - .5) * .42, (r() - .5) * .3); const tipo = Math.floor(r() * 6); u.uMarca.value.set(tipo, r() * 9, .55 + r() * .3); u.uCorMarca.value.set(MARCAS[Math.floor(r() * MARCAS.length)]);
  if (r() < .4) { const n = ENFEITES[Math.floor(r() * ENFEITES.length)], q = novaCoisa(n, false), per = f.tipo === 'exploradora' || f.tipo === 'prateada' || f.tipo === 'costureira'; q.position.set(0, (per ? .61 : .47) + .2, .16); q.rotation.set(-.1, r() * 6, (r() - .5) * .4); if (n === 'semente') q.scale.setScalar(.24); o.add(q); o.userData.enfeite = q; }
  return o;
}
