// Tudo o que é "lista" do jogo: formigas, bichos, itens, salas, estações, lugares e missões.
// Quer mudar um preço ou uma força? É aqui.

// Notas de 1 a 5 em cada habilidade
export const HABILIDADES = {
  forca: 'Força', veloz: 'Velocidade', carga: 'Carregar', cavar: 'Cavar', cuidar: 'Cuidar',
};

export const FORMIGAS = {
  operaria: { nome: 'Operária', plural: 'Operárias', comida: 15, vida: 40, forca: 2, veloz: 3, carga: 3, cavar: 3, cuidar: 2,
    resumo: 'Faz um pouco de tudo.', melhor: 'Ajudar em qualquer trabalho' },
  coletora: { nome: 'Coletora', plural: 'Coletoras', comida: 18, vida: 35, forca: 1, veloz: 4, carga: 5, cavar: 1, cuidar: 2,
    resumo: 'Leva uma cestinha de folha nas costas e traz muita comida de uma vez.', melhor: 'Buscar comida e folhas' },
  soldado: { nome: 'Soldado', plural: 'Soldados', comida: 28, vida: 80, forca: 5, veloz: 2, carga: 2, cavar: 2, cuidar: 1,
    resumo: 'Tem a cabeça grandona e pinças fortes.', melhor: 'Enfrentar outros bichos' },
  exploradora: { nome: 'Exploradora', plural: 'Exploradoras', comida: 20, vida: 35, forca: 2, veloz: 5, carga: 2, cavar: 1, cuidar: 1,
    resumo: 'Pernas e antenas compridas para achar coisas longe.', melhor: 'Achar itens guardáveis' },
  escavadora: { nome: 'Escavadora', plural: 'Escavadoras', comida: 22, vida: 55, forca: 3, veloz: 2, carga: 2, cavar: 5, cuidar: 1,
    resumo: 'Tem patas da frente largas como pás.', melhor: 'Aumentar a toca' },
  baba: { nome: 'Babá', plural: 'Babás', comida: 18, vida: 35, forca: 1, veloz: 3, carga: 2, cavar: 1, cuidar: 5,
    resumo: 'Clarinha e carinhosa, usa uma flor na cabeça.', melhor: 'Fazer os ovos nascerem mais rápido' },
  cortadeira: { nome: 'Cortadeira', plural: 'Cortadeiras', nv: 3, comida: 26, vida: 45, forca: 3, veloz: 4, carga: 5, cavar: 2, cuidar: 1,
    resumo: 'Corta folhas com uma tesoura na boca e traz o dobro de folhas.', melhor: 'Juntar folhas' },
  curandeira: { nome: 'Curandeira', plural: 'Curandeiras', nv: 5, comida: 30, vida: 45, forca: 1, veloz: 3, carga: 2, cavar: 1, cuidar: 6,
    resumo: 'Com ela na toca, quem está cansado melhora bem mais rápido.', melhor: 'Curar as outras' },
  gigante: { nome: 'Gigante', plural: 'Gigantes', nv: 9, comida: 60, vida: 170, forca: 6, veloz: 2, carga: 5, cavar: 3, cuidar: 1,
    resumo: 'A maior de todas. Protege o reino inteiro.', melhor: 'Defender a rainha' },
  // insetos amigos: não nascem de ovo, você chama e eles vêm morar no reino
  tatubola: { nome: 'Tatu-bola', plural: 'Tatus-bola', amigo: true, nv: 2, comida: 30, item: ['folhas', 6], tam: .85, vida: 110, forca: 2, veloz: 2, carga: 3, cavar: 4, cuidar: 1,
    resumo: 'Casca dura como pedra. Aguenta muito e ajuda a cavar.', melhor: 'Ficar na frente e cavar' },
  joaninha: { nome: 'Joaninha', plural: 'Joaninhas', amigo: true, nv: 4, comida: 36, item: ['petala', 1], tam: .85, voa: .5, vida: 60, forca: 4, veloz: 5, carga: 3, cavar: 1, cuidar: 3,
    resumo: 'Voa baixinho, é rápida e dá sorte.', melhor: 'Achar itens voando' },
  grilo: { nome: 'Grilo', plural: 'Grilos', amigo: true, nv: 5, comida: 34, item: ['folhas', 10], tam: .72, vida: 60, forca: 4, veloz: 6, carga: 2, cavar: 1, cuidar: 1,
    resumo: 'O mais veloz do reino. Chega primeiro em tudo.', melhor: 'Buscar coisas longe' },
  besourao: { nome: 'Besouro-touro', plural: 'Besouros-touro', amigo: true, nv: 6, comida: 60, item: ['espinho', 1], tam: .85, vida: 190, forca: 6, veloz: 2, carga: 6, cavar: 3, cuidar: 1,
    resumo: 'Um tanque de chifre. Bate forte e carrega muito.', melhor: 'Vencer bichos grandes' },
  abelha: { nome: 'Abelha', plural: 'Abelhas', amigo: true, nv: 7, comida: 45, item: ['mel', 1], tam: .78, voa: .8, vida: 50, forca: 4, veloz: 6, carga: 4, cavar: 1, cuidar: 4,
    resumo: 'Voa por cima de tudo e traz comida bem rápido.', melhor: 'Buscar comida voando' },
  aranhinha: { nome: 'Aranha-saltadora', plural: 'Aranhas-saltadoras', amigo: true, nv: 8, comida: 55, item: ['pena', 1], tam: .8, vida: 100, forca: 6, veloz: 5, carga: 2, cavar: 1, cuidar: 1,
    resumo: 'Pequena, fofa e muito esperta. Escala como ninguém.', melhor: 'Lutar e subir em árvores' },
  vagalume: { nome: 'Vaga-lume', plural: 'Vaga-lumes', amigo: true, nv: 10, comida: 50, item: ['petala', 1], tam: .8, voa: .7, vida: 60, forca: 3, veloz: 5, carga: 3, cavar: 1, cuidar: 6,
    resumo: 'Sua luzinha deixa os ovos quentinhos.', melhor: 'Cuidar dos ovos' },
};
export const TIPOS = Object.keys(FORMIGAS);

export const TALENTOS = {
  forca: 'Pinça de ferro', veloz: 'Pernas ligeiras', carga: 'Costas fortes', cavar: 'Patas de pá', cuidar: 'Coração quentinho',
};

export const NOMES = ('Pipoca Canela Jujuba Paçoca Amora Farofa Bolota Cacau Tapioca Mel Pitanga Azeitona Biscoito Caju Quindim Goiaba Pimenta Sagu Cuscuz ' +
  'Panqueca Rapadura Cocada Brigadeiro Manteiga Pururuca Xuxu Tangerina Pudim Batatinha Acerola Lichia Feijoca Maracujá Gergelim Torresmo Empada Melado Tutu ' +
  'Pinhão Quiabo Alecrim Cominho Avelã Castanha Rosquinha Suspiro Beiju Cravo Jambo Umbu Mingau Pamonha Bolinho Curau Sonho Cajá Hortelã Nozinha').split(' ');

// "forca" e "vida" são do nível 1; o jogo aumenta conforme o nível
export const BICHOS = {
  pulgao: { nome: 'Pulgão', forca: 2, vida: 26, veloz: 1.6, raio: .8, resumo: 'Verdinho e tranquilo. Ótimo para começar.', premio: { comida: 14 }, item: 'mel' },
  larva: { nome: 'Larva', forca: 3, vida: 34, veloz: .8, raio: 1, resumo: 'Gorducha e lenta. Mora debaixo da terra.', premio: { comida: 18 }, item: 'mel' },
  tatuzinho: { nome: 'Tatuzinho', forca: 3, vida: 52, veloz: 1.4, raio: 1, resumo: 'Casca dura: demora para cansar.', premio: { comida: 16 }, item: 'casca' },
  minhoca: { nome: 'Minhoca', forca: 4, vida: 60, veloz: 1, raio: 1.2, resumo: 'Comprida e bagunceira, mas bate fraco.', premio: { comida: 24 }, item: 'pedrinha' },
  caracol: { nome: 'Caracol', forca: 3, vida: 80, veloz: .5, raio: 1.4, resumo: 'O mais lento de todos, com muita vida.', premio: { comida: 26 }, item: 'pedrinha' },
  gafanhoto: { nome: 'Gafanhoto', forca: 5, vida: 50, veloz: 3.2, raio: 1.3, resumo: 'Pula para longe e come as suas folhas.', premio: { comida: 24, folhas: 10 }, item: 'petala' },
  besouro: { nome: 'Besouro', forca: 6, vida: 85, veloz: 1.7, raio: 1.4, resumo: 'Chifre forte e armadura brilhante.', premio: { comida: 32 }, item: 'espinho' },
  centopeia: { nome: 'Centopeia', forca: 7, vida: 80, veloz: 3, raio: 1.5, resumo: 'Muitas pernas, muita pressa.', premio: { comida: 34 }, item: 'espinho' },
  vespa: { nome: 'Vespa', forca: 8, vida: 62, veloz: 3.6, raio: 1.2, resumo: 'Voa rápido e bate forte, mas aguenta pouco.', premio: { comida: 30 }, item: 'mel' },
  aranha: { nome: 'Aranha', forca: 8, vida: 100, veloz: 2.6, raio: 1.6, resumo: 'Peluda e mal-humorada. Leve soldados!', premio: { comida: 40 }, item: 'pena' },
  rival: { nome: 'Formiga rival', forca: 3.4, vida: 24, veloz: 3.3, raio: .9, resumo: 'Veio de outro formigueiro para atacar o seu.', premio: { comida: 5 }, item: 'semente' },
  ninho: { nome: 'Formigueiro rival', forca: 15, vida: 620, veloz: 0, raio: 2.9, resumo: 'De lá saem os ataques. Se você vencer, os ataques param por um bom tempo!', premio: { comida: 60 }, item: 'mel' },
  escorpiao: { nome: 'Escorpião', forca: 10, vida: 190, veloz: 2, raio: 1.9, resumo: 'O guardião do fundo da terra.', premio: { comida: 60 }, item: 'espinho' },
  louva: { nome: 'Louva-a-deus', forca: 11, vida: 230, veloz: 2.4, raio: 2, resumo: 'O bicho mais forte de todo o jardim.', premio: { comida: 80 }, item: 'petala' },
};
export const vidaDoBicho = (t, n) => Math.round(BICHOS[t].vida * (1 + (n - 1) * .42));
export const forcaDoBicho = (t, n) => BICHOS[t].forca * (1 + (n - 1) * .34);

export const nivelDe = o => o.nv || 1;

export const ITENS = {
  semente: { nome: 'Semente', usa: 'Abrir', resumo: 'Não estraga nunca. Vira 25 de comida quando você quiser. Guarde para o inverno!' },
  casca: { nome: 'Casca', usa: 'Fazer escudo', resumo: 'Serve para construir salas. Ou vira escudo: por 90 segundos suas formigas cansam a metade.' },
  pedrinha: { nome: 'Pedrinha', usa: null, resumo: 'Serve para construir e melhorar as salas da toca.' },
  mel: { nome: 'Gota de mel', usa: 'Dividir o mel', resumo: 'Recupera a energia de todas as formigas na hora.' },
  petala: { nome: 'Pétala da sorte', usa: 'Guardar no ninho', resumo: 'O próximo ovo que você botar nasce com um talento especial.' },
  espinho: { nome: 'Espinho', usa: 'Virar lança', resumo: 'Por 90 segundos suas formigas ficam 50% mais fortes.' },
  pena: { nome: 'Peninha', usa: 'Aquecer os ovos', resumo: 'Por 60 segundos os ovos chocam duas vezes mais rápido.' },
};

export const SALAS = {
  salao: { nome: 'Salão da Rainha', resumo: 'O trono de plantas onde a rainha mora.', casca: 5, pedrinha: 4, max: 3, efeito: n => n > 1 ? `Reino maior: mais ${(n - 1) * 6} formigas` : 'O coração da toca' },
  despensa: { nome: 'Despensa', resumo: 'Guarda comida.', casca: 3, pedrinha: 1, max: 3, efeito: n => `Cabem mais ${n * 120} de comida` },
  bercario: { nome: 'Berçário', resumo: 'Onde ficam os ovos.', casca: 2, pedrinha: 2, max: 3, efeito: n => `Cabem ${n * 3} ovos` },
  dormitorio: { nome: 'Dormitório', resumo: 'Caminhas para as formigas.', casca: 3, pedrinha: 2, max: 3, efeito: n => `Lugar para mais ${n * 10} formigas` },
  jardim: { nome: 'Jardim de Cogumelos', resumo: 'Troca folhas por comida, até no inverno.', casca: 4, pedrinha: 2, max: 3, efeito: n => `1 folha vira 3 de comida (${n} de cada vez)` },
  fonte: { nome: 'Fonte de água', resumo: 'A água da terra pinga aqui o tempo todo.', casca: 2, pedrinha: 3, max: 3, efeito: n => `${n * 12} de água por minuto e cabem mais ${n * 60}` },
  raizal: { nome: 'Horta de raízes', resumo: 'Raízes doces crescem sozinhas aqui dentro. Bebe um pouco de água.', nv: 3, casca: 4, pedrinha: 3, max: 3, efeito: n => `${n * 14} de comida por minuto` },
  enfermaria: { nome: 'Enfermaria', resumo: 'Caminhas de musgo para quem está cansado.', nv: 4, casca: 4, pedrinha: 2, max: 3, efeito: n => `As formigas melhoram ${n + 1} vezes mais rápido` },
  quartel: { nome: 'Quartel', resumo: 'Treina todas as formigas para enfrentar bichos.', casca: 4, pedrinha: 4, max: 3, efeito: n => `Formigas ${n * 20}% mais fortes` },
};

// o que dá para construir lá fora. "preco" é o da primeira; as seguintes custam mais
export const OBRAS = {
  deposito: { nome: 'Depósito de comida', resumo: 'As formigas largam a comida aqui, sem voltar até a toca. Ponha longe, perto da comida.', efeito: 'Comida chega bem mais rápido', preco: { casca: 2, pedrinha: 2 }, max: 4, raio: 2.1, trabalho: 26, vida: 60 },
  canteiro: { nome: 'Plantação', resumo: 'As formigas plantam sementes. Nasce comida aqui do lado o tempo todo, menos no inverno.', efeito: 'Nasce comida sozinha', preco: { semente: 1, pedrinha: 2 }, max: 4, raio: 2.4, trabalho: 30, vida: 45 },
  curral: { nome: 'Curral de pulgões', resumo: 'Pulgões fazem um caldinho doce. Formigas de verdade também cuidam deles!', efeito: '5 de comida a cada 10 segundos, até no inverno', preco: { casca: 4, folhas: 10 }, max: 3, raio: 2.1, trabalho: 40, vida: 60 },
  posto: { nome: 'Posto de guarda', resumo: 'Um monte de pedras com espinhos. Espeta as rivais que passam, os bichos se afastam e as suas formigas lutam melhor. Ponha no caminho dos ataques.', efeito: 'Formigas 50% mais fortes por perto', preco: { casca: 2, pedrinha: 4 }, max: 3, raio: 2, trabalho: 40, vida: 170, alcance: 17 },
  abrigo: { nome: 'Abrigo de folhas', resumo: 'Um telhado de folhas secas. Cabem mais formigas no reino e todas gastam menos comida no inverno.', efeito: 'Mais 5 formigas e inverno mais fácil', preco: { casca: 3, folhas: 12 }, max: 3, raio: 2.2, trabalho: 36, vida: 80 },
  orvalho: { nome: 'Coletor de orvalho', resumo: 'Folhas em forma de copo que juntam a água da manhã.', efeito: '2 de água a cada 10 segundos e cabem mais 30', preco: { folhas: 8, pedrinha: 1 }, max: 3, raio: 2, trabalho: 26, vida: 50 },
  espinheira: { nome: 'Cerca de espinhos', resumo: 'Espinhos cruzados no caminho. Quem vem atacar se espeta e fica fraco.', efeito: 'Machuca muito quem ataca', nv: 4, preco: { espinho: 1, casca: 3 }, max: 4, raio: 1.9, trabalho: 30, vida: 220 },
  pomar: { nome: 'Pé de frutinhas', resumo: 'Um arbusto carregado. Dá mais comida que a plantação e aguenta o frio.', efeito: 'Nasce muita comida, até no inverno', nv: 6, preco: { semente: 3, folhas: 12 }, max: 3, raio: 2.3, trabalho: 44, vida: 90 },
  colmeia: { nome: 'Colmeia', resumo: 'As abelhas amigas moram aqui e fazem mel.', efeito: '6 de comida a cada 10 segundos e 1 gota de mel por minuto', nv: 7, preco: { mel: 1, casca: 5 }, max: 2, raio: 2, trabalho: 50, vida: 90 },
};

// coisas que valem para o reino todo. Cada uma melhora até 3 vezes; "nv" é o nível do reino para a primeira
export const MELHORIAS = {
  mandibula: { nome: 'Pinças afiadas', resumo: 'Todo mundo bate mais forte.', efeito: '+12% de força', icone: 'soldado', nv: 2, preco: { comida: 50, espinho: 1 } },
  patas: { nome: 'Patas ligeiras', resumo: 'Todo mundo anda mais rápido.', efeito: '+10% de velocidade', icone: 'exploradora', nv: 2, preco: { comida: 45, folhas: 6 } },
  bolsa: { nome: 'Costas fortes', resumo: 'Cada viagem traz mais coisa.', efeito: '+15% de carga', icone: 'coletora', nv: 3, preco: { comida: 50, folhas: 8 } },
  casca: { nome: 'Casca dura', resumo: 'Todo mundo aguenta mais.', efeito: '+15% de resistência', icone: 'tatubola', nv: 4, preco: { comida: 60, casca: 4 } },
  ninhos: { nome: 'Ninhos quentinhos', resumo: 'Os ovos nascem mais rápido.', efeito: '+15% de rapidez nos ovos', icone: 'ovo-operaria', nv: 3, preco: { comida: 40, pena: 1 } },
  fome: { nome: 'Comer sem desperdício', resumo: 'O reino gasta menos comida e água.', efeito: '-10% de gasto', icone: 'raiz', nv: 5, preco: { comida: 80, semente: 2 } },
};
export const NIVEL_MAX = 20, NIVEL_ESCALAR = 8;
export const xpDoNivel = n => 60 + n * 70; // quanto falta juntar para passar do nível n

export const DURACAO_ESTACAO = 210; // segundos
export const ESTACOES = [
  { id: 'primavera', dentro: '#ffe6bf', nome: 'Primavera', aviso: 'As flores abriram e tem comida por todo lado.', comida: 1, choca: 1.15,
    grama: ['#3f6a24', '#86a848'], folha: '#6f9a48', flor: 1, chao: '#6d5a42', ceu: ['#8fb9d8', '#dfe8dc'], sol: '#fff3dc', forcaSol: 5.4, luz: 1.15, neve: 0, cai: 'petala', corCai: '#ffb7d0' },
  { id: 'verao', dentro: '#ffdca0', nome: 'Verão', aviso: 'Dias quentes: é a época com mais comida. Aproveite!', comida: 1.25, choca: 1.3,
    grama: ['#2f5f20', '#7f9c38'], folha: '#4f7f34', flor: .7, chao: '#7a6240', ceu: ['#6fa8d0', '#f0e8d0'], sol: '#ffedc4', forcaSol: 6.4, luz: 1.15, neve: 0, cai: 'polen', corCai: '#ffe98a' },
  { id: 'outono', dentro: '#ffc88e', nome: 'Outono', aviso: 'As folhas estão caindo. Guarde comida: o inverno vem aí!', comida: .9, choca: 1,
    grama: ['#6a5a26', '#b0934a'], folha: '#b8692a', flor: .15, chao: '#6b4c32', ceu: ['#c9a88a', '#f0e0c8'], sol: '#ffd9a4', forcaSol: 5, luz: 1, neve: 0, cai: 'folha', corCai: '#e07b2a' },
  { id: 'inverno', dentro: '#d3e0f6', nome: 'Inverno', aviso: 'Está tudo gelado e a comida fica bem mais difícil de achar.', comida: .3, choca: .75,
    grama: ['#5f6f60', '#a8b4a4'], folha: '#a3b0ae', flor: 0, chao: '#74706c', ceu: ['#a9bccf', '#e4eaf0'], sol: '#e6eeff', forcaSol: 3.2, luz: .8, neve: 1, cai: 'neve', corCai: '#ffffff' },
];

export const LUGARES = {
  casa: { nome: 'Casa', resumo: 'No quintal, pertinho da cozinha. Tem muita migalha e bichos mais calmos.', dica: 'Mais fácil', nivel: 0, comida: 1.25, migalha: 'migalha' },
  floresta: { nome: 'Floresta', resumo: 'Árvores gigantes, cogumelos e folhas de sobra. Os bichos são mais fortes.', dica: 'Mais desafio', nivel: 1, comida: 1, migalha: 'frutinha' },
  parquinho: { nome: 'Parquinho', resumo: 'Areia, balanço, escorregador e pipoca que caiu no chão. Tem mais itens para achar.', dica: 'Mais itens', nivel: 0, comida: 1, migalha: 'pipoca' },
};

// Missões que ensinam o jogo. "feito" olha o jogo J e diz se já conseguiu.
export const MISSOES = [
  { texto: 'Bote o seu primeiro ovo', dica: 'ovo', feito: J => J.marcas.ovos >= 1, premio: { comida: 15 } },
  { texto: 'Mande formigas buscarem comida', dica: 'mandar', feito: J => J.marcas.mandou >= 1, premio: { casca: 1 } },
  { texto: 'Vença um bicho debaixo da terra', dica: 'fundo', feito: J => J.marcas.venceu >= 1, premio: { casca: 2, pedrinha: 1 } },
  { texto: 'Olhe o que tem na despensa', dica: 'despensa', feito: J => J.marcas.despensa >= 1, premio: { comida: 10 } },
  { texto: 'Ache 2 itens para guardar', dica: 'item', feito: J => J.marcas.itens >= 2, premio: { casca: 2 } },
  { texto: 'Cave um lugar novo na toca', dica: 'cavar', feito: J => J.marcas.cavou >= 1, premio: { casca: 3, pedrinha: 2 } },
  { texto: 'Construa uma sala nova', dica: 'sala', feito: J => J.marcas.construiu >= 1, premio: { mel: 1 } },
  { texto: 'Deixe 2 formigas de guarda', dica: 'guarda', feito: J => J.formigas.filter(f => f.missao === 'guardar').length >= 2 || J.marcas.defendeu >= 1, premio: { pedrinha: 2 } },
  { texto: 'Chegue ao nível 2 do reino', dica: 'nivel', feito: J => J.nv >= 2, premio: { espinho: 1, folhas: 6 } },
  { texto: 'Faça uma melhoria', dica: 'nivel', feito: J => Object.keys(J.melhora || {}).length >= 1, premio: { comida: 30 } },
  { texto: 'Chame um inseto amigo', dica: 'amigo', feito: J => J.marcas.amigos >= 1, premio: { petala: 1 } },
  { texto: 'Junte 60 de água', dica: 'agua', feito: J => J.agua >= 60, premio: { comida: 25 } },
  { texto: 'Aguente um ataque das rivais', dica: 'guarda', feito: J => J.marcas.defendeu >= 1, premio: { petala: 1, semente: 1 } },
  { texto: 'Tenha 14 formigas no reino', dica: 'ovo', feito: J => J.formigas.length >= 14, premio: { semente: 2 } },
  { texto: 'Deixe uma sala maior', dica: 'toca', feito: J => J.salas.some(s => s.nivel >= 2), premio: { casca: 2, pedrinha: 2 } },
  { texto: 'Passe por um inverno inteiro', dica: 'inverno', feito: J => J.marcas.invernos >= 1, premio: { petala: 1, mel: 1 } },
  { texto: 'Saia da toca pela luz', dica: 'sair', feito: J => J.marcas.saiu >= 1, premio: { comida: 15 } },
  { texto: 'Mande uma formiga comer uma folha', dica: 'folha', feito: J => J.marcas.folhas >= 1, premio: { pedrinha: 1 } },
  { texto: 'Construa algo lá fora para ajudar', dica: 'obra', feito: J => (J.obras || []).some(o => o.prog >= 1), premio: { semente: 1, pedrinha: 2 } },
  { texto: 'Tenha 4 construções lá fora', dica: 'obra', feito: J => (J.obras || []).filter(o => o.prog >= 1).length >= 4, premio: { mel: 1, casca: 2 } },
  { texto: 'Vença 8 bichos', dica: 'bicho', feito: J => J.marcas.venceu >= 8, premio: { espinho: 2 } },
  { texto: 'Vença um formigueiro rival', dica: 'rival', feito: J => J.marcas.bases >= 1, premio: { mel: 2, espinho: 1 } },
  { texto: 'Tenha 9 salas na toca', dica: 'sala', feito: J => J.salas.filter(s => s.tipo).length >= 9, premio: { pedrinha: 4 } },
  { texto: 'Chegue ao nível 8 e mande subir numa árvore', dica: 'arvore', feito: J => J.marcas.subiu >= 1, premio: { mel: 1, petala: 1 } },
  { texto: 'Vença o Escorpião no fundo da terra', dica: 'cavar', feito: J => J.marcas.escorpiao >= 1, premio: { petala: 2 } },
  { texto: 'Vença o Louva-a-deus lá fora', dica: 'bicho', feito: J => J.marcas.louva >= 1, premio: { petala: 3 } },
  { texto: 'Abra 18 lugares: uma toca gigante!', dica: 'toca', feito: J => J.salas.filter(s => s.prog >= 1).length >= 18, premio: { mel: 2, petala: 2 } },
  { texto: 'Tenha 40 formigas e vire um Império', dica: 'ovo', feito: J => J.formigas.length >= 40, premio: { mel: 3 } },
];
export const TITULOS = [[0, 'Ninho'], [12, 'Vila'], [20, 'Cidade'], [30, 'Reino'], [40, 'Império']];
