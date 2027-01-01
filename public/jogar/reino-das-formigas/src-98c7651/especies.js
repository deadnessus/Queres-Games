// As espécies de formiga. A cada dois níveis o reino inteiro (a rainha também) vira outra espécie, com outro corpo
// e um dom só dela. Começa na formiga comum e, na última, fica para sempre.
// V: a aparência. cor/claro/aneis/perna/pelo são as cores; abd2/abdC, as cores do abdômen; cab, abd, per, ant e pin
// multiplicam o tamanho de cabeça, abdômen, pernas, antenas e mandíbulas de cada tipo de formiga.
export const ESPECIES = [
  { k: 'comum', nome: 'Formiga-comum', plural: 'Formigas-comuns', texto: 'A formiguinha de jardim. É com ela que tudo começa.', dom: 'Faz um pouco de tudo', b: {} },
  { k: 'ruiva', nome: 'Formiga-ruiva', plural: 'Formigas-ruivas', texto: 'Peito vermelho e barriga preta. Mora nas matas e é muito corajosa.', dom: 'Luta 10% melhor', b: { forca: 1.1 },
    V: { cor: '#6a2812', claro: '#9c4826', aneis: '#8a6a58', perna: '#5a2012', pelo: '#c98a5a', abd2: '#16100e', abdC: '#3a2a24' } },
  { k: 'alada', nome: 'Formiga-alada', plural: 'Formigas-aladas', texto: 'Nasce com quatro asas transparentes. A partir dela, o seu reino sabe voar!', dom: 'Voa! Chega a lugares altos', b: { veloz: 1.1 }, voa: true,
    V: { cor: '#2a1c16', claro: '#5a4032', aneis: '#8d7460', perna: '#4a2c1c', pelo: '#a88a6a', cab: .94, abd: 1.1, olho: 1.5, asas: 1.45 } },
  { k: 'sauva', nome: 'Saúva', plural: 'Saúvas', texto: 'A cortadora de folhas. Tem espinhos nas costas e cabeça forte.', dom: 'Carrega 20% mais', b: { carga: 1.2 },
    V: { cor: '#6e3416', claro: '#a8602e', aneis: '#b98a62', perna: '#5c2c14', pelo: '#d09a64', cab: 1.16, abd: .9, per: 1.08, pin: 1.35, espinhos: 1, fosca: 1 } },
  { k: 'tecela', nome: 'Formiga-tecelã', plural: 'Formigas-tecelãs', texto: 'Verde como as folhas que ela costura. Magrinha e de pernas compridas.', dom: 'Constrói e cava 20% mais rápido', b: { cavar: 1.2 },
    V: { cor: '#4d5a1e', claro: '#93a044', aneis: '#c8cf8a', perna: '#a5873a', pelo: '#e0dca0', abd2: '#4a7a30', abdC: '#9cc860', cab: .96, abd: .88, per: 1.2, ant: 1.2 } },
  { k: 'mel', nome: 'Pote-de-mel', plural: 'Potes-de-mel', texto: 'Guarda mel na barriga, que fica redonda e dourada como uma uva.', dom: 'O reino gasta 20% menos comida e água', b: { fome: 1.25 },
    V: { cor: '#6b4016', claro: '#b0782c', aneis: '#f0cc74', perna: '#74491c', pelo: '#e8c880', barriga: 1 } },
  { k: 'fogo', nome: 'Formiga-de-fogo', plural: 'Formigas-de-fogo', texto: 'Laranja, brilhante e brava. Tem um ferrão que arde.', dom: 'Luta 25% melhor', b: { forca: 1.25 },
    V: { cor: '#8a300c', claro: '#cc6a24', aneis: '#f0a850', perna: '#a8420e', pelo: '#f0b060', abd2: '#3a0f06', abdC: '#a83a10', cab: 1.06, abd: .96, ferrao: 1, lisa: 1 } },
  { k: 'prata', nome: 'Formiga-prateada', plural: 'Formigas-prateadas', texto: 'Vive no deserto. Os pelinhos de prata espelham o sol e ela corre como ninguém.', dom: 'Anda 30% mais rápido', b: { veloz: 1.3 },
    V: { cor: '#5a6068', claro: '#aeb6be', aneis: '#dfe4e8', perna: '#3c4046', pelo: '#f2f6fa', cab: .96, abd: .94, per: 1.3, peludo: 2.1 } },
  { k: 'tartaruga', nome: 'Formiga-tartaruga', plural: 'Formigas-tartarugas', texto: 'Cabeça redonda e chata como um escudo. Fecha a porta da toca com ela.', dom: 'Aguenta 35% mais golpes', b: { casca: 1.35 },
    V: { cor: '#2a2624', claro: '#6a5a4c', aneis: '#d8c088', perna: '#221c1a', pelo: '#c8b890', cab: 1.02, abd: 1.02, per: .9, ant: .62, escudo: 1, pintas: '#e0c27a', fosca: 1 } },
  { k: 'armadilha', nome: 'Mandíbula-armadilha', plural: 'Mandíbulas-armadilha', texto: 'As mandíbulas compridas fecham num estalo: é a mordida mais rápida do mundo.', dom: 'Luta 35% melhor', b: { forca: 1.35 },
    V: { cor: '#4a1a10', claro: '#8c3c20', aneis: '#b08058', perna: '#7a4420', pelo: '#c89060', cab: 1.14, abd: .96, per: 1.16, estalo: 1, lisa: 1 } },
  { k: 'correicao', nome: 'Formiga-de-correição', plural: 'Formigas-de-correição', texto: 'Marcha em fila pela mata. Quase não enxerga, mas nunca se perde.', dom: 'Luta 20% melhor e anda 20% mais rápido', b: { forca: 1.2, veloz: 1.2 },
    V: { cor: '#1a0f0c', claro: '#4a2c20', aneis: '#6a4a38', perna: '#241410', pelo: '#9a7450', corCab: '#8a4a1e', cabC: '#d89a50', cab: 1.16, abd: 1.02, per: 1.22, pin: 1.7, olho: .5 } },
  { k: 'tucandeira', nome: 'Tucandeira', plural: 'Tucandeiras', texto: 'Uma das maiores formigas do mundo. Mora ao pé das árvores gigantes.', dom: 'Luta 40% melhor e aguenta 20% mais', b: { forca: 1.4, casca: 1.2 },
    V: { cor: '#22100a', claro: '#6a3218', aneis: '#e0a040', perna: '#1e120e', pelo: '#d09a50', cab: 1.1, abd: 1.16, per: 1.18, pin: 1.35, gp: 1.25, espinhos: .8, ferrao: 1.3, peludo: 1.5, tam: 1.08 } },
  { k: 'espinhenta', nome: 'Espinhenta-dourada', plural: 'Espinhentas-douradas', texto: 'Coberta de pelinhos de ouro, com espinhos em gancho para se defender.', dom: 'Carrega 35% mais e aguenta 30% mais', b: { carga: 1.35, casca: 1.3 },
    V: { cor: '#5e430f', claro: '#b98a24', aneis: '#f0d078', perna: '#241a10', pelo: '#ffd560', cab: 1.02, abd: 1.08, per: 1.14, espinhos: 1.9, peludo: 2.1 } },
  { k: 'dinoponera', nome: 'Dinoponera', plural: 'Dinoponeras', texto: 'A gigante escura das matas do Brasil. O chão treme quando ela passa.', dom: 'Luta 50% melhor e aguenta 40% mais', b: { forca: 1.5, casca: 1.4 },
    V: { cor: '#050609', claro: '#1c2230', aneis: '#2c3040', perna: '#07080b', pelo: '#b08a58', cab: 1.16, abd: 1.2, per: 1.2, pin: 1.7, gp: 1.35, ferrao: 1.5, lisa: 1, tam: 1.16 } },
  { k: 'imperial', nome: 'Formiga-imperial', plural: 'Formigas-imperiais', texto: 'A lenda dos formigueiros: casca azul que muda de cor, asas enormes e ouro na cabeça. Esta é para sempre!', dom: 'Voa e é 50% melhor em tudo', b: { forca: 1.5, veloz: 1.4, carga: 1.5, cavar: 1.5, casca: 1.5, choca: 1.5, fome: 1.5 }, voa: true,
    V: { cor: '#0c2a52', claro: '#2a7aa8', aneis: '#e8c060', perna: '#12203c', pelo: '#f0cc70', abd2: '#1c1650', abdC: '#6a3aa8', corCab: '#0c3a5a', cabC: '#2aa89a', cab: 1.1, abd: 1.12, per: 1.16, ant: 1.15, pin: 1.3, olho: 1.3, asas: 1.9, coroa: 1, lisa: 1, tam: 1.12 } },
];
ESPECIES.forEach((E, i) => { E.nv = i * 2 + 1; E.i = i; });
export const especieDe = nv => ESPECIES[Math.max(0, Math.min(ESPECIES.length - 1, (nv - 1) >> 1))];
// o nível em que o reino aprende a voar (e não esquece mais)
export const NIVEL_VOAR = ESPECIES.find(E => E.voa).nv;
// junta o corpo do tipo (soldado, babá...) com a cara da espécie
export function veste(v, E, mix) {
  const q = E.V; if (!q) return v; const t = (a, b, k = .2) => mix(a, b, k), m = (k, d = 1) => v[k] * (q[k] ?? d), cor = t(q.cor, v.cor), claro = t(q.claro, v.claro);
  return { ...v, cor, claro, aneis: t(q.aneis, v.aneis), perna: t(q.perna, v.perna), pelo: q.pelo, cab: m('cab'), abd: m('abd'), per: Math.min(1.5, m('per')), ant: m('ant'), pin: m('pin'),
    abd2: q.abd2 ? t(q.abd2, v.cor, .14) : cor, abdC: q.abdC ? t(q.abdC, v.claro, .14) : claro, corCab: q.corCab ? t(q.corCab, v.cor, .14) : cor, cabC: q.cabC ? t(q.cabC, v.claro, .14) : claro, gp: (v.gp || 1) * (q.gp || 1), peludo: Math.max(v.peludo || 1, q.peludo || 1), olho: v.olho || q.olho ? (v.olho || 1) * (q.olho || 1) : 0,
    asas: q.asas, espinhos: q.espinhos, ferrao: q.ferrao, escudo: v.porta ? 0 : q.escudo, pintas: q.pintas, estalo: q.estalo, barriga: v.pote ? 0 : q.barriga, coroa: q.coroa };
}
