// Tudo o que é "lista" do jogo: formigas, bichos, itens, salas, estações, lugares e missões.
// Quer mudar um preço ou uma força? É aqui.

// Notas de 1 a 5 em cada habilidade
export const HABILIDADES = {
  forca: 'Força', veloz: 'Velocidade', carga: 'Carregar', cavar: 'Cavar', cuidar: 'Cuidar',
};

export const FORMIGAS = {
  operaria: { nome: 'Operária', plural: 'Operárias', vida: 40, forca: 2, veloz: 3, carga: 3, cavar: 3, cuidar: 2,
    resumo: 'Faz um pouco de tudo.', melhor: 'Ajudar em qualquer trabalho' },
  coletora: { nome: 'Coletora', plural: 'Coletoras', vida: 35, forca: 1, veloz: 4, carga: 5, cavar: 1, cuidar: 2,
    resumo: 'Leva uma cestinha de folha nas costas e traz muita comida de uma vez.', melhor: 'Buscar comida e folhas' },
  soldado: { nome: 'Soldado', plural: 'Soldados', vida: 80, forca: 5, veloz: 2, carga: 2, cavar: 2, cuidar: 1,
    resumo: 'Tem a cabeça grandona e pinças fortes.', melhor: 'Enfrentar outros bichos' },
  exploradora: { nome: 'Exploradora', plural: 'Exploradoras', vida: 35, forca: 2, veloz: 5, carga: 2, cavar: 1, cuidar: 1,
    resumo: 'Pernas e antenas compridas para achar coisas longe.', melhor: 'Achar itens guardáveis' },
  escavadora: { nome: 'Escavadora', plural: 'Escavadoras', vida: 55, forca: 3, veloz: 2, carga: 2, cavar: 5, cuidar: 1,
    resumo: 'Tem patas da frente largas como pás.', melhor: 'Aumentar a toca' },
  baba: { nome: 'Babá', plural: 'Babás', vida: 35, forca: 1, veloz: 3, carga: 2, cavar: 1, cuidar: 5,
    resumo: 'Clarinha e carinhosa, usa uma flor na cabeça.', melhor: 'Fazer os ovos nascerem mais rápido' },
  cortadeira: { nome: 'Cortadeira', plural: 'Cortadeiras', nv: 3, vida: 45, forca: 3, veloz: 4, carga: 5, cavar: 2, cuidar: 1,
    resumo: 'Corta folhas com uma tesoura na boca e traz o dobro de folhas.', melhor: 'Juntar folhas' },
  curandeira: { nome: 'Curandeira', plural: 'Curandeiras', nv: 5, vida: 45, forca: 1, veloz: 3, carga: 2, cavar: 1, cuidar: 6,
    resumo: 'Com ela na toca, quem está cansado melhora bem mais rápido.', melhor: 'Curar as outras' },
  gigante: { nome: 'Gigante', plural: 'Gigantes', nv: 9, vida: 170, forca: 6, veloz: 2, carga: 5, cavar: 3, cuidar: 1,
    resumo: 'A maior de todas. Protege o reino inteiro.', melhor: 'Defender a rainha' },
  saltadora: { nome: 'Saltadora', plural: 'Saltadoras', nv: 2, vida: 55, forca: 4, veloz: 5, carga: 2, cavar: 1, cuidar: 1,
    resumo: 'Tem olhos enormes e pula em cima do inimigo.', melhor: 'Começar a luta com um pulo forte' },
  aguadeira: { nome: 'Aguadeira', plural: 'Aguadeiras', nv: 2, vida: 40, forca: 1, veloz: 4, carga: 4, cavar: 2, cuidar: 2,
    resumo: 'Sente o cheiro da água e traz gotinhas o tempo todo.', melhor: 'Dar água para o reino' },
  jardineira: { nome: 'Jardineira', plural: 'Jardineiras', nv: 3, vida: 40, forca: 1, veloz: 3, carga: 3, cavar: 3, cuidar: 4,
    resumo: 'Cuida de fungos e plantinhas e sempre tem um lanche.', melhor: 'Fazer comida dentro da toca' },
  porteira: { nome: 'Porteira', plural: 'Porteiras', nv: 4, vida: 130, forca: 3, veloz: 2, carga: 2, cavar: 2, cuidar: 1,
    resumo: 'A cabeça dela é chata e dura como uma porta. Quase nada a machuca.', melhor: 'Aguentar golpes na frente das outras' },
  cuspideira: { nome: 'Cuspideira', plural: 'Cuspideiras', nv: 4, vida: 40, forca: 4, veloz: 3, carga: 2, cavar: 1, cuidar: 1,
    resumo: 'Cospe gotas ardidas de longe, sem chegar perto do inimigo.', melhor: 'Lutar de longe' },
  potedemel: { nome: 'Pote-de-mel', plural: 'Potes-de-mel', nv: 5, vida: 60, forca: 1, veloz: 1, carga: 6, cavar: 1, cuidar: 4,
    resumo: 'A barriga dela é uma bola dourada cheia de mel.', melhor: 'Guardar mais comida no reino' },
  costureira: { nome: 'Costureira', plural: 'Costureiras', nv: 6, vida: 50, forca: 3, veloz: 4, carga: 3, cavar: 3, cuidar: 2,
    resumo: 'Verdinha. Costura folhas e ergue construções bem depressa.', melhor: 'Construir lá fora' },
  prateada: { nome: 'Prateada', plural: 'Prateadas', nv: 7, vida: 50, forca: 3, veloz: 7, carga: 4, cavar: 1, cuidar: 1,
    resumo: 'Brilha como prata e é a formiga mais rápida do mundo.', melhor: 'Ir longe e voltar num instante' },
  dourada: { nome: 'Dourada', plural: 'Douradas', nv: 8, vida: 100, forca: 5, veloz: 5, carga: 5, cavar: 4, cuidar: 5,
    resumo: 'Muito rara! Boa em tudo e faz o reino subir de nível mais rápido.', melhor: 'Tudo' },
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

// O ovo é surpresa! Quanto maior o número, mais vezes essa formiga nasce.
export const CHANCE = { operaria: 22, coletora: 20, soldado: 18, exploradora: 12, escavadora: 13, baba: 10, cortadeira: 9, saltadora: 9, aguadeira: 8, jardineira: 8, porteira: 7, cuspideira: 8, curandeira: 6, potedemel: 6, costureira: 6, prateada: 5, gigante: 4, dourada: 1.6 };
export const PRECO_OVO = 22;
export const raridade = t => (CHANCE[t] >= 10 ? 'Comum' : CHANCE[t] >= 5 ? 'Diferente' : 'Muito rara');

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
  colmeiao: { nome: 'Colmeia', forca: 7, vida: 210, veloz: 0, raio: 1.5, alto: true, resumo: 'Fica presa no alto da árvore, cheia de mel. As abelhas de guarda defendem! Só quem voa chega lá.', premio: { comida: 90 }, item: 'mel' },
  vespeiro: { nome: 'Vespeiro', forca: 10, vida: 300, veloz: 0, raio: 1.5, alto: true, resumo: 'Casa de papel das vespas, bem no alto. Elas são muito bravas: leve um grupo grande.', premio: { comida: 120 }, item: 'petala' },
  escorpiao: { nome: 'Escorpião', forca: 10, vida: 190, veloz: 2, raio: 1.9, resumo: 'O guardião do fundo da terra.', premio: { comida: 60 }, item: 'espinho' },
  louva: { nome: 'Louva-a-deus', forca: 11, vida: 230, veloz: 2.4, raio: 2, resumo: 'O bicho mais forte de todo o jardim.', premio: { comida: 80 }, item: 'petala' },
};
export const vidaDoBicho = (t, n) => Math.round(BICHOS[t].vida * 1.6 * (1 + (n - 1) * .42));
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
  salao: { luz: '#ffb347', nome: 'Salão da Rainha', resumo: 'O trono de plantas onde a rainha mora.', casca: 5, pedrinha: 4, max: 5, efeito: n => n > 1 ? `Reino maior: mais ${(n - 1) * 6} formigas` : 'O coração da toca' },
  despensa: { luz: '#ffb870', nome: 'Despensa', resumo: 'Guarda comida.', casca: 3, pedrinha: 1, max: 5, efeito: n => `Cabem mais ${n * 120} de comida` },
  bercario: { luz: '#ff9f86', nome: 'Berçário', resumo: 'Onde ficam os ovos.', casca: 2, pedrinha: 2, max: 3, efeito: n => `Cabem ${n * 3} ovos` },
  dormitorio: { luz: '#c9b06a', nome: 'Dormitório', resumo: 'Caminhas para as formigas.', casca: 3, pedrinha: 2, max: 5, efeito: n => `Lugar para mais ${n * 10} formigas` },
  jardim: { luz: '#4fe0c0', nome: 'Jardim de Cogumelos', resumo: 'Troca folhas por comida, até no inverno.', casca: 4, pedrinha: 2, max: 5, efeito: n => `1 folha vira 3 de comida (${n} de cada vez)` },
  fonte: { luz: '#4aa8ff', nome: 'Fonte de água', resumo: 'A água da terra pinga aqui o tempo todo.', casca: 2, pedrinha: 3, max: 5, efeito: n => `${n * 12} de água por minuto e cabem mais ${n * 60}` },
  raizal: { luz: '#e8c25a', nome: 'Horta de raízes', resumo: 'Raízes doces crescem sozinhas aqui dentro. Bebe um pouco de água.', nv: 3, casca: 4, pedrinha: 3, max: 5, efeito: n => `${n * 14} de comida por minuto` },
  enfermaria: { luz: '#a6e87a', nome: 'Enfermaria', resumo: 'Caminhas de musgo para quem está cansado.', nv: 4, casca: 4, pedrinha: 2, max: 5, efeito: n => `As formigas melhoram ${n + 1} vezes mais rápido` },
  quartel: { luz: '#ff7a48', nome: 'Quartel', resumo: 'Treina todas as formigas para enfrentar bichos.', casca: 4, pedrinha: 4, max: 5, efeito: n => `Formigas ${n * 20}% mais fortes` },
  cozinha: { luz: '#ff9d4a', nome: 'Cozinha', resumo: 'As formigas picam folhas e raízes. Nada se perde!', nv: 2, casca: 4, pedrinha: 2, max: 5, efeito: n => `O reino gasta ${n * 7}% menos comida` },
  oficina: { luz: '#ffc36a', nome: 'Oficina', resumo: 'Aqui elas cortam casca e quebram pedra o dia todo.', nv: 3, casca: 5, pedrinha: 4, max: 5, efeito: n => `1 casca ou pedrinha a cada ${Math.round(50 / n)} segundos` },
  chocadeira: { luz: '#ff8f7a', nome: 'Sala quentinha', resumo: 'Musgo seco que esquenta a toca inteira.', nv: 4, casca: 5, pedrinha: 3, max: 5, efeito: n => `Os ovos nascem ${n * 18}% mais rápido` },
  melaria: { luz: '#ffb020', nome: 'Sala do mel', resumo: 'Potinhos de barro cheios de mel.', nv: 5, casca: 5, pedrinha: 4, max: 5, efeito: n => `1 gota de mel a cada ${Math.round(100 / n)} segundos` },
  pista: { luz: '#8fd8ff', nome: 'Pista de corrida', resumo: 'Um caminho redondo para treinar as pernas.', nv: 5, casca: 3, pedrinha: 6, max: 5, efeito: n => `Todo mundo anda ${n * 6}% mais rápido` },
  escola: { luz: '#ffe08a', nome: 'Escolinha', resumo: 'As mais velhas ensinam as mais novas.', nv: 6, casca: 6, pedrinha: 5, max: 5, efeito: n => `Quem está na toca aprende sozinho (${n} de velocidade)` },
  armadilhas: { luz: '#ff5a48', nome: 'Sala das armadilhas', resumo: 'Espinhos escondidos no chão. Só espetam inimigos!', nv: 6, casca: 5, pedrinha: 7, max: 5, efeito: n => `Machuca inimigos que passam perto (força ${n})` },
  composteira: { luz: '#9ccf4a', nome: 'Canteiro de folhas', resumo: 'Plantinhas que crescem com pouca luz.', nv: 7, casca: 5, pedrinha: 4, max: 5, efeito: n => `${n * 7} folhas por minuto` },
  pulgoes: { luz: '#b8e86a', nome: 'Fazendinha de pulgões', resumo: 'Pulgões mansinhos que dão caldo doce.', nv: 8, casca: 7, pedrinha: 5, max: 5, efeito: n => `${n * 24} de comida por minuto` },
  tesouro: { luz: '#ffd84a', nome: 'Sala do tesouro', resumo: 'Tudo o que brilha vem parar aqui.', nv: 9, casca: 8, pedrinha: 8, max: 5, efeito: n => `1 item raro a cada ${Math.round(120 / n)} segundos` },
  cristais: { luz: '#a878ff', nome: 'Gruta de cristais', resumo: 'Pedras que brilham no escuro e dão ideias.', nv: 10, casca: 6, pedrinha: 12, max: 5, efeito: n => `O reino sobe de nível ${n * 12}% mais rápido` },
  festa: { luz: '#ff86c8', nome: 'Salão de festa', resumo: 'Tambores de semente e pista de dança.', nv: 11, casca: 10, pedrinha: 6, max: 5, efeito: n => `Todos trabalham e lutam ${n * 5}% melhor` },
  lago: { luz: '#38c8ff', nome: 'Lago subterrâneo', resumo: 'Um lago azul no meio da terra.', nv: 12, casca: 6, pedrinha: 14, max: 5, efeito: n => `${n * 30} de água por minuto e cabem mais ${n * 120}` },
  real: { luz: '#ffcf70', nome: 'Quarto real', resumo: 'O cantinho mais confortável, só para a rainha.', nv: 14, casca: 14, pedrinha: 12, max: 5, efeito: n => `A rainha aguenta ${n * 15}% mais e cabem mais ${n * 5} formigas` },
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
  celeiro: { nome: 'Celeiro', resumo: 'Uma casca enorme cheia de grãos.', efeito: 'Cabem mais 80 de comida', nv: 2, preco: { casca: 4, pedrinha: 2 }, max: 4, raio: 2.2, trabalho: 34, vida: 110 },
  laguinho: { nome: 'Laguinho', resumo: 'Uma poça com beirada de pedra que nunca seca.', efeito: '4 de água a cada 10 segundos', nv: 3, preco: { pedrinha: 5 }, max: 3, raio: 2.3, trabalho: 34, vida: 120 },
  estufa: { nome: 'Estufa de folhas', resumo: 'Mudinhas protegidas do vento.', efeito: '1 folha a cada 7 segundos, até no inverno', nv: 3, preco: { casca: 3, semente: 1 }, max: 3, raio: 2.2, trabalho: 34, vida: 70 },
  pedreira: { nome: 'Pedreira', resumo: 'As formigas tiram pedrinhas de uma pedra grande.', efeito: '1 pedrinha a cada 45 segundos', nv: 4, preco: { casca: 5 }, max: 3, raio: 2.1, trabalho: 38, vida: 160 },
  cascaria: { nome: 'Toco de casca', resumo: 'Um toco velho que solta lascas.', efeito: '1 casca a cada 45 segundos', nv: 4, preco: { pedrinha: 5 }, max: 3, raio: 2.1, trabalho: 38, vida: 140 },
  mirante: { nome: 'Mirante', resumo: 'Lá de cima dá para ver longe. As rivais pensam duas vezes!', efeito: 'Os ataques demoram mais para chegar', nv: 5, preco: { casca: 6, folhas: 6 }, max: 3, raio: 1.9, trabalho: 44, vida: 120 },
  muralha: { nome: 'Muralha', resumo: 'Um muro de pedras bem grosso. As inimigas batem nele primeiro.', efeito: 'Aguenta muita pancada', nv: 5, preco: { pedrinha: 8 }, max: 6, raio: 2.2, trabalho: 40, vida: 620 },
  rede: { nome: 'Rede de descanso', resumo: 'Folhas amarradas para tirar uma soneca.', efeito: 'Quem está perto recupera energia', nv: 5, preco: { folhas: 10, casca: 2 }, max: 3, raio: 2, trabalho: 30, vida: 60, alcance: 14 },
  trilha: { nome: 'Marco cheiroso', resumo: 'O cheirinho mostra o caminho certo.', efeito: 'Formigas 25% mais rápidas por perto', nv: 6, preco: { petala: 1, pedrinha: 3 }, max: 4, raio: 1.7, trabalho: 26, vida: 70, alcance: 16 },
  viveiro: { nome: 'Viveiro de sementes', resumo: 'Uma espiga que nunca acaba.', efeito: '1 semente a cada 70 segundos', nv: 6, preco: { semente: 2, folhas: 8 }, max: 3, raio: 2, trabalho: 40, vida: 80 },
  cogumelal: { nome: 'Roda de cogumelos', resumo: 'Cogumelos que nascem em roda, no frio e no calor.', efeito: '7 de comida a cada 10 segundos', nv: 7, preco: { casca: 4, folhas: 14 }, max: 3, raio: 2.4, trabalho: 46, vida: 90 },
  lancador: { nome: 'Lança-sementes', resumo: 'Um galho torto que atira sementes nas inimigas.', efeito: 'Acerta quem ataca, de longe', nv: 8, preco: { casca: 6, semente: 2, pedrinha: 4 }, max: 4, raio: 2, trabalho: 54, vida: 150, alcance: 16 },
  floreira: { nome: 'Jardim da sorte', resumo: 'Flores raras que soltam pétalas mágicas.', efeito: '1 pétala da sorte a cada 2 minutos', nv: 8, preco: { petala: 1, folhas: 14 }, max: 2, raio: 2.2, trabalho: 46, vida: 60 },
  acampamento: { nome: 'Acampamento', resumo: 'Casinhas de folha para quem mora do lado de fora.', efeito: 'Cabem mais 6 formigas', nv: 9, preco: { casca: 8, folhas: 14 }, max: 3, raio: 2.5, trabalho: 56, vida: 110 },
  lanterna: { nome: 'Lanterna de vaga-lumes', resumo: 'Uma luz bonita que ajuda a achar coisas.', efeito: 'Aparecem mais itens lá fora', nv: 10, preco: { mel: 1, casca: 5 }, max: 3, raio: 1.7, trabalho: 40, vida: 70 },
  areia: { nome: 'Funil de areia', resumo: 'Igual ao da formiga-leão: quem pisa escorrega.', efeito: 'Inimigas andam bem devagar por perto', nv: 11, preco: { pedrinha: 9, espinho: 1 }, max: 3, raio: 2.3, trabalho: 44, vida: 260, alcance: 7 },
  estatua: { nome: 'Estátua da rainha', resumo: 'Todo mundo trabalha mais feliz perto dela.', efeito: 'O reino sobe de nível 10% mais rápido', nv: 12, preco: { pedrinha: 14, mel: 1 }, max: 3, raio: 2, trabalho: 70, vida: 300 },
  castelo: { nome: 'Castelo de terra', resumo: 'O maior orgulho do reino: torres e mais torres.', efeito: 'Cabem mais 12 formigas e 150 de comida', nv: 15, preco: { casca: 20, pedrinha: 20, mel: 2 }, max: 2, raio: 3.4, trabalho: 120, vida: 700 },
};
export const NIVEL_OBRA = 3; // cada construção pode subir até este nível

// enfeites para pôr onde quiser dentro da toca. "gosto" é o conforto: cada ponto faz o reino trabalhar 1% melhor
export const MOVEIS = {
  luminaria: { nome: 'Luminária de cogumelo', gosto: 1, nv: 1, preco: { folhas: 3 } },
  almofada: { nome: 'Almofada de musgo', gosto: 1, nv: 1, preco: { folhas: 4 } },
  banquinho: { nome: 'Banquinho de cogumelo', gosto: 1, nv: 1, preco: { casca: 1 } },
  mesinha: { nome: 'Mesa de pedra', gosto: 1, nv: 2, preco: { pedrinha: 2 } },
  vasinho: { nome: 'Flor na casca', gosto: 1, nv: 2, preco: { folhas: 4, casca: 1 } },
  tapete: { nome: 'Tapete de pétalas', gosto: 2, nv: 3, preco: { folhas: 8 } },
  bandeirinha: { nome: 'Bandeira de folha', gosto: 1, nv: 3, preco: { folhas: 3, casca: 1 } },
  bolona: { nome: 'Bola de brincar', gosto: 2, nv: 4, preco: { semente: 1 } },
  tambor: { nome: 'Tambor de semente', gosto: 2, nv: 5, preco: { semente: 1, casca: 1 } },
  potinho: { nome: 'Pote de mel', gosto: 2, nv: 6, preco: { mel: 1 } },
  cristalzinho: { nome: 'Cristal brilhante', gosto: 3, nv: 7, preco: { pedrinha: 5 } },
  fontinha: { nome: 'Fontinha', gosto: 3, nv: 9, preco: { pedrinha: 6, folhas: 4 } },
  arco: { nome: 'Arco de raiz florido', gosto: 3, nv: 10, preco: { casca: 5, petala: 1 } },
  estatuinha: { nome: 'Estatueta da rainha', gosto: 4, nv: 12, preco: { pedrinha: 9 } },
};
export const MAX_MOVEIS = 60, GOSTO_MAX = 30;

// coisas que valem para o reino todo. Cada uma melhora até 3 vezes; "nv" é o nível do reino para a primeira
export const MELHORIAS = {
  mandibula: { nome: 'Pinças afiadas', resumo: 'Todo mundo bate mais forte.', efeito: '+12% de força', icone: 'soldado', nv: 2, preco: { comida: 50, espinho: 1 } },
  patas: { nome: 'Patas ligeiras', resumo: 'Todo mundo anda mais rápido.', efeito: '+10% de velocidade', icone: 'exploradora', nv: 2, preco: { comida: 45, folhas: 6 } },
  bolsa: { nome: 'Costas fortes', resumo: 'Cada viagem traz mais coisa.', efeito: '+15% de carga', icone: 'coletora', nv: 3, preco: { comida: 50, folhas: 8 } },
  casca: { nome: 'Casca dura', resumo: 'Todo mundo aguenta mais.', efeito: '+15% de resistência', icone: 'tatubola', nv: 4, preco: { comida: 60, casca: 4 } },
  ninhos: { nome: 'Ninhos quentinhos', resumo: 'Os ovos nascem mais rápido.', efeito: '+15% de rapidez nos ovos', icone: 'ovo-operaria', nv: 3, preco: { comida: 40, pena: 1 } },
  fome: { nome: 'Comer sem desperdício', resumo: 'O reino gasta menos comida e água.', efeito: '-10% de gasto', icone: 'raiz', nv: 5, preco: { comida: 80, semente: 2 } },
};
export const NIVEL_MAX = 30, NIVEL_ESCALAR = 8;
export const xpDoNivel = n => 60 + n * 75; // quanto falta juntar para passar do nível n

export const DURACAO_ESTACAO = 120; // segundos
export const ESTACOES = [
  { id: 'primavera', dentro: '#ffe6bf', nome: 'Primavera', aviso: 'As flores abriram e tem comida por todo lado.', comida: 1, choca: 1.15,
    grama: ['#3f6a24', '#86a848'], folha: '#6f9a48', flor: 1, chao: '#6d5a42', ceu: ['#a9bfcc', '#dfe5e0'], sol: '#fff0d6', forcaSol: 3.9, luz: 1.2, nevoa: .8, neve: 0, cai: 'petala', corCai: '#ecd3d8' },
  { id: 'verao', dentro: '#ffdca0', nome: 'Verão', aviso: 'Dias quentes: é a época com mais comida. Aproveite!', comida: 1.25, choca: 1.3,
    grama: ['#2f5f20', '#7f9c38'], folha: '#4f7f34', flor: .7, chao: '#7a6240', ceu: ['#94b4c8', '#e6e6da'], sol: '#ffecc8', forcaSol: 4.4, luz: 1.2, nevoa: .5, neve: 0, cai: 'polen', corCai: '#ffe98a' },
  { id: 'outono', dentro: '#ffc88e', nome: 'Outono', aviso: 'As folhas estão caindo. Guarde comida: o inverno vem aí!', comida: .9, choca: 1,
    grama: ['#6a5a26', '#b0934a'], folha: '#b8692a', flor: .15, chao: '#6b4c32', ceu: ['#b9ab9c', '#e4dccd'], sol: '#ffd9a4', forcaSol: 3.7, luz: 1.1, nevoa: 1, neve: 0, cai: 'folha', corCai: '#e07b2a' },
  { id: 'inverno', dentro: '#d3e0f6', nome: 'Inverno', aviso: 'Está tudo gelado e a comida fica bem mais difícil de achar.', comida: .3, choca: .75,
    grama: ['#5f6f60', '#a8b4a4'], folha: '#a3b0ae', flor: 0, chao: '#74706c', ceu: ['#a9bccf', '#e4eaf0'], sol: '#e6eeff', forcaSol: 2.4, luz: .7, nevoa: .9, neve: 1, cai: 'neve', corCai: '#ffffff' },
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
  { texto: 'Escolha um lugar da terra e cave', dica: 'cavar', feito: J => J.marcas.cavou >= 1, premio: { casca: 3, pedrinha: 2 } },
  { texto: 'Construa uma sala nova', dica: 'sala', feito: J => J.marcas.construiu >= 1, premio: { mel: 1 } },
  { texto: 'Ponha um enfeite na toca', dica: 'movel', feito: J => (J.moveis || []).length >= 1, premio: { comida: 15, casca: 1 } },
  { texto: 'Cave e ache uma surpresa na terra', dica: 'segredo', feito: J => J.marcas.segredos >= 1, premio: { semente: 1, folhas: 6 } },
  { texto: 'Deixe 2 formigas de guarda', dica: 'guarda', feito: J => J.formigas.filter(f => f.missao === 'guardar').length >= 2 || J.marcas.defendeu >= 1, premio: { pedrinha: 2 } },
  { texto: 'Chegue ao nível 2 do reino', dica: 'nivel', feito: J => J.nv >= 2, premio: { espinho: 1, folhas: 6 } },
  { texto: 'Faça uma melhoria', dica: 'nivel', feito: J => Object.keys(J.melhora || {}).length >= 1, premio: { comida: 30 } },
  { texto: 'Chame um inseto amigo', dica: 'amigo', feito: J => J.marcas.amigos >= 1, premio: { petala: 1 } },
  { texto: 'Junte 60 de água', dica: 'agua', feito: J => J.agua >= 60, premio: { comida: 25 } },
  { texto: 'Aguente um ataque das rivais', dica: 'guarda', feito: J => J.marcas.defendeu >= 1, premio: { petala: 1, semente: 1 } },
  { texto: 'Tenha 14 formigas no reino', dica: 'ovo', feito: J => J.formigas.length >= 14, premio: { semente: 2 } },
  { texto: 'Deixe uma sala maior', dica: 'toca', feito: J => J.salas.some(s => s.nivel >= 2), premio: { casca: 2, pedrinha: 2 } },
  { texto: 'Passe por um inverno inteiro', dica: 'inverno', feito: J => J.marcas.invernos >= 1, premio: { petala: 1, mel: 1 } },
  { texto: 'Encha a água com 3 chuvas', dica: 'chuva', feito: J => J.marcas.chuvas >= 3, premio: { folhas: 15, semente: 1 } },
  { texto: 'Saia da toca pela luz', dica: 'sair', feito: J => J.marcas.saiu >= 1, premio: { comida: 15 } },
  { texto: 'Mande uma formiga comer uma folha', dica: 'folha', feito: J => J.marcas.folhas >= 1, premio: { pedrinha: 1 } },
  { texto: 'Construa algo lá fora para ajudar', dica: 'obra', feito: J => (J.obras || []).some(o => o.prog >= 1), premio: { semente: 1, pedrinha: 2 } },
  { texto: 'Tenha 4 construções lá fora', dica: 'obra', feito: J => (J.obras || []).filter(o => o.prog >= 1).length >= 4, premio: { mel: 1, casca: 2 } },
  { texto: 'Suba uma construção de nível', dica: 'obra2', feito: J => (J.obras || []).some(o => o.nv >= 2), premio: { pedrinha: 3, casca: 3 } },
  { texto: 'Vença 8 bichos', dica: 'bicho', feito: J => J.marcas.venceu >= 8, premio: { espinho: 2 } },
  { texto: 'Vença um formigueiro rival', dica: 'rival', feito: J => J.marcas.bases >= 1, premio: { mel: 2, espinho: 1 } },
  { texto: 'Tenha 9 salas na toca', dica: 'sala', feito: J => J.salas.filter(s => s.tipo).length >= 9, premio: { pedrinha: 4 } },
  { texto: 'Chegue ao nível 8 e mande subir numa árvore', dica: 'arvore', feito: J => J.marcas.subiu >= 1, premio: { mel: 1, petala: 1 } },
  { texto: 'Chegue ao nível 3 e mude de espécie', dica: 'especie', feito: J => J.nv >= 3, premio: { mel: 1 } },
  { texto: 'Mande uma formiga voar até um lugar alto', dica: 'voar', feito: J => J.marcas.voou >= 1, premio: { petala: 1, pena: 1 } },
  { texto: 'Voe até uma colmeia e vença', dica: 'colmeia', feito: J => J.marcas.colmeias >= 1, premio: { mel: 2, petala: 1 } },
  { texto: 'Vença o Escorpião no fundo da terra', dica: 'cavar', feito: J => J.marcas.escorpiao >= 1, premio: { petala: 2 } },
  { texto: 'Vença o Louva-a-deus lá fora', dica: 'bicho', feito: J => J.marcas.louva >= 1, premio: { petala: 3 } },
  { texto: 'Ache 10 surpresas na terra', dica: 'segredo', feito: J => J.marcas.segredos >= 10, premio: { petala: 2, mel: 1 } },
  { texto: 'Veja um arco-íris', dica: 'clima', feito: J => J.marcas.viuarco >= 1, premio: { petala: 2 } },
  { texto: 'Passe por 6 tempos diferentes', dica: 'clima', feito: J => Object.keys(J.marcas).filter(k => k.startsWith('viu')).length >= 6, premio: { mel: 2 } },
  { texto: 'Chegue ao nível 15 e faça um castelo', dica: 'obra', feito: J => (J.obras || []).some(o => o.tipo === 'castelo' && o.prog >= 1), premio: { mel: 3 } },
  { texto: 'Abra 18 lugares: uma toca gigante!', dica: 'toca', feito: J => J.salas.filter(s => s.prog >= 1).length >= 18, premio: { mel: 2, petala: 2 } },
  { texto: 'Tenha 40 formigas e vire um Império', dica: 'ovo', feito: J => J.formigas.length >= 40, premio: { mel: 3 } },
  { texto: 'Passe por 5 invernos', dica: 'inverno', feito: J => J.marcas.invernos >= 5, premio: { petala: 3, mel: 2 } },
  { texto: 'Vença 6 colmeias ou vespeiros', dica: 'colmeia', feito: J => J.marcas.colmeias >= 6, premio: { petala: 2, mel: 2 } },
  { texto: 'Chegue ao nível 30: uma vida inteira!', dica: 'nivel', feito: J => J.nv >= 30, premio: { petala: 4, mel: 4 } },
];
export const TITULOS = [[0, 'Ninho'], [12, 'Vila'], [20, 'Cidade'], [30, 'Reino'], [40, 'Império']];

// cores da terra da toca: quatro camadas (de cima para baixo), o piso das salas e o tom dos grãozinhos soltos
export const TERRAS = {
  escura: { nome: 'Terra preta', cor: '#3b322d', camadas: [[.082, .07, .058], [.1, .082, .068], [.125, .098, .08], [.09, .085, .088]], piso: [[.5, .37, .2], [.35, .25, .14]], grao: '#8f857c' },
  dourada: { nome: 'Areia dourada', cor: '#c99a4e', camadas: [[.3, .225, .115], [.42, .3, .14], [.48, .33, .15], [.4, .3, .18]], piso: [[.56, .43, .25], [.42, .31, .17]], grao: '#ffffff' },
  cinza: { nome: 'Argila cinza', cor: '#7f8a8f', camadas: [[.15, .165, .165], [.2, .225, .235], [.24, .27, .285], [.17, .2, .225]], piso: [[.46, .43, .37], [.33, .31, .27]], grao: '#c2ccd4' },
  roxa: { nome: 'Terra roxa', cor: '#74465c', camadas: [[.13, .088, .092], [.18, .105, .122], [.215, .115, .142], [.155, .105, .145]], piso: [[.48, .33, .27], [.34, .22, .19]], grao: '#c9a4b2' },
  vermelha: { nome: 'Terra vermelha', cor: '#a4613c', camadas: [[.17, .125, .075], [.31, .2, .125], [.36, .2, .12], [.27, .215, .2]], piso: [[.5, .335, .21], [.36, .235, .145]], grao: '#ffffff' },
};
export const TERRA_NOVA = 'escura';
