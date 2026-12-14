// Tabelas do jogo: dificuldade, modos, padrões de movimento, inimigos, cápsulas, ondas especiais e a descrição
// de cada onda. Para deixar o jogo mais fácil ou mais difícil, mude os números aqui (os testes avisam se algo
// sair do lugar). Os pontos, que o servidor confere, ficam em logica.js e em servidor/functions/_lib/invasao-estelar.js.

export const DIFICULDADE = {
  // Ajuste de 21/11/2026 (issue #29, o dono achou fácil demais): mais ataques, mais tiros na tela, tiros mais rápidos
  // e mais mirados, menos cápsulas e nave extra mais rara. Medido com um robô que joga como uma pessoa atenta: a
  // partida média caiu de 7,7 para 4,3 minutos (termina perto da onda 8, a do 1º chefão). O Recruta continua calmo.
  ondasPorVolta: 8, // a cada volta de 8 ondas o jogo acelera
  aceleracaoPorVolta: 0.15, // +15% de velocidade a cada volta
  navesNoComeco: 8,
  navesNoMaximo: 12,
  ondasParaMaisUmaNave: 2, // +1 nave a cada 2 ondas, até o máximo
  energiaNoComeco: 60, // segundos de energia na 1ª volta (não pode passar de ENERGIA_MAX_SEG, que o servidor usa)
  energiaMinima: 35,
  energiaPerdidaPorVolta: 3,
  chanceDeTiro: 0.08, // chance de cada nave atacar, por segundo, multiplicada pela aceleração da volta
  disparosNaTela: 6, // máximo de tiros inimigos na tela na 1ª volta
  disparosExtrasPorVolta: 2,
  disparosExtrasMax: 4,
  miraNoComeco: 0.4, // quanto o tiro inimigo mira na nave (0 = reto, 1 = mira bem)
  miraPorVolta: 0.25,
  velDisparo: 210, // px/s
  velDisparoPorVolta: 35,
  velDisparoVariacao: 50, // cada tiro sorteia um pouco a mais de velocidade, até isso
  // Degraus dentro de cada volta, pela posição da onda (1 a 8): o começo da volta é mais calmo.
  // Calibrar com o painel do site (em que onda as partidas terminam, por versão).
  degrauDaPosicao: [0, 0, 1, 1, 1, 2, 2, 2],
  chancePorDegrau: 0.15, // +15% de ataques por degrau
  velDisparoPorDegrau: 0.06, // +6% na velocidade dos tiros por degrau
};

// Ameaça (issue #37, pedido do dono em 13/12/2026): a dificuldade se adapta ao piloto, mas só para cima. No fim de
// cada onda, a partir da 3ª, o jogo avalia como o piloto foi; cada onda perfeita sobe a ameaça em 1 (até 10), e ela
// nunca desce. Onda perfeita (motor.js, ondaPerfeita): sem levar tiro, rápida (sobrou energiaMinima da energia) e
// com boa pontaria (acertou pontariaMinima dos lasers, ou chegou ao combo máximo); no chefão, derrotá-lo sem perder
// nave. Meteoros e bônus não contam. Cada nível deixa os alienígenas mais agressivos e dá +10% de pontos; o tempo de
// aviso de cada ataque não muda. Só no modo normal com 1 piloto (o jogo, o desafio do dia e o desafio por código):
// o Recruta continua calmo, e o esquadrão e o duelo ficam como estão.
export const AMEACA = {
  max: 10,
  ondasDeAquecimento: 2, // as 2 primeiras ondas da partida não contam
  energiaMinima: 0.6, // onda rápida: sobrou pelo menos 60% da energia
  pontariaMinima: 0.5, // boa pontaria: acertou pelo menos metade dos lasers (ou chegou ao combo máximo)
  pontosPorNivel: 0.1, // +10% de pontos por nível (nível 10 = pontos ×2; o servidor usa este número)
  chancePorNivel: 0.06, // +6% de ataques
  velDisparoPorNivel: 0.03, // tiros 3% mais rápidos
  miraPorNivel: 0.03, // tiros mirando um pouco melhor
  velPorNivel: 0.02, // movimento 2% mais rápido
  niveisPorDisparoExtra: 3, // +1 tiro inimigo na tela a cada 3 níveis
  vidaDoChefePorNivel: 0.05, // o chefão aguenta 5% mais
  pressaDoChefePorNivel: 0.03, // e ataca 3% mais vezes
};

// Multiplicador dos pontos para um nível de ameaça (1 no nível 0).
export const multDaAmeaca = (nivel) => 1 + AMEACA.pontosPorNivel * nivel;

// Etapa D (issue #34): monstros mais espertos. Só no modo normal com 1 piloto (o jogo, o desafio do dia e o desafio
// por código): o Recruta, o esquadrão e o duelo ficam como estão. Cada novidade começa numa onda (`desde`, o número da
// onda na partida) e todo ataque novo avisa antes, como os de sempre. O que cada um faz está em espertos.js.
//   espera: segundos entre uma vez e a próxima (sorteados entre os dois números), contados no tempo dos inimigos
export const ESPERTOS = {
  // atirador: fica no fundo do grupo (não mergulha), mira com uma linha que segue a nave, trava e dá um tiro rápido
  //   espera e vel: na 1ª volta e depois (na 1ª volta ele é mais calmo: é a primeira novidade que aparece)
  atirador: { desde: 2, espera: [[8.0, 11.0], [6.5, 9.0]], mira: 1.0, trava: 0.45, vel: [1.15, 1.3], recuo: 18 },
  // escudeiro: não atira; carrega e dá um escudo (aguenta 1 laser) ao vizinho mais perto; derrubado, os escudos somem
  //   protegidos: quantos ao mesmo tempo, na 1ª volta e depois
  escudeiro: { desde: 5, espera: [6.0, 8.0], carga: 0.6, alcance: 125, protegidos: [1, 2] },
  // batedor: avisa, desce até a altura mais baixa de ataque, na frente da nave (para onde ela vai), dá 1 tiro e volta
  batedor: { desde: 7, espera: [6.0, 8.5], aviso: 0.45, desce: 0.8, fica: 2.2, sobe: 0.9, altura: 385, frente: 60 },
  // ataque em dupla: dois monstros, um de cada lado da nave, avisam juntos e atiram cruzado: um onde a nave está e o
  // outro para onde ela vai (parada, para o lado com mais espaço)
  dupla: { desde: 7, espera: [5.0, 7.5], aviso: 0.65, separacao: 120, adiante: 0.6, parada: 48 },
  // reações
  raiva: { desde: 5, seg: 3, chance: 1.7, alcance: 85 }, // o vizinho caiu: ataca mais por uns segundos
  recuo: { desde: 3, seg: 1.1, altura: 38 }, // ferido (levou tiro e não caiu): recua e não ataca por um instante
  desvio: { voltaMin: 1, chance: 0.15, chancePorVolta: 0.1, chanceMax: 0.55, espera: 2.5, distancia: 34, perto: [32, 105] },
  // elite: a partir da 2ª volta, 1 por onda normal, de armadura dourada: mais vida, ataca um pouco mais, vale mais
  elite: { voltaMin: 1, vidaExtra: 1, chance: 1.25, pontos: 3 },
  // mini-chefão: no meio da volta (posição 5), um monstro grande da espécie da onda, com 2 ataques próprios, que se
  // revezam: um leque de 5 tiros e dois raios (as linhas piscam antes no lugar exato de cada raio). Vem com uma
  // escolta pequena (no máximo `escolta` monstros comuns, sem batedor, dupla nem elite: espertosDaFase) e, quando vai
  // atacar, os outros esperam o ataque dele começar (assim o ataque dele não se soma a uma chuva de tiros)
  mini: {
    posicao: 5, vida: 10, vidaPorVolta: 1, pontos: 10, escolta: 5, raio: 40, espera: [3.4, 4.6], folga: 4,
    leque: { aviso: 0.75, tiros: 5, abertura: 55 },
    raios: { aviso: 1.0, dur: 0.4, distancia: 76 },
  },
};

// O que a Etapa D põe numa onda (só no modo normal com 1 piloto; motor.js). Ondas bônus, de meteoros e de chefão
// ficam como estão. `pontos` (dados.js) é usado também pelo servidor para o limite da pontuação.
export function espertosDaFase(fase) {
  const E = ESPERTOS;
  const volta = Math.floor((fase - 1) / DIFICULDADE.ondasPorVolta);
  const posicao = ((fase - 1) % DIFICULDADE.ondasPorVolta) + 1;
  const nada = { atiradores: 0, escudeiros: 0, batedores: 0, duplas: false, raiva: false, recuo: false, desvio: 0, elite: false, mini: false };
  if (especieDaFase(fase) !== 'normal') return nada;
  const desvio = volta >= E.desvio.voltaMin
    ? Math.min(E.desvio.chanceMax, E.desvio.chance + E.desvio.chancePorVolta * (volta - E.desvio.voltaMin))
    : 0;
  const mini = posicao === E.mini.posicao;
  const simples = mini; // a escolta do mini-chefão é simples: sem batedor, dupla nem elite (o servidor sabe disso)
  return {
    atiradores: fase >= E.atirador.desde ? (volta >= 2 ? 2 : 1) : 0,
    escudeiros: fase >= E.escudeiro.desde ? 1 : 0,
    batedores: fase >= E.batedor.desde && !simples ? (volta >= 2 ? 2 : 1) : 0,
    duplas: fase >= E.dupla.desde && !simples,
    raiva: fase >= E.raiva.desde,
    recuo: fase >= E.recuo.desde,
    desvio,
    elite: volta >= E.elite.voltaMin && !simples,
    mini,
  };
}

// A onda com a ameaça aplicada (no nível 0, a mesma onda).
export function ondaComAmeaca(o, nivel) {
  if (!nivel) return o;
  const A = AMEACA;
  return {
    ...o,
    ameaca: nivel,
    vel: o.vel * (1 + A.velPorNivel * nivel),
    chance: o.chance * (1 + A.chancePorNivel * nivel),
    maxDisparos: o.maxDisparos + Math.floor(nivel / A.niveisPorDisparoExtra),
    mira: Math.min(1, o.mira + A.miraPorNivel * nivel),
    velDisparo: o.velDisparo * (1 + A.velDisparoPorNivel * nivel),
  };
}

// Modos de jogo. O Recruta é mais calmo e não entra no ranking.
//   fundoMergulho: até onde o inimigo desce no padrão Mergulho (no Recruta ele para antes de chegar na nave)
export const MODOS = {
//   meteoros: quanto mais espaçados vêm os meteoros da chuva
  normal: { vel: 1, chance: 1, disparosAMenos: 0, velDisparo: 1, mira: 1, energiaExtra: 0, fundoMergulho: 552, meteoros: 1, ranking: true },
  recruta: { vel: 0.8, chance: 0.5, disparosAMenos: 2, velDisparo: 0.8, mira: 0.5, energiaExtra: 10, fundoMergulho: 485, meteoros: 1.4, ranking: false },
};

// Os 8 jeitos de se mover (o movimento de cada um está em logica.js, posicaoPadrao).
export const PADROES = [
  { id: 'ondas', nome: 'Ondas' },
  { id: 'serpente', nome: 'Serpente' },
  { id: 'cortina', nome: 'Cortina' },
  { id: 'mergulho', nome: 'Mergulho' },
  { id: 'roda', nome: 'Roda' },
  { id: 'oito', nome: 'Oito' },
  { id: 'barreira', nome: 'Barreira' },
  { id: 'caos', nome: 'Caos' },
];

// Os 10 inimigos, na mesma ordem dos desenhos de naves.js (TIPOS). Todo ataque avisa antes (`aviso`, em segundos):
// o inimigo brilha, treme ou mostra uma linha.
//   vida: tiros para derrubar
//   tiro: reto | duplo | ferrao (a vespa se solta em zigue-zague e dá uma ferroada) | bomba (estoura em 3 perto
//         do chão) | teia (deixa a nave lenta) | raio (linha piscando e depois um raio reto) | leque (3 tiros) |
//         guiado (tiro lento que segue a nave)
//   chance: quanto ataca, comparado com o normal (ataques fortes vêm menos)
//   rapidez: velocidade do movimento, comparada com o normal
//   especial: escudo (o 1º tiro quebra o escudo) | furia (fica vermelho e mais rápido depois do 1º tiro) |
//             filhotes (derrubado, vira 2 filhotes pequenos)
export const INIMIGOS = [
  { id: 'caca-garra', vida: 1, tiro: 'duplo', aviso: 0.35, chance: 0.8, rapidez: 1.25 },
  { id: 'vespa', vida: 1, tiro: 'ferrao', aviso: 0.45, chance: 0.9, rapidez: 1 },
  { id: 'lamina', vida: 2, tiro: 'reto', aviso: 0.35, chance: 1, rapidez: 1, especial: 'escudo' },
  { id: 'devorador', vida: 2, tiro: 'reto', aviso: 0.35, chance: 0.9, rapidez: 1, especial: 'furia' },
  { id: 'bombardeiro', vida: 1, tiro: 'bomba', aviso: 0.5, chance: 0.55, rapidez: 0.9 },
  { id: 'aranha', vida: 1, tiro: 'teia', aviso: 0.4, chance: 1, rapidez: 1 },
  { id: 'sentinela', vida: 1, tiro: 'raio', aviso: 0.9, chance: 0.45, rapidez: 0.9 },
  { id: 'parasita', vida: 1, tiro: 'reto', aviso: 0.35, chance: 0.8, rapidez: 1, especial: 'filhotes' },
  { id: 'cranio', vida: 1, tiro: 'leque', aviso: 0.45, chance: 0.6, rapidez: 1 },
  { id: 'olho', vida: 1, tiro: 'guiado', aviso: 0.5, chance: 0.6, rapidez: 1 },
];

// Quantos tiros cada ataque põe na tela (conta para o limite de tiros inimigos).
export const CUSTO_DO_TIRO = { reto: 1, duplo: 2, ferrao: 1, bomba: 1, teia: 1, raio: 1, leque: 3, guiado: 1 };

// Ordem em que inimigos e padrões aparecem nas ondas com inimigos. Bombardeiros (4) vêm antes dos devoradores (3):
// assim a 1ª onda de Mergulho (padrão 3, a mais perigosa) é de bombardeiros, com 1 de vida, e as contas mostram que
// lâminas e devoradores (2 de vida) nunca caem no Mergulho (10 inimigos contra 8 padrões).
export const SEQUENCIA_INIMIGOS = [0, 1, 2, 4, 3, 5, 6, 7, 8, 9];
export const SEQUENCIA_PADROES = [0, 1, 2, 3, 4, 5, 6, 7];

// Ondas especiais, pela posição da onda na volta (1 a 8). As outras posições são ondas normais.
// meteoros: só desviar, cada meteoro que passa vale pontos. bonus: os inimigos não atiram e valem o dobro.
// chefe: no fim de cada volta, um chefão (em rodízio: Nave-mãe, Rainha Aranha, Olho Gigante).
export const ESPECIAIS = { 4: 'meteoros', 6: 'bonus', 8: 'chefe' };

// Chefões. A vida e a pressa dos ataques crescem com a volta (forcaDoChefe); no Recruta eles são mais fracos.
//   nave-mae: canhões que precisam cair um a um antes do núcleo; solta caças e, sem canhões, dispara um raio.
//   rainha: muda de lado, solta teias em leque e ovos que viram aranhas pequenas.
//   olho: pisca (fechado, os tiros batem e voltam), varre a tela com um raio avisado e solta tiros guiados.
export const CHEFES = [
  { id: 'nave-mae', nome: 'Nave-mãe', cor: '#ff6a4c', cor2: '#ff2f6d', canhoes: 4, vidaCanhao: 4, vidaNucleo: 12, ataque: 1.8, cacas: 9, raio: 3.5 },
  { id: 'rainha', nome: 'Rainha Aranha', cor: '#b455ff', cor2: '#ff3b3b', vida: 30, parada: 4.5, travessia: 1.6, ataque: 1.9, ovos: 7 },
  { id: 'olho', nome: 'Olho Gigante', cor: '#c8f03c', cor2: '#ff6a2a', vida: 36, aberto: 5, fechado: 1.2, varredura: 4.2, guiados: 3.6 },
  // colosso (etapa F, só na campanha: o chefão da Lua partida): gigante de pedra da lua com um coração de cristal no
  //   peito. As placas do peito ficam fechadas (os tiros batem) e só abrem depois de cada soco, por `aberto` segundos.
  //   O soco cai na coluna marcada; a chuva de pedras cai nos lugares marcados; na fúria, os dois punhos de uma vez.
  //   `energia`: os segundos da barra nessa luta (o peito fica fechado quase o tempo todo, então a luta é mais longa).
  { id: 'colosso', nome: 'Colosso Lunar', cor: '#6fe0ff', cor2: '#ff5a2a', vida: 18, soco: 2.6, pedras: 3.2, aberto: 3.6, energia: 85, campanha: true },
];
// Quantos chefões se revezam no fim de cada volta do jogo de sempre: os 3 primeiros (o Colosso é só da campanha).
export const CHEFES_DO_RODIZIO = 3;

// Campanha (etapa F, issue #36; campanha.js): cada planeta usa as ondas da volta dele no jogo de sempre (o planeta 1 é a
// 1ª volta). No jogo de sempre, quem chega na 4ª volta já tem as melhorias da oficina e naves a mais; na missão, começa
// com 3 naves. Medido com o robô, o que mais pesa é quantos monstros vêm (tiros mais lentos quase não mudam nada), então
// nas missões mais longas vêm menos monstros.
export const CAMPANHA = {
  naves: 3,
  // quantos monstros vêm em cada onda, por planeta (1 = como no jogo de sempre): na missão de 3 ondas (a mais longa) e
  // na caçada às elites (cada elite aguenta um tiro a mais)
  monstros: { ondas: [1, 0.9, 0.85, 0.5], elites: [1, 0.75, 0.8, 0.75] },
  elites: [3, 4, 4, 4], // quantas elites douradas vêm na caçada de cada planeta
  meteoros: 0.7, // a chuva vem mais cheia: o intervalo entre um meteoro e o próximo, vezes isto
};
// cor2: a cor do chefão na 2ª fase (Etapa C), quando fica furioso (chefes.js)
export const MINIONS_MAX = 3; // inimigos pequenos que o chefão pode ter soltos ao mesmo tempo
export const forcaDoChefe = (volta, modo = 'normal') => (1 + 0.25 * volta) * (modo === 'recruta' ? 0.7 : 1);
// Pontos do chefão, em "naves" da onda: cada parte que cai (canhão) e o chefão derrotado.
export const PONTOS_CHEFE = { parte: 5, derrotado: 25, partesMax: 4 };

export const METEOROS = {
  duracao: 15, // segundos de chuva
  intervaloMin: 0.6, // segundos entre um meteoro e o próximo
  intervaloMax: 1.0,
  intervaloPorVolta: -0.05,
  intervaloMinimo: 0.35,
  aviso: 0.9, // o lugar onde o meteoro vai cair pisca antes
  velMin: 130,
  velMax: 200,
  velPorVolta: 12,
  raioMin: 9,
  raioMax: 17,
};
// Quantos meteoros cabem numa chuva, no máximo (o servidor usa para conferir os pontos).
export const METEOROS_MAX = Math.ceil(METEOROS.duracao / METEOROS.intervaloMinimo) + 1;

export const BONUS = { energia: 20, multiplicador: 2 };

// Traço leve de cada nave do hangar (nomes e o que libera cada uma estão em progresso.js).
//   vel: velocidade da nave · escudo: começa com escudo · cadencia: segundos entre rajadas · velTiro: velocidade do
//   laser (como só sai uma rajada quando a anterior some, laser mais rápido é tiro mais frequente) · energia: gasto da barra
export const NAVES_JOGADOR = {
  padrao: {},
  flecha: { vel: 1.12 },
  guardia: { escudo: true },
  rajada: { cadencia: 0.11, velTiro: 1.3 },
  cometa: { energia: 0.9 },
};

// Combo: derrubar inimigos em sequência (até `janela` segundos entre um e outro) sobe o multiplicador até o máximo.
export const COMBO = { janela: 1.5, maximo: 5 };

// Cápsulas: caem às vezes de inimigos derrubados; a nave pega encostando nelas.
export const CAPSULA = { chance: 0.07, vel: 95, maxNaTela: 2 };
export const CAPSULAS = [
  { id: 'duplo', nome: 'Tiro duplo', segundos: 10, peso: 22 }, // 2 lasers por vez
  { id: 'leque', nome: 'Leque', segundos: 8, peso: 16 }, // 3 lasers abertos
  { id: 'escudo', nome: 'Escudo', segundos: 0, peso: 18 }, // aguenta 1 tiro
  { id: 'energia', nome: 'Energia', segundos: 10, peso: 18 }, // +10 s na barra
  { id: 'lento', nome: 'Câmera lenta', segundos: 5, peso: 12 }, // inimigos e tiros a meia velocidade
  { id: 'bomba', nome: 'Bomba', segundos: 0, peso: 14 }, // apaga os tiros inimigos da tela
];

// Oficina (etapa E do plano 3D, issue #35): depois de cada chefão derrotado, a nave para na oficina e o piloto escolhe
// 1 de 3 melhorias, que valem até o fim da partida (o que cada uma faz está em oficina.js e motor.js). As 3 opções saem
// da semente da partida e do número da volta, não do jeito de jogar: no desafio do dia e no desafio por código, todo
// mundo recebe as mesmas. Uma melhoria que já está no máximo (ou a nave extra com as naves cheias) dá lugar à próxima
// do sorteio. Só com 1 piloto (o jogo, o Recruta e os desafios): o esquadrão e o duelo não têm oficina.
// Nenhuma melhoria muda o que o servidor confere: os pontos de cada inimigo, o combo máximo, a energia de cada onda
// e as cápsulas continuam com os mesmos limites.
//   max: quantas vezes dá para escolher (0 = sem limite) · peso: chance de aparecer no sorteio
//   textos: o que o cartão diz em cada nível (o 1º é a primeira vez)
export const MELHORIAS = [
  { id: 'drone', nome: 'Drone ajudante', max: 2, peso: 10, textos: ['Um drone voa ao lado da nave e atira junto.', 'Mais um drone, do outro lado da nave.'] },
  { id: 'largo', nome: 'Laser largo', max: 2, peso: 10, textos: ['O laser fica mais grosso e acerta com mais facilidade.', 'O laser fica ainda mais grosso.'] },
  { id: 'veloz', nome: 'Laser veloz', max: 2, peso: 10, textos: ['O laser sobe mais rápido, e a nave atira mais vezes.', 'O laser fica ainda mais rápido.'] },
  { id: 'ima', nome: 'Ímã de cápsulas', max: 2, peso: 9, textos: ['As cápsulas que caem perto vêm até a nave.', 'O ímã puxa as cápsulas de mais longe.'] },
  { id: 'escudo', nome: 'Escudo extra', max: 2, peso: 8, textos: ['Ganhe um escudo agora e outro a cada 4 ondas.', 'Agora o escudo volta a cada 3 ondas.'] },
  { id: 'turbo', nome: 'Cápsulas turbinadas', max: 2, peso: 8, textos: ['Caem mais cápsulas, e o tiro duplo, o leque e a câmera lenta duram mais.', 'Ainda mais cápsulas, que duram ainda mais.'] },
  { id: 'combo', nome: 'Combo longo', max: 2, peso: 8, textos: ['Mais tempo para emendar o combo e fazer mais pontos.', 'Ainda mais tempo para o combo.'] },
  { id: 'nave', nome: 'Mais uma nave', max: 0, peso: 9, textos: ['Ganhe mais uma nave agora.'] },
];
// Os números de cada melhoria.
//   drone: distância do lado da nave, altura (px acima da linha da nave), segundos entre um laser e o próximo,
//          velocidade do laser (vezes a do laser da nave) e quanto mais rápido que a nave ele consegue andar para segui-la
//   largo: px a mais de cada lado do laser, por nível · veloz: velocidade do laser a mais, por nível
//   ima: a partir de que altura puxa, e o alcance e a velocidade de lado de cada nível
//   escudo: a cada quantas ondas novas a nave ganha um escudo, em cada nível
//   turbo: por nível, quanto a mais caem cápsulas e quanto a mais duram as que têm tempo (tiro duplo, leque, câmera
//          lenta); cada inimigo continua soltando no máximo uma cápsula, como o servidor confere
//   combo: segundos a mais para emendar, por nível
export const MELHORIA = {
  opcoes: 3,
  drone: { distancia: 40, altura: -4, cadencia: 1.6, velTiro: 0.9, seguir: 1.5 },
  largo: { px: 8 },
  veloz: { porNivel: 0.3 },
  ima: { desde: [250, 150], alcance: [150, 260], vel: [110, 190] },
  escudo: { aCada: [4, 3] },
  turbo: { chance: 1.0, porNivel: 0.5 },
  combo: { porNivel: 1.0 },
};

// Posições da volta com ondas de inimigos (normal e bônus); a chuva de meteoros e o chefão não contam.
const POSICOES_COM_INIMIGOS = Array.from({ length: DIFICULDADE.ondasPorVolta }, (_, k) => k + 1)
  .filter((pos) => !ESPECIAIS[pos] || ESPECIAIS[pos] === 'bonus');

// Quantas ondas com inimigos vieram antes desta: escolhe o inimigo e o padrão sem pular nenhum da sequência.
export function indiceComInimigos(fase) {
  const volta = Math.floor((fase - 1) / DIFICULDADE.ondasPorVolta);
  const pos = ((fase - 1) % DIFICULDADE.ondasPorVolta) + 1;
  return volta * POSICOES_COM_INIMIGOS.length + POSICOES_COM_INIMIGOS.filter((q) => q < pos).length;
}

export const especieDaFase = (fase) => ESPECIAIS[((fase - 1) % DIFICULDADE.ondasPorVolta) + 1] || 'normal';

// Quantas naves vêm numa onda normal desse tipo (quem aguenta 2 tiros vem em menos naves).
export function navesDaOnda(fase, tipo) {
  const D = DIFICULDADE;
  const naves = Math.min(D.navesNoMaximo, D.navesNoComeco + Math.floor((fase - 1) / D.ondasParaMaisUmaNave));
  return INIMIGOS[tipo].vida > 1 ? Math.max(6, Math.round(naves * 0.75)) : naves;
}

// Tudo o que define uma onda, a partir do número dela e do modo de jogo.
export function ondaDaFase(fase, modo = 'normal') {
  const D = DIFICULDADE;
  const M = MODOS[modo] || MODOS.normal;
  const volta = Math.floor((fase - 1) / D.ondasPorVolta);
  const posicao = ((fase - 1) % D.ondasPorVolta) + 1;
  const especie = especieDaFase(fase);
  const degrau = D.degrauDaPosicao[posicao - 1];
  const k = indiceComInimigos(fase);
  const tipo = SEQUENCIA_INIMIGOS[k % SEQUENCIA_INIMIGOS.length];
  let padrao = SEQUENCIA_PADROES[k % SEQUENCIA_PADROES.length];
  if (especie === 'bonus' && padrao === 3) padrao = 5; // na onda bônus ninguém mergulha até a nave
  const acel = 1 + D.aceleracaoPorVolta * volta;
  let naves = navesDaOnda(fase, tipo);
  if (especie === 'meteoros' || especie === 'chefe') naves = 0; // o chefão solta os inimigos dele durante a luta
  let energia = Math.max(D.energiaMinima, D.energiaNoComeco - D.energiaPerdidaPorVolta * volta) + M.energiaExtra;
  if (especie === 'bonus') energia = BONUS.energia;
  if (especie === 'meteoros') energia = METEOROS.duracao;
  return {
    fase,
    modo,
    volta,
    posicao,
    especie, // normal | meteoros | bonus | chefe
    chefe: especie === 'chefe' ? volta % CHEFES_DO_RODIZIO : null, // qual chefão (índice em CHEFES)
    degrau,
    tipo,
    padrao,
    naves,
    fundoMergulho: M.fundoMergulho,
    acel: acel * M.vel, // aceleração da volta (e do modo)
    vel: acel * M.vel * INIMIGOS[tipo].rapidez, // velocidade do movimento desta onda
    chance: D.chanceDeTiro * acel * (1 + D.chancePorDegrau * degrau) * M.chance, // ataques por segundo de cada nave
    atira: especie !== 'bonus',
    energia,
    maxDisparos: Math.max(1, D.disparosNaTela + Math.min(D.disparosExtrasMax, D.disparosExtrasPorVolta * volta) - M.disparosAMenos),
    mira: Math.min(1, D.miraNoComeco + D.miraPorVolta * volta) * M.mira,
    velDisparo: (D.velDisparo + D.velDisparoPorVolta * volta) * (1 + D.velDisparoPorDegrau * degrau) * M.velDisparo,
    pontosMult: especie === 'bonus' ? BONUS.multiplicador : 1,
  };
}
