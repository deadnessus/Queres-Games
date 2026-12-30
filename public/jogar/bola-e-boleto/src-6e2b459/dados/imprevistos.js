// Imprevistos: acontecem sem pedir licença, no começo da semana. Não ocupam a agenda e não têm resposta: o presidente só convive com eles.
// Valores em reais da Série C (o motor multiplica pelo tamanho da divisão). ef usa os mesmos nomes dos assuntos (assuntos.js). peso: quanto maior, mais comum.
// Bons e ruins somam perto de zero. Jogador real só aparece em coisa de campo. Não apague um id já publicado.
// onde: 'casa' só acontece em semana de jogo em casa. voltou: o último jogo foi fora, e o time acabou de chegar de viagem.
const voltou = (e) => e.voltou;
export const IMPREVISTOS = [
  { id: 'estorno', peso: 3, titulo: 'O banco errou a seu favor', texto: 'Estorno de uma tarifa de três anos atrás. O gerente pediu desculpas, o que assustou todo mundo.', ef: { caixa: 6000 } },
  { id: 'radar', preco: 'fixo', peso: 3, titulo: 'Multas do ônibus', texto: 'Três radares na mesma estrada. O motorista saiu bem nas três fotos.', ef: { caixa: -900 }, cond: voltou },
  { id: 'raio', preco: 'medio', peso: 2, titulo: 'Um raio queimou o placar', texto: 'Por enquanto, o placar eletrônico é um rapaz com uma escada.', ef: { caixa: -8000 } },
  { id: 'fios', preco: 'medio', peso: 2, titulo: 'Levaram os fios dos refletores', texto: 'De madrugada, sem pressa. Esqueceram o alicate.', ef: { caixa: -7000 } },
  { id: 'doacao', preco: 'fixo', peso: 2, titulo: 'Doação de um torcedor antigo', texto: 'Veio com um bilhete: "para o gramado ou para o bar, tanto faz".', ef: { caixa: 7000 } },
  { id: 'formador', peso: 1, titulo: 'Dinheiro de clube formador', texto: 'Um garoto que passou pela base foi vendido na Europa. A sua parte chegou por e-mail.', ef: { caixa: 18000 } },
  { id: 'islandia', peso: 1, titulo: 'Venderam o campeonato para fora', texto: 'Uma TV da Islândia comprou os jogos da Série {div}. Ninguém perguntou por quê.', ef: { caixa: 9000 } },
  { id: 'fiscal', preco: 'fixo', peso: 1.5, titulo: 'Fiscalização no bar do estádio', texto: 'Faltava um alvará e sobrava um gato na instalação elétrica. O animal.', ef: { caixa: -4500 } },
  { id: 'brinde', peso: 1.5, titulo: 'O patrocinador ficou satisfeito', texto: 'Mandou um bônus pequeno e um brinde grande demais para a sua sala.', ef: { caixa: 5000 } },
  { id: 'virose', peso: 2, titulo: 'Virose no vestiário', texto: 'Passou pelo elenco inteiro em dois dias. O cozinheiro está sob observação.', ef: { energia: -9 } },
  { id: 'semana_boa', peso: 2, titulo: 'Semana perfeita de treino', texto: 'Sol, campo seco e ninguém reclamou. A comissão anotou a data.', ef: { energia: 6, moral: 1 } },
  { id: 'acostamento', peso: 2, titulo: 'O ônibus quebrou na volta', texto: 'Seis horas no acostamento, com vista para um pasto.', ef: { energia: -6, moral: -1 }, cond: voltou },
  { id: 'roupeiro', peso: 2, titulo: 'Aniversário do roupeiro', texto: 'Teve churrasco, discurso e um bolo com o escudo quase certo.', ef: { moral: 4 } },
  { id: 'dividida', peso: 2, titulo: 'Discussão no treino', texto: 'Uma dividida, um empurrão e meia hora de reunião. Já se falam.', ef: { moral: -4 } },
  { id: 'musica', peso: 2, titulo: 'A torcida tem música nova', texto: 'Rima {sonho} com {sonho}. Pegou.', ef: { torcida: 0.015, moral: 1 } },
  { id: 'drible', peso: 1.5, titulo: 'Um drible correu o mundo', texto: 'Foi no treino, contra um cone. Quatro milhões de visualizações.', ef: { torcida: 0.02 } },
  { id: 'boato', peso: 2, titulo: 'Boato nas redes', texto: 'Disseram que o clube ia trocar de cor. Você desmentiu. Acreditaram mais no boato.', ef: { torcida: -0.02 } },
  { id: 'chuvarada', peso: 2, titulo: 'Choveu a semana inteira', texto: 'O campo aguentou. Mais ou menos.', ef: { gramado: -12 } },
  { id: 'capim', peso: 2, titulo: 'O tempo ajudou o gramado', texto: 'O agrônomo garante que foi ele.', ef: { gramado: 10 } },
  { id: 'greve', peso: 1.5, titulo: 'Greve de ônibus na nossa cidade', texto: 'Quem for ao estádio vai a pé.', ef: { publico: 0.75 }, onde: 'casa' },
  { id: 'feriado', peso: 1.5, titulo: 'Feriado prolongado', texto: 'A cidade está cheia e sem programa. O jogo virou o programa.', ef: { publico: 1.25 }, onde: 'casa' },
  { id: 'novela', peso: 1, titulo: 'Último capítulo da novela', texto: 'Bem no horário do jogo. A bilheteria já sabe quem perde.', ef: { publico: 0.85 }, onde: 'casa' },
  { id: 'veteranos', peso: 1, titulo: 'Visita dos campeões antigos', texto: 'O time de 1982 apareceu no treino. Um deles ainda corre.', ef: { moral: 3, torcida: 0.005 } },
  { id: 'racha', peso: 1.5, titulo: 'Racha no conselho', texto: 'Dois conselheiros brigaram por uma vaga no estacionamento. A culpa, por algum motivo, é sua.', ef: { conselho: -3 } },
  { id: 'ata', peso: 1.5, titulo: 'Elogio no conselho', texto: 'Um conselheiro elogiou a gestão em ata. Os outros pediram para conferir a ata.', ef: { conselho: 3 } },
  { id: 'obra_anda', peso: 2, titulo: 'A obra adiantou', texto: 'Uma semana sem chuva e sem feriado. O mestre de obras pediu para constar em ata.', alvo: 'obra', ef: { obra: -1 }, cond: (e) => e.obra },
  { id: 'obra_chuva', peso: 2, titulo: 'Choveu em cima da obra', texto: 'O cimento pediu mais uma semana.', alvo: 'obra', ef: { obra: 1 }, cond: (e) => e.obra },
  { id: 'pastel', peso: 1.2, titulo: 'O pastel do estádio saiu no jornal', texto: 'Nota dez, com foto. O time não foi citado.', ef: { publico: 1.1, torcida: 0.005 }, onde: 'casa', cond: (e) => e.nivel.lanchonete >= 1 },
  { id: 'cantor', peso: 1.2, titulo: 'Um cantor famoso usou a nossa camisa', texto: 'Em rede nacional. Perguntaram o time dele, e ele leu a etiqueta.', ef: { camisa: 2.2, marca: 2 }, cond: (e) => e.estoque > 0 },
  { id: 'selecao', peso: 1, titulo: '{j}, da base, foi chamado para a seleção sub-17', texto: 'Voltou jogando mais e pedindo outra chuteira.', alvo: 'garoto', ef: { garoto: { pot: 3 }, marca: 1 } },
  { id: 'estalo', peso: 1.2, titulo: '{j} subiu de nível', texto: 'Depois de meses de treino, a bola resolveu obedecer.', alvo: 'jovem', ef: { alvo: { forca: 2 } } },
  { id: 'embalo', peso: 1.2, titulo: '{j} treina como nunca', texto: 'Acertou tudo nesta semana. Até o técnico reparou.', alvo: 'bom', ef: { alvo: { fase: 2 } } },
  { id: 'mare', peso: 1.2, titulo: '{j} não acerta uma', texto: 'Fase ruim, dessas que passam sozinhas. Ninguém sabe quando.', alvo: 'bom', ef: { alvo: { fase: -2 } } },
];
export const imprevisto = (id) => IMPREVISTOS.find((x) => x.id === id);
