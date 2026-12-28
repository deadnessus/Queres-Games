// O clube fora do campo: obras no estádio e no centro de treinamento, verbas da base e da comunicação, campanhas e a camisa do ano.
// Aqui ficam os números e os textos. A conta é feita em motor/estrutura.js, obras.js, base.js e marca.js.
// Uma obra custa o mesmo em qualquer divisão: o primeiro nível cabe num clube da Série D e o último é para quem vive na Série A.
// Não apague um id nem tire um nível já publicado: há carreiras salvas que apontam para eles.

// manter: quanto custa por semana ter aquilo funcionando. custo e semanas: quanto custa e quanto demora chegar àquele nível.
//   lugares: quanta gente cabe. desgaste: pontos que o gramado perde por jogo. chuva: parte do estrago da chuva que sobra. volta: pontos que o gramado recupera por semana.
//   cota: a mais na cota de TV. noite: público a mais nos jogos de quarta. consumo: reais a mais que cada torcedor gasta no estádio. vende: multiplica a venda de camisas.
//   cresce: pontos de força a mais por ano para cada garoto da base. futuro: quanto a mais ele pode chegar a render. jovem: chance semanal a mais de um jogador de até 22 anos subir 1 de força.
//   energia e evita: o mesmo que na comissão técnica (dados/comissao.js).
export const OBRAS = [
  { id: 'arquibancada', onde: 'estadio', nome: 'Arquibancada', texto: 'Mais lugares vendem mais ingresso, deixam a torcida crescer e fazem mais barulho a favor do time.', niveis: [
    { nome: 'Arquibancada antiga', lugares: 3000, manter: 3200, frase: 'Cimento, sol e opinião.' },
    { nome: 'Setor atrás do gol', lugares: 4500, manter: 5000, custo: 140000, semanas: 6, frase: 'Mil e quinhentos lugares com uma vista ótima do travessão.' },
    { nome: 'Dois lados completos', lugares: 6500, manter: 8000, custo: 260000, semanas: 7, frase: 'O sol castiga os dois lados por igual.' },
    { nome: 'Anel fechado', lugares: 9000, manter: 13000, custo: 520000, semanas: 8, frase: 'O vento parou de entrar. O eco começou.' },
    { nome: 'Cadeiras e camarotes', lugares: 13000, manter: 22000, custo: 1300000, semanas: 10, frase: 'Cadeira numerada. Ninguém senta na que comprou.' },
    { nome: 'Segundo anel', lugares: 18000, manter: 38000, custo: 2800000, semanas: 12, frase: 'Lá de cima dá para ver o jogo, o bairro e a fila do estacionamento.' },
    { nome: 'Estádio coberto', lugares: 26000, manter: 52000, custo: 6000000, semanas: 14, frase: 'A torcida reclama que perdeu a desculpa da chuva.' },
    { nome: 'Arena', lugares: 36000, manter: 70000, custo: 12000000, semanas: 16, frase: 'Telão, catraca eletrônica e estacionamento mais caro que o ingresso.' },
  ] },
  { id: 'gramado', onde: 'estadio', nome: 'Gramado', texto: 'O campo gasta menos por jogo, aguenta a chuva e se recupera sozinho.', niveis: [
    { nome: 'Gramado comum', desgaste: 5, chuva: 1, volta: 0, manter: 0, frase: 'Verde em boa parte.' },
    { nome: 'Drenagem', desgaste: 4, chuva: 0.5, volta: 0.4, manter: 300, custo: 35000, semanas: 4, frase: 'A água agora sai por baixo. Antes, saía nas chuteiras.' },
    { nome: 'Irrigação automática', desgaste: 3, chuva: 0.3, volta: 0.8, manter: 900, custo: 130000, semanas: 5, frase: 'Liga sozinha às seis. O treino das seis já aprendeu.' },
    { nome: 'Gramado de arena', desgaste: 2, chuva: 0.15, volta: 1.2, manter: 3000, custo: 600000, semanas: 6, frase: 'O agrônomo pede que ninguém pise. É um campo de futebol.' },
  ] },
  { id: 'luz', onde: 'estadio', nome: 'Iluminação', texto: 'A TV paga mais por jogo bem iluminado, e a quarta-feira à noite enche melhor.', niveis: [
    { nome: 'Refletores antigos', cota: 0, noite: 0, manter: 0, frase: 'Iluminam o bastante para encontrar a bola.' },
    { nome: 'Refletores novos', cota: 0.03, noite: 0.1, manter: 200, custo: 40000, semanas: 4, frase: 'À noite dá para ver a bola. E o placar, infelizmente.' },
    { nome: 'Padrão de TV', cota: 0.06, noite: 0.2, manter: 800, custo: 230000, semanas: 5, frase: 'O jogo ficou bonito na televisão. O time está sendo avaliado.' },
    { nome: 'Luz de arena', cota: 0.1, noite: 0.3, manter: 3500, custo: 1500000, semanas: 6, frase: 'Pisca quando sai gol. Já piscou em gol contra.' },
  ] },
  { id: 'lanchonete', onde: 'estadio', nome: 'Bares e lanchonete', texto: 'Cada torcedor gasta mais no estádio, em todo jogo em casa.', niveis: [
    { nome: 'Isopor e boa vontade', consumo: 0, manter: 0, frase: 'O cardápio é o que sobrou no gelo.' },
    { nome: 'Lanchonete própria', consumo: 1.5, manter: 200, custo: 25000, semanas: 3, frase: 'O cachorro-quente tem nome de atacante. Demora a chegar também.' },
    { nome: 'Um bar em cada setor', consumo: 3, manter: 600, custo: 90000, semanas: 4, frase: 'A fila do intervalo agora cabe no intervalo.' },
    { nome: 'Praça de alimentação', consumo: 5.5, manter: 2000, custo: 320000, semanas: 6, frase: 'Tem opção vegana. Tem quem entre só por ela.' },
    { nome: 'Restaurante com vista', consumo: 9, manter: 6500, custo: 1200000, semanas: 8, frase: 'Reserva para trinta dias. O jogo aparece no fundo da foto.' },
  ] },
  { id: 'loja', onde: 'estadio', nome: 'Loja', texto: 'Vende mais camisas, com a mesma torcida.', niveis: [
    { nome: 'Banca no portão', vende: 1, manter: 0, frase: 'Aceita dinheiro, desde que trocado.' },
    { nome: 'Loja do clube', vende: 1.3, manter: 200, custo: 20000, semanas: 3, frase: 'Tem provador. O provador tem cortina.' },
    { nome: 'Loja no centro', vende: 1.7, manter: 700, custo: 90000, semanas: 4, frase: 'Entre a farmácia e a outra farmácia.' },
    { nome: 'Rede de lojas', vende: 2.2, manter: 2500, custo: 380000, semanas: 5, frase: 'Cinco cidades. Em uma delas ninguém torce para nós, por enquanto.' },
    { nome: 'Megaloja', vende: 2.8, manter: 8000, custo: 1300000, semanas: 7, frase: 'Tem caneca, almofada e um jogador de papelão em tamanho real.' },
  ] },
  { id: 'campos', onde: 'ct', nome: 'Campos de treino', texto: 'Os garotos da base crescem mais, e os jovens do elenco também.', niveis: [
    { nome: 'Campo emprestado', cresce: 0, futuro: 0, jovem: 0, manter: 0, frase: 'Terça e quinta, se não tiver casamento no salão ao lado.' },
    { nome: 'Campo próprio', cresce: 0.5, futuro: 1, jovem: 0.008, manter: 400, custo: 45000, semanas: 5, frase: 'É nosso. Até o buraco perto da lateral é nosso.' },
    { nome: 'Três campos', cresce: 1, futuro: 2, jovem: 0.014, manter: 1400, custo: 180000, semanas: 7, frase: 'Um para treinar, um para descansar a grama e um para discutir.' },
    { nome: 'CT completo', cresce: 1.5, futuro: 3, jovem: 0.02, manter: 4500, custo: 700000, semanas: 9, frase: 'Portaria com cancela. Agora existe "ir ao CT".' },
    { nome: 'CT de ponta', cresce: 2, futuro: 4, jovem: 0.026, manter: 14000, custo: 2600000, semanas: 12, frase: 'Oito campos. O gandula tem mapa.' },
  ] },
  { id: 'academia', onde: 'ct', nome: 'Academia', texto: 'O elenco cansa menos e se machuca menos, toda semana.', niveis: [
    { nome: 'Halteres emprestados', energia: 0, evita: 0, manter: 0, frase: 'São dois. Um é mais pesado que o outro.' },
    { nome: 'Academia própria', energia: 1, evita: 0.06, manter: 300, custo: 35000, semanas: 4, frase: 'O espelho é o aparelho mais usado.' },
    { nome: 'Sala de recuperação', energia: 2, evita: 0.12, manter: 900, custo: 140000, semanas: 5, frase: 'A banheira de gelo tem lista de espera e gritos.' },
    { nome: 'Centro de desempenho', energia: 3, evita: 0.17, manter: 3000, custo: 500000, semanas: 7, frase: 'Tudo apita. Ninguém lembra o que cada apito quer dizer.' },
    { nome: 'Laboratório do esporte', energia: 4, evita: 0.22, manter: 9000, custo: 1800000, semanas: 9, frase: 'Três cientistas de jaleco. O roupeiro pediu um também.' },
  ] },
];
export const obra = (id) => OBRAS.find((o) => o.id === id) ?? null;
export const LUGAR = { estadio: 'estádio', ct: 'centro de treinamento' };

// ---------- verbas: um valor por semana e o trabalho anda sozinho ----------
// base. garotos: quantos chegam por ano. forca: com quanto chegam, aos 16 anos. futuro: quanto ainda podem crescer.
// comunicacao. marca: para onde a marca do clube caminha, acima do normal da divisão.
export const VERBAS = {
  base: [
    { nome: 'Peneira de domingo', custo: 0, garotos: 1, forca: 31, futuro: [9, 18], frase: 'Aparece quem tem chuteira e carona.' },
    { nome: 'Escolinha', custo: 2500, garotos: 2, forca: 32, futuro: [12, 22], frase: 'Dois treinadores, um apito e muito colete.' },
    { nome: 'Base regional', custo: 7500, garotos: 3, forca: 33.5, futuro: [15, 26], frase: 'Olheiro em cada cidade vizinha. Um deles tem carro.' },
    { nome: 'Base formadora', custo: 22000, garotos: 3, forca: 38, futuro: [18, 30], frase: 'Escola, refeição, transporte e um time que já dá trabalho.' },
    { nome: 'Base de exportação', custo: 65000, garotos: 4, forca: 43, futuro: [22, 35], frase: 'Garoto de 16 anos com assessor. Do assessor, ninguém gosta.' },
  ],
  comunicacao: [
    { nome: 'Página parada', custo: 0, marca: 0, frase: 'Última postagem: feliz Páscoa.' },
    { nome: 'Assessoria de imprensa', custo: 500, marca: 5, frase: 'Uma pessoa, dois celulares e nenhum domingo livre.' },
    { nome: 'Redes e vídeo', custo: 2000, marca: 10, frase: 'Filmam tudo. Inclusive o que você pediu para não filmar.' },
    { nome: 'Departamento de marketing', custo: 7500, marca: 16, frase: 'Trocaram a palavra "torcedor" por "comunidade". Funcionou, o que é irritante.' },
    { nome: 'Agência de marca', custo: 20000, marca: 22, frase: 'Fizeram um manual de 200 páginas sobre o escudo. Que não mudou.' },
  ],
};
// Até onde o clube é conhecido, conforme a marca.
export const FAMA = [[0, 'Conhecido na rua do estádio'], [15, 'Conhecido no bairro'], [28, 'Conhecido no estado'], [45, 'Conhecido na região'], [62, 'Conhecido no país'], [80, 'Conhecido fora do país']];
export const fama = (marca) => FAMA.filter(([de]) => marca >= de).at(-1)[1];

// ---------- campanhas: uma ação do presidente, que ocupa a agenda ----------
// Valores em reais da Série C, como nos assuntos (o motor multiplica pelo tamanho da divisão). cada: quantas semanas até poder repetir. cond: quando dá para fazer; falta: o que a tela diz se não der.
export const CAMPANHAS = [
  { id: 'video', nome: 'Vídeo com o elenco', texto: 'Roteiro da comunicação, atuação do meio-campo.', ef: { caixa: -5000 }, cada: 6, sorte: [
    { p: 0.7, ef: { marca: 3 }, texto: 'O vídeo saiu do bairro. Passou por outro bairro. Está em outro estado.' }, { p: 0.3, ef: { marca: -1, torcida: 0.01 }, texto: 'Virou piada. Todo mundo viu, o que também conta.' }] },
  { id: 'caravana', nome: 'Caravana pelo interior', texto: 'Escudo inflável, dois jogadores e uma van.', ef: { caixa: -12000, torcida: 0.035, marca: 1.5 }, cada: 8 },
  { id: 'homenagem', nome: 'Homenagem aos campeões antigos', texto: 'No próximo jogo em casa. Trinta por cento discurso.', ef: { caixa: -7000, marca: 2, publico: 1.15, moral: 1 }, cada: 8, cond: (e) => e.casa, falta: 'Só em semana de jogo em casa' },
  { id: 'liquida', nome: 'Promoção de camisa', texto: 'Um quarto mais barata, só nesta semana. Vende perto do triplo.', ef: { camisa: 2.8, desconto: 0.25 }, cada: 5, cond: (e) => e.estoque > 0, falta: 'Precisa de camisa em estoque' },
];

// ---------- a camisa do ano ----------
// gosto: o melhor e o pior que a torcida pode achar (1 é o normal). O resultado só aparece depois do lançamento.
export const MODELOS = [
  { id: 'lisa', nome: 'Lisa', gosto: [0.9, 1.08], frase: 'Uma cor, um escudo e nenhuma reunião.' },
  { id: 'listras', nome: 'Listrada', gosto: [0.85, 1.18], frase: 'Clássica. A torcida conta as listras.' },
  { id: 'faixa', nome: 'Faixa', gosto: [0.78, 1.28], frase: 'Bonita na vitrine. Do outro lado do campo, ninguém repara.' },
  { id: 'retro', nome: 'Retrô', gosto: [0.7, 1.4], frase: 'Igual à de 1978, inclusive na etiqueta que coça.' },
  { id: 'ousada', nome: 'Ousada', gosto: [0.5, 1.75], frase: 'O designer explicou por vinte minutos. Ninguém pediu para repetir.' },
];
// custo: parte do preço de referência que cada peça custa. vende: multiplica a procura. marca: pontos de marca no lançamento.
export const TECIDOS = [
  { id: 'simples', nome: 'Simples', custo: 0.36, vende: 0.85, marca: -1, frase: 'Dura o campeonato, se o campeonato for curto.' },
  { id: 'oficial', nome: 'Oficial', custo: 0.5, vende: 1, marca: 0, frase: 'O mesmo tecido do jogo. Sua igual.' },
  { id: 'premium', nome: 'Premium', custo: 0.66, vende: 1.2, marca: 2, frase: 'Três tecnologias, todas com nome em inglês.' },
];
// O que a torcida achou, do pior para o melhor.
export const REACAO = [[0, 'A torcida odiou, e com muita clareza.'], [0.75, 'Recepção morna. Muita gente perguntou se era a de treino.'], [0.95, 'A torcida gostou.'], [1.25, 'Fila na porta da loja. Caiu no gosto de todo mundo.']];
export const reacao = (gosto) => REACAO.filter(([de]) => gosto >= de).at(-1)[1];
