// A comissão técnica: médico, fisioterapeuta, preparador físico, treinador de goleiros e olheiro. Todos inventados, como os técnicos: eles têm defeitos.
// Depois de contratados, trabalham sozinhos toda semana. O presidente só escolhe quem, e paga.
// O que cada número faz (corpo.js, partida.js, comissao.js):
//   cura: parte do tempo de lesão que ele corta. sequela: quanto diminui a chance de voltar mais fraco (negativo aumenta).
//   recaida: quanto diminui o risco de machucar de novo. volta: energia a mais na volta. evita: quanto diminui o risco de lesão (negativo aumenta).
//   energia: pontos a mais por semana, para todos. folego: pontos que cada um deixa de gastar por jogo. jovem: chance semanal a mais de um garoto subir 1 de força. forca: pontos no time.
//   gol: força a mais do goleiro no jogo. penal: chance a mais nos pênaltis. luva: chance semanal de um goleiro subir 1 de força.
// E os do olheiro (olheiro.js, mercado.js, base.js):
//   raio: onde ele procura, contando a partir da divisão do clube (0: só nela; 1: também na de cima e na de baixo; 2: no país inteiro). Quem está sem clube ou em leilão, todos conhecem.
//   nomes: quantos reforços indica por semana. erro: quanto pode errar no preço. compra: quanto o outro clube pede a menos. venda: quanto pagam a mais pelos seus, e quanto mais aparecem.
//   garimpo: pontos de futuro a mais para cada garoto que chega à base.
// ate: a divisão mais baixa em que aceita trabalhar. sempre: serve a vários clubes ao mesmo tempo, então ninguém fica sem opção. f: no feminino.
// Não apague um id já publicado: há carreiras salvas que apontam para ele.
export const PAPEIS = [
  { id: 'medico', nome: 'Médico', ela: 'Médica', texto: 'Encurta as lesões e evita que o jogador volte mais fraco.', falta: 'Sem médico, cada lesão dura o tempo inteiro.' },
  { id: 'fisio', nome: 'Fisioterapeuta', ela: 'Fisioterapeuta', texto: 'Cuida da volta: menos recaída e jogador mais inteiro.', falta: 'Sem fisioterapeuta, quem volta de lesão volta cansado e se machuca de novo.' },
  { id: 'preparador', nome: 'Preparador físico', ela: 'Preparadora física', texto: 'Monta os treinos sozinho e decide a carga de cada semana.', falta: 'Sem preparador, o time chega cansado à metade do campeonato.' },
  { id: 'goleiros', nome: 'Treinador de goleiros', ela: 'Treinadora de goleiros', texto: 'Treina os goleiros sozinho, toda semana. Pesa também nos pênaltis.', falta: 'Sem treinador próprio, o goleiro treina com quem sobrar.' },
  { id: 'olheiro', nome: 'Olheiro', ela: 'Olheira', texto: 'Procura reforço e entrega um relatório por semana: quem trazer, quem vender e por quanto.', falta: 'Sem olheiro, ninguém indica reforço nem descobre quanto o outro clube aceita.' },
];

export const COMISSAO = [
  // ---------- médicos ----------
  { id: 'posto', papel: 'medico', nome: 'Plantonista do posto', salario: 450, ate: 'D', sempre: true, ef: { cura: 0.08 }, frase: 'Atende entre uma consulta e outra. O elenco pega senha.' },
  { id: 'arnica', papel: 'medico', nome: 'Dr. Heraldo Pinho', salario: 750, ate: 'D', ef: { cura: 0.16, sequela: 0.1 }, frase: 'Receita gelo para tudo. Às vezes é gelo mesmo.' },
  { id: 'radar', papel: 'medico', nome: 'Dra. Olga Damasceno', f: true, salario: 1100, ate: 'D', ef: { cura: 0.14, sequela: 0.45 }, frase: 'Enxerga a lesão antes do exame. O exame concorda depois.' },
  { id: 'pressa', papel: 'medico', nome: 'Dr. Péricles Amado', salario: 1200, ate: 'D', ef: { cura: 0.36, sequela: -0.3 }, frase: 'Devolve o jogador em tempo recorde. O joelho reclama mais tarde.' },
  { id: 'prontuario', papel: 'medico', nome: 'Dra. Neide Fontoura', f: true, salario: 1700, ate: 'D', ef: { cura: 0.26, sequela: 0.3 }, frase: 'Anota tudo desde 1998. Inclusive o que ninguém perguntou.' },
  { id: 'bisturi', papel: 'medico', nome: 'Dr. Raul Cantarino', salario: 2400, ate: 'D', ef: { cura: 0.32, sequela: 0.5 }, frase: 'Opera pouco e bem. Cobra bem e sempre.' },
  { id: 'ressonancia', papel: 'medico', nome: 'Dra. Ivone Castilho', f: true, salario: 4200, ate: 'C', ef: { cura: 0.37, sequela: 0.55 }, frase: 'Pede exame de tudo. Já pediu até da chuteira.' },
  { id: 'artroscopia', papel: 'medico', nome: 'Dr. Otávio Brandt', salario: 11000, ate: 'B', ef: { cura: 0.42, sequela: 0.7 }, frase: 'Já consertou metade da divisão. A outra metade está na fila.' },
  { id: 'joelho', papel: 'medico', nome: 'Dra. Helena Vilhena', f: true, salario: 34000, ate: 'A', ef: { cura: 0.5, sequela: 0.85 }, frase: 'Referência internacional em joelho. Do resto do corpo ela também entende.' },
  // ---------- fisioterapeutas ----------
  { id: 'estagio', papel: 'fisio', nome: 'Estagiária de fisioterapia', f: true, salario: 400, ate: 'D', sempre: true, ef: { recaida: 0.1, volta: 3 }, frase: 'Muita vontade, meio período e prova na quinta.' },
  { id: 'soraia', papel: 'fisio', nome: 'Soraia Belmonte', f: true, salario: 700, ate: 'D', ef: { recaida: 0.2, volta: 8, evita: 0.05 }, frase: 'Resolve com elástico o que os outros resolvem com aparelho.' },
  { id: 'gilmar', papel: 'fisio', nome: 'Gilmar Mão de Ferro', salario: 900, ate: 'D', ef: { recaida: 0.55, volta: 4 }, frase: 'A massagem dói mais do que a lesão. Ninguém volta duas vezes.' },
  { id: 'wanda', papel: 'fisio', nome: 'Wanda Peçanha', f: true, salario: 1150, ate: 'D', ef: { recaida: 0.2, volta: 5, evita: 0.16 }, frase: 'Ninguém encosta na bola antes de vinte minutos no chão.' },
  { id: 'jonas', papel: 'fisio', nome: 'Jonas Abreu', salario: 1300, ate: 'D', ef: { recaida: 0.3, volta: 18, evita: 0.04 }, frase: 'Acupuntura e paciência. Devolve o jogador pronto para jogar.' },
  { id: 'celeste', papel: 'fisio', nome: 'Celeste Andrade', f: true, salario: 2100, ate: 'D', ef: { recaida: 0.5, volta: 13, evita: 0.12 }, frase: 'Já corrigiu o elenco, o auxiliar e a cadeira do presidente.' },
  { id: 'mauro', papel: 'fisio', nome: 'Mauro Lago', salario: 3800, ate: 'C', ef: { recaida: 0.55, volta: 17, evita: 0.15 }, frase: 'Faz tudo dentro da água. O clube não tem piscina. Ele dá um jeito.' },
  { id: 'tereza', papel: 'fisio', nome: 'Tereza Montenegro', f: true, salario: 9500, ate: 'B', ef: { recaida: 0.65, volta: 21, evita: 0.2 }, frase: 'Filma o jogador andando e descobre a lesão do ano que vem.' },
  { id: 'icaro', papel: 'fisio', nome: 'Ícaro Weber', salario: 29000, ate: 'A', ef: { recaida: 0.8, volta: 27, evita: 0.26 }, frase: 'Trouxe onze aparelhos e um manual em alemão.' },
  // ---------- preparadores físicos ----------
  { id: 'escolar', papel: 'preparador', nome: 'Professor da escola municipal', salario: 450, ate: 'D', sempre: true, ef: { energia: 1 }, frase: 'De manhã dá aula para o sexto ano. À tarde, dá a mesma aula aqui.' },
  { id: 'tonhao', papel: 'preparador', nome: 'Tonhão Arquibancada', salario: 800, ate: 'D', ef: { energia: 1.5, folego: 0.5, forca: 0.4, evita: -0.1 }, frase: 'Escada para cima, escada para baixo. Fortalece, quando não machuca.' },
  { id: 'rosane', papel: 'preparador', nome: 'Rosane Apito', f: true, salario: 1000, ate: 'D', ef: { energia: 2.5, folego: 0.5 }, frase: 'Treino curto, apito longo. O time chega inteiro ao domingo.' },
  { id: 'elias', papel: 'preparador', nome: 'Elias Maratona', salario: 1300, ate: 'D', ef: { energia: 1.5, folego: 2.5 }, frase: 'O time dele corre aos noventa minutos. Aos dez, também.' },
  { id: 'miriam', papel: 'preparador', nome: 'Miriam Couto', f: true, salario: 1500, ate: 'D', ef: { energia: 2, folego: 0.5, jovem: 0.025 }, frase: 'Rende muito com quem tem menos de 23 anos. Com veterano, negocia.' },
  { id: 'sargento', papel: 'preparador', nome: 'Sargento Ternura', salario: 1700, ate: 'D', ef: { energia: 2.5, folego: 1.5, forca: 0.7, evita: -0.18 }, frase: 'Veio do quartel. O elenco sente falta da vida civil.' },
  { id: 'vilma', papel: 'preparador', nome: 'Vilma Serrano', f: true, salario: 2500, ate: 'D', ef: { energia: 3.5, folego: 1.5, evita: 0.12 }, frase: 'Define a carga da semana na segunda-feira e não muda nem por decreto.' },
  { id: 'caetano', papel: 'preparador', nome: 'Caetano Rangel', salario: 4600, ate: 'C', ef: { energia: 4, folego: 2, evita: 0.15 }, frase: 'Cada jogador usa um sensor. Dois já tentaram pôr o deles no roupeiro.' },
  { id: 'irene', papel: 'preparador', nome: 'Irene Quiroga', f: true, salario: 12500, ate: 'B', ef: { energia: 4.5, folego: 2.5, evita: 0.2, jovem: 0.012 }, frase: 'Treinou time a 3.600 metros. Aqui embaixo, acha tudo fácil.' },
  { id: 'limiar', papel: 'preparador', nome: 'Bruno Valadares', salario: 36000, ate: 'A', ef: { energia: 5.5, folego: 3, evita: 0.25, forca: 0.4, jovem: 0.015 }, frase: 'Fala em lactato no café da manhã. Os resultados desculpam.' },
  // ---------- treinadores de goleiros ----------
  { id: 'bairro', papel: 'goleiros', nome: 'Goleiro aposentado do bairro', salario: 350, ate: 'D', sempre: true, ef: { gol: 0.8 }, frase: 'Defendeu muito em campo de terra. Conta isso em todo treino.' },
  { id: 'dirceu', papel: 'goleiros', nome: 'Dirceu Paredão', salario: 600, ate: 'D', ef: { gol: 1.6, penal: 0.02, luva: 0.01 }, frase: 'Chuta forte e de perto. Garante que no jogo será pior.' },
  { id: 'zuleica', papel: 'goleiros', nome: 'Zuleica Prado', f: true, salario: 850, ate: 'D', ef: { gol: 2.6, luva: 0.01 }, frase: 'Treina com bola de tênis. O goleiro já sonha com bola de tênis.' },
  { id: 'adauto', papel: 'goleiros', nome: 'Adauto Marca da Cal', salario: 900, ate: 'D', ef: { gol: 1, penal: 0.13 }, frase: 'Estuda cobrador de pênalti desde os anos 90. Em jogo normal, boceja.' },
  { id: 'nair', papel: 'goleiros', nome: 'Nair Barreto', f: true, salario: 1200, ate: 'D', ef: { gol: 1.5, penal: 0.03, luva: 0.055 }, frase: 'Especialista em goleiro novo. Em um ano, é outro.' },
  { id: 'bismarck', papel: 'goleiros', nome: 'Bismarck Teles', salario: 1900, ate: 'D', ef: { gol: 4, penal: 0.04, luva: 0.015 }, frase: 'Manda o goleiro sair. Quase sempre na hora certa.' },
  { id: 'rute', papel: 'goleiros', nome: 'Rute Camargo', f: true, salario: 3200, ate: 'C', ef: { gol: 5, penal: 0.06, luva: 0.03 }, frase: 'Diz que a área pequena tem dono, e o dono treina com ela.' },
  { id: 'anselmo', papel: 'goleiros', nome: 'Anselmo Drummond', salario: 8000, ate: 'B', ef: { gol: 6.5, penal: 0.08, luva: 0.04 }, frase: 'Mede o goleiro de braços abertos antes de dizer bom-dia.' },
  { id: 'lorena', papel: 'goleiros', nome: 'Lorena Salgueiro', f: true, salario: 24000, ate: 'A', ef: { gol: 8, penal: 0.1, luva: 0.05 }, frase: 'De longe ou à queima-roupa, para ela é a mesma defesa.' },
  // ---------- olheiros ----------
  { id: 'van', papel: 'olheiro', nome: 'Motorista da van do clube', chama: 'O motorista da van', salario: 400, ate: 'D', sempre: true, ef: { raio: 0, nomes: 3, erro: 0.3 }, frase: 'Para em todo campo da estrada. Volta com nomes e com pastel.' },
  { id: 'amancio', papel: 'olheiro', nome: 'Amâncio Rodoviária', salario: 750, ate: 'D', ef: { raio: 1, nomes: 3, erro: 0.25 }, frase: 'Conhece três estados de ônibus. O relatório chega antes dele.' },
  { id: 'peneira', papel: 'olheiro', nome: 'Tito Peneira', salario: 950, ate: 'D', ef: { raio: 0, nomes: 4, erro: 0.25, garimpo: 4 }, frase: 'Vê futuro em todo garoto de 16 anos. De vez em quando o futuro concorda.' },
  { id: 'dalva', papel: 'olheiro', nome: 'Dalva Pechincha', f: true, salario: 1050, ate: 'D', ef: { raio: 0, nomes: 4, erro: 0.15, compra: 0.1 }, frase: 'Pede desconto até no jogador que vem de graça.' },
  { id: 'vitrine', papel: 'olheiro', nome: 'Lauro Vitrine', salario: 1250, ate: 'D', ef: { raio: 0, nomes: 3, erro: 0.15, venda: 0.14 }, frase: 'Vendeu um reserva como promessa. O reserva acreditou e melhorou.' },
  { id: 'ester', papel: 'olheiro', nome: 'Ester Fontenele', f: true, salario: 1500, ate: 'D', ef: { raio: 1, nomes: 5, erro: 0.06 }, frase: 'Sabe o preço de tudo: do jogador, do clube e do almoço.' },
  { id: 'caderneta', papel: 'olheiro', nome: 'Bené Caderneta', salario: 2200, ate: 'D', ef: { raio: 1, nomes: 6, erro: 0.1, compra: 0.05, venda: 0.05, garimpo: 1 }, frase: 'Quarenta anos de arquibancada em três cadernos. Um deles é só de laterais.' },
  { id: 'graca', papel: 'olheiro', nome: 'Graça Monteiro', f: true, salario: 3900, ate: 'C', ef: { raio: 1, nomes: 6, erro: 0.07, compra: 0.08, venda: 0.07, garimpo: 2 }, frase: 'Vê dois jogos por noite e dorme no terceiro. O terceiro é sempre zero a zero.' },
  { id: 'norberto', papel: 'olheiro', nome: 'Norberto Queirolo', salario: 10500, ate: 'B', ef: { raio: 2, nomes: 7, erro: 0.05, compra: 0.1, venda: 0.1, garimpo: 3 }, frase: 'Tem um contato em cada cidade do país. Em algumas, tem dívida.' },
  { id: 'valquiria', papel: 'olheiro', nome: 'Valquíria Montserrat', f: true, salario: 31000, ate: 'A', ef: { raio: 2, nomes: 8, erro: 0.03, compra: 0.13, venda: 0.13, garimpo: 4 }, frase: 'Descobre o jogador antes do empresário. O empresário não gosta dela.' },
];
const porId = Object.fromEntries(COMISSAO.map((x) => [x.id, x]));
export const membro = (id) => (Object.hasOwn(porId, id) ? porId[id] : null);
export const papel = (id) => PAPEIS.find((p) => p.id === id);
