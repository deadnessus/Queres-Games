// Desenho da etapa D (issue #34) no canvas da partida, no visual 2D e no 3D (no 3D, os monstros são da camada 3D e
// isto fica no canvas de cima, como os outros avisos). São as linhas que avisam os ataques novos (a mira do
// atirador, a descida do batedor, a dupla, o leque e os raios do mini-chefão), os escudos do escudeiro, a marca de
// cada papel, a raiva, o salto de quem desvia, o brilho da elite, a barra de vida do mini-chefão e as dicas da faixa
// da onda. Só desenha: não muda nada da partida.
import * as L from './logica.js?v=18';
import { ESPERTOS as E, DIFICULDADE } from './dados.js?v=18';
import { raioDaNave } from './inimigos.js?v=18';
import { alvoDaDupla, tirosDoLeque } from './espertos.js?v=18';
import { TIPOS } from './naves.js?v=18';

const TAU = Math.PI * 2;
const FONTE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// Uma cor para cada novidade: dá para saber de longe quem vai fazer o quê.
export const COR_ESPERTO = {
  mira: '#ff3355', // atirador: a mira vermelha
  escudo: '#5ff2ff', // escudeiro: o escudo azul
  batedor: '#ffa040', // batedor: o caminho laranja
  dupla: '#ffd040', // dupla: as linhas amarelas
  ouro: '#ffd45e', // elite
  raiva: '#ff3b3b',
  raio: '#ff3b3b',
  leque: '#ffe9c8',
  desvio: '#bff6ff',
};
const C = COR_ESPERTO;

// O nome do mini-chefão na barra de vida (um para cada monstro).
const NOME_GIGANTE = ['CAÇA GARRA', 'VESPA', 'LÂMINA', 'DEVORADOR', 'BOMBARDEIRO', 'ARANHA', 'SENTINELA', 'PARASITA', 'CRÂNIO', 'OLHO'];
export const nomeDoMini = (tipo) => `${NOME_GIGANTE[tipo] || 'MONSTRO'} GIGANTE`;

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

// Brilho redondo somado ao que já está na tela (`halos` desligado: uma bola simples, mais leve).
function brilho(g, x, y, r, cor, forca, halos) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  if (halos) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(cor, 0.9 * forca));
    gr.addColorStop(1, rgba(cor, 0));
    g.fillStyle = gr;
  } else {
    g.fillStyle = rgba(cor, 0.35 * forca);
    r *= 0.6;
  }
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.restore();
}

const posicao = (n, alfa) => [L.entre(n.xa, n.x, alfa), L.entre(n.ya, n.y, alfa)];
const naveViva = (p, i) => p.naves.find((m) => m.i === i && m.vivo);
// quanto do aviso já passou (0 a 1)
const andamento = (a) => L.clamp(1 - a.t / (a.total || 1), 0, 1);

// A linha do raio que vai cair (sentinela e mini-chefão): pisca mais rápido perto de disparar, com as setas na
// altura da nave.
export function desenharLinhaDoRaio(g, x, yTopo, k, t, cor = C.raio) {
  const forte = Math.floor(t * (10 + 14 * k)) % 2 === 0;
  g.save();
  g.strokeStyle = cor;
  g.globalAlpha = forte ? 1 : 0.45;
  g.lineWidth = 2.5 + 1.5 * k;
  g.setLineDash([10, 6]);
  g.beginPath(); g.moveTo(x, yTopo); g.lineTo(x, L.ALTURA + 400); g.stroke();
  g.setLineDash([]);
  g.fillStyle = cor;
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.moveTo(x + lado * 9, L.Y_JOGADOR - 52);
    g.lineTo(x + lado * 20, L.Y_JOGADOR - 60);
    g.lineTo(x + lado * 20, L.Y_JOGADOR - 44);
    g.closePath();
    g.fill();
  }
  g.restore();
}

/* ---------- linhas dos avisos (no 2D, embaixo dos monstros) ---------- */

export function desenharLinhasDosEspertos(g, p, t, alfa, Q) {
  if (!p.onda || !p.onda.espertos) return;
  const jx = L.entre(p.jxAntes, p.jx, alfa);
  for (const n of p.naves) {
    if (!n.vivo) continue;
    const [x, y] = posicao(n, alfa);
    const a = n.ataque;
    if (n.protecao != null) lacoDoEscudo(g, p, n, x, y, alfa);
    if (n.carga) raioDeCarga(g, p, n, x, y, t, alfa, Q);
    if (a && a.fase === 'mira') linhaDaMira(g, a, x, y, Q);
    if (a && a.esperto === 'dupla' && a.fase === 'aviso') linhasDaDupla(g, p, n, a, x, y, t, alfa);
    if (n.missao) caminhoDoBatedor(g, n, x, y, t, jx, Q);
    if (n.mini && a) avisoDoMini(g, p, n, a, x, y, t, Q);
  }
}

// Atirador: a linha vai do monstro até onde ele mira. Tracejada enquanto segue a nave; travada, fica cheia e pisca.
function linhaDaMira(g, a, x, y, Q) {
  const k = andamento(a);
  g.save();
  g.lineCap = 'round';
  if (a.travou) {
    g.strokeStyle = rgba(C.mira, 0.9);
    g.lineWidth = 2.2;
  } else {
    g.setLineDash([4, 6]);
    g.strokeStyle = rgba(C.mira, 0.3 + 0.4 * k);
    g.lineWidth = 1.4;
  }
  g.beginPath(); g.moveTo(x, y + 14); g.lineTo(a.x, L.Y_JOGADOR); g.stroke();
  g.restore();
  brilho(g, x, y + 14, 5 + 10 * k, C.mira, 0.5 + 0.5 * k, Q.halos); // o tiro carregando na ponta
}

// A mira em cima do alvo (desenhada depois da nave, para ficar por cima dela).
function miraNoAlvo(g, a, t) {
  const k = andamento(a);
  const r = a.travou ? 10 : 22 - 10 * k;
  g.save();
  g.translate(a.x, L.Y_JOGADOR);
  g.rotate(a.travou ? 0 : t * 2.5);
  g.strokeStyle = rgba(C.mira, a.travou ? (Math.floor(t * 20) % 2 ? 0.6 : 1) : 0.5 + 0.4 * k);
  g.lineWidth = a.travou ? 2.4 : 1.6;
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
  for (let i = 0; i < 4; i++) {
    g.beginPath(); g.moveTo(r - 4, 0); g.lineTo(r + 6, 0); g.stroke();
    g.rotate(Math.PI / 2);
  }
  if (a.travou) {
    g.fillStyle = C.mira;
    g.beginPath(); g.arc(0, 0, 2.4, 0, TAU); g.fill();
  }
  g.restore();
}

// Escudeiro carregando: um raio azul que treme, do escudeiro até o vizinho que vai ganhar o escudo.
function raioDeCarga(g, p, n, x, y, t, alfa, Q) {
  const alvo = naveViva(p, n.carga.alvo);
  const k = L.clamp(1 - n.carga.t / E.escudeiro.carga, 0, 1);
  brilho(g, x, y, 10 + 14 * k, C.escudo, 0.5 + 0.5 * k, Q.halos);
  if (!alvo) return;
  const [ax, ay] = posicao(alvo, alfa);
  const dx = ax - x;
  const dy = ay - y;
  const d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d;
  const ny = dx / d;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = rgba(C.escudo, 0.35 + 0.6 * k);
  g.lineWidth = 1 + 2 * k;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x, y);
  const PARTES = 7;
  for (let i = 1; i < PARTES; i++) {
    const u = i / PARTES;
    const tremor = Math.sin(t * 47 + i * 2.3 + n.i) * 6 * k;
    g.lineTo(x + dx * u + nx * tremor, y + dy * u + ny * tremor);
  }
  g.lineTo(ax, ay);
  g.stroke();
  g.restore();
}

// Um fio fraco liga cada escudo ao escudeiro que o deu (derrubando o escudeiro, os escudos somem).
function lacoDoEscudo(g, p, n, x, y, alfa) {
  const esc = naveViva(p, n.protecao);
  if (!esc) return;
  const [ex, ey] = posicao(esc, alfa);
  g.save();
  g.strokeStyle = rgba(C.escudo, 0.22);
  g.lineWidth = 1;
  g.setLineDash([2, 5]);
  g.beginPath(); g.moveTo(ex, ey); g.lineTo(x, y); g.stroke();
  g.restore();
}

// Dupla: as duas ficam ligadas por um arco, e cada uma mostra onde o tiro vai cair (os dois se cruzam na frente).
function linhasDaDupla(g, p, n, a, x, y, t, alfa) {
  const k = andamento(a);
  const alvo = alvoDaDupla(p, n, a);
  g.save();
  g.lineCap = 'round';
  g.setLineDash([5, 6]);
  g.lineDashOffset = -t * 40;
  g.strokeStyle = rgba(C.dupla, 0.25 + 0.5 * k);
  g.lineWidth = 1.4 + k;
  g.beginPath(); g.moveTo(x, y + 16); g.lineTo(alvo, L.Y_JOGADOR); g.stroke();
  const par = naveViva(p, a.par);
  if (par && n.x < par.x) {
    const [px, py] = posicao(par, alfa);
    g.setLineDash([3, 5]);
    g.strokeStyle = rgba(C.dupla, 0.35 + 0.45 * k);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, y + 8);
    g.quadraticCurveTo((x + px) / 2, Math.max(y, py) + 40, px, py + 8);
    g.stroke();
  }
  g.restore();
}

// Batedor: no aviso, o caminho até a frente da nave (com o ponto de chegada piscando); descendo e voltando, o
// fogo dos motores.
function caminhoDoBatedor(g, n, x, y, t, jx, Q) {
  const m = n.missao;
  const B = E.batedor;
  if (m.fase === 'aviso') {
    const k = L.clamp(1 - m.t / B.aviso, 0, 1);
    const dx = L.clamp(jx + m.dir * B.frente, 40, L.LARGURA - 40);
    const dy = B.altura;
    const cx = x + (dx - x) * 0.5 + m.dir * 34;
    const cy = (y + dy) / 2;
    g.save();
    g.lineCap = 'round';
    g.setLineDash([4, 7]);
    g.lineDashOffset = -t * 70;
    g.strokeStyle = rgba(C.batedor, 0.35 + 0.5 * k);
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y + 14); g.quadraticCurveTo(cx, cy, dx, dy); g.stroke();
    g.setLineDash([]);
    g.strokeStyle = rgba(C.batedor, 0.5 + 0.5 * k);
    g.lineWidth = 2;
    g.beginPath(); g.arc(dx, dy, 13 + 3 * Math.sin(t * 12), 0, TAU); g.stroke();
    g.restore();
    return;
  }
  if (m.fase === 'desce' || m.fase === 'sobe') {
    const atras = m.fase === 'desce' ? -1 : 1; // o fogo sai do lado contrário ao movimento
    for (let i = 0; i < 3; i++) brilho(g, x, y + atras * (16 + i * 9), 9 - i * 2, C.batedor, 0.7 - i * 0.2, Q.halos);
  }
}

// Mini-chefão: o leque mostra as 5 linhas dos tiros; os raios, as 2 linhas onde vão cair. A boca acende.
function avisoDoMini(g, p, n, a, x, y, t, Q) {
  if (a.fase === 'raio') return; // os raios passando são desenhados com os outros raios
  if (a.fase !== 'aviso') return;
  const k = andamento(a);
  if (a.esperto === 'leque') {
    const l = tirosDoLeque(p, n);
    g.save();
    g.lineCap = 'round';
    g.setLineDash([6, 7]);
    g.strokeStyle = rgba(C.leque, 0.2 + 0.5 * k);
    g.lineWidth = 1.2 + k;
    for (const vx of l.vxs) {
      g.beginPath();
      g.moveTo(l.x, l.y);
      g.lineTo(l.x + (vx * (L.Y_JOGADOR - l.y)) / l.vy, L.Y_JOGADOR);
      g.stroke();
    }
    g.restore();
  } else if (a.esperto === 'raios') {
    desenharLinhaDoRaio(g, a.x, y + 34, k, t);
    desenharLinhaDoRaio(g, a.x2, y + 34, k, t);
  }
  brilho(g, x, y + 30, 12 + 24 * k, a.esperto === 'leque' ? C.leque : C.raio, 0.6 + 0.4 * k, Q.halos);
}

/* ---------- marcas por cima (depois da nave do jogador) ---------- */

export function desenharMarcasDosEspertos(g, p, t, alfa) {
  if (!p.onda || !p.onda.espertos) return;
  for (const n of p.naves) {
    if (!n.vivo) continue;
    const [x, y] = posicao(n, alfa);
    if (n.protecao != null) bolhaDoEscudo(g, n, x, y, t);
    if (n.esquiva) rastroDoDesvio(g, n, x, y);
    if (n.raiva > 0) marcaDeRaiva(g, n, x, y, t);
    if (n.elite) brilhoDaElite(g, n, x, y, t);
    if (n.papel) emblema(g, n.papel, x + 17, y - 18);
    if (n.ataque && n.ataque.fase === 'mira') miraNoAlvo(g, n.ataque, t);
  }
}

// O escudo que o escudeiro deu: um hexágono azul em volta do monstro, girando devagar.
function bolhaDoEscudo(g, n, x, y, t) {
  const r = raioDaNave(n) + 10;
  g.save();
  g.translate(x, y);
  g.rotate(t * 0.8 + n.i);
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * TAU;
    g[i ? 'lineTo' : 'moveTo'](Math.cos(ang) * r, Math.sin(ang) * r);
  }
  g.closePath();
  g.fillStyle = rgba(C.escudo, 0.08);
  g.fill();
  g.strokeStyle = rgba(C.escudo, 0.55 + 0.2 * Math.sin(t * 4 + n.i));
  g.lineWidth = 1.8;
  g.stroke();
  g.restore();
}

// Quem desvia do laser deixa um rastro de velocidade do lado de onde saiu.
function rastroDoDesvio(g, n, x, y) {
  const f = L.clamp(n.esquiva.t / 0.5, 0, 1);
  const lado = Math.sign(n.esquiva.dx) || 1;
  g.save();
  g.strokeStyle = rgba(C.desvio, 0.65 * f);
  g.lineWidth = 2;
  g.lineCap = 'round';
  for (let j = 0; j < 3; j++) {
    const yy = y - 9 + j * 9;
    g.beginPath(); g.moveTo(x - lado * (18 + 3 * j), yy); g.lineTo(x - lado * (36 + 9 * j), yy); g.stroke();
  }
  g.restore();
}

// Raiva (o vizinho caiu): a marca de bravo dos desenhos, pulsando.
function marcaDeRaiva(g, n, x, y, t) {
  const s = 1 + 0.18 * Math.sin(t * 14 + n.i);
  g.save();
  g.translate(x - 18, y - 18);
  g.scale(s, s);
  g.strokeStyle = C.raiva;
  g.lineWidth = 2;
  g.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    g.beginPath(); g.moveTo(1.8, 6); g.quadraticCurveTo(1.8, 1.8, 6, 1.8); g.stroke();
    g.rotate(Math.PI / 2);
  }
  g.restore();
}

// Elite: de vez em quando, um brilho de estrela passa pela armadura dourada.
function brilhoDaElite(g, n, x, y, t) {
  const fase = (t * 0.7 + n.i * 0.37) % 1;
  if (fase > 0.22) return;
  const f = Math.sin((fase / 0.22) * Math.PI);
  const sx = x + 9 - 18 * (fase / 0.22);
  const sy = y - 8 + 10 * (fase / 0.22);
  g.save();
  g.translate(sx, sy);
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = rgba('#fff6d0', 0.95 * f);
  const r = 8 * f;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * TAU;
    const rr = i % 2 ? r * 0.22 : r;
    g[i ? 'lineTo' : 'moveTo'](Math.cos(ang) * rr, Math.sin(ang) * rr);
  }
  g.closePath();
  g.fill();
  g.restore();
}

// A marca de cada papel, num círculo escuro no canto do monstro: mira (atirador), escudo (escudeiro) e setas
// para baixo (batedor).
function emblema(g, papel, x, y) {
  const cor = papel === 'atirador' ? C.mira : papel === 'escudeiro' ? C.escudo : C.batedor;
  g.save();
  g.translate(x, y);
  g.fillStyle = 'rgba(6,8,24,.8)';
  g.beginPath(); g.arc(0, 0, 7.5, 0, TAU); g.fill();
  g.strokeStyle = cor;
  g.fillStyle = cor;
  g.lineWidth = 1.3;
  g.stroke();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (papel === 'atirador') {
    g.beginPath(); g.arc(0, 0, 3.2, 0, TAU); g.stroke();
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.moveTo(1.6, 0); g.lineTo(5.2, 0); g.stroke();
      g.rotate(Math.PI / 2);
    }
  } else if (papel === 'escudeiro') {
    g.beginPath();
    g.moveTo(0, -4.6);
    g.lineTo(4, -3.1);
    g.quadraticCurveTo(3.8, 2.6, 0, 4.9);
    g.quadraticCurveTo(-3.8, 2.6, -4, -3.1);
    g.closePath();
    g.fill();
  } else {
    g.lineWidth = 1.6;
    for (const dy of [-2.6, 1.2]) {
      g.beginPath(); g.moveTo(-3.4, dy); g.lineTo(0, dy + 3); g.lineTo(3.4, dy); g.stroke();
    }
  }
  g.restore();
}

/* ---------- painel: a barra de vida do mini-chefão ---------- */

export function desenharBarraDoMini(g, p, t) {
  const m = p.naves.find((n) => n.mini && n.vivo);
  if (!m || m.y < -10) return;
  const frac = L.clamp(m.vida / (m.vidaMax || 1), 0, 1);
  const larg = 170;
  const x0 = (L.LARGURA - larg) / 2;
  const y0 = 112;
  const cor = TIPOS[m.tipo].cor;
  g.save();
  g.textAlign = 'center';
  g.font = `900 10px ${FONTE}`;
  g.fillStyle = cor;
  g.fillText(`${nomeDoMini(m.tipo)} · VALE ${E.mini.pontos} NAVES`, L.LARGURA / 2, y0 - 4);
  g.fillStyle = 'rgba(8,10,30,.85)';
  g.fillRect(x0 - 2, y0 - 2, larg + 4, 10);
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(x0, y0, larg, 6);
  g.globalAlpha = frac < 0.25 ? 0.7 + 0.3 * Math.sin(t * 12) : 1;
  g.fillStyle = cor;
  g.fillRect(x0, y0, larg * frac, 6);
  g.restore();
}

/* ---------- faixa da onda: o que tem de novo ---------- */

// Até 2 dicas curtas para a faixa da onda em que cada novidade aparece pela primeira vez (e o mini-chefão, sempre).
export function dicasDaOnda(p) {
  const e = p.onda && p.onda.espertos;
  if (!e) return [];
  const f = p.fase;
  const d = [];
  if (e.mini) d.push({ texto: `MINI-CHEFÃO! VALE ${E.mini.pontos} NAVES`, cor: C.ouro });
  if (f === E.atirador.desde) d.push({ texto: 'NOVO: A MIRA VERMELHA MOSTRA ONDE ELE ATIRA', cor: C.mira });
  if (f === E.recuo.desde) d.push({ texto: 'NOVO: FERIDO, O MONSTRO RECUA', cor: '#c8d2ff' });
  if (f === E.escudeiro.desde) d.push({ texto: 'NOVO: DERRUBE O ESCUDEIRO E O ESCUDO SOME', cor: C.escudo });
  if (f === E.batedor.desde) d.push({ texto: 'NOVO: O BATEDOR DESCE ATÉ VOCÊ', cor: C.batedor });
  if (f === E.dupla.desde) d.push({ texto: 'NOVO: DUPLAS ATIRAM CRUZADO', cor: C.dupla });
  const inicioDaVolta = (v) => v * DIFICULDADE.ondasPorVolta + 1;
  if (e.elite && f === inicioDaVolta(E.elite.voltaMin)) d.push({ texto: `NOVO: A ELITE DOURADA VALE ${E.elite.pontos} NAVES`, cor: C.ouro });
  if (e.desvio && f === inicioDaVolta(E.desvio.voltaMin)) d.push({ texto: 'NOVO: AGORA ELES DESVIAM DO LASER', cor: C.desvio });
  return d.slice(0, 2);
}
