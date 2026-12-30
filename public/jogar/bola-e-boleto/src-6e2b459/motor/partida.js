// A partida inteira é calculada antes de alguém assistir. O resumo e o "pular" leem a mesma lista de lances.
// A mesma conta vale para todos os jogos do país: com ou sem presidente, há escalação, cartão, lesão, troca e gol com autor.
import { sorteio, poisson, inteiro, escolher, pesado, limitar, fixo } from './aleatorio.js';
import { SETOR } from './tecnico.js';
import { sortearLesao, riscoNoJogo } from './corpo.js';
export const K = 0.042, GOLS_CASA = 1.36, GOLS_FORA = 1.04;
const ESTILO = { ofensivo: [1.1, 1.1], equilibrado: [1, 1], retranqueiro: [0.87, 0.86] };

// O tempo na hora do jogo é sorteado e vale para os dois lados. gols multiplica a média, lesao o risco, gasto é energia a mais.
export const CLIMAS = {
  bom: { nome: '', gols: 1, lesao: 1, gasto: 0, publico: 1, gramado: 0 },
  chuva: { nome: 'Chuva forte', gols: 0.92, lesao: 1.25, gasto: 1, publico: 0.86, gramado: -5 },
  calor: { nome: 'Calor forte', gols: 0.98, lesao: 1.05, gasto: 3, publico: 0.97, gramado: 0 },
};
export const sortearClima = (e) => { const r = sorteio(e); return r < 0.15 ? 'chuva' : r < 0.33 ? 'calor' : 'bom'; };

// lado: { id, setores: {ataque, defesa, gol}, estilo, bonus (pontos de força), time: [jogadores], banco, ef (comissão), risco }
export function medias(casa, fora) {
  const [ac, dc] = ESTILO[casa.estilo], [af, df] = ESTILO[fora.estilo];
  const dif = (a, b) => limitar((a.setores.ataque + a.bonus) - (b.setores.defesa + b.bonus), -40, 40);
  return [GOLS_CASA * Math.exp(K * dif(casa, fora)) * ac * df, GOLS_FORA * Math.exp(K * dif(fora, casa)) * af * dc];
}

const PESO_GOL = { GOL: 0, DEF: 0.5, MEI: 1.6, ATA: 4 }, PESO_ASS = { GOL: 0.05, DEF: 1, MEI: 2.6, ATA: 2 };
const s = (j) => SETOR[j.pos];
export const autor = (e, time) => pesado(e, time, (j) => PESO_GOL[s(j)] * (0.6 + fixo('faro|' + j.id) * 0.9) * Math.max(0.2, (j.forca - 25) / 30));
const passe = (e, time, quem) => pesado(e, time.filter((j) => j !== quem), (j) => PESO_ASS[s(j)] * Math.max(0.2, (j.forca - 25) / 30));
const FIM = 94; // último minuto possível de um lance

export function partidaCompleta(e, casa, fora, { chances = true, clima = 'bom', trocas = 5 } = {}) {
  const tempo = CLIMAS[clima], lances = [], minutos = new Set(), lados = [['casa', casa, fora], ['fora', fora, casa]];
  const minuto = (de = 0, ate = FIM) => { let m, n = 0; do { m = sorteio(e) < 0.45 ? inteiro(e, 2, 45) : inteiro(e, 46, 93); } while ((m <= de || m > ate || minutos.has(m)) && n++ < 60); if (m <= de || m > ate) m = inteiro(e, Math.min(de + 1, 93), Math.min(ate, 93)); minutos.add(m); return m; };
  const sai = { casa: new Map(), fora: new Map() }, entra = { casa: [], fora: [] }; // quem deixou o campo e quando; quem entrou e quando
  for (const [lado, eq] of lados) {
    const campo = eq.time.filter((j) => s(j) !== 'GOL'), amarelo = new Map();
    // cartões: o segundo amarelo do mesmo jogador vira vermelho, mas quem já tem um costuma se cuidar
    for (let i = poisson(e, 1.9); i > 0 && campo.length; i--) {
      let j = escolher(e, campo); if (amarelo.has(j.id) && sorteio(e) < 0.65) j = escolher(e, campo); if (sai[lado].has(j.id)) continue;
      const min = minuto(), um = amarelo.get(j.id), direto = um === undefined && sorteio(e) < 0.035;
      if (um !== undefined) lances.find((l) => l.tipo === 'amarelo' && l.id === j.id).min = Math.min(um, min);
      if (direto || um !== undefined) { const quando = Math.max(min, um ?? 0); sai[lado].set(j.id, quando); lances.push({ min: quando, lado, tipo: 'vermelho', id: j.id, nome: j.nome, segundo: !direto }); }
      else { amarelo.set(j.id, min); lances.push({ min, lado, tipo: 'amarelo', id: j.id, nome: j.nome }); }
    }
    const banco = [...(eq.banco ?? [])], troca = (j, min, ferido = false) => {
      const k = banco.findIndex((b) => s(b) === s(j)), i = k >= 0 ? k : s(j) === 'GOL' ? -1 : banco.findIndex((b) => s(b) !== 'GOL'); if (i < 0 || entra[lado].length >= trocas) return;
      const [b] = banco.splice(i, 1); entra[lado].push({ j: b, min }); lances.push({ min, lado, tipo: 'troca', id: j.id, nome: j.nome, entraId: b.id, entra: b.nome, ferido });
    };
    // lesões: cansaço, idade, gramado ruim, chuva e volta recente aumentam a chance; a boa comissão diminui
    for (const j of eq.time) if (!sai[lado].has(j.id) && sorteio(e) < riscoNoJogo(j, eq.ef, eq.risco ?? 0, tempo.lesao)) {
      const min = minuto(), x = sortearLesao(e, eq.ef); sai[lado].set(j.id, min);
      lances.push({ min, lado, tipo: 'lesao', id: j.id, nome: j.nome, semanas: x.semanas, sem: x.sem, ferida: x.tipo, outra: !!j.fragil }); troca(j, min, true);
    }
    // depois, saem os mais cansados
    const saem = campo.filter((j) => !sai[lado].has(j.id)).sort((a, b) => a.energia - b.energia).slice(0, 3);
    saem.forEach((j, i) => { const min = 58 + i * 9 + inteiro(e, 0, 5), n = entra[lado].length; troca(j, min); if (entra[lado].length > n) sai[lado].set(j.id, min); });
  }
  const jogando = (lado, eq, min) => { const v = eq.time.filter((j) => !(sai[lado].get(j.id) <= min)); for (const x of entra[lado]) if (x.min <= min) v.push(x.j); return v.length > 5 ? v : eq.time; };
  // gols: a média vale para o jogo todo; cada expulsão muda a conta dali em diante
  const media = medias(casa, fora), reds = lances.filter((l) => l.tipo === 'vermelho').sort((a, b) => a.min - b.min), marcos = [0, ...reds.map((l) => l.min), FIM], n = { casa: 0, fora: 0 }, gols = { casa: [], fora: [] };
  for (let k = 0; k + 1 < marcos.length; k++) {
    if (k) n[reds[k - 1].lado]++;
    const parte = (marcos[k + 1] - marcos[k]) / FIM; if (parte <= 0) continue;
    lados.forEach(([lado], i) => { const outro = i ? 'casa' : 'fora'; for (let g = poisson(e, media[i] * tempo.gols * parte * 0.72 ** n[lado] * 1.3 ** n[outro]); g > 0 && gols[lado].length < 9; g--) gols[lado].push(minuto(marcos[k], marcos[k + 1])); });
  }
  lados.forEach(([lado, eq, outro], i) => {
    const goleiro = outro.time.find((j) => s(j) === 'GOL')?.nome ?? 'o goleiro';
    for (const min of gols[lado]) {
      const q = jogando(lado, eq, min), a = autor(e, q), penal = sorteio(e) < 0.09, p = !penal && sorteio(e) < 0.72 ? passe(e, q, a) : null;
      lances.push({ min, lado, tipo: 'gol', id: a.id, nome: a.nome, passeId: p?.id ?? null, passe: p?.nome ?? null, penal, goleiro });
    }
    if (chances) for (let k = Math.min(7, 2 + poisson(e, media[i] * 1.5)); k > 0; k--) {
      const min = minuto(), a = autor(e, jogando(lado, eq, min)), r = sorteio(e);
      lances.push({ min, lado, tipo: r < 0.46 ? 'defesa' : r < 0.58 ? 'trave' : r < 0.64 ? 'anulado' : 'fora', id: a.id, nome: a.nome, goleiro });
    }
  });
  const validos = lances.filter((l) => l.tipo !== 'amarelo' || !(sai[l.lado].get(l.id) < l.min)).sort((a, b) => a.min - b.min); // quem já saiu não leva cartão
  return { casa: casa.id, fora: fora.id, gc: gols.casa.length, gf: gols.fora.length, clima, lances: validos };
}
// Mata-mata de jogo único: empatou, pênaltis. Goleiro melhor e bem treinado leva uma pequena vantagem.
export function penaltis(e, casa, fora) {
  const p = limitar(0.5 + ((casa.setores.gol ?? 50) - (fora.setores.gol ?? 50)) * 0.008 + (casa.ef?.penal ?? 0) - (fora.ef?.penal ?? 0), 0.25, 0.75), ganhou = sorteio(e) < p;
  const [a, b] = escolher(e, [[5, 4], [4, 3], [4, 2], [5, 3], [3, 1], [6, 5]]);
  return ganhou ? [a, b] : [b, a];
}

// O que fica guardado de cada jogo para a tabela e o jornal: [minuto, 0 em casa ou 1 fora, tipo, nome, semanas]. g gol, p pênalti, v vermelho, l lesão.
export const resumir = (jogo) => jogo.lances.filter((l) => l.tipo === 'gol' || l.tipo === 'vermelho' || l.tipo === 'lesao').map((l) => { const v = [l.min, l.lado === 'casa' ? 0 : 1, l.tipo === 'gol' ? (l.penal ? 'p' : 'g') : l.tipo[0], l.nome]; if (l.tipo === 'lesao') v.push(l.semanas); return v; });

// O resumo: todos os gols, todos os vermelhos e lesões, e as melhores chances até completar o tempo.
export function melhoresLances(jogo, maximo = 10) {
  const peso = { gol: 9, vermelho: 8, lesao: 7, anulado: 6, trave: 5, defesa: 4, fora: 2, troca: 0, amarelo: 0 };
  const certos = jogo.lances.filter((l) => peso[l.tipo] >= 7);
  const resto = jogo.lances.filter((l) => peso[l.tipo] > 0 && peso[l.tipo] < 7).sort((a, b) => peso[b.tipo] - peso[a.tipo]);
  return [...certos, ...resto.slice(0, Math.max(3, maximo - certos.length))].sort((a, b) => a.min - b.min);
}
