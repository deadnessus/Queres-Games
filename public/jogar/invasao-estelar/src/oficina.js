// Oficina (etapa E do plano 3D, issue #35): depois de cada chefão derrotado, a partida para e o piloto escolhe 1 de 3
// melhorias, que valem até o fim da partida (a lista e os números estão em dados.js, MELHORIAS e MELHORIA).
// As 3 opções saem da semente da partida e do número da volta que vai começar, nunca do jeito de jogar: no desafio do
// dia e no desafio por código, todo mundo recebe as mesmas. Uma melhoria no máximo (ou a nave extra com as naves
// cheias) dá lugar à próxima do sorteio. A escolha fica gravada em `p.escolhas`, junto com as entradas: a partida
// continua repetível. Só com 1 piloto (o jogo, o Recruta e os desafios): o esquadrão e o duelo não têm oficina.
// Aqui ficam também os drones (a melhoria "Drone ajudante"); os lasers deles andam em motor.js, como os da nave.
// Sem tela nem canvas (testado com node --test).
import * as L from './logica.js?v=20';
import { MELHORIAS, MELHORIA, DIFICULDADE, COMBO, CAPSULA } from './dados.js?v=20';

// (um esquadrão que ficou com 1 piloto também não; nem a campanha, em que o prêmio são as estrelas)
export const oficinaLigada = (p) => p.pilotos === 1 && !p.esquadrao && !p.campanha;

export const melhoriaPorId = (id) => MELHORIAS.find((m) => m.id === id);

// Nível de cada melhoria, todas em 0 (a nave extra conta quantas vezes foi escolhida).
export function novasMelhorias() {
  const m = {};
  for (const x of MELHORIAS) m[x.id] = 0;
  return m;
}

// A ordem do sorteio da oficina que abre antes da volta `volta` (1 depois do 1º chefão, 2 depois do 2º...): todas as
// melhorias, das mais sorteadas para as menos, pelo peso de cada uma. Só depende da semente e da volta.
export function sorteioDaOficina(semente, volta) {
  const r = L.criarSorteio((semente ^ Math.imul(volta + 1, 0x9e3779b1)) >>> 0);
  r(); // o primeiro número sai muito parecido para sementes vizinhas (os desafios usam sementes em sequência)
  const resto = MELHORIAS.slice();
  const ordem = [];
  while (resto.length) {
    const total = resto.reduce((s, m) => s + m.peso, 0);
    let x = r() * total;
    let i = 0;
    for (; i < resto.length - 1; i++) {
      x -= resto[i].peso;
      if (x < 0) break;
    }
    ordem.push(resto.splice(i, 1)[0].id);
  }
  return ordem;
}

// Ainda dá para escolher esta melhoria? (no máximo, não; a nave extra, só se as naves não estiverem cheias)
export function disponivel(p, id) {
  if (id === 'nave') return p.vidas < L.VIDAS_MAX;
  const m = melhoriaPorId(id);
  return Boolean(m) && p.melhorias[id] < m.max;
}

// As opções da oficina (até 3): as primeiras do sorteio que ainda dá para escolher.
export function opcoesDaOficina(p, volta) {
  return sorteioDaOficina(p.semente, volta).filter((id) => disponivel(p, id)).slice(0, MELHORIA.opcoes);
}

// Abre a oficina no fim da onda do chefão (motor.js, depois de preparar a onda que vem). Enquanto ela estiver aberta,
// a partida fica parada. Devolve false se não houver nada para escolher (aí a partida segue direto).
export function abrirOficina(p) {
  const volta = Math.floor((p.fase - 1) / DIFICULDADE.ondasPorVolta);
  const opcoes = opcoesDaOficina(p, volta);
  if (!opcoes.length) return false;
  p.oficina = { volta, opcoes };
  p.eventos.push({ tipo: 'oficina', x: L.LARGURA / 2, y: 300, volta });
  return true;
}

// O piloto escolheu a opção `indice` (0, 1 ou 2). Devolve o id da melhoria, ou null se não houver oficina aberta ou a
// opção não existir. Depois da escolha vem o salto no hiperespaço para a volta seguinte.
export function escolherMelhoria(p, indice) {
  const o = p.oficina;
  if (!o || !Number.isInteger(indice) || indice < 0 || indice >= o.opcoes.length) return null;
  const id = o.opcoes[indice];
  p.oficina = null;
  p.escolhas.push([p.quadro, indice]);
  p.melhorias[id]++;
  if (id === 'nave') p.vidas = Math.min(L.VIDAS_MAX, p.vidas + 1);
  if (id === 'escudo') {
    p.poderes.escudo = true; // um escudo agora; os próximos, contando as ondas (contarOndaDoEscudo)
    p.ondasDoEscudo = 0;
  }
  if (id === 'drone') p.drones.push(novoDrone(p, p.drones.length));
  if (id === 'combo') p.combo.janela = janelaDoCombo(p);
  p.eventos.push({ tipo: 'melhoria', x: p.jx, y: L.Y_JOGADOR, melhoria: id, nivel: p.melhorias[id] });
  p.eventos.push({ tipo: 'salto', x: L.LARGURA / 2, y: 300 });
  return id;
}

/* ---------- o que cada melhoria muda (usado por motor.js e capsulas.js) ---------- */

const nivel = (p, id) => (p.melhorias ? p.melhorias[id] || 0 : 0);

// Laser largo: quantos px a mais de cada lado o laser da nave acerta.
export const larguraExtra = (p) => nivel(p, 'largo') * MELHORIA.largo.px;
// Laser veloz: quanto a velocidade do laser da nave é multiplicada.
export const velocidadeExtra = (p) => 1 + nivel(p, 'veloz') * MELHORIA.veloz.porNivel;
// Cápsulas turbinadas: quanto o tempo do tiro duplo, do leque e da câmera lenta é multiplicado, e a chance de cada
// inimigo derrubado soltar uma cápsula.
export const duracaoExtra = (p) => 1 + nivel(p, 'turbo') * MELHORIA.turbo.porNivel;
export const chanceExtra = (p) => 1 + nivel(p, 'turbo') * MELHORIA.turbo.chance;
// ... e quantas cápsulas podem cair ao mesmo tempo.
export const capsulasNaTela = (p) => CAPSULA.maxNaTela + nivel(p, 'turbo');
// Combo longo: segundos para emendar um inimigo no outro.
export const janelaDoCombo = (p) => COMBO.janela + nivel(p, 'combo') * MELHORIA.combo.porNivel;
// Escudo extra: a cada tantas ondas novas (não quando a onda recomeça), a nave ganha um escudo. Quem já tem escudo
// continua com um só (ele aguenta um tiro). Chamado no começo de cada onda nova (motor.js, proximaFase).
export function contarOndaDoEscudo(p) {
  const n = nivel(p, 'escudo');
  if (!n) return;
  p.ondasDoEscudo++;
  if (p.ondasDoEscudo < MELHORIA.escudo.aCada[n - 1]) return;
  p.ondasDoEscudo = 0;
  if (p.poderes.escudo) return;
  p.poderes.escudo = true;
  p.eventos.push({ tipo: 'escudo_novo', x: p.jx, y: L.Y_JOGADOR });
}

// Ímã de cápsulas: puxa para o lado da nave a cápsula que já desceu bastante e está no alcance. Devolve se puxou.
export function puxarCapsula(p, c, d) {
  const n = nivel(p, 'ima');
  if (!n || p.caido || c.y < MELHORIA.ima.desde[n - 1]) return false;
  const dx = p.jx - c.x;
  if (Math.abs(dx) > MELHORIA.ima.alcance[n - 1]) return false;
  const passo = MELHORIA.ima.vel[n - 1] * d;
  c.x += L.clamp(dx, -passo, passo);
  return true;
}

/* ---------- drones ---------- */

// O 1º drone voa do lado esquerdo da nave e o 2º do direito. Ele segue a nave com um pouco de atraso, não é atingido
// (os tiros passam por ele) e atira sozinho, um laser por vez. Os lasers dele derrubam inimigos e dão pontos como os da
// nave, mas não entram na pontaria (tiros e acertos são só os da nave: o servidor confere esses números).
const alvoDoDrone = (p, lado) => L.clamp(p.jx + lado * MELHORIA.drone.distancia, 14, L.LARGURA - 14);

function novoDrone(p, i) {
  const lado = i === 0 ? -1 : 1;
  const x = alvoDoDrone(p, lado);
  return { lado, x, xa: x, y: L.Y_JOGADOR + MELHORIA.drone.altura, recarga: MELHORIA.drone.cadencia * (1 + i * 0.5), vx: 0 };
}

export function moverDrones(p, d) {
  const max = L.VEL_MAX_JOGADOR * MELHORIA.drone.seguir;
  for (const dr of p.drones) {
    const antes = dr.x;
    dr.x += L.clamp(alvoDoDrone(p, dr.lado) - dr.x, -max * d, max * d);
    dr.vx = d > 0 ? (dr.x - antes) / d : 0;
  }
}

// Cada drone atira quando acaba a recarga e o laser anterior dele já sumiu.
export function dispararDrones(p, d) {
  for (const dr of p.drones) {
    dr.recarga -= d;
    if (dr.recarga > 0 || p.tirosDrone.some((t) => t.drone === dr.lado)) continue;
    const y = dr.y - 12;
    p.tirosDrone.push({ x: dr.x, y, xa: dr.x, ya: y, vx: 0, drone: dr.lado });
    dr.recarga = MELHORIA.drone.cadencia;
    p.eventos.push({ tipo: 'tiro_drone', x: dr.x, y });
  }
}
