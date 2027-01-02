// Os números que mandam no jogo, num lugar só. Dinheiro em reais do jogo (não são valores do futebol real).
// VERSAO: aumente quando mudar o que o mundo guarda ou o que cada presidente recebe. As carreiras antigas passam por migrar.js, e quem está com uma liga aberta é avisado para recarregar.
export const VERSAO = 16, ANO0 = 2012, SEMANAS = 20, AGENDA = 6, AGENDA_DE_PREPARO = 12;
// Preparação: a última semana do ano e a primeira do ano seguinte. É quando o presidente monta o time, e a agenda é maior.
export const preparo = (semana) => semana === 1 || semana === SEMANAS, agendaDa = (semana) => (preparo(semana) ? AGENDA_DE_PREPARO : AGENDA);
export const DIVS = ['A', 'B', 'C', 'D'], ACIMA = { D: 'C', C: 'B', B: 'A', A: null }, ABAIXO = { A: 'B', B: 'C', C: 'D', D: null };
// Como no Brasileiro de 2012: 20 clubes na A, na B e na C e 40 na D, que tem dois grupos. Todo mundo joga 19 rodadas, em turno único; a semana 20 é do mata-mata do acesso.
export const LIGAS = ['A', 'B', 'C', 'D1', 'D2'], VAGAS = 20, RODADAS = VAGAS - 1;

// Força média dos 11 titulares em cada divisão e o teto de quem aceita jogar nela.
export const NIVEL = { A: 74, B: 64, C: 55, D: 48 }, TETO = { A: 99, B: 74, C: 65, D: 57 };

// Copa do Brasil no meio da semana, com os 100 clubes. A Série A e os 8 mais fortes da B entram na 2ª fase.
export const COPA_SEMANAS = [2, 4, 7, 9, 12, 15, 18];
export const COPA_FASES = ['1ª fase', '2ª fase', '3ª fase', 'Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'];
export const COPA_PREMIO = [40000, 90000, 180000, 380000, 800000, 1300000, 2000000], COPA_TITULO = 4000000;
// Quem fica com os ingressos, como nos regulamentos da CBF: no Brasileiro, tudo é do mandante. Na Copa, em jogo único, 60% do mandante e 40% do visitante (docs/DADOS.md). Os bares são sempre do dono da casa.
export const RENDA_DO_VISITANTE = 0.4;
export const rodadaDa = (semana) => (semana <= RODADAS ? semana : 0); // 0 na semana do mata-mata
export const faseDaCopa = (semana) => COPA_SEMANAS.indexOf(semana); // -1 quando não há Copa

// k: quanto custam os assuntos da mesa e o tamanho dos empréstimos em cada divisão (a Série C vale 1). minimo: lugares que a divisão exige; o que faltar é arquibancada alugada.
// camisa: preço comum da camisa do ano. O que muda com as obras (lugares, manutenção, consumo a mais) está em dados/estrutura.js.
export const ECON = {
  D: { cota: 470000, k: 0.7, ingresso: 18, consumo: 4, minimo: 2000, camisa: 60, escritorio: 3600, viagem: 5000, falencia: -200000, patrocinio: 0.6, acesso: 200000, campeao: 120000 },
  C: { cota: 870000, k: 1, ingresso: 22, consumo: 5, minimo: 4000, camisa: 75, escritorio: 5200, viagem: 7000, falencia: -320000, patrocinio: 1, acesso: 450000, campeao: 250000 },
  B: { cota: 2800000, k: 2.4, ingresso: 30, consumo: 7, minimo: 7000, camisa: 105, escritorio: 15000, viagem: 14000, falencia: -900000, patrocinio: 2.8, acesso: 1500000, campeao: 700000 },
  A: { cota: 9100000, k: 7, ingresso: 45, consumo: 10, minimo: 12000, camisa: 160, escritorio: 42000, viagem: 22000, falencia: -3000000, patrocinio: 8, acesso: 0, campeao: 4500000 },
};
// Torcida comum em cada divisão. Crescer fica mais difícil perto do triplo disso (financas.js, mexerTorcida).
export const TORCIDA_ESPERADA = { D: 5500, C: 8500, B: 17000, A: 36000 };
export const CAIXA_INICIAL = 370000, TORCIDA_INICIAL = 5500;
export const IDA = 0.3; // parte da torcida que vai a um jogo comum, com o ingresso no preço de referência

// O clube fora do campo (estrutura.js, obras.js, base.js, marca.js)
export const ALUGUEL_DO_LUGAR = 4;    // por semana, cada lugar de arquibancada alugada para chegar ao mínimo da divisão
export const ARQUIBANCADA_COMUM = { D: 0, C: 1, B: 3, A: 5 }; // o nível de quem não é presidente: serve só para o desenho e para as carreiras antigas
export const FECHADO_NA_OBRA = 0.25;  // parte da arquibancada que fica fechada enquanto ela está em obra
export const ENTRADA_DA_OBRA = 0.4;   // quanto se paga ao assinar; o resto sai em parcelas, uma por semana de obra
export const FERIAS_DA_OBRA = 4;      // semanas que uma obra anda entre uma temporada e outra
export const MARCA = { D: 20, C: 35, B: 50, A: 65 }; // marca normal de um clube em cada divisão
export const MEIO_DO_ANO = 10;        // a semana em que a base recebe garotos no meio da temporada
export const VENDA_DE_CAMISA = 0.12;  // parte da torcida que compra a camisa do ano, com tudo no normal

// Elenco e mercado
export const ELENCO_MAX = 34, ELENCO_MIN = 18, ANUNCIOS_MAX = 4, EMPRESTADOS_MAX = 5;
export const ENTRE_PRESIDENTES = [0.5, 2.5];   // preço entre dois presidentes: de metade a duas vezes e meia o valor de mercado
// Sem estas duas regras, contratar quem está sem clube e revender na semana seguinte rendia mais do que todo o resto do jogo (medido com um presidente-robô que só faz isso).
export const LUVAS = 0.5;                      // quanto pede quem está sem clube, em partes do que ele passa a valer com o contrato novo
export const ANO_DE_CLUBE = SEMANAS;           // semanas até o clube poder vender ou emprestar quem acabou de chegar
export const FALTAS_PARA_NAO_ESPERAR = 3;      // depois de tantas semanas seguidas sem aparecer, a liga não espera mais a pessoa

// O corpo do jogador (corpo.js). Energia vai de 20 a 100: quem joga gasta GASTO, e a cada semana volta VOLTA mais uma parte (PUXA) do que falta.
export const GASTO = [13, 19], VOLTA = 5, PUXA = 0.25;
export const LESAO_NO_JOGO = 0.017, LESAO_NO_TREINO = 0.0035; // chance por jogador, descansado e sem comissão
export const IMPREVISTO = 0.36; // chance de um imprevisto por semana, para cada presidente (dados/imprevistos.js)
export const DESPEDIDA = 12; // a semana em que os veteranos avisam que vão parar no fim do ano
// A comissão técnica dos clubes da máquina, em média, por divisão. As mesmas contas valem para a comissão de um presidente (comissao.js).
const maquina = (cura, evita, recaida, volta, energia, folego) => ({ cura, sequela: recaida, evita, recaida, volta, energia, folego, gol: 0, penal: 0, jovem: 0, luva: 0, forca: 0 });
export const COMISSAO_DA_MAQUINA = { A: maquina(0.3, 0.25, 0.5, 14, 4.5, 2), B: maquina(0.22, 0.18, 0.35, 10, 3.5, 1.5), C: maquina(0.14, 0.1, 0.2, 6, 2.5, 1), D: maquina(0.07, 0.05, 0.1, 3, 1.5, 0.5) };

// Pontos de força a mais de todo clube da máquina: é o botão da dificuldade de cada divisão (medido com tools/simular.mjs). Na D e na C é menor porque lá o dinheiro é curto, e as luvas e o ano de clube pesam mais.
export const FIRMEZA = { D: 1.2, C: 1.2, B: 1.6, A: 1.6 };

// Presidentes: quem assume no meio do caminho só pega clube da metade de baixo da tabela.
export const ENTRADA_POSICAO = 9;
export const agora = (m) => (m.temporada - ANO0) * SEMANAS + m.semana;
