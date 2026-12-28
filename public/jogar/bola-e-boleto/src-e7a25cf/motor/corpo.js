// O corpo do jogador: cansaço, cartões, lesões e fase. Vale igual para os 88 clubes, com ou sem presidente.
// ef: a soma do que a comissão técnica do clube faz (comissao.js para presidentes, COMISSAO_DA_MAQUINA para os outros).
import { inteiro, chance, escolher, limitar, pesado } from './aleatorio.js';
import { GASTO, VOLTA, PUXA, LESAO_NO_JOGO, LESAO_NO_TREINO } from './regras.js';

// semanas: tempo fora sem médico. fragil: semanas, depois da volta, com risco maior de machucar de novo. perde: chance de voltar mais fraco.
// A ordem não pode mudar: o jogo salvo guarda a posição na lista (tipo = posição + 1).
export const LESOES = [
  { id: 'pancada', nome: 'pancada', peso: 32, semanas: [1, 1], fragil: 0, perde: 0, perda: [0, 0] },
  { id: 'entorse', nome: 'entorse no tornozelo', peso: 22, semanas: [2, 4], fragil: 2, perde: 0, perda: [0, 0] },
  { id: 'muscular', nome: 'lesão muscular', peso: 27, semanas: [2, 5], fragil: 4, perde: 0.05, perda: [1, 1] },
  { id: 'joelho', nome: 'lesão no joelho', peso: 9, semanas: [5, 9], fragil: 3, perde: 0.35, perda: [1, 2] },
  { id: 'fratura', nome: 'fratura', peso: 6, semanas: [7, 11], fragil: 1, perde: 0.2, perda: [1, 1] },
  { id: 'ligamento', nome: 'ruptura de ligamento', peso: 4, semanas: [18, 26], fragil: 4, perde: 0.8, perda: [2, 4] },
];
export const lesaoDe = (j) => LESOES[(j.tipo || 1) - 1];

// Sorteia o tipo e o tempo. O médico corta uma parte: 4 semanas com 25% a menos viram 3.
export function sortearLesao(e, ef) {
  const l = pesado(e, LESOES, (x) => x.peso), sem = inteiro(e, ...l.semanas), x = sem * (1 - ef.cura), semanas = Math.max(1, Math.floor(x) + (chance(e, x % 1) ? 1 : 0));
  return { tipo: LESOES.indexOf(l) + 1, semanas, sem };
}
const deNovo = (j, ef) => (j.fragil ? 1 + 1.6 * (1 - ef.recaida) : 1);
export const riscoNoJogo = (j, ef, extra = 0, clima = 1) => (LESAO_NO_JOGO + (100 - (j.energia ?? 100)) * 0.0004 + Math.max(0, j.idade - 30) * 0.001 + extra) * clima * (1 - ef.evita) * deNovo(j, ef);

// O que a partida fez com cada jogador do elenco. meu: 'casa' ou 'fora'.
export function depoisDaPartida(e, { elenco, time, ef }, jogo, meu, gasto = 0) {
  const de = new Map(elenco.map((j) => [j.id, j])), parte = new Map(time.map((j) => [j.id, 1]));
  for (const l of jogo.lances) if (l.lado === meu && ['troca', 'lesao', 'vermelho'].includes(l.tipo)) { if (l.min < 75) parte.set(l.id, 0.8); if (l.entraId) parte.set(l.entraId, 0.45); }
  for (const j of elenco) if (j.suspenso) j.suspenso--; // cumpriu
  for (const [id, p] of parte) { const j = de.get(id); if (!j) continue; j.jogos++; j.energia = limitar(j.energia - p * Math.max(4, inteiro(e, ...GASTO) + Math.max(0, j.idade - 30) * 0.7 + gasto - ef.folego), 20, 100); }
  for (const l of jogo.lances) if (l.lado === meu) {
    const j = de.get(l.id); if (!j) continue;
    if (l.tipo === 'gol') { j.gols++; const a = de.get(l.passeId); if (a) a.ass++; }
    else if (l.tipo === 'amarelo') { if (++j.amarelos % 3 === 0) j.suspenso = 1; }
    else if (l.tipo === 'vermelho') j.suspenso = 1;
    else if (l.tipo === 'lesao') { j.lesao = l.semanas + 1; j.tipo = l.ferida; j.fragil = 0; } // a semana que fecha agora não conta
  }
}

// Uma semana de descanso e treino. Devolve o que aconteceu de diferente com ele, ou null.
export function semanaDoCorpo(e, j, ef, { energia = ef.energia, treina = true } = {}) {
  let houve = null;
  if (j.lesao) {
    if (--j.lesao === 0) {
      const l = lesaoDe(j); let perdeu = 0;
      if (l.perde && chance(e, l.perde * (1 - ef.sequela))) { perdeu = Math.min(j.forca - 30, inteiro(e, ...l.perda)); j.forca -= perdeu; j.pot = Math.max(j.forca, j.pot - perdeu); }
      j.fragil = Math.round(l.fragil * (1 - ef.recaida * 0.5)); j.energia = Math.min(100, 70 + ef.volta); j.tipo = 0; houve = { tipo: 'voltou', lesao: l.nome, perdeu };
      return houve;
    }
  } else if (j.fragil) j.fragil--;
  j.energia = limitar(j.energia + VOLTA + energia + (100 - j.energia) * PUXA, 20, 100);
  if (j.lesao || !treina) return null;
  if (chance(e, LESAO_NO_TREINO * (1 - ef.evita) * deNovo(j, ef))) { const x = sortearLesao(e, ef), outra = j.fragil > 0; j.lesao = x.semanas; j.tipo = x.tipo; j.fragil = 0; return { tipo: 'treino', ferida: x.tipo, semanas: x.semanas, sem: x.sem, outra }; }
  // quem é novo ou goleiro pode subir de nível no meio do ano
  const antes = j.forca, i = Math.floor(j.idade), cresce = j.pos === 'GOL' && i < 36 && j.forca < Math.min(92, j.pot + 2) ? ef.luva : 0;
  if (chance(e, (i <= 22 && j.forca < j.pot ? 0.008 + ef.jovem : 0) + cresce)) { j.forca++; j.pot = Math.max(j.pot, j.forca); return { tipo: 'evoluiu', de: antes, para: j.forca }; }
  return houve;
}

// A fase: a maior parte do ano ninguém está nem bem nem mal. Quem faz dois gols na semana embala.
export function mudarFase(e, j, golsNaSemana = 0) {
  const antes = j.fase ?? 0; let f = antes;
  if (f) { if (chance(e, 0.28)) f -= Math.sign(f); } else if (chance(e, 0.06)) f = escolher(e, [-2, -1, -1, 1, 1, 2]);
  if (golsNaSemana >= 2) f = Math.min(2, f + 1);
  j.fase = f; return f - antes;
}

// Ano novo: some o cansaço e a contagem. Lesão longa continua: as férias descontam só seis semanas.
export function zerarAno(j) {
  const lesao = Math.max(0, (j.lesao ?? 0) - 6); Object.assign(j, { jogos: 0, gols: 0, ass: 0, amarelos: 0, suspenso: 0, lesao, tipo: lesao ? j.tipo : 0, fragil: 0, energia: 100 }); return j;
}
