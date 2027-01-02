// Os assuntos que chegam à Mesa do Presidente. Público: adolescentes e adultos. Humor seco, sem palavrão.
// Regra: assunto com jogador citado só fala de futebol (contrato, treino, cansaço). Nada da vida pessoal: são pessoas de verdade.
// Todo clube é real: nada aqui acusa diretoria, torcida ou cidade de verdade.
// A carreira começa em 2012 e atravessa os anos: o texto tem de servir para qualquer época. O que só existe de um ano em diante leva de: ano (e ate: ano, se acabar).
// Valores em reais da Série C; o motor multiplica pelo tamanho da divisão (regras.js, k).
// preco: 'fixo' não cresce nas divisões de cima (multa, passagem, serviço pequeno); 'medio' cresce menos (ônibus, hotel, conserto). Sem isso, um clube da Série B pagava R$ 8.500 de multa de trânsito.
// ef: caixa (R$), torcida (fração), moral, conselho, gramado, energia, publico (multiplica o próximo jogo em casa, mesmo que ele seja na outra semana), forca (pontos no próximo jogo),
//     semanal { nome, valor, semanas }, alvo { forca, energia, fase, salario (fração) }, tecnico { salario (fração), sai }, membro { salario (fração), sai } (da comissão),
//     seguro (semanas em que o seguro paga o salário de quem está machucado), clima ('chuva' ou 'bom' no próximo jogo em casa), mando (o jogo da Copa sai de casa: sem bilheteria e com viagem). sorte: [{ p, ef, texto }] acontece depois da escolha.
//     marca (pontos), obra (semanas a mais ou a menos na obra citada), custoDaObra (parte do orçamento dela), camisa (multiplica a venda da semana), desconto e estoque (da camisa),
//     vem (garotos a mais na base), turma (potencial de todos da base) e garoto { vende (quantas vezes o valor de mercado), pot, sai }: o garoto citado, que é sempre inventado.
// cond: quando o assunto pode aparecer; quem tem cond passa na frente dos outros. se: também só aparece se valer, mas espera a vez.
// Sem resposta: vale a opção com adiar: true, a de resultado incerto, como se o presidente tivesse escolhido, mas sem usar a agenda.
//     Todo assunto com sorte tem uma opção assim, menos quando ela gasta dinheiro novo ou é uma declaração pública (camisas, olheiro, sobrinho, radio, perfil). Esses e os que não têm sorte usam ignorar.
// onde: 'casa' ou 'fora': só chega em semana com jogo em casa (ou fora), passa na frente como quem tem cond, e o cartão diz de qual jogo está falando. Viagem é sempre 'fora'; estádio cheio, portão e tempo, sempre 'casa'.
//     Pedido de ingresso, protesto com ingresso no meio e fila do bar também são 'casa'. O que mexe no público ou na força do próximo jogo nunca chega em semana sem jogo nenhum.
// No contexto (e): livre = o estádio não tem jogo nesta semana, quarta = há jogo no meio da semana, joga = há algum jogo.
// alvo: 'bom', 'jovem', 'cansado' e 'adeus' (elenco), 'comissao', 'garoto' (base) ou 'obra'.
// depois: { id, em } numa opção, numa sorte ou no `ignorar`: o assunto `id` chega `em` semanas mais tarde. so: true = só chega assim, nunca por sorteio.
// Palavras trocadas pelo motor: {obra} a obra citada, {j} jogador, {s} salário dele, {sonho} (acesso ou título), {tec} técnico, que pode ser gente de verdade: nada de fala ou intenção inventada, {Outro} o clube que levou o técnico, {Orival} adversário da Copa, com "O" ou "A".
// Preparação física não é assunto de presidente (decisão do dono): quem cuida é a comissão técnica contratada (comissao.js).
// Não apague um id nem tire opção de um assunto que já foi publicado: há carreiras salvas que apontam para ele.
export const ASSUNTOS = [
  // ---------- estádio e estrutura ----------
  { id: 'cano', preco: 'medio', titulo: 'Infiltração no vestiário', texto: 'O laudo fala em "risco moderado". O encanador usou outra palavra.', cada: 9, opcoes: [
    { t: 'Trocar a tubulação', ef: { caixa: -9000, moral: 1 } }, { t: 'Remendar', adiar: true, ef: { caixa: -500 }, sorte: [{ p: 0.55, ef: { caixa: -16000, moral: -3 }, texto: 'O remendo cedeu na madrugada. O conserto saiu quase o dobro.' }, { p: 0.45, ef: {}, texto: 'O remendo segurou. Por enquanto.' }] }] },
  { id: 'luz', titulo: 'Reajuste na energia', texto: 'Os refletores são de outro século e consomem como tal.', max: 1, se: (e) => !e.nivel.luz, opcoes: [
    { t: 'Trocar por modelos econômicos', ef: { caixa: -18000, semanal: { nome: 'Economia de energia', valor: 1800, semanas: 20 } } }, { t: 'Pagar a diferença', ef: { caixa: -5000 } }, { t: 'Cortar os treinos à noite', ef: { energia: -4, caixa: -1500 } }], ignorar: { caixa: -7000 } },
  { id: 'show', titulo: 'Produtora quer alugar o estádio', texto: 'Show sertanejo no sábado, palco no meio do campo. O agrônomo pediu para não ser citado.', cada: 8, se: (e) => e.livre, opcoes: [
    { t: 'Alugar', ef: { caixa: 32000, gramado: -28 } }, { t: 'Exigir piso de proteção', ef: { caixa: 17000, gramado: -8 } }, { t: 'Recusar', ef: {} }], ignorar: {} },
  { id: 'gramado', titulo: 'O gramado está no limite', texto: 'Abaixo de certo ponto a federação notifica, e o departamento médico trabalha dobrado.', onde: 'casa', cond: (e) => e.gramado < 60, cada: 5, opcoes: [
    { t: 'Replantar as áreas críticas', ef: { caixa: -14000, gramado: 32 } }, { t: 'Nivelar e torcer', ef: { caixa: -5000, gramado: 14 } }], ignorar: { gramado: -6 } },
  { id: 'laudo', titulo: 'O laudo dos bombeiros venceu', texto: 'Faltam corrimão, extintor e uma saída de emergência que abra.', max: 1, onde: 'casa', cond: (e) => e.semana >= 3, opcoes: [
    { t: 'Fazer a obra exigida', ef: { caixa: -20000 } },
    { t: 'Pedir prazo', adiar: true, ef: {}, sorte: [{ p: 0.6, ef: {}, depois: { id: 'laudo', em: 4 }, texto: 'Deram mais algumas semanas. Só isso.' }, { p: 0.4, ef: { publico: 0.45 }, depois: { id: 'laudo', em: 2 }, texto: 'Negado. Só parte da arquibancada foi liberada neste jogo.' }] },
    { t: 'Jogar com capacidade reduzida', ef: { publico: 0.5 }, depois: { id: 'laudo', em: 4 } }] },
  { id: 'chuva', preco: 'medio', titulo: 'Alerta de temporal', texto: 'A previsão dá 60% de chance de chuva forte. A drenagem do estádio é um conceito.', onde: 'casa', se: (e) => !e.nivel.gramado, cada: 7, opcoes: [
    { t: 'Alugar lona e bomba', ef: { caixa: -7000 } }, { t: 'Arriscar', adiar: true, ef: {}, sorte: [{ p: 0.6, ef: { gramado: -13, publico: 0.85, clima: 'chuva' }, texto: 'Vem água a tarde inteira. O jogo vai ser quase polo aquático.' }, { p: 0.4, ef: { clima: 'bom' }, texto: 'A chuva desviou para a cidade vizinha.' }] }] },
  { id: 'academia', titulo: 'Academia sucateada', texto: 'Metade dos aparelhos está parada. A outra metade devia estar.', max: 1, se: (e) => !e.nivel.academia, opcoes: [
    { t: 'Comprar equipamento novo', ef: { caixa: -26000, energia: 10, moral: 4 } }, { t: 'Recuperar o que dá', ef: { caixa: -8000, energia: 4 } }, { t: 'Deixar como está', ef: { moral: -2 } }], ignorar: { moral: -3 } },

  // ---------- obras ----------
  { id: 'aditivo', titulo: 'A empreiteira pediu um aditivo', texto: 'Obra: {obra}. O cimento subiu e o frete também. A planilha nova tem uma linha chamada "diversos".', alvo: 'obra', cond: (e) => e.obra, cada: 7, opcoes: [
    { t: 'Pagar o aditivo', ef: { custoDaObra: 0.08 } },
    { t: 'Exigir o que está no contrato', adiar: true, ef: {}, sorte: [{ p: 0.5, ef: { obra: 2 }, texto: 'A equipe sumiu por duas semanas. Volta com o mesmo preço e menos sorriso.' }, { p: 0.5, ef: {}, texto: 'Encontraram cimento pelo preço antigo. Estava atrás do outro cimento.' }] },
    { t: 'Aceitar um acabamento mais simples', ef: { marca: -1, torcida: -0.01 } }] },
  { id: 'fiscalobra', preco: 'fixo', titulo: 'Fiscalização na obra', texto: 'Obra: {obra}. Faltou a placa com o nome do engenheiro. O engenheiro também faltou.', alvo: 'obra', cond: (e) => e.obra, cada: 9, opcoes: [
    { t: 'Regularizar na hora', ef: { caixa: -6000 } }, { t: 'Parar até sair o papel', ef: { obra: 2 } },
    { t: 'Conversar com o fiscal', adiar: true, ef: {}, sorte: [{ p: 0.45, ef: {}, texto: 'O engenheiro apareceu com a placa debaixo do braço. Deu tudo certo, e ninguém entendeu como.' }, { p: 0.55, ef: { obra: 2, caixa: -4000 }, texto: 'A conversa rendeu uma parada de duas semanas e uma multa.' }] }] },
  { id: 'turno', titulo: 'Dá para acelerar a obra', texto: 'Obra: {obra}. O mestre de obras entrega antes, se trabalhar à noite. A vizinhança tem outra opinião.', alvo: 'obra', cond: (e) => e.obra, cada: 9, opcoes: [
    { t: 'Pagar o turno da noite', ef: { custoDaObra: 0.06, obra: -2 } }, { t: 'Manter o ritmo', ef: {} }], ignorar: {} },
  { id: 'inauguracao', so: true, titulo: 'Inauguração da arquibancada nova', texto: 'Tem fita, tesoura e um microfone que já está ligado.', onde: 'casa', opcoes: [
    { t: 'Festa aberta, com show', ef: { caixa: -12000, publico: 1.4, torcida: 0.02, marca: 2 } }, { t: 'Cerimônia curta', ef: { caixa: -2500, publico: 1.15, torcida: 0.01 } }, { t: 'Abrir o portão e pronto', ef: {} }], ignorar: {} },
  { id: 'setor', titulo: 'O setor novo precisa de um nome', texto: 'A melhor oferta veio de uma funerária. A torcida já fez todas as piadas.', max: 1, se: (e) => e.nivel.arquibancada >= 1, opcoes: [
    { t: 'Vender o nome', ef: { semanal: { nome: 'Nome do setor', valor: 2400, semanas: 20 }, torcida: -0.015, marca: -2 } }, { t: 'Homenagear quem vende pipoca há 40 anos', ef: { torcida: 0.02, marca: 1 } },
    { t: 'Abrir votação', adiar: true, ef: {}, sorte: [{ p: 0.6, ef: { torcida: 0.03, marca: 1 }, texto: 'Ganhou um nome bonito, com 61% dos votos. Ninguém pediu recontagem.' }, { p: 0.4, ef: { torcida: 0.01, marca: -1 }, texto: 'Ganhou "Setor Sem Wi-Fi". A decisão é soberana.' }] }] },

  // ---------- base ----------
  { id: 'assedio', titulo: 'Querem levar {j} da base', texto: 'Um clube maior viu dois treinos e mandou proposta. O garoto pediu para você decidir logo.', alvo: 'garoto', cond: (e) => e.semana >= 4, cada: 11, opcoes: [
    { t: 'Vender', ef: { garoto: { vende: 1 } } }, { t: 'Aumentar a ajuda de custo', ef: { semanal: { nome: 'Ajuda de custo na base', valor: -700, semanas: 20 }, garoto: { pot: 1 } } },
    { t: 'Dizer que ele fica', adiar: true, ef: {}, sorte: [{ p: 0.65, ef: {}, texto: 'Ficou. Disse que aqui ele joga, e lá ia segurar colete.' }, { p: 0.35, ef: { garoto: { sai: true } }, texto: 'Saiu sem render nada. Sem contrato assinado, garoto de base vai para onde quiser.' }] }] },
  { id: 'boletim', preco: 'fixo', titulo: 'O boletim da base chegou', texto: 'Quem ficar abaixo da média não treina. Metade do ataque está em recuperação.', cada: 11, se: (e) => e.garotos >= 2, opcoes: [
    { t: 'Pagar aula de reforço', ef: { caixa: -4500, turma: 1, marca: 1 } }, { t: 'Pedir empenho', adiar: true, ef: {}, sorte: [{ p: 0.5, ef: {}, texto: 'Passaram todos, com a nota exata que precisavam.' }, { p: 0.5, ef: { turma: -1 }, texto: 'Três semanas de recuperação e nenhum treino.' }] }] },
  { id: 'olheiro', preco: 'fixo', titulo: 'Um olheiro mandou um vídeo', texto: 'Campo de terra, imagem tremida e um drible que ninguém soube explicar.', cada: 9, opcoes: [
    { t: 'Pagar a passagem e fazer um teste', ef: { caixa: -4000 }, sorte: [{ p: 0.6, ef: { vem: 1 }, texto: 'Era de verdade. Chega à base na semana que vem.' }, { p: 0.4, ef: {}, texto: 'Quem driblava no vídeo era o tio, que tem 41 anos.' }] }, { t: 'Agradecer e arquivar', ef: {} }], ignorar: {} },

  // ---------- vestiário ----------
  { id: 'bicho', titulo: 'O elenco quer negociar o bicho', texto: 'Prêmio por vitória, combinado antes do jogo. Os capitães já trouxeram o número.', cada: 5, se: (e) => e.joga, opcoes: [
    { t: 'Aceitar o valor pedido', ef: { caixa: -15000, moral: 6, forca: 1.2 } }, { t: 'Oferecer menos da metade', ef: { caixa: -6000, moral: 2 } }, { t: 'Dizer que não há verba', ef: { moral: -4 } }], ignorar: { moral: -5 } },
  { id: 'aumento', titulo: '{j} pede reajuste', texto: 'O empresário mandou a planilha com os números da temporada. Hoje o contrato paga {s} por semana.', alvo: 'bom', cada: 4, opcoes: [
    { t: 'Reajustar em 30%', ef: { alvo: { salario: 0.3 }, moral: 3 } }, { t: 'Pagar um bônus único', ef: { caixa: -7000, moral: 1 } }, { t: 'Negar', ef: { moral: -4, alvo: { energia: -8 } } }], ignorar: { moral: -5 } },
  { id: 'extra', preco: 'medio', so: true, titulo: 'Plano individual para {j}', texto: 'A comissão vê margem para evoluir. O preparador cobra à parte.', alvo: 'jovem', cada: 4, opcoes: [
    { t: 'Bancar o plano', ef: { caixa: -6000, alvo: { forca: 1, energia: -10 } } }, { t: 'Agora não', ef: { moral: -1 } }], ignorar: { moral: -1 } },
  { id: 'cansado', preco: 'fixo', so: true, titulo: '{j} no limite físico', texto: 'O departamento médico recomenda três dias de recuperação intensiva.', alvo: 'cansado', cada: 3, opcoes: [
    { t: 'Autorizar o tratamento', ef: { caixa: -3500, alvo: { energia: 28 } } }, { t: 'Manter o treino normal', ef: { alvo: { energia: -6 } } }], ignorar: {} },
  { id: 'cozinha', preco: 'medio', so: true, titulo: 'Alimentação do elenco', texto: 'O cardápio atual tem macarrão, macarrão e, às quintas, macarrão.', cada: 9, opcoes: [
    { t: 'Contratar nutricionista', ef: { energia: 7, semanal: { nome: 'Nutricionista', valor: -1200, semanas: 10 } } }, { t: 'Melhorar as compras', ef: { caixa: -3500, energia: 3 } }, { t: 'Manter', ef: { energia: -2 } }], ignorar: { energia: -2 } },
  { id: 'video', preco: 'medio', titulo: 'Análise de desempenho', texto: 'Uma empresa vende o relatório completo do próximo adversário, com bola parada e saída de jogo.', cada: 5, se: (e) => e.joga, opcoes: [
    { t: 'Comprar o relatório', ef: { caixa: -9000, forca: 1.8 } }, { t: 'A comissão resolve', ef: {} }], ignorar: {} },
  { id: 'fornecedor', titulo: 'Material esportivo', texto: 'Um fornecedor queima estoque com 40% de desconto. Pagamento à vista.', se: (e) => e.joga, cada: 9, opcoes: [
    { t: 'Fechar o lote', ef: { caixa: -10000, moral: 4, forca: 0.6 } }, { t: 'Passar', ef: {} }], ignorar: {} },
  { id: 'planilha', preco: 'fixo', titulo: 'Vazou a folha salarial', texto: 'A planilha do financeiro caiu num grupo de jornalistas. O vestiário leu antes de você.', max: 1, cond: (e) => e.semana >= 4, opcoes: [
    { t: 'Reunir o grupo e abrir os números', ef: { moral: -1, torcida: 0.01 } }, { t: 'Procurar o culpado', ef: { caixa: -2000, moral: -5 } },
    { t: 'Dizer que é falsa', adiar: true, ef: {}, sorte: [{ p: 0.5, ef: {}, texto: 'O assunto morreu em dois dias.' }, { p: 0.5, ef: { moral: -8, torcida: -0.01 }, texto: 'Um jornalista conferiu. Era verdadeira, e agora você também mentiu.' }] }] },

  { id: 'leva', titulo: 'Querem levar {j}', texto: 'Um clube maior ofereceu mais do que os {s} por semana que você paga. {j} contou antes de responder, o que é raro.', alvo: 'comissao', cada: 9, max: 2, cond: (e) => e.semana >= 5, opcoes: [
    { t: 'Dar aumento de 25%', ef: { membro: { salario: 0.25 } } }, { t: 'Liberar e receber a multa', ef: { caixa: 9000, membro: { sai: true } } },
    { t: 'Apelar para o coração', adiar: true, ef: {}, sorte: [{ p: 0.55, ef: {}, texto: 'Ficou. Pediu só uma vaga coberta no estacionamento.' }, { p: 0.45, ef: { membro: { sai: true } }, texto: 'Foi embora na sexta. Deixou um bilhete educado.' }] }] },
  { id: 'adeus', titulo: '{j} vai pendurar as chuteiras', texto: 'Avisou que para no fim do ano. A torcida quer se despedir direito.', alvo: 'adeus', max: 1, onde: 'casa', cond: (e) => e.semana >= 13, opcoes: [
    { t: 'Jogo de despedida, com festa', ef: { caixa: -9000, publico: 1.45, torcida: 0.02, moral: 3 } }, { t: 'Placa e volta olímpica', ef: { caixa: -1500, publico: 1.1, torcida: 0.008, moral: 2 } }, { t: 'Um aperto de mão', ef: { moral: -3 } }], ignorar: { moral: -4, torcida: -0.005 } },

  // ---------- dinheiro ----------
  { id: 'seguro', titulo: 'Seguro contra lesões', texto: 'A apólice paga o salário de quem estiver machucado. As letras miúdas têm letras miúdas.', max: 1, cond: (e) => e.semana >= 2 && e.semana <= 12, opcoes: [
    { t: 'Contratar por 20 semanas', ef: { seguro: 20, semanal: { nome: 'Seguro contra lesões', valor: -3000, semanas: 20 } } }, { t: 'Correr o risco', ef: {} }], ignorar: {} },
  { id: 'imposto', titulo: 'Execução fiscal', texto: 'Tributo de gestões anteriores. O CNPJ é o mesmo, a dívida é sua.', max: 2, cada: 8, opcoes: [
    { t: 'Quitar à vista', ef: { caixa: -28000 } }, { t: 'Parcelar', ef: { semanal: { nome: 'Tributo parcelado', valor: -4300, semanas: 8 } } }], ignorar: { semanal: { nome: 'Tributo com multa', valor: -5200, semanas: 8 } } },
  { id: 'trabalhista', titulo: 'Ação trabalhista antiga', texto: 'Um ex-funcionário do escritório cobra horas extras de três anos atrás. O advogado avalia a causa em meio a meio.', max: 1, cond: (e) => e.semana >= 3, opcoes: [
    { t: 'Fazer acordo', ef: { caixa: -24000 } }, { t: 'Acordo parcelado', ef: { semanal: { nome: 'Acordo trabalhista', valor: -3700, semanas: 8 } } },
    { t: 'Ir a julgamento', adiar: true, ef: {}, sorte: [{ p: 0.5, ef: { caixa: -3000 }, texto: 'O juiz considerou a cobrança prescrita. Sobrou só o advogado.' }, { p: 0.5, ef: { caixa: -46000 }, texto: 'Condenação, com juros e correção.' }] }] },
  { id: 'antecipar', titulo: 'Antecipação de receita', texto: 'Um banco adianta parte da cota de TV. O custo total é de 18%, descontado em dez parcelas.', max: 1, cond: (e) => e.semana >= 4 && e.semana <= 11, opcoes: [
    { t: 'Antecipar R$ 150 mil', ef: { caixa: 150000, semanal: { nome: 'Desconto da antecipação', valor: -17700, semanas: 10 } } }, { t: 'Antecipar R$ 60 mil', ef: { caixa: 60000, semanal: { nome: 'Desconto da antecipação', valor: -7080, semanas: 10 } } }, { t: 'Não antecipar', ef: {} }], ignorar: {} },
  { id: 'folha', titulo: 'A folha vence na sexta', texto: 'O caixa está curto. O financeiro quer saber quem recebe primeiro.', cond: (e) => e.caixa < 90000, cada: 7, opcoes: [
    { t: 'Pagar todos em dia', ef: { moral: 2 } },
    { t: 'Atrasar o direito de imagem', ef: { caixa: 45000, moral: -7 }, depois: { id: 'atraso', em: 2 } },
    { t: 'Segurar os fornecedores', ef: { caixa: 20000 }, depois: { id: 'protesto', em: 3 } }], ignorar: { moral: -4 } },
  { id: 'atraso', so: true, titulo: 'O elenco cobra o atrasado', texto: 'Duas semanas sem direito de imagem. Os capitães falam em não concentrar.', opcoes: [
    { t: 'Quitar com correção', ef: { caixa: -48000, moral: 5 } }, { t: 'Pagar metade agora', ef: { caixa: -24000, moral: -3, semanal: { nome: 'Atrasado do elenco', valor: -6800, semanas: 4 } } }, { t: 'Pedir paciência', ef: { moral: -13 }, depois: { id: 'justica', em: 3 } }], ignorar: { moral: -15 }, ignorarDepois: { id: 'justica', em: 2 } },
  { id: 'justica', so: true, titulo: 'O sindicato foi à Justiça', texto: 'Cobra o direito de imagem atrasado, com multa. A audiência é nesta semana.', opcoes: [
    { t: 'Fechar acordo', ef: { caixa: -56000, moral: 5 } }, { t: 'Parcelar em juízo', ef: { moral: 2, semanal: { nome: 'Acordo judicial', valor: -8200, semanas: 8 } } },
    { t: 'Recorrer', adiar: true, ef: { moral: -5 }, sorte: [{ p: 0.3, ef: { caixa: -30000 }, texto: 'O tribunal reduziu o valor.' }, { p: 0.7, ef: { caixa: -78000 }, texto: 'Recurso negado. Entraram multa, juros e honorários.' }] }] },
  { id: 'protesto', so: true, titulo: 'Título protestado', texto: 'O fornecedor que ficou para depois não esperou.', opcoes: [
    { t: 'Pagar com multa', ef: { caixa: -22500 } }, { t: 'Renegociar', ef: { semanal: { nome: 'Fornecedor renegociado', valor: -3300, semanas: 8 } } }], ignorar: { torcida: -0.01, semanal: { nome: 'Fornecedor na Justiça', valor: -4200, semanas: 8 } } },
  { id: 'saf', de: 2022, titulo: 'Um fundo quer comprar o clube', texto: 'Proposta por 90% da futura SAF. São 60 slides, e nenhum explica de onde vem o dinheiro.', max: 1, cond: (e) => e.semana >= 5 && e.semana <= 13, opcoes: [
    { t: 'Assinar memorando e receber sinal', ef: { caixa: 70000, torcida: -0.05 }, depois: { id: 'fundo', em: 5 } }, { t: 'Mandar para o jurídico', ef: { caixa: -6000, torcida: 0.01 } }, { t: 'Recusar em público', ef: { torcida: 0.02 } }], ignorar: {} },
  { id: 'fundo', so: true, titulo: 'O fundo sumiu', texto: 'O telefone cai na caixa postal. O memorando manda devolver o sinal, com multa.', opcoes: [
    { t: 'Devolver tudo', ef: { caixa: -76000, torcida: 0.02 } }, { t: 'Devolver em parcelas', ef: { semanal: { nome: 'Sinal da SAF', valor: -10800, semanas: 8 } } },
    { t: 'Contestar o contrato', adiar: true, ef: { caixa: -6000 }, sorte: [{ p: 0.35, ef: { torcida: 0.02 }, texto: 'O contrato tinha CNPJ inválido. O sinal ficou com o clube.' }, { p: 0.65, ef: { caixa: -92000 }, texto: 'O contrato valia. Agora com multa e honorários.' }] }] },

  // ---------- receita e marca ----------
  { id: 'socio', titulo: 'Programa de sócio-torcedor', texto: 'O retorno vem em meses, o custo vem agora.', max: 1, opcoes: [
    { t: 'Lançar o programa completo', ef: { caixa: -24000, torcida: 0.03, semanal: { nome: 'Sócio-torcedor', valor: 4200, semanas: 30 } } }, { t: 'Versão básica', ef: { caixa: -6000, semanal: { nome: 'Sócio básico', valor: 1300, semanas: 30 } } }, { t: 'Agora não', ef: {} }], ignorar: { torcida: -0.01 } },
  { id: 'lanchonete', titulo: 'Concessão dos bares', texto: 'A fila passa do intervalo, e quem está na fila não está gastando.', max: 1, se: (e) => e.casa && !e.nivel.lanchonete, opcoes: [
    { t: 'Abrir mais um ponto próprio', ef: { caixa: -15000, semanal: { nome: 'Bar novo', valor: 2600, semanas: 30 } } }, { t: 'Terceirizar para ambulantes', ef: { caixa: 3000, torcida: 0.005 } }], ignorar: { torcida: -0.01 } },
  { id: 'camisas', titulo: 'Terceira camisa', texto: 'A fábrica dá preço melhor em pedido grande. O risco do encalhe é todo seu.', cada: 9, se: (e) => e.camisa, opcoes: [
    { t: 'Pedir mil peças', ef: { caixa: -30000 }, sorte: [{ p: 0.55, ef: { caixa: 58000, torcida: 0.01 }, texto: 'Esgotou. Já tem falsificada na feira, o que é um elogio.' }, { p: 0.45, ef: { caixa: 17000 }, texto: 'Encalhou mais da metade. O estoque está no vestiário visitante.' }] }, { t: 'Pedir duzentas', ef: { caixa: -8000 }, sorte: [{ p: 0.8, ef: { caixa: 13500 }, texto: 'As duzentas saíram na primeira semana.' }, { p: 0.2, ef: { caixa: 6000 }, texto: 'Vendeu devagar e ficou um prejuízo pequeno.' }] }, { t: 'Adiar', ef: {} }], ignorar: {} },
  { id: 'pirata', preco: 'fixo', titulo: 'Camisa falsificada na praça', texto: 'Custa um terço, tem o escudo torto e vende bem.', cada: 8, se: (e) => e.estoque > 0, opcoes: [
    { t: 'Baixar o preço por uma semana', ef: { camisa: 1.9, desconto: 0.2 } }, { t: 'Chamar a fiscalização', ef: { caixa: -2500, camisa: 1.3 } }, { t: 'Deixar para lá', ef: { camisa: 0.5 } }], ignorar: { camisa: 0.5 } },
  { id: 'desbota', titulo: 'A camisa desbota', texto: 'Na terceira lavagem, o nosso uniforme vira o de outro clube. Um torcedor mandou a prova pelo correio.', max: 4, cada: 14, se: (e) => e.tecido === 'simples' && e.semana >= 4, opcoes: [
    { t: 'Trocar as peças com defeito', ef: { caixa: -7000, marca: 2 } }, { t: 'Culpar o sabão', ef: { marca: -3, camisa: 0.6 } }], ignorar: { marca: -3, camisa: 0.6 } },
  { id: 'perfil', titulo: 'A página oficial curtiu um comentário', texto: 'O comentário comparava a nossa defesa a cones. Foi às duas da manhã, e existem prints.', cada: 10, se: (e) => e.comunicacao >= 1, opcoes: [
    { t: 'Responder com humor', ef: {}, sorte: [{ p: 0.65, ef: { marca: 3, torcida: 0.01 }, texto: 'Postaram uma foto dos cones com o nosso uniforme. Foi a melhor publicação do ano.' }, { p: 0.35, ef: { marca: -2 }, texto: 'A piada precisou de uma nota oficial de três parágrafos.' }] },
    { t: 'Dizer que a conta foi invadida', ef: {}, sorte: [{ p: 0.4, ef: {}, texto: 'Quase todo mundo fingiu acreditar.' }, { p: 0.6, ef: { marca: -3 }, texto: 'Ninguém invade uma conta para curtir. Agora são duas piadas.' }] }, { t: 'Não comentar', ef: { marca: -1 } }], ignorar: { marca: -2 } },
  { id: 'serie', titulo: 'Querem filmar uma série no clube', texto: 'Câmera no vestiário o campeonato inteiro. O diretor prometeu ser discreto e trouxe um holofote.', max: 2, cada: 30, se: (e) => e.comunicacao >= 2 && e.semana <= 12, opcoes: [
    { t: 'Liberar tudo', ef: { caixa: 28000, marca: 5, moral: -5 } }, { t: 'Liberar, menos o vestiário', ef: { caixa: 12000, marca: 2 } }, { t: 'Recusar', ef: { moral: 1 } }], ignorar: {} },
  { id: 'placa', titulo: 'Publicidade estática', texto: 'Uma rede local quer a placa atrás do gol até o fim do campeonato.', cada: 8, max: 2, opcoes: [
    { t: 'Receber à vista, com desconto', ef: { caixa: 18000 } }, { t: 'Receber por semana', ef: { semanal: { nome: 'Placa de anúncio', valor: 2000, semanas: 12 } } }], ignorar: {} },
  { id: 'amistoso', titulo: 'Amistoso no meio da semana', texto: 'Cachê garantido. Pernas, nem tanto.', cada: 7, se: (e) => !e.quarta, opcoes: [
    { t: 'Levar os titulares', ef: { caixa: 16000, energia: -10 } }, { t: 'Levar os reservas', ef: { caixa: 7000, energia: -3 } }, { t: 'Recusar', ef: { energia: 2 } }], ignorar: {} },
  { id: 'meia', titulo: 'Ação de ingresso promocional', texto: 'O marketing prefere casa cheia a ingresso caro. O financeiro prefere não opinar.', onde: 'casa', cada: 6, opcoes: [
    { t: 'Meia-entrada para todos', ef: { publico: 1.7, caixa: -11000, torcida: 0.02 } }, { t: 'Só para menores de 16', ef: { publico: 1.15, torcida: 0.01, caixa: -2000 } }, { t: 'Preço normal', ef: {} }], ignorar: {} },

  // ---------- torcida, imprensa e política ----------
  { id: 'radio', titulo: 'Entrevista ao vivo', texto: 'O programa mais ouvido da cidade quer saber: este ano vai?', se: (e) => e.joga, cada: 6, opcoes: [
    { t: 'Prometer o {sonho}', ef: { torcida: 0.03, moral: 2 }, sorte: [{ p: 0.4, ef: { moral: -4 }, texto: 'O elenco não gostou de saber da meta pelo rádio.' }, { p: 0.6, ef: { publico: 1.15 }, texto: 'A cidade comprou a ideia. A fila começou cedo.' }] }, { t: 'Falar em reconstrução', ef: { torcida: 0.01 } }, { t: 'Não atender', ef: { torcida: -0.005 } }], ignorar: { torcida: -0.01 } },
  { id: 'organizada', titulo: 'A organizada pediu uma reunião', texto: 'Querem duzentos ingressos por jogo e ônibus para as viagens. Falaram baixo. Vieram em quarenta.', onde: 'casa', cada: 9, opcoes: [
    { t: 'Ceder', ef: { caixa: -9000, torcida: 0.015, forca: 0.6 } }, { t: 'Oferecer só desconto', ef: { caixa: -2500, torcida: 0.003 } }, { t: 'Recusar', adiar: true, ef: { torcida: -0.02 }, sorte: [{ p: 0.35, ef: { moral: -4 }, texto: 'O próximo treino teve plateia. E faixa.' }, { p: 0.65, ef: { torcida: 0.015 }, texto: 'O torcedor comum aplaudiu a decisão.' }] }] },
  { id: 'conselheiro', titulo: 'O sobrinho do conselheiro', texto: 'Um conselheiro influente indica o sobrinho para o marketing. O currículo cabe num guardanapo.', max: 1, cond: (e) => e.semana >= 3, opcoes: [
    { t: 'Contratar', ef: { semanal: { nome: 'Salário do sobrinho', valor: -1400, semanas: 12 } }, depois: { id: 'sobrinho', em: 4 } }, { t: 'Recusar', adiar: true, ef: {}, sorte: [{ p: 0.5, ef: { torcida: -0.02 }, texto: 'O conselheiro passou a dar entrevistas. Muitas.' }, { p: 0.5, ef: { moral: 2 }, texto: 'O conselheiro resmungou e esqueceu. O escritório agradeceu.' }] }] },
  { id: 'sobrinho', so: true, titulo: 'O sobrinho tem uma campanha', texto: 'Ele quer R$ 8 mil para um vídeo. O roteiro envolve o ônibus, um balão e o seu nome.', se: (e) => e.joga, opcoes: [
    { t: 'Aprovar', ef: { caixa: -8000 }, sorte: [{ p: 0.5, ef: { torcida: 0.06, publico: 1.3 }, texto: 'Funcionou. O rapaz é bom, e isso vai ser insuportável no próximo Natal.' }, { p: 0.5, ef: { torcida: -0.02, moral: -2 }, texto: 'Virou piada nacional. O balão ainda não foi encontrado.' }] }, { t: 'Engavetar', ef: {} }], ignorar: {} },
  { id: 'ligacao', preco: 'fixo', titulo: 'Uma ligação sem número', texto: 'A voz oferece dinheiro para o clube "facilitar" um resultado. Isso é crime.', max: 1, cond: (e) => e.semana >= 6, opcoes: [
    { t: 'Denunciar à polícia e à federação', ef: { caixa: -3000, torcida: 0.02, moral: 3 } }, { t: 'Desligar e não contar a ninguém', adiar: true, ef: {}, sorte: [{ p: 0.4, ef: { torcida: -0.05, moral: -5 }, texto: 'A investigação achou a ligação. Agora perguntam por que você se calou.' }, { p: 0.6, ef: {}, texto: 'Não ligaram mais.' }] }] },
  { id: 'escola', preco: 'medio', titulo: 'Projeto social no estádio', texto: 'A rede municipal quer usar o campo com duzentos alunos. Rende pouco dinheiro e muita simpatia.', cada: 8, opcoes: [
    { t: 'Bancar o projeto', ef: { caixa: -6000, torcida: 0.035 } }, { t: 'Ceder só o espaço', ef: { caixa: -1000, torcida: 0.015 } }, { t: 'Recusar', ef: { torcida: -0.01 } }], ignorar: { torcida: -0.01 } },
  { id: 'prefeitura', titulo: 'A prefeitura quer o estádio', texto: 'Torneio municipal, uma semana. Em ano de verba curta, convém ter amigos.', cada: 10, se: (e) => e.livre, opcoes: [
    { t: 'Ceder a semana toda', ef: { caixa: 5000, torcida: 0.03, gramado: -14 } }, { t: 'Ceder só o fim de semana', ef: { torcida: 0.012, gramado: -5 } }, { t: 'Recusar', ef: { torcida: -0.015 } }], ignorar: { torcida: -0.01 } },
  { id: 'peneira', preco: 'medio', titulo: 'Peneira aberta', texto: 'Trezentos inscritos. A chance de achar um titular é pequena, a de ganhar o bairro é grande.', cada: 12, opcoes: [
    { t: 'Estrutura completa', ef: { caixa: -13000, torcida: 0.02, vem: 1 } }, { t: 'Seleção reduzida', ef: { caixa: -4000, torcida: 0.01 } }, { t: 'Cancelar', ef: { torcida: -0.01 } }], ignorar: { torcida: -0.01 } },
  { id: 'faixa', preco: 'medio', titulo: 'Mosaico na arquibancada', texto: 'A torcida quer cobrir o setor inteiro neste jogo e pede ajuda com o material.', onde: 'casa', cada: 6, opcoes: [
    { t: 'Pagar o material', ef: { caixa: -7000, publico: 1.25, forca: 1, torcida: 0.01 } }, { t: 'Autorizar sem pagar', ef: { publico: 1.08 } }], ignorar: { torcida: -0.005 } },
  { id: 'cobranca', titulo: 'Protesto no portão', texto: 'Duas derrotas seguidas. A faixa tem o seu nome, escrito certo desta vez.', onde: 'casa', cond: (e) => e.forma.endsWith('DD'), cada: 4, opcoes: [
    { t: 'Descer e conversar', ef: { torcida: 0.015 } }, { t: 'Baixar o ingresso do próximo jogo em casa', ef: { caixa: -5000, publico: 1.3, torcida: 0.015 } }, { t: 'Sair pelos fundos', ef: { torcida: -0.03, moral: -2 } }], ignorar: { torcida: -0.025 } },
  { id: 'euforia', titulo: 'Duas vitórias seguidas', texto: 'A cidade já fala em {sonho}. Dentro do clube, a palavra está proibida.', cond: (e) => e.joga && e.forma.endsWith('VV'), cada: 5, opcoes: [
    { t: 'Treino aberto e festa', ef: { torcida: 0.03, energia: -5 } }, { t: 'Sessão de autógrafos na loja', ef: { caixa: 9000, torcida: 0.01, energia: -2 } }, { t: 'Fechar o treino', ef: { moral: 3, forca: 0.8 } }], ignorar: {} },

  // ---------- viagem ----------
  { id: 'onibus', preco: 'medio', titulo: 'O ônibus não passou na revisão', texto: 'A viagem é em dois dias, e o motor tem outra opinião.', onde: 'fora', cada: 8, opcoes: [
    { t: 'Fretar um executivo', ef: { caixa: -9000 } }, { t: 'Consertar o nosso', ef: { caixa: -4000, energia: -5 } }, { t: 'Dividir o ônibus da torcida', ef: { torcida: 0.01, energia: -11 } }], ignorar: { energia: -12 } },
  { id: 'hotel', preco: 'medio', titulo: 'Logística da viagem', texto: 'Viagem longa. Descanso custa, e falta de descanso também.', onde: 'fora', cada: 4, opcoes: [
    { t: 'Hotel com estrutura', ef: { caixa: -8000, energia: 6, moral: 2 } }, { t: 'Pousada simples', ef: { caixa: -3000 } }, { t: 'Bate e volta', ef: { energia: -9 } }], ignorar: { caixa: -3000 } },
  // ---------- Copa, conselho e técnico ----------
  { id: 'gigante', titulo: '{Orival} vem jogar na sua casa', texto: 'Copa do Brasil, jogo único. A procura por ingresso passou de quatro vezes a capacidade.', onde: 'casa', cond: (e) => e.gigante, cada: 2, opcoes: [
    { t: 'Cobrar preço de jogo grande', ef: { caixa: 26000, torcida: -0.01 } }, { t: 'Manter o preço', ef: { torcida: 0.03, forca: 0.8 } },
    { t: 'Vender o mando para um estádio maior', ef: { mando: true, caixa: 95000, torcida: -0.035, forca: -1.5 } }], ignorar: { torcida: -0.01 } },
  { id: 'sondagem', titulo: 'Sondaram {tec}', texto: 'Outro clube quer levar quem comanda o time. A conversa vazou, e ninguém sabe por onde.', cond: (e) => e.semana >= 6 && e.tecnicoFixo && e.forma.endsWith('V') && e.pos <= 8, cada: 12, max: 1, opcoes: [
    { t: 'Dar aumento de 25%', ef: { tecnico: { salario: 0.25 }, moral: 2 } },
    { t: 'Confiar no contrato', adiar: true, ef: {}, sorte: [{ p: 0.6, ef: { moral: -2 }, texto: 'Ficou. Mas agora toda entrevista começa com essa pergunta.' }, { p: 0.4, ef: { moral: -5, tecnico: { sai: true } }, texto: '{Outro} pagou a multa e levou. O auxiliar assume até você contratar alguém.' }] }] },
  { id: 'reuniao', titulo: 'Reunião extraordinária do conselho', texto: 'Doze conselheiros, um café e a palavra "transição" no convite.', cond: (e) => e.conselho < 38, cada: 5, opcoes: [
    { t: 'Levar um plano com números', ef: { conselho: 9, caixa: -5000 } }, { t: 'Prometer contratações', ef: { conselho: 14 }, depois: { id: 'promessa', em: 4 } },
    { t: 'Peitar a oposição', adiar: true, ef: {}, sorte: [{ p: 0.45, ef: { conselho: 16 }, texto: 'O discurso funcionou. Dois conselheiros mudaram de lado antes do café.' }, { p: 0.55, ef: { conselho: -9 }, texto: 'O discurso foi gravado. E editado.' }] }] },
  { id: 'promessa', so: true, titulo: 'O conselho cobra a promessa', texto: 'Você falou em contratações. Eles anotaram a data.', opcoes: [
    { t: 'Apresentar um pacote para o elenco', ef: { caixa: -22000, conselho: 6, moral: 4 } }, { t: 'Explicar que faltou dinheiro', ef: { conselho: -8 } }], ignorar: { conselho: -13 } },
  { id: 'base_joia', titulo: 'Um garoto chamou a atenção no treino', texto: 'O auxiliar garante que {j} está pronto para subir de nível. O auxiliar também garantiu isso no ano passado.', alvo: 'jovem', cada: 9, opcoes: [
    { t: 'Melhorar o contrato antes que alguém repare', ef: { alvo: { salario: 0.25, forca: 1 } } }, { t: 'Seguir o plano normal', ef: {} }], ignorar: {} },
];
export const porId = Object.fromEntries(ASSUNTOS.map((a) => [a.id, a]));
