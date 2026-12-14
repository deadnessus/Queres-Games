// Chefões: no fim de cada volta (ondas 8, 16, 24...), um dos três, em rodízio: Nave-mãe, Rainha Aranha e Olho
// Gigante. Todo ataque avisa antes (brilho, linha ou a área do raio pintada). Sem tela nem canvas (testado com
// node --test). Quem dá os pontos e tira as vidas é motor.js; aqui só se move, se ataca e se conta a vida.
// 2ª fase (Etapa C): com metade da vida (a Nave-mãe, quando o último canhão cai), o chefão ruge, muda de cor, fica
// mais rápido e ganha um ataque novo, que também avisa antes: a rajada da Nave-mãe, as ferroadas da Rainha e as
// lágrimas do Olho.
// Etapa F: o Colosso Lunar, o chefão da Lua partida, só na campanha (fora do rodízio). O coração de cristal fica atrás
// das placas do peito, que só abrem depois de cada soco; na fúria, ele soca com os dois punhos de uma vez.
import * as L from './logica.js?v=20';
import { CHEFES, MINIONS_MAX, PONTOS_CHEFE, AMEACA, forcaDoChefe } from './dados.js?v=20';
import { novoTiro } from './tiros.js?v=20';
import { novaNave } from './inimigos.js?v=20';

export const Y_CHEFE = 182; // altura onde o chefão fica depois de entrar (abaixo da barra de vida)
const ENTRADA = 2.2; // segundos descendo do alto
export const DURACAO_MORTE = 1.5; // segundos de explosões antes da próxima onda
export const RUGIDO = 1.2; // segundos de rugido ao entrar na 2ª fase: ele não anda nem ataca (e os tiros valem)

// Nave-mãe: 4 canhões pendurados embaixo do casco e o núcleo no meio (protegido enquanto houver canhão).
export const CANHOES = [[-96, 18], [-52, 30], [52, 30], [96, 18]];
// metade da largura e alturas do casco, a partir do centro: os canhões e o núcleo ficam abaixo dele, ao alcance dos tiros
export const CASCO_NAVE_MAE = { larg: 128, cima: 46, baixo: 2 };
// segundos de aviso de cada ataque (o desenho usa para saber quanto falta)
export const AVISO_CHEFE = {
  canhao: 0.45, raio: 1.0, rajada: 0.7, teias: 0.6, ferroadas: 0.6, varredura: 1.0, guiados: 0.6, lagrimas: 0.6,
  soco: 1.0, punhos: 1.1, pedras: 0.8, // Colosso Lunar (etapa F)
};
// Colosso Lunar: o corpo (o tronco de pedra segura os tiros), o coração (dx, dy, raio), onde ficam os punhos (a partir do meio) e a largura da
// coluna que o soco acerta. O soco dura SOCO_SEG: o punho leva SOCO_DESCIDA para chegar no chão (antes disso não
// acerta) e depois volta para o lugar em VOLTA_DO_PUNHO.
export const COLOSSO = {
  corpo: { larg: 58, cima: 48, baixo: 30 }, coracao: [0, 6, 24], punhos: [[-66, 26], [66, 26]], larguraDoSoco: 52, distanciaDasPedras: 70,
};
export const SOCO_SEG = 0.5;
export const SOCO_DESCIDA = 0.14;
export const VOLTA_DO_PUNHO = 0.45;

export function criarChefe(p) {
  const o = p.onda;
  const def = CHEFES[o.chefe];
  // no esquadrão (Etapa 4) o chefão aguenta mais: +50% de vida por piloto a mais
  // com a ameaça (issue #37), aguenta mais e ataca mais vezes
  const ameaca = o.ameaca || 0;
  const forca = forcaDoChefe(o.volta, p.modo) * (p.pilotos > 1 ? 1 + 0.5 * (p.pilotos - 1) : 1) * (1 + AMEACA.vidaDoChefePorNivel * ameaca);
  const pressa = (p.modo === 'recruta' ? 1.4 : Math.max(0.6, 1 - 0.08 * o.volta)) / (1 + AMEACA.pressaDoChefePorNivel * ameaca); // intervalo entre ataques
  const c = {
    indice: o.chefe,
    id: def.id,
    x: L.LARGURA / 2,
    y: -110,
    xa: L.LARGURA / 2,
    ya: -110,
    t: 0, // segundos de luta
    vivo: true,
    morrendo: 0, // segundos que faltam das explosões finais
    pressa,
    partes: [],
    ataque: null, // { tipo, fase: 'aviso' | 'ativo', t, ... }
    proximo: 1.6 * pressa, // segundos até o próximo ataque
    proximoMinion: def.cacas || def.ovos || 0,
    // rainha: anda de um lado para o outro; olho: abre e fecha
    lado: -1,
    estado: 'parada',
    estadoT: def.parada || def.aberto || 0,
    origemX: L.LARGURA / 2,
    destinoX: L.LARGURA / 2,
    duracao: def.travessia || 0, // segundos da travessia que está acontecendo (rainha)
    fechado: false,
    fase2: false,
    rugido: 0, // segundos que faltam do rugido
  };
  if (def.id === 'nave-mae') {
    for (const [dx, dy] of CANHOES) c.partes.push(novaParte('canhao', dx, dy, 17, Math.round(def.vidaCanhao * forca)));
    c.partes.push(novaParte('nucleo', 0, 10, 22, Math.round(def.vidaNucleo * forca)));
  } else if (def.id === 'rainha') {
    c.partes.push(novaParte('corpo', 0, 0, 46, Math.round(def.vida * forca)));
  } else if (def.id === 'colosso') {
    // o coração de cristal, no meio do peito; as placas começam fechadas
    c.partes.push(novaParte('coracao', ...COLOSSO.coracao, Math.round(def.vida * forca)));
    c.fechado = true;
    c.estadoT = 0;
    c.ultimo = null; // o último ataque (a chuva de pedras não vem duas vezes seguidas)
    c.retorno = null; // os punhos voltando para o lugar: { t, xs, punhos } depois do soco; { deCima: true } depois das pedras
  } else {
    c.partes.push(novaParte('olho', 0, 0, 44, Math.round(def.vida * forca)));
  }
  p.chefe = c;
}

function novaParte(tipo, dx, dy, r, vida) {
  return { tipo, dx, dy, r, vida, max: vida, viva: true, flash: 0 };
}

// Vida que falta, de 0 a 1 (para a barra no topo).
export function vidaDoChefe(c) {
  let vida = 0;
  let max = 0;
  for (const pt of c.partes) {
    vida += Math.max(0, pt.vida);
    max += pt.max;
  }
  return max ? vida / max : 0;
}

const protegida = (c, pt) => (pt.tipo === 'nucleo' && c.partes.some((q) => q.tipo === 'canhao' && q.viva))
  || ((pt.tipo === 'olho' || pt.tipo === 'coracao') && c.fechado);

// O laser em (x, y), que neste passo veio de yAntes, acertou o chefão? Devolve null (passou), { parte, absorvido }.
// `absorvido`: bateu no casco, no escudo do núcleo, no olho fechado ou no peito de pedra do Colosso (sem dano).
// `largo`: px a mais de cada lado (o laser largo da oficina, etapa E).
export function laserNoChefe(c, x, y, yAntes, largo = 0) {
  if (!c || !c.vivo || c.y < 0) return null;
  let melhor = null;
  for (const pt of c.partes) {
    if (!pt.viva) continue;
    const px = c.x + pt.dx;
    const py = c.y + pt.dy;
    if (Math.abs(x - px) < pt.r + 3 + largo && py > y - pt.r && py < yAntes + pt.r && (!melhor || py > c.y + melhor.dy)) melhor = pt;
  }
  if (melhor) return { parte: melhor, absorvido: protegida(c, melhor) };
  if (c.id === 'nave-mae' || c.id === 'colosso') {
    const k = c.id === 'nave-mae' ? CASCO_NAVE_MAE : COLOSSO.corpo;
    if (Math.abs(x - c.x) < k.larg && y < c.y + k.baixo && yAntes > c.y - k.cima) return { parte: null, absorvido: true };
  }
  return null;
}

// Tira 1 de vida da parte. Devolve { pontos, derrotado, parteCaiu }. Pontos: cada canhão que cai, e o chefão derrotado.
export function danoNoChefe(p, parte) {
  const c = p.chefe;
  parte.vida -= 1;
  parte.flash = 0.09;
  const r = { pontos: 0, derrotado: false, parteCaiu: false };
  if (parte.vida > 0) {
    conferirFase2(p, c);
    return r;
  }
  parte.viva = false;
  if (parte.tipo === 'canhao') {
    r.parteCaiu = true;
    r.pontos += L.pontosPorNave(p.fase) * PONTOS_CHEFE.parte;
    p.eventos.push({ tipo: 'parte_caiu', x: c.x + parte.dx, y: c.y + parte.dy });
    conferirFase2(p, c);
    return r;
  }
  // núcleo, corpo da rainha ou olho: o chefão caiu
  c.vivo = false;
  c.morrendo = DURACAO_MORTE;
  c.ataque = null;
  r.derrotado = true;
  r.pontos += L.pontosPorNave(p.fase) * PONTOS_CHEFE.derrotado;
  p.disparos = []; // os tiros somem junto com ele
  for (const n of p.naves) {
    if (!n.vivo) continue;
    n.vivo = false;
    p.eventos.push({ tipo: 'explosao', x: n.x, y: n.y, nave: n.tipo, pontos: 0, mult: 1, filhote: true });
  }
  p.eventos.push({ tipo: 'chefe_derrotado', x: c.x, y: c.y, chefe: c.indice });
  return r;
}

// Chegou a hora da 2ª fase? A Nave-mãe entra nela quando perde o último canhão (o núcleo fica sem escudo); os
// outros, com metade da vida. O ataque que estava avisando some: o rugido é o aviso de que tudo mudou.
export function metadeDaVida(c) {
  if (c.id === 'nave-mae') return !c.partes.some((pt) => pt.tipo === 'canhao' && pt.viva);
  return vidaDoChefe(c) <= 0.5;
}

function conferirFase2(p, c) {
  if (c.fase2 || !c.vivo || !metadeDaVida(c)) return;
  c.fase2 = true;
  c.rugido = RUGIDO;
  c.ataque = null;
  c.chocando = 0;
  c.proximo = 0.6 * c.pressa; // depois do rugido, ataca logo
  if (c.id === 'colosso') {
    // o Colosso ruge de peito aberto: o coração fica à mostra no rugido e um pouco depois
    c.fechado = false;
    c.estadoT = 1.2;
    c.retorno = null;
  }
  p.eventos.push({ tipo: 'chefe_fase2', x: c.x, y: c.y, chefe: c.indice });
}

/* ---------- movimento ---------- */

const suave = (k) => k * k * (3 - 2 * k);

function mover(p, c, de) {
  const def = CHEFES[c.indice];
  // o olho fica parado enquanto avisa e varre: a fatia pintada é exatamente onde o raio vai passar
  if (c.ataque && c.ataque.tipo === 'varredura') return;
  if (c.t < ENTRADA) {
    c.y = -110 + (Y_CHEFE + 110) * suave(Math.min(1, c.t / ENTRADA));
  } else {
    c.y = Y_CHEFE + Math.sin(c.t * 0.9) * 6;
  }
  if (def.id === 'nave-mae') {
    // balança devagar; para enquanto o núcleo mira o raio
    // na 2ª fase balança mais longe e mais depressa
    const [vel, amp] = c.fase2 ? [0.7, 56] : [0.45, 36];
    if (!(c.ataque && c.ataque.tipo === 'raio')) c.x += (L.LARGURA / 2 + Math.sin(c.t * vel) * amp - c.x) * Math.min(1, de * 3);
  } else if (def.id === 'rainha') {
    if (c.t < ENTRADA) return;
    c.estadoT -= de;
    if (c.estado === 'parada' && c.estadoT <= 0 && !c.ataque) {
      c.estado = 'agachada'; // avisa antes de atravessar
      c.estadoT = 0.6;
      p.eventos.push({ tipo: 'aviso', x: c.x, y: c.y, tiro: 'teia' });
    } else if (c.estado === 'agachada' && c.estadoT <= 0) {
      c.estado = 'atravessando';
      c.duracao = def.travessia * (c.fase2 ? 0.8 : 1); // na 2ª fase atravessa mais depressa
      c.estadoT = c.duracao;
      c.origemX = c.x;
      c.lado = -c.lado;
      c.destinoX = L.LARGURA / 2 + c.lado * 92;
    } else if (c.estado === 'atravessando') {
      const k = 1 - Math.max(0, c.estadoT) / c.duracao;
      c.x = c.origemX + (c.destinoX - c.origemX) * suave(k);
      if (c.estadoT <= 0) {
        c.estado = 'parada';
        c.estadoT = def.parada * (c.fase2 ? 0.7 : 1); // e fica menos tempo parada
      }
    }
  } else if (def.id === 'colosso') {
    // anda devagar de um lado para o outro; para enquanto avisa e dá o soco (o punho cai na coluna marcada)
    const [vel, amp] = c.fase2 ? [0.55, 70] : [0.35, 56];
    const socando = c.ataque && (c.ataque.tipo === 'soco' || c.ataque.tipo === 'punhos');
    if (!socando) c.x += (L.LARGURA / 2 + Math.sin(c.t * vel) * amp - c.x) * Math.min(1, de * 2);
    if (c.retorno) {
      c.retorno.t -= de;
      if (c.retorno.t <= 0) c.retorno = null;
    }
    if (c.t < ENTRADA) return;
    // depois de cada soco, as placas do peito ficam abertas um tempo e o coração fica à mostra
    if (!c.fechado) {
      c.estadoT -= de;
      if (c.estadoT <= 0) c.fechado = true;
    }
  } else {
    // olho: passeia devagar e pisca (fechado, os tiros batem e voltam)
    const [vel, amp] = c.fase2 ? [0.6, 90] : [0.4, 70];
    c.x += (L.LARGURA / 2 + Math.sin(c.t * vel) * amp - c.x) * Math.min(1, de * 2);
    if (c.t < ENTRADA) return;
    c.estadoT -= de;
    if (c.estadoT <= 0) {
      c.fechado = !c.fechado;
      c.estadoT = c.fechado ? def.fechado * (c.fase2 ? 0.75 : 1) : def.aberto * (c.fase2 ? 0.8 : 1);
      if (c.fechado) c.ataque = null;
    }
  }
}

/* ---------- ataques ---------- */

function minionsVivos(p) {
  return p.naves.filter((n) => n.vivo).length;
}

function soltarMinions(p, c, tipo) {
  for (const lado of [-1, 1]) {
    if (minionsVivos(p) >= MINIONS_MAX) return;
    const f = novaNave(p.naves.length, 1, c.x, c.y, tipo);
    f.filhote = true;
    f.vida = 1;
    f.escudo = false;
    f.x = c.x + lado * 20;
    f.y = c.y + 30;
    f.xa = f.x;
    f.ya = f.y;
    f.vx = lado * (70 + p.rand() * 40);
    f.vy = 40 + p.rand() * 25;
    p.naves.push(f);
  }
}

function cabeTiro(p, quantos) {
  return p.disparos.length + quantos <= p.onda.maxDisparos + 3;
}

// Escolhe o próximo ataque de cada chefão (sempre começando por um aviso).
function escolherAtaque(p, c) {
  const def = CHEFES[c.indice];
  const vivos = c.partes.filter((pt) => pt.viva);
  if (def.id === 'nave-mae') {
    const canhoes = vivos.filter((pt) => pt.tipo === 'canhao');
    if (canhoes.length) {
      const pt = canhoes[Math.floor(p.rand() * canhoes.length)];
      return { tipo: 'canhao', parte: c.partes.indexOf(pt), fase: 'aviso', t: AVISO_CHEFE.canhao, espera: def.ataque };
    }
    // 2ª fase: o raio ou a rajada (o núcleo acende antes e solta um leque de 5 tiros)
    if (c.fase2 && p.rand() < 0.5) return { tipo: 'rajada', fase: 'aviso', t: AVISO_CHEFE.rajada, espera: def.raio * 0.9 };
    return { tipo: 'raio', fase: 'aviso', t: AVISO_CHEFE.raio, x: c.x, espera: def.raio };
  }
  if (def.id === 'rainha') {
    if (c.estado !== 'parada') return null;
    // 2ª fase: metade das vezes, em vez das teias, as ferroadas (o abdômen levanta e brilha antes)
    if (c.fase2 && p.rand() < 0.5) return { tipo: 'ferroadas', fase: 'aviso', t: AVISO_CHEFE.ferroadas, espera: def.ataque };
    return { tipo: 'teias', fase: 'aviso', t: AVISO_CHEFE.teias, espera: def.ataque };
  }
  if (def.id === 'colosso') {
    // o soco (o punho sobe, acende e cai na coluna marcada) ou a chuva de pedras (bate as mãos em cima da cabeça);
    // a chuva não vem duas vezes seguidas, porque é o soco que abre o peito. Na fúria, às vezes os dois punhos juntos.
    const alvo = L.clamp(L.alvoX(p), 26, L.LARGURA - 26);
    const sorte = p.rand();
    let a;
    if (c.ultimo !== 'pedras' && sorte < (c.fechado ? 0.25 : 0.5)) {
      a = { tipo: 'pedras', fase: 'aviso', t: AVISO_CHEFE.pedras, xs: lugaresDasPedras(p, alvo, c.fase2 ? 4 : 3), espera: def.pedras };
    } else if (c.fase2 && p.rand() < 0.45) {
      const outra = outraColuna(p, alvo);
      const xs = [Math.min(alvo, outra), Math.max(alvo, outra)];
      a = { tipo: 'punhos', fase: 'aviso', t: AVISO_CHEFE.punhos, xs, punhos: [0, 1], espera: def.soco };
    } else {
      a = { tipo: 'soco', fase: 'aviso', t: AVISO_CHEFE.soco, xs: [alvo], punhos: [alvo < c.x ? 0 : 1], espera: def.soco };
    }
    c.ultimo = a.tipo;
    return a;
  }
  if (c.fechado) return null;
  // olho: raio que varre uma fatia avisada, ou tiros guiados; na 2ª fase, também as lágrimas (a íris treme antes)
  const sorte = p.rand();
  if (c.fase2 && sorte >= 0.7) return { tipo: 'lagrimas', fase: 'aviso', t: AVISO_CHEFE.lagrimas, espera: def.guiados };
  if (sorte < (c.fase2 ? 0.4 : 0.5)) {
    const centro = Math.atan2(L.Y_JOGADOR - c.y, L.alvoX(p) - c.x);
    const dir = p.rand() < 0.5 ? -1 : 1;
    const meia = 0.2; // meia abertura da fatia (rad): na altura da nave dá uns 85 px para cada lado
    return { tipo: 'varredura', fase: 'aviso', t: AVISO_CHEFE.varredura, de: centro - dir * meia, ate: centro + dir * meia, ang: centro - dir * meia, espera: def.varredura };
  }
  return { tipo: 'guiados', fase: 'aviso', t: AVISO_CHEFE.guiados, espera: def.guiados };
}

// Colosso: os lugares da chuva de pedras. Uma cai onde a nave está e as outras se espalham, sempre com espaço para
// passar entre elas (pelo menos COLOSSO.distanciaDasPedras px de uma para a outra).
function lugaresDasPedras(p, alvo, quantas) {
  const xs = [alvo];
  for (let tentativa = 0; xs.length < quantas && tentativa < 60; tentativa++) {
    const x = 26 + p.rand() * (L.LARGURA - 52);
    if (xs.every((o) => Math.abs(o - x) >= COLOSSO.distanciaDasPedras)) xs.push(x);
  }
  return xs;
}

// Colosso, na fúria: a coluna do outro punho, longe da primeira (sobra espaço entre as duas).
function outraColuna(p, x) {
  const d = 120 + p.rand() * 50;
  const opcoes = [x - d, x + d].filter((v) => v >= 26 && v <= L.LARGURA - 26);
  if (!opcoes.length) return x < L.LARGURA / 2 ? x + d : x - d;
  return opcoes[Math.floor(p.rand() * opcoes.length)];
}

// nome do tiro que vai no aviso de cada ataque (para o som e para os outros celulares do esquadrão)
const TIRO_DO_AVISO = { teias: 'teia', guiados: 'guiado', rajada: 'leque', ferroadas: 'ferrao', lagrimas: 'estilhaco', pedras: 'pedra' };

function executar(p, c) {
  const a = c.ataque;
  const o = p.onda;
  if (a.tipo === 'canhao') {
    const pt = c.partes[a.parte];
    if (pt.viva && cabeTiro(p, 1)) {
      const x = c.x + pt.dx;
      const y = c.y + pt.dy + 12;
      const vx = L.clamp((L.alvoX(p) - x) * 0.4 * Math.max(0.5, o.mira), -80, 80);
      p.disparos.push(novoTiro('reto', x, y, vx, o.velDisparo));
      p.eventos.push({ tipo: 'disparo', x, y, tiro: 'reto' });
    }
    c.ataque = null;
  } else if (a.tipo === 'raio') {
    c.ataque = { tipo: 'raio', fase: 'ativo', t: 0.5, x: a.x };
    p.eventos.push({ tipo: 'raio', x: a.x, y: c.y + 30 });
  } else if (a.tipo === 'teias') {
    // na 2ª fase, 5 teias em vez de 3 (abertas mais longe)
    const leque = c.fase2 ? [-120, -60, 0, 60, 120] : [-60, 0, 60];
    if (cabeTiro(p, leque.length)) {
      const mira = L.clamp((L.alvoX(p) - c.x) * 0.35, -70, 70);
      for (const dx of leque) p.disparos.push(novoTiro('teia', c.x, c.y + 34, mira + dx, o.velDisparo * L.VEL_TEIA));
      p.eventos.push({ tipo: 'disparo', x: c.x, y: c.y + 34, tiro: 'teia' });
    }
    c.ataque = null;
  } else if (a.tipo === 'varredura') {
    c.ataque = { ...a, fase: 'ativo', t: 0.8, ang: a.de };
    p.eventos.push({ tipo: 'raio', x: c.x, y: c.y });
  } else if (a.tipo === 'guiados') {
    if (cabeTiro(p, 3)) {
      for (const vx of [-45, 0, 45]) p.disparos.push(novoTiro('guiado', c.x + vx * 0.3, c.y + 40, vx, L.VEL_GUIADO * o.acel));
      p.eventos.push({ tipo: 'disparo', x: c.x, y: c.y + 40, tiro: 'guiado' });
    }
    c.ataque = null;
  } else if (a.tipo === 'rajada') {
    // leque de 5 tiros saindo do núcleo, um pouco virado para a nave: dá para passar entre eles
    if (cabeTiro(p, 5)) {
      const y = c.y + 34;
      const mira = L.clamp((L.alvoX(p) - c.x) * 0.3 * Math.max(0.5, o.mira), -60, 60);
      for (let k = -2; k <= 2; k++) p.disparos.push(novoTiro('reto', c.x, y, mira + k * 65, o.velDisparo));
      p.eventos.push({ tipo: 'disparo', x: c.x, y, tiro: 'leque' });
    }
    c.ataque = null;
  } else if (a.tipo === 'ferroadas') {
    // 3 ferrões rápidos do ferrão: um onde a nave está e um de cada lado (é preciso fugir para longe)
    if (cabeTiro(p, 3)) {
      const y = c.y + 30;
      const vy = o.velDisparo * 1.15;
      const tempo = (L.Y_JOGADOR - y) / vy;
      const alvo = L.alvoX(p);
      for (const dx of [-44, 0, 44]) {
        const vx = L.clamp(((alvo + dx - c.x) / tempo) * Math.max(0.5, o.mira), -150, 150);
        p.disparos.push(novoTiro('ferrao', c.x, y, vx, vy));
      }
      p.eventos.push({ tipo: 'disparo', x: c.x, y, tiro: 'ferrao' });
    }
    c.ataque = null;
  } else if (a.tipo === 'soco' || a.tipo === 'punhos') {
    // o punho desce como um foguete pela coluna marcada (o tremor e o som vêm quando ele chega no chão)
    c.ataque = { tipo: a.tipo, fase: 'ativo', t: SOCO_SEG, xs: a.xs, punhos: a.punhos, bateu: false };
  } else if (a.tipo === 'pedras') {
    // as pedras caem do alto, retas, nos lugares que piscaram no aviso
    if (cabeTiro(p, a.xs.length)) {
      const vy = o.velDisparo * 0.75;
      for (const x of a.xs) p.disparos.push(novoTiro('pedra', x, -30, 0, vy));
      p.eventos.push({ tipo: 'disparo', x: c.x, y: c.y - 40, tiro: 'pedra' });
    }
    c.ataque = null;
    c.retorno = { t: VOLTA_DO_PUNHO, xs: [], punhos: [0, 1], deCima: true }; // as mãos descem de cima da cabeça
  } else if (a.tipo === 'lagrimas') {
    // 4 lágrimas de fogo que caem abrindo para os lados
    if (cabeTiro(p, 4)) {
      const y = c.y + 40;
      for (const [dx, vx] of [[-36, -40], [-12, -14], [12, 14], [36, 40]]) {
        p.disparos.push(novoTiro('estilhaco', c.x + dx, y, vx, o.velDisparo * 0.9));
      }
      p.eventos.push({ tipo: 'disparo', x: c.x, y, tiro: 'estilhaco' });
    }
    c.ataque = null;
  } else {
    c.ataque = null;
  }
}

// Distância do ponto (px, py) à semirreta que sai de (x, y) no ângulo `ang`.
function distanciaAoRaio(x, y, ang, px, py) {
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const k = (px - x) * ux + (py - y) * uy;
  if (k < 0) return Infinity;
  return Math.hypot(px - (x + ux * k), py - (y + uy * k));
}

// Anda o chefão (`de` já vem mais lento na câmera lenta). Devolve true se um raio dele está passando pela nave.
export function atualizarChefe(p, de) {
  const c = p.chefe;
  if (!c) return false;
  for (const pt of c.partes) pt.flash = Math.max(0, pt.flash - de);
  if (!c.vivo) {
    c.morrendo = Math.max(0, c.morrendo - de);
    return false;
  }
  c.t += de;
  if (c.rugido > 0) {
    c.rugido = Math.max(0, c.rugido - de); // rugindo: fica no lugar, sem atacar nem soltar filhotes
    return false;
  }
  mover(p, c, de);
  if (c.t < ENTRADA) return false;
  const def = CHEFES[c.indice];

  // inimigos pequenos: caças da nave-mãe e aranhas da rainha (avisam antes: a escotilha ou o ovo brilha)
  if (def.cacas || def.ovos) {
    c.proximoMinion -= de;
    if (c.proximoMinion <= 0 && !c.chocando && minionsVivos(p) < MINIONS_MAX - 1 && (def.id !== 'rainha' || c.estado === 'parada')) {
      c.chocando = 0.7;
      p.eventos.push({ tipo: 'aviso', x: c.x, y: c.y + 30, tiro: 'ovo' });
    }
    if (c.chocando) {
      c.chocando -= de;
      if (c.chocando <= 0) {
        c.chocando = 0;
        soltarMinions(p, c, def.id === 'rainha' ? 5 : 0);
        c.proximoMinion = (def.cacas || def.ovos) * c.pressa * (c.fase2 ? 0.75 : 1); // na 2ª fase, mais filhotes
      }
    }
  }

  // ataques
  let atingiu = false;
  if (!c.ataque) {
    c.proximo -= de;
    if (c.proximo <= 0) {
      c.ataque = escolherAtaque(p, c);
      if (c.ataque) {
        c.proximo = c.ataque.espera * c.pressa * (0.85 + p.rand() * 0.3);
        p.eventos.push({ tipo: 'aviso', x: c.x, y: c.y, tiro: TIRO_DO_AVISO[c.ataque.tipo] || 'raio' });
      } else {
        c.proximo = 0.3;
      }
    }
  } else {
    const a = c.ataque;
    a.t -= de;
    if (a.fase === 'aviso') {
      if (a.t <= 0) executar(p, c);
    } else if (a.tipo === 'raio') {
      if (raioDoChefeEm(c, p.jx)) atingiu = true;
      if (a.t <= 0) c.ataque = null;
    } else if (a.tipo === 'varredura') {
      const k = 1 - Math.max(0, a.t) / 0.8;
      a.ang = a.de + (a.ate - a.de) * k;
      if (raioDoChefeEm(c, p.jx)) atingiu = true;
      if (a.t <= 0) c.ataque = null;
    } else if (a.tipo === 'soco' || a.tipo === 'punhos') {
      if (!a.bateu && SOCO_SEG - a.t >= SOCO_DESCIDA) {
        a.bateu = true;
        for (const x of a.xs) p.eventos.push({ tipo: 'soco', x, y: L.Y_JOGADOR });
      }
      if (raioDoChefeEm(c, p.jx)) atingiu = true;
      if (a.t <= 0) {
        // depois do soco, o punho volta para o lugar e as placas do peito abrem
        c.ataque = null;
        c.retorno = { t: VOLTA_DO_PUNHO, xs: a.xs, punhos: a.punhos };
        c.fechado = false;
        c.estadoT = def.aberto * (c.fase2 ? 0.85 : 1);
        p.eventos.push({ tipo: 'peito', x: c.x, y: c.y + 6 });
      }
    }
  }
  return atingiu;
}

// Um raio do chefão (o reto da nave-mãe, a varredura do olho ou o soco do Colosso, depois que o punho chegou no chão)
// está passando pela nave em `x`?
export function raioDoChefeEm(c, x) {
  const a = c && c.vivo ? c.ataque : null;
  if (!a || a.fase !== 'ativo') return false;
  if (a.tipo === 'raio') return Math.abs(x - a.x) < L.RAIO_LARGURA / 2 + 14;
  if (a.tipo === 'soco' || a.tipo === 'punhos') {
    return SOCO_SEG - a.t >= SOCO_DESCIDA && a.xs.some((sx) => Math.abs(x - sx) < COLOSSO.larguraDoSoco / 2 + 14);
  }
  if (a.tipo === 'varredura') return distanciaAoRaio(c.x, c.y, a.ang, x, L.Y_JOGADOR) < 14;
  return false;
}

// A nave do jogador está dentro da fatia avisada da varredura? (usado nos testes e no desenho)
export function dentroDaFatia(c, a, x) {
  const ang = Math.atan2(L.Y_JOGADOR - c.y, x - c.x);
  const lo = Math.min(a.de, a.ate) - 0.05;
  const hi = Math.max(a.de, a.ate) + 0.05;
  return ang >= lo && ang <= hi;
}
