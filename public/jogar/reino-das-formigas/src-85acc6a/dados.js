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
  escorpiao: { nome: 'Escorpião', forca: 10, vida: 190, veloz: 2, raio: 1.9, resumo: 'O guardião do fundo da terra.', premio: { comida: 60 }, item: 'espinho' },
  louva: { nome: 'Louva-a-deus', forca: 11, vida: 230, veloz: 2.4, raio: 2, resumo: 'O bicho mais forte de todo o jardim.', premio: { comida: 80 }, item: 'petala' },
};
export const vidaDoBicho = (t, n) => Math.round(BICHOS[t].vida * (1 + (n - 1) * .42));
export const forcaDoBicho = (t, n) => BICHOS[t].forca * (1 + (n - 1) * .34);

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
  quartel: { nome: 'Quartel', resumo: 'Treina todas as formigas para enfrentar bichos.', casca: 4, pedrinha: 4, max: 3, efeito: n => `Formigas ${n * 20}% mais fortes` },
};

export const DURACAO_ESTACAO = 210; // segundos
export const ESTACOES = [
  { id: 'primavera', nome: 'Primavera', aviso: 'As flores abriram e tem comida por todo lado.', comida: 1, choca: 1.15,
    grama: ['#4f8f2f', '#a9d75a'], folha: '#86c95a', flor: 1, chao: '#6d5a3a', ceu: ['#8fd0f7', '#e9f7e4'], sol: '#fff0d0', forcaSol: 2.7, luz: 1.05, neve: 0, cai: 'petala', corCai: '#ffb7d0' },
  { id: 'verao', nome: 'Verão', aviso: 'Dias quentes: é a época com mais comida. Aproveite!', comida: 1.25, choca: 1.3,
    grama: ['#2f7f2c', '#8fcf3f'], folha: '#4fa53a', flor: .7, chao: '#7a6238', ceu: ['#4fb2f2', '#fff3cf'], sol: '#ffe3a0', forcaSol: 3.2, luz: 1.1, neve: 0, cai: 'polen', corCai: '#ffe98a' },
  { id: 'outono', nome: 'Outono', aviso: 'As folhas estão caindo. Guarde comida: o inverno vem aí!', comida: .9, choca: 1,
    grama: ['#86702c', '#d6b04a'], folha: '#dd7a26', flor: .15, chao: '#6b4a2c', ceu: ['#e8b98a', '#ffe9c9'], sol: '#ffc682', forcaSol: 2.6, luz: .95, neve: 0, cai: 'folha', corCai: '#e07b2a' },
  { id: 'inverno', nome: 'Inverno', aviso: 'Está tudo gelado e a comida fica bem mais difícil de achar.', comida: .3, choca: .75,
    grama: ['#6f8a83', '#dfeaf0'], folha: '#b9cdd3', flor: 0, chao: '#8b8f98', ceu: ['#a9c2dc', '#eef4fa'], sol: '#dfeaff', forcaSol: 2.1, luz: 1.1, neve: 1, cai: 'neve', corCai: '#ffffff' },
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
  { texto: 'Voe até lá fora para ver o mundo', dica: 'sair', feito: J => J.marcas.saiu >= 1, premio: { comida: 10 } },
  { texto: 'Mande uma formiga comer uma folha', dica: 'folha', feito: J => J.marcas.folhas >= 1, premio: { pedrinha: 1 } },
  { texto: 'Ache 2 itens para guardar', dica: 'item', feito: J => J.marcas.itens >= 2, premio: { casca: 2 } },
  { texto: 'Vença um bicho de nível verde', dica: 'bicho', feito: J => J.marcas.venceu >= 1, premio: { petala: 1 } },
  { texto: 'Cave um lugar novo na toca', dica: 'cavar', feito: J => J.marcas.cavou >= 1, premio: { casca: 3, pedrinha: 2 } },
  { texto: 'Construa uma sala nova', dica: 'sala', feito: J => J.marcas.construiu >= 1, premio: { mel: 1 } },
  { texto: 'Tenha 14 formigas no reino', dica: 'ovo', feito: J => J.formigas.length >= 14, premio: { semente: 2 } },
  { texto: 'Passe por um inverno inteiro', dica: 'inverno', feito: J => J.marcas.invernos >= 1, premio: { petala: 1, mel: 1 } },
  { texto: 'Vença 8 bichos', dica: 'bicho', feito: J => J.marcas.venceu >= 8, premio: { espinho: 2 } },
  { texto: 'Deixe uma sala maior', dica: 'toca', feito: J => J.salas.some(s => s.nivel >= 2), premio: { casca: 2, pedrinha: 2 } },
  { texto: 'Tenha 9 salas na toca', dica: 'sala', feito: J => J.salas.filter(s => s.tipo).length >= 9, premio: { pedrinha: 4 } },
  { texto: 'Vença o Escorpião no fundo da terra', dica: 'cavar', feito: J => J.marcas.escorpiao >= 1, premio: { petala: 2 } },
  { texto: 'Vença o Louva-a-deus lá fora', dica: 'bicho', feito: J => J.marcas.louva >= 1, premio: { petala: 3 } },
  { texto: 'Abra 18 lugares: uma toca gigante!', dica: 'toca', feito: J => J.salas.filter(s => s.prog >= 1).length >= 18, premio: { mel: 2, petala: 2 } },
  { texto: 'Tenha 40 formigas e vire um Império', dica: 'ovo', feito: J => J.formigas.length >= 40, premio: { mel: 3 } },
];
export const TITULOS = [[0, 'Ninho'], [12, 'Vila'], [20, 'Cidade'], [30, 'Reino'], [40, 'Império']];
