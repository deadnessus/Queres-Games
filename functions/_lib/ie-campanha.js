// Campanha (etapa F, issue #36): 4 planetas, cada um com 4 missões curtas e o chefão no fim (20 missões). Cada missão
// cumprida dá de 1 a 3 estrelas: 1 por cumprir, 2 se não perdeu nenhuma nave e 3 se não levou nenhum tiro (nem no
// escudo). As estrelas abrem o planeta seguinte (junto com o chefão do planeta anterior vencido).
// Este arquivo é o MESMO que servidor/functions/_lib/ie-campanha.js (um teste confere): o servidor usa as mesmas regras
// para conferir as estrelas guardadas na conta. Só números e nomes desta lista; nada de texto livre.

// Os planetas, na ordem. Cada um é um dos cenários do jogo (o cenário de mesmo número).
export const PLANETAS = [
  { id: 'orbita', nome: 'Órbita em chamas' },
  { id: 'frotas', nome: 'Batalha das frotas' },
  { id: 'cemiterio', nome: 'Cemitério de naves' },
  { id: 'lua', nome: 'Lua partida' },
];

// As missões de cada planeta, na ordem. `de` e `ate`: as ondas da volta do jogo infinito que a missão usa (o planeta 1
// é a 1ª volta, o 2 é a 2ª...): as ondas 1 a 3, a chuva de meteoros (4ª), o mini-chefão (5ª), a caçada às elites
// (7ª, com mais elites douradas) e o chefão (8ª).
export const MISSOES = [
  { id: 'ondas', nome: 'Ataque em ondas', de: 1, ate: 3 },
  { id: 'meteoros', nome: 'Chuva de meteoros', de: 4, ate: 4 },
  { id: 'mini', nome: 'Mini-chefão', de: 5, ate: 5 },
  { id: 'elites', nome: 'Caçada às elites', de: 7, ate: 7 },
  { id: 'chefe', nome: 'Chefão', de: 8, ate: 8 },
];

export const ONDAS_POR_PLANETA = 8;
export const NUM_MISSOES = PLANETAS.length * MISSOES.length;
export const MAX_ESTRELAS = 3;

// Quantas estrelas, somando as dos planetas de antes, abrem cada planeta (o 1º já vem aberto).
export const ESTRELAS_PARA_ABRIR = [0, 6, 14, 24];

// O número da missão (0 a 19) a partir do planeta (0 a 3) e da missão dentro dele (0 a 4), e o contrário.
export const indiceDaMissao = (planeta, missao) => planeta * MISSOES.length + missao;
export function missaoDe(indice) {
  const planeta = Math.floor(indice / MISSOES.length);
  const m = indice % MISSOES.length;
  const def = MISSOES[m];
  const base = planeta * ONDAS_POR_PLANETA;
  return { indice, planeta, missao: m, id: def.id, primeiraFase: base + def.de, ultimaFase: base + def.ate };
}

// As estrelas de uma missão cumprida.
export const estrelasDaMissao = ({ perdeu, atingido }) => (perdeu ? 1 : atingido ? 2 : 3);

// Uma lista de estrelas (uma para cada missão, de 0 a 3) tem o formato certo?
export function estrelasValidas(lista) {
  return Array.isArray(lista) && lista.length === NUM_MISSOES && lista.every((e) => Number.isInteger(e) && e >= 0 && e <= MAX_ESTRELAS);
}

// Lista vazia (nenhuma missão cumprida).
export const semEstrelas = () => new Array(NUM_MISSOES).fill(0);

// Estrelas dos planetas antes de `planeta`.
export function estrelasAntes(estrelas, planeta) {
  let soma = 0;
  for (let i = 0; i < planeta * MISSOES.length; i++) soma += estrelas[i] || 0;
  return soma;
}

export const totalDeEstrelas = (estrelas) => estrelas.reduce((s, e) => s + (e || 0), 0);

// O planeta está aberto? O 1º sempre; os outros, com o chefão do planeta anterior vencido e as estrelas de antes.
export function planetaAberto(estrelas, planeta) {
  if (planeta <= 0) return true;
  if (planeta >= PLANETAS.length) return false;
  return (estrelas[indiceDaMissao(planeta - 1, MISSOES.length - 1)] || 0) > 0 && estrelasAntes(estrelas, planeta) >= ESTRELAS_PARA_ABRIR[planeta];
}

// A missão está aberta? A 1ª de um planeta aberto; as outras, quando a anterior do mesmo planeta foi cumprida.
export function missaoAberta(estrelas, indice) {
  if (!Number.isInteger(indice) || indice < 0 || indice >= NUM_MISSOES) return false;
  const { planeta, missao } = missaoDe(indice);
  if (!planetaAberto(estrelas, planeta)) return false;
  return missao === 0 || (estrelas[indice - 1] || 0) > 0;
}

// A lista é possível? (nenhuma missão com estrelas sem estar aberta)
export const estrelasCoerentes = (lista) => estrelasValidas(lista) && lista.every((e, i) => e === 0 || missaoAberta(lista, i));

// Junta duas listas (a do aparelho e a da conta): a maior de cada missão.
export function juntarEstrelas(a, b) {
  const x = estrelasValidas(a) ? a : semEstrelas();
  const y = estrelasValidas(b) ? b : semEstrelas();
  return x.map((e, i) => Math.max(e, y[i]));
}

// A próxima missão para jogar: a primeira aberta ainda sem estrelas (ou a última aberta, se todas têm estrelas).
export function proximaMissao(estrelas) {
  let ultima = 0;
  for (let i = 0; i < NUM_MISSOES; i++) {
    if (!missaoAberta(estrelas, i)) continue;
    if (!estrelas[i]) return i;
    ultima = i;
  }
  return ultima;
}
