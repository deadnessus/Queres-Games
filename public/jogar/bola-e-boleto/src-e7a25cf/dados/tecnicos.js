// Técnicos das Séries B, C e D e patrocinadores: inventados de propósito. Eles têm manias e fazem propostas, e isso não se põe na boca de gente de verdade.
// Os técnicos da Série A são reais e ficam em treinadores.js (decisão do dono, 28/12/2026). Quem junta as duas listas é motor/treinadores.js.

// ate: a divisão mais baixa em que aceita trabalhar. Um técnico só treina um clube de presidente por vez: quem contrata primeiro leva.
// antigo: existia antes dos técnicos reais. Não está mais no mercado, mas continua com quem já o tinha contratado.
export const TECNICOS = [
  { id: 'juca', nome: 'Juca Bronca', olho: 2, tatica: 6, motivacao: 5, base: 3, estilo: 'equilibrado', salario: 2200, ate: 'D', frase: 'Barato por um motivo: os titulares dele são vitalícios.' },
  { id: 'gogo', nome: 'Beto Gogó', olho: 3, tatica: 4, motivacao: 9, base: 5, estilo: 'ofensivo', salario: 2900, ate: 'D', frase: 'O grupo corre por ele. A escalação ele resolve no palpite.' },
  { id: 'retranca', nome: 'Nivaldo Tranca', olho: 5, tatica: 7, motivacao: 5, base: 2, estilo: 'retranqueiro', salario: 3400, ate: 'D', frase: 'Especialista em sofrer. Considera um a zero um exagero.' },
  { id: 'nena', nome: 'Nena da Base', olho: 6, tatica: 5, motivacao: 6, base: 10, estilo: 'ofensivo', salario: 4200, ate: 'D', frase: 'Revelou meio interior do estado. Prefere errar com um jovem.' },
  { id: 'capitao', nome: 'Capitão Rosa', olho: 6, tatica: 6, motivacao: 6, base: 5, estilo: 'retranqueiro', salario: 4600, ate: 'D', frase: 'Disciplina, linha baixa e nenhum sorriso. Rende fora de casa.' },
  { id: 'cida', nome: 'Cida Monteiro', f: true, olho: 7, tatica: 5, motivacao: 7, base: 7, estilo: 'ofensivo', salario: 5400, ate: 'D', frase: 'Bom ambiente, pressão alta e pouca paciência com zagueiro lento.' },
  { id: 'prancheta', nome: 'Evaldo Prancheta', olho: 8, tatica: 7, motivacao: 3, base: 5, estilo: 'equilibrado', salario: 5800, ate: 'D', frase: 'Lê o jogo como poucos. A preleção dura quarenta minutos.' },
  { id: 'toninho', nome: 'Toninho Várzea', olho: 5, tatica: 3, motivacao: 8, base: 6, estilo: 'equilibrado', salario: 2600, ate: 'D', frase: 'Conhece todo campo de terra do país. Desconhece planilha.' },
  { id: 'dalva', nome: 'Dalva Cronômetro', f: true, olho: 6, tatica: 7, motivacao: 4, base: 4, estilo: 'equilibrado', salario: 4100, ate: 'D', frase: 'Treino começa às oito. Às oito e um, o portão está trancado.' },
  { id: 'zeca', nome: 'Zeca Contra-Ataque', olho: 4, tatica: 6, motivacao: 7, base: 4, estilo: 'retranqueiro', salario: 3300, ate: 'D', frase: 'Entrega a bola de propósito. Às vezes, o jogo também.' },
  { id: 'ubiratan', nome: 'Ubiratan Pé-Quente', olho: 5, tatica: 5, motivacao: 7, base: 5, estilo: 'ofensivo', salario: 3700, ate: 'D', frase: 'Quatro acessos no currículo. Ninguém sabe explicar três deles.' },
  { id: 'glorinha', nome: 'Glorinha Peneira', f: true, olho: 7, tatica: 4, motivacao: 5, base: 9, estilo: 'equilibrado', salario: 4400, ate: 'D', frase: 'Garimpa jogador em torneio de bairro e acerta mais do que erra.' },
  { id: 'osvaldao', nome: 'Osvaldão Grito', olho: 4, tatica: 5, motivacao: 8, base: 3, estilo: 'ofensivo', salario: 3000, ate: 'D', frase: 'Ouvido do outro lado da avenida. O elenco também ouve.' },
  { id: 'lia', nome: 'Lia Sampaio', f: true, olho: 9, tatica: 6, motivacao: 5, base: 6, estilo: 'equilibrado', salario: 7200, ate: 'D', frase: 'Veio da análise de desempenho. Cara, metódica e quase sempre certa.' },
  { id: 'valter', nome: 'Valter Meio-Termo', olho: 6, tatica: 7, motivacao: 6, base: 5, estilo: 'equilibrado', salario: 7600, ate: 'C', frase: 'Nunca foi campeão, nunca foi rebaixado. O conselho adora.' },
  { id: 'marlene', nome: 'Marlene Linha Alta', f: true, olho: 7, tatica: 8, motivacao: 5, base: 6, estilo: 'ofensivo', salario: 10500, ate: 'C', frase: 'Marca no campo do adversário. O goleiro reza no nosso.' },
  { id: 'heitor', nome: 'Heitor Bola Parada', olho: 6, tatica: 8, motivacao: 6, base: 4, estilo: 'retranqueiro', salario: 9400, ate: 'C', frase: 'Metade dos gols sai de escanteio. A outra metade, de falta.' },
  { id: 'cassia', nome: 'Cássia Vestiário', f: true, olho: 7, tatica: 6, motivacao: 9, base: 6, estilo: 'equilibrado', salario: 11500, ate: 'C', frase: 'Grupo rachado vira família em duas semanas. Já o contrário, nunca se viu.' },
  { id: 'amadeu', nome: 'Amadeu Relatório', olho: 9, tatica: 7, motivacao: 4, base: 7, estilo: 'equilibrado', salario: 13000, ate: 'C', frase: 'Manda vinte páginas por semana. As primeiras duas são boas.' },
  { id: 'nestor', nome: 'Nestor Ataque Total', olho: 7, tatica: 7, motivacao: 8, base: 6, estilo: 'ofensivo', salario: 22000, ate: 'B', frase: 'Quatro a três é o placar favorito. Serve para os dois lados.' },
  { id: 'iracema', nome: 'Iracema Muralha', f: true, olho: 8, tatica: 9, motivacao: 6, base: 5, estilo: 'retranqueiro', salario: 26000, ate: 'B', frase: 'Sofreu onze gols em uma temporada. Ainda reclama de três.' },
  { id: 'saulo', nome: 'Saulo Projeto', olho: 8, tatica: 8, motivacao: 6, base: 9, estilo: 'equilibrado', salario: 30000, ate: 'B', frase: 'Pede três anos de contrato e entrega em dois. Pede tudo por escrito.' },
  { id: 'verena', antigo: true, nome: 'Verena Copeira', f: true, olho: 8, tatica: 8, motivacao: 9, base: 5, estilo: 'equilibrado', salario: 62000, ate: 'A', frase: 'Jogo grande é com ela. Jogo pequeno ela delega.' },
  { id: 'leopoldo', antigo: true, nome: 'Leopoldo Catedrático', olho: 9, tatica: 9, motivacao: 6, base: 6, estilo: 'equilibrado', salario: 78000, ate: 'A', frase: 'Escreveu o livro. Cita o livro. Assina o livro no intervalo.' },
  { id: 'aurora', antigo: true, nome: 'Aurora Vertigem', f: true, olho: 9, tatica: 9, motivacao: 8, base: 7, estilo: 'ofensivo', salario: 98000, ate: 'A', frase: 'Cobra caro, joga bonito e não atende antes das dez.' },
];
export const INTERINO = { id: 'interino', nome: 'O auxiliar da casa', olho: 4, tatica: 4, motivacao: 5, base: 5, estilo: 'equilibrado', salario: 1200, ate: 'D', frase: 'Assume enquanto você não contrata ninguém. Aceita café.' };

// tipo: fixo (seguro), vitoria (bônus por jogo ganho) ou acesso (aposta em subir; na Série A, em ficar entre os quatro primeiros).
export const PATROCINIOS = [
  { id: 'reboco', nome: 'Construtora Reboco', tipo: 'fixo', frase: 'Valor fixo, ganhe ou perca. Previsível, ao contrário das obras deles.' },
  { id: 'cimento', nome: 'Cimento Quase Seco', tipo: 'fixo', frase: 'Paga em dia e nunca pergunta o placar.' },
  { id: 'colchoes', nome: 'Colchões Sono Leve', tipo: 'fixo', frase: 'Contrato tranquilo. A marca combina com o segundo tempo.' },
  { id: 'funeraria', nome: 'Funerária Último Lance', tipo: 'vitoria', frase: 'Fixo menor e bônus por vitória. Eles preferem o time vivo.' },
  { id: 'pneus', nome: 'Pneus Meia-Vida', tipo: 'vitoria', frase: 'Só paga bem quando o time roda. Empate não conta.' },
  { id: 'parafuso', nome: 'Ferragens Parafuso Solto', tipo: 'vitoria', frase: 'Bônus por vitória, depositado na segunda-feira, em moedas.' },
  { id: 'frigorifico', nome: 'Frigorífico Boi Sério', tipo: 'acesso', frase: 'Quer a marca uma divisão acima. Se subir, paga muito. Se não subir, você se vira.' },
  { id: 'consorcio', nome: 'Consórcio Um Dia Sai', tipo: 'acesso', frase: 'Acredita em contemplação. Aposta tudo no fim da temporada.' },
  { id: 'mercado', nome: 'Supermercado Leve Três', tipo: 'acesso', frase: 'Leva três temporadas pelo preço de uma, desde que o time suba nesta.' },
];
