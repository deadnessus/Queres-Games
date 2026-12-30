// Banco de itens, armas, raridades e tabelas de saque.
import { RNG } from '../core/utils.js';

export const RARITY = [
  { name: 'Comum', mult: 1, mag: 0, color: '#c9c3b5' },
  { name: 'Incomum', mult: 1.12, mag: 0.1, color: '#5fd35f' },
  { name: 'Raro', mult: 1.25, mag: 0.2, color: '#4aa8ff' },
  { name: 'Épico', mult: 1.42, mag: 0.3, color: '#c070ff' },
  { name: 'Lendário', mult: 1.65, mag: 0.5, color: '#ffb02e' },
];

// Armas: dano por projétil, cadência em disparos/min, dispersão em graus.
export const WEAPONS = {
  pistola: { name: 'Pistola P9', slot: 'secondary', ammo: 'leve', mag: 12, dmg: 24, rpm: 330, auto: false, spread: 1.1, aimSpread: 0.35, recoil: 1.3, range: 80, shot: { c: 0xffd28a, w: 0.03, v: 360, len: 4, fl: 0.8 }, noise: 42, reload: 1.3, sound: 'pistol', model: 'pistol', value: 20, desc: 'Confiável e leve. Munição leve.' },
  silenciada: { name: 'Pistola S9 Silenciada', slot: 'secondary', ammo: 'leve', mag: 10, dmg: 22, rpm: 290, auto: false, spread: 1.0, aimSpread: 0.3, recoil: 1.1, range: 70, shot: { c: 0xb8d4ff, w: 0.016, v: 300, len: 2.5, fl: 0.25 }, noise: 7, reload: 1.4, sound: 'silenced', model: 'pistolS', value: 45, desc: 'Quase sem barulho: ideal para furtividade.' },
  smg: { name: 'Submetralhadora V-45', slot: 'primary', ammo: 'leve', mag: 30, dmg: 15, rpm: 820, auto: true, spread: 2.6, aimSpread: 1.2, recoil: 0.7, range: 60, shot: { c: 0xffe2a8, w: 0.024, v: 380, len: 3.5, fl: 0.75 }, noise: 48, reload: 1.8, sound: 'smg', model: 'smg', value: 55, desc: 'Cadência altíssima a curta distância.' },
  ar7: { name: 'Fuzil AR-7', slot: 'primary', ammo: 'fuzil', mag: 30, dmg: 27, rpm: 610, auto: true, spread: 1.6, aimSpread: 0.45, recoil: 1.1, range: 160, shot: { c: 0xffb45c, w: 0.045, v: 720, len: 9, fl: 1.15 }, noise: 60, reload: 2.1, sound: 'rifle', model: 'rifle', value: 80, desc: 'Fuzil de assalto equilibrado.' },
  espingarda: { name: 'Espingarda Calibre 12', slot: 'primary', ammo: 'cartucho', mag: 6, dmg: 15, pellets: 9, rpm: 75, auto: false, spread: 6.5, aimSpread: 4.5, recoil: 4, range: 30, shot: { c: 0xffe8b8, w: 0.014, v: 420, len: 2, fl: 1.7 }, noise: 70, reload: 2.6, sound: 'shotgun', model: 'shotgun', value: 70, desc: 'Devastadora de perto.' },
  sniper: { name: 'Rifle de Precisão Falcão', slot: 'primary', ammo: 'fuzil', mag: 5, dmg: 140, rpm: 48, auto: false, spread: 3.5, aimSpread: 0.03, recoil: 5, range: 400, shot: { c: 0xfff2d8, w: 0.075, v: 1150, len: 20, fl: 2 }, noise: 75, reload: 2.8, sound: 'sniper', model: 'sniper', scope: true, value: 120, desc: 'Luneta de 4x. Um tiro, uma baixa.' },
  rifle_plasma: { name: 'Rifle de Plasma Alienígena', slot: 'primary', ammo: 'plasma', mag: 36, dmg: 33, rpm: 420, auto: true, spread: 1.2, aimSpread: 0.5, recoil: 0.6, range: 150, noise: 35, reload: 2.0, sound: 'plasma', model: 'plasma', projectile: { speed: 95, color: 0x45f0c8, size: 0.25 }, value: 150, desc: 'Tecnologia inimiga. Disparos de energia rápidos.' },
  lancador: { name: 'Lança-granadas 40 mm', slot: 'primary', ammo: 'granada40', mag: 4, dmg: 170, rpm: 70, auto: false, spread: 1.0, aimSpread: 0.5, recoil: 3.5, range: 120, noise: 80, reload: 3.0, sound: 'launcher', model: 'launcher', projectile: { speed: 42, grav: 9.8, explode: 7, color: 0xffb060, size: 0.12 }, value: 140, desc: 'Granadas explosivas em arco. Ótima contra Colossos e geradores.' },
};

export const ITEMS = {
  // Munição
  leve: { name: 'Munição leve', type: 'ammo', icon: '▪', desc: 'Para pistolas e submetralhadora.', value: 0.4 },
  fuzil: { name: 'Munição de fuzil', type: 'ammo', icon: '▮', desc: 'Para fuzil AR-7 e rifle Falcão.', value: 0.6 },
  cartucho: { name: 'Cartuchos calibre 12', type: 'ammo', icon: '▬', desc: 'Para espingarda.', value: 0.8 },
  plasma: { name: 'Célula de plasma', type: 'ammo', icon: '◆', desc: 'Energia para armas alienígenas.', value: 1 },
  granada40: { name: 'Granada 40 mm', type: 'ammo', icon: '●', desc: 'Para o lança-granadas.', value: 6 },
  // Arremessáveis
  bolinha: { name: 'Bolinha de distração', type: 'throw', icon: '◉', stack: 12, value: 2, desc: 'Arremesse com [G]. Ela quica e apita, atraindo os aliens para longe de você.' },
  granada: { name: 'Granada de fragmentação', type: 'throw', icon: '✸', stack: 6, value: 10, desc: 'Arremesse com [H]. Explode após 2,5 s.' },
  pem: { name: 'Granada PEM', type: 'throw', icon: 'ϟ', stack: 4, value: 14, desc: 'Atordoa aliens e derruba escudos de energia por alguns segundos. Troque com [Q].' },
  // Cura
  mochila_tatica: { name: 'Kit de organização', type: 'pack', icon: '▦', slots: 32, value: 20, desc: 'Organiza melhor o equipamento: o seu inventário passa a ter 32 espaços.' },
  mochila_militar: { name: 'Kit de organização militar', type: 'pack', icon: '▦', slots: 40, value: 35, desc: 'Kit do exército: o seu inventário passa a ter 40 espaços.' },
  bandagem: { name: 'Bandagem', type: 'med', icon: '✚', heal: 25, time: 1.2, stack: 10, value: 4, desc: 'Recupera 25 de vida.' },
  kit: { name: 'Kit médico', type: 'med', icon: '✚', heal: 70, time: 2.3, stack: 5, value: 12, desc: 'Recupera 70 de vida.' },
  comida: { name: 'Comida enlatada', type: 'med', icon: '◍', heal: 12, time: 1.6, stack: 10, value: 3, desc: 'Recupera 12 de vida.' },
  peixe: { name: 'Peixe fresco', type: 'med', icon: '≈', heal: 20, time: 1.6, stack: 10, value: 4, desc: 'Pescado no mar. Recupera 20 de vida.' },
  peixe_grande: { name: 'Peixe grande', type: 'med', icon: '≋', heal: 45, time: 2.0, stack: 5, value: 9, desc: 'Um peixão! Recupera 45 de vida.' },
  agua: { name: 'Garrafa de água', type: 'med', icon: '◌', heal: 6, stamina: 1, time: 1.0, stack: 10, value: 2, desc: 'Recupera 6 de vida e todo o fôlego.' },
  reparo: { name: 'Kit de reparo de blindagem', type: 'repair', icon: '⚙', armor: 60, time: 2.5, stack: 5, value: 10, desc: 'Restaura 60 pontos de blindagem do colete.' },
  // Armaduras
  armadura_metal: { name: 'Armadura de metal', type: 'body', icon: '⛨', tint: [0.47, 0.53, 0.35], armor: 55, speed: -0.03, value: 30, desc: 'Armadura de combate da tropa de elite: placas de metal verde-oliva sobre traje escuro e capacete fechado. Blindagem 55. Pode ser melhorada.' },
  colete_leve: { name: 'Colete leve', type: 'body', icon: '⛨', tint: [0.74, 0.66, 0.5], armor: 40, value: 25, desc: 'Blindagem 40. Leve, com bolsos no peito e sem ombreiras.' },
  colete_tatico: { name: 'Colete tático', type: 'body', icon: '⛨', tint: [0.42, 0.47, 0.52], armor: 75, value: 55, desc: 'Blindagem 75. Ombreiras pequenas, porta-carregadores no peito e rádio nas costas.' },
  armadura_pesada: { name: 'Armadura pesada', type: 'body', icon: '⛨', tint: [0.36, 0.42, 0.3], armor: 120, speed: -0.07, value: 90, desc: 'Blindagem 120. Ombreiras enormes de três camadas, placa grossa no peito e gola blindada. Deixa você um pouco mais lento.' },
  armadura_branca: { name: 'Armadura branca', type: 'body', icon: '⛨', tint: [0.93, 0.93, 0.9], armor: 90, value: 70, desc: 'Blindagem 90. Placas brancas de uma unidade de resgate, ombreiras grandes e gola alta.' },
  armadura_noturna: { name: 'Armadura noturna', type: 'body', icon: '⛨', tint: [0.22, 0.23, 0.25], armor: 85, value: 65, desc: 'Blindagem 85. Placas pretas foscas e uma lanterna no peito (tecla da lanterna acende mais forte).' },
  armadura_deserto: { name: 'Armadura do deserto', type: 'body', icon: '⛨', tint: [0.95, 0.8, 0.56], armor: 80, value: 60, desc: 'Blindagem 80. Placas cor de areia, lenço no pescoço e bolsos na cintura.' },
  armadura_vermelha: { name: 'Armadura vermelha', type: 'body', icon: '⛨', tint: [0.9, 0.28, 0.22], armor: 95, value: 75, desc: 'Blindagem 95. Placas vermelhas da brigada de incêndio, ombreiras com espinhos e cilindros nas costas.' },
  armadura_sombra: { name: 'Armadura Sombra', type: 'body', icon: '⛨', tint: [0.27, 0.32, 0.41], armor: 170, value: 200, desc: 'Blindagem 170. Placas azul-aço, colete tático cheio de bolsos, rádio, lanterna no ombro e telas nos pulsos. Achada na nave escondida.' },
  exotraje: { name: 'Exotraje alienígena', type: 'body', icon: '⛨', tint: [0.45, 0.9, 0.85], armor: 150, regen: 2, value: 160, desc: 'Blindagem 150 que se regenera lentamente. Reator brilhante nas costas e anéis de luz nos braços.' },
  // calças: reduzem o dano (como o capacete) e cada uma tem cor e peças próprias
  calca_metal: { name: 'Calça de metal', type: 'legs', icon: '⛨', tint: [0.47, 0.53, 0.35], red: 0.06, value: 20, desc: 'Reduz 6% do dano. Placas verde-oliva nas coxas e joelhos, da tropa de elite.' },
  calca_leve: { name: 'Calça leve', type: 'legs', icon: '⛨', tint: [0.5, 0.45, 0.36], red: 0.04, speed: 0.03, value: 15, desc: 'Reduz 4% do dano e deixa você um pouco mais rápido. Bolsos nas coxas.' },
  calca_tatica: { name: 'Calça tática', type: 'legs', icon: '⛨', tint: [0.42, 0.47, 0.52], red: 0.09, value: 35, desc: 'Reduz 9% do dano. Joelheiras e porta-carregador na coxa.' },
  calca_pesada: { name: 'Calça pesada', type: 'legs', icon: '⛨', tint: [0.36, 0.42, 0.3], red: 0.13, speed: -0.04, value: 55, desc: 'Reduz 13% do dano. Placas grossas nas coxas, joelheiras grandes e caneleiras. Um pouco mais lenta.' },
  calca_branca: { name: 'Calça branca', type: 'legs', icon: '⛨', tint: [0.93, 0.93, 0.9], red: 0.1, value: 40, desc: 'Reduz 10% do dano. Branca, da unidade de resgate, com faixas refletoras.' },
  calca_noturna: { name: 'Calça noturna', type: 'legs', icon: '⛨', tint: [0.22, 0.23, 0.25], red: 0.09, value: 38, desc: 'Reduz 9% do dano. Preta e fosca, com joelheiras silenciosas.' },
  calca_deserto: { name: 'Calça do deserto', type: 'legs', icon: '⛨', tint: [0.95, 0.8, 0.56], red: 0.08, value: 34, desc: 'Reduz 8% do dano. Cor de areia, com bolsos grandes nas coxas.' },
  calca_vermelha: { name: 'Calça vermelha', type: 'legs', icon: '⛨', tint: [0.9, 0.28, 0.22], red: 0.11, value: 45, desc: 'Reduz 11% do dano. Vermelha da brigada de incêndio, joelheiras com espinhos.' },
  calca_sombra: { name: 'Calça Sombra', type: 'legs', icon: '⛨', tint: [0.27, 0.32, 0.41], red: 0.16, value: 140, desc: 'Reduz 16% do dano. Placas azul-aço, joelheiras, coldre e bolsos táticos. Achada na nave escondida.' },
  calca_alien: { name: 'Calça alienígena', type: 'legs', icon: '⛨', tint: [0.45, 0.9, 0.85], red: 0.15, value: 110, desc: 'Reduz 15% do dano. Anéis de luz alienígena nas pernas.' },
  capacete: { name: 'Capacete de combate', type: 'head', icon: '⛑', tint: [0.55, 0.62, 0.44], red: 0.08, value: 18, desc: 'Reduz 8% do dano. Protetores de ouvido e antena de rádio.' },
  capacete_branco: { name: 'Capacete branco', type: 'head', icon: '⛑', tint: [0.93, 0.93, 0.9], red: 0.12, value: 35, desc: 'Reduz 12% do dano. Capacete grande e arredondado, com crista.' },
  capacete_tatico: { name: 'Capacete tático', type: 'head', lamp: true, icon: '⛑', tint: [0.42, 0.45, 0.5], red: 0.14, value: 40, desc: 'Reduz 14% do dano. Tem lanterna do lado (acende mais forte).' },
  visor_noturno: { name: 'Capacete com visão noturna', type: 'head', icon: '⛑', tint: [0.24, 0.26, 0.27], red: 0.1, nv: true, value: 70, desc: 'Reduz 10% do dano e permite enxergar no escuro. Óculos de visão noturna na frente.' },
  capacete_sombra: { name: 'Capacete Sombra', type: 'head', icon: '⛑', tint: [0.27, 0.32, 0.41], red: 0.22, nv: true, value: 160, desc: 'Reduz 22% do dano e tem visão noturna. Câmera, lanterna e antena de rádio. Achado na nave escondida.' },
  capacete_alien: { name: 'Elmo alienígena', type: 'head', icon: '⛑', tint: [0.45, 0.9, 0.85], red: 0.2, nv: true, value: 130, desc: 'Reduz 20% do dano e tem visão noturna. Chifres com luz alienígena.' },
  // Segunda mão
  faca: { name: 'Faca de combate', type: 'offhand', icon: '🗡', value: 15, melee: { mult: 2, style: 'stab', cd: 0.9, reach: 0 }, desc: 'Golpes [F] causam o dobro de dano. Abates silenciosos são instantâneos.' },
  espada: { name: 'Espada de energia', type: 'offhand', icon: '⚔', value: 60, melee: { mult: 2.6, style: 'swing', cd: 1.05, reach: 0.5, knock: 1.2 }, desc: 'Aço escuro com um veio de energia azul que brilha à noite. Golpes [F] rápidos, fortes e de longe.' },
  pe_de_cabra: { name: 'Pé de cabra', type: 'offhand', icon: '⚒', value: 18, melee: { mult: 1.7, style: 'swing', cd: 1.1, reach: 0.3 }, desc: 'Ferramenta de ferro. Golpes [F] mais fortes e de mais longe. Fica na sua mão quando você guarda a arma.' },
  taco: { name: 'Taco de beisebol', type: 'offhand', icon: '⚾', value: 14, melee: { mult: 1.8, style: 'swing', cd: 1.15, reach: 0.4, knock: 1.6 }, desc: 'Taco de madeira com fita no cabo. Golpes [F] empurram o alien para longe.' },
  machado: { name: 'Machado de incêndio', type: 'offhand', icon: '🪓', value: 30, melee: { mult: 2.4, style: 'overhead', cd: 1.35, reach: 0.35 }, desc: 'Machado vermelho dos bombeiros. Golpes [F] muito fortes, mas mais lentos.' },
  marreta: { name: 'Marreta', type: 'offhand', icon: '🔨', value: 34, speed: -0.04, melee: { mult: 2.9, style: 'overhead', cd: 1.6, reach: 0.4, knock: 2.2 }, desc: 'Marreta pesada. Golpes [F] devastadores e lentos. O smash pulando com ela é o mais forte do jogo.' },
  lanterna: { name: 'Lanterna tática', type: 'offhand', icon: '☀', cd: 20, value: 20, desc: 'Luz muito mais forte. [T] dispara um clarão que atordoa aliens próximos.' },
  detector: { name: 'Detector de movimento', type: 'offhand', icon: '◎', cd: 25, value: 45, desc: 'Mostra aliens próximos no radar. [T] envia um pulso que os revela através das paredes.' },
  escudo: { name: 'Escudo balístico', type: 'offhand', icon: '▣', speed: -0.05, value: 50, desc: 'Bloqueia 50% do dano vindo da frente. Deixa você um pouco mais lento.' },
  adrenalina: { name: 'Injetor de adrenalina', type: 'offhand', icon: '⚕', cd: 60, value: 60, desc: '[T] por 8 s: mais velocidade e 40% menos dano recebido.' },
  // Troca
  eletronicos: { name: 'Peças eletrônicas', type: 'junk', icon: '⌁', stack: 20, value: 7, desc: 'Úteis para troca.' },
  bateria: { name: 'Bateria', type: 'junk', icon: '▯', stack: 20, value: 5, desc: 'Úteis para troca.' },
  cristal: { name: 'Cristal alienígena', type: 'junk', icon: '◇', stack: 20, value: 22, desc: 'Muito valioso para Seu Tonico.' },
  joia: { name: 'Relógio de ouro', type: 'junk', icon: '◷', stack: 10, value: 28, desc: 'Ainda vale alguma coisa.' },
  // Missão
  peca_radio: { name: 'Peça de rádio', type: 'quest', icon: '⌬', desc: 'Rafa precisa de três destas para consertar a torre.' },
  cartao: { name: 'Cartão do Coronel Barros', type: 'quest', icon: '▭', desc: 'Cartão de acesso ao Bunker 7.' },
  motor_fenix: { name: 'Motor de propulsão', type: 'quest', icon: '⚙', desc: 'O motor central que falta na nave Fênix.' },
  nav_fenix: { name: 'Computador de navegação', type: 'quest', icon: '⌘', desc: 'Guia a Fênix até a órbita. Os aliens o arrancaram da nave.' },
  celula_fenix: { name: 'Célula de combustível', type: 'quest', icon: '⚡', desc: 'Energia para a Fênix decolar até o espaço.' },
  ogiva: { name: 'Ogiva Ômega', type: 'quest', icon: '☢', desc: 'Bomba nuclear tática. Deve ser plantada no núcleo da nave-mãe.' },
  remedios: { name: 'Caixa de remédios', type: 'quest', icon: '✚', desc: 'Remédios para o Dr. Caio.' },
  diario: { name: 'Diário de bordo', type: 'quest', icon: '▤', desc: 'O diário do Zé, irmão do Seu Tonico.' },
  cofre: { name: 'Cofre selado', type: 'quest', icon: '▣', stack: 5, desc: 'Um cofre de naufrágio para o Rafa abrir.' },
  carga: { name: 'Carga de suprimentos', type: 'quest', icon: '▦', desc: 'Suprimentos perdidos do porto.' },
  carga_demolicao: { name: 'Carga de demolição', type: 'quest', icon: '✹', desc: 'Explosivo para os geradores do escudo. Segure [E] perto de um gerador para plantar.' },
  chave_arsenal: { name: 'Chave do arsenal', type: 'quest', icon: '⚷', desc: 'Abre o arsenal na ponte do navio Esperança.' },
  isca_som: { name: 'Isca de som', type: 'quest', icon: '◉', desc: 'Faz um barulhão. Ligue na ponta do píer do meio para tirar aliens do navio.' },
  mala_medica: { name: 'Mala médica', type: 'quest', icon: '✚', desc: 'Remédios para a enfermaria do navio Esperança.' },
  carga_vertice: { name: 'Carga de implosão', type: 'quest', icon: '✹', desc: 'O Guarda Otávio deu para você. Derruba um prédio da Vértice de uma vez só: plante no lugar marcado e saia correndo.' },
  sinalizador: { name: 'Sinalizador', type: 'quest', icon: '✦', desc: 'Chama o tiro de morteiro do Dante. Use no convés do navio, na luta contra o chefe.' },
  amostra: { name: 'Amostra de casulo', type: 'quest', icon: '⬮', desc: 'Restos de um casulo alienígena para o Bruno.' },
};

// Melhoria de armadura: cada nível +25% de blindagem
export const UPGRADE_COST = [{ sucata: 25, eletronicos: 1 }, { sucata: 45, eletronicos: 2 }, { sucata: 70, eletronicos: 3, cristal: 1 }];
export function armorMax(e) { const d = ITEMS[e?.id]; if (!d || !d.armor) return 0; return Math.round(d.armor * (1 + 0.25 * (e.u || 0)) * (e.r ? RARITY[e.r].mult : 1)); }

export function itemDef(id) { return WEAPONS[id] ? { ...WEAPONS[id], type: 'weapon', icon: '⌐' } : ITEMS[id]; }
export function itemName(e) { const d = itemDef(e.id); return d ? d.name : e.id; }
export function itemValue(e) {
  const d = itemDef(e.id); if (!d) return 0;
  const r = e.r ? RARITY[e.r].mult : 1;
  return Math.max(1, Math.round((d.value || 1) * r * r));
}
export function stackMax(id) { const d = itemDef(id); if (!d) return 1; if (d.type === 'weapon' || d.type === 'body' || d.type === 'head' || d.type === 'legs' || d.type === 'offhand') return 1; return d.stack || 99; }
export function magSize(e) { const w = WEAPONS[e.id]; return w ? Math.round(w.mag * (1 + RARITY[e.r || 0].mag)) : 0; }
export function weaponDmg(e) { const w = WEAPONS[e.id]; return w ? w.dmg * RARITY[e.r || 0].mult : 0; }

const RAR_BY_TIER = { 1: [[0, 68], [1, 26], [2, 6]], 2: [[0, 38], [1, 34], [2, 19], [3, 7], [4, 2]], 3: [[0, 12], [1, 28], [2, 32], [3, 19], [4, 9]] };
export function rollRarity(rng, tier) { return rng.weighted(RAR_BY_TIER[Math.min(3, Math.max(1, tier))]); }

// Tabelas de saque: [id, peso, min, max]
const T = {
  armario: [['mochila_tatica', 0.15], ['calca_leve', 0.35], ['calca_branca', 0.2], ['calca_deserto', 0.2], ['armadura_branca', 0.25], ['capacete_branco', 0.3], ['armadura_deserto', 0.2], ['comida', 3, 1, 2], ['agua', 3, 1, 2], ['bandagem', 3, 1, 2], ['colete_leve', 1], ['capacete', 1], ['joia', 1, 1, 1], ['bolinha', 2, 1, 3], ['leve', 2, 8, 20]],
  gaveta: [['bateria', 3, 1, 2], ['eletronicos', 2, 1, 2], ['bandagem', 2, 1, 1], ['leve', 3, 6, 18], ['bolinha', 3, 1, 3], ['pistola', 0.6], ['joia', 0.6, 1, 1]],
  arquivo: [['eletronicos', 3, 1, 2], ['bateria', 2, 1, 2], ['leve', 2, 6, 14], ['bolinha', 2, 1, 2], ['detector', 0.25]],
  geladeira: [['comida', 5, 1, 3], ['agua', 5, 1, 3]],
  caixa: [['machado', 0.25], ['eletronicos', 3, 1, 3], ['bateria', 2, 1, 2], ['leve', 3, 10, 24], ['cartucho', 1.5, 4, 8], ['bolinha', 2, 2, 4], ['granada', 0.8, 1, 1], ['comida', 2, 1, 2], ['reparo', 0.7, 1, 1]],
  caixa_militar: [['calca_tatica', 0.5], ['calca_noturna', 0.4], ['calca_pesada', 0.25], ['mochila_militar', 0.45], ['armadura_noturna', 0.5], ['armadura_deserto', 0.4], ['armadura_branca', 0.3], ['fuzil', 4, 20, 45], ['leve', 3, 20, 40], ['cartucho', 2, 6, 12], ['granada', 2.5, 1, 2], ['pem', 1, 1, 1], ['kit', 1.5, 1, 1], ['colete_tatico', 0.8], ['capacete_tatico', 0.8], ['smg', 0.8], ['ar7', 0.7], ['espingarda', 0.6], ['granada40', 0.6, 2, 4], ['reparo', 1, 1, 1]],
  armario_armas: [['pistola', 2], ['silenciada', 1.4], ['smg', 1.6], ['ar7', 1.6], ['espingarda', 1.3], ['sniper', 0.6], ['lancador', 0.4], ['leve', 3, 20, 40], ['fuzil', 3, 20, 40], ['cartucho', 2, 6, 12]],
  armario_medico: [['bandagem', 5, 1, 3], ['kit', 3, 1, 2], ['adrenalina', 0.4], ['agua', 1, 1, 2]],
  remedios: [['bandagem', 4, 2, 4], ['kit', 3, 1, 2]],
  ferramentas: [['espada', 0.5], ['reparo', 3, 1, 1], ['eletronicos', 3, 1, 3], ['bateria', 3, 1, 3], ['faca', 0.8], ['lanterna', 0.8], ['bolinha', 2, 1, 3], ['pe_de_cabra', 1.2], ['marreta', 0.6], ['machado', 0.6]],
  cofre: [['joia', 4, 1, 3], ['silenciada', 1], ['sniper', 0.6], ['detector', 0.8], ['adrenalina', 0.5], ['kit', 1.5, 1, 2]],
  mochila: [['taco', 0.25], ['calca_leve', 0.3], ['mochila_tatica', 0.5], ['mochila_militar', 0.12], ['comida', 2, 1, 2], ['agua', 2, 1, 2], ['bandagem', 2, 1, 2], ['leve', 2, 8, 20], ['bolinha', 2, 1, 3], ['bateria', 1, 1, 2], ['granada', 0.5, 1, 1], ['lanterna', 0.3]],
  corpo: [['leve', 3, 6, 18], ['bandagem', 2, 1, 2], ['comida', 1, 1, 1], ['joia', 0.6, 1, 1], ['pistola', 0.5], ['bolinha', 1.5, 1, 2]],
  corpo_soldado: [['calca_tatica', 0.35], ['calca_deserto', 0.25], ['mochila_tatica', 0.5], ['armadura_deserto', 0.3], ['armadura_noturna', 0.25], ['fuzil', 4, 15, 40], ['leve', 2, 12, 30], ['granada', 2, 1, 2], ['kit', 1, 1, 1], ['bandagem', 2, 1, 2], ['ar7', 0.6], ['smg', 0.6], ['capacete', 0.8], ['colete_leve', 0.6]],
  porta_malas: [['espada', 0.3], ['taco', 0.5], ['pe_de_cabra', 0.5], ['comida', 2, 1, 3], ['agua', 2, 1, 3], ['reparo', 1, 1, 1], ['eletronicos', 1.5, 1, 2], ['bateria', 2, 1, 3], ['ferramentas_x', 0], ['bolinha', 1.5, 1, 3], ['leve', 1, 10, 20], ['espingarda', 0.25]],
  entulho: [['nada', 6], ['eletronicos', 2, 1, 1], ['bateria', 1.5, 1, 1], ['bolinha', 1.5, 1, 2], ['leve', 1, 4, 10], ['comida', 1, 1, 1], ['pe_de_cabra', 0.35], ['taco', 0.3]],
  capsula: [['calca_alien', 0.5], ['plasma', 4, 20, 50], ['cristal', 4, 1, 3], ['rifle_plasma', 1.4], ['pem', 1.2, 1, 2], ['capacete_alien', 0.4], ['exotraje', 0.3], ['kit', 1, 1, 1]],
  suprimento: [['calca_vermelha', 0.35], ['calca_branca', 0.3], ['kit', 2, 1, 2], ['armadura_vermelha', 0.35], ['armadura_branca', 0.35], ['capacete_branco', 0.4], ['bandagem', 3, 2, 4], ['fuzil', 3, 20, 40], ['leve', 3, 20, 40], ['granada', 2, 1, 2], ['colete_tatico', 0.6], ['reparo', 1.5, 1, 1], ['agua', 2, 1, 3]],
};

// Itens fixos de contêineres especiais
const FIXED = {
  sombra_armadura: { items: [{ id: 'armadura_sombra' }, { id: 'capacete_sombra' }, { id: 'calca_sombra' }], sucata: 30 },
  inicio: { items: [{ id: 'pistola', r: 0, mag: 12 }, { id: 'leve', n: 48 }, { id: 'bolinha', n: 4 }, { id: 'bandagem', n: 2 }, { id: 'comida', n: 2 }, { id: 'espada' }, { id: 'faca' }, { id: 'pe_de_cabra' }], sucata: 5 },
  qg: { items: [{ id: 'smg', r: 1, mag: 33 }, { id: 'leve', n: 60 }, { id: 'granada', n: 2 }, { id: 'capacete' }, { id: 'machado' }, { id: 'espada' }], sucata: 10 },
  coronel: { items: [{ id: 'cartao' }, { id: 'silenciada', r: 2 }, { id: 'leve', n: 30 }, { id: 'kit', n: 1 }], sucata: 20 },
  ogiva: { items: [{ id: 'ogiva' }] },
  fenix1: { items: [{ id: 'motor_fenix' }, { id: 'kit', n: 1 }, { id: 'granada', n: 2 }] },
  fenix2: { items: [{ id: 'nav_fenix' }, { id: 'plasma', n: 30 }, { id: 'cristal', n: 2 }] },
  fenix3: { items: [{ id: 'celula_fenix' }, { id: 'fuzil', n: 60 }, { id: 'bandagem', n: 2 }] },
  remedios: { items: [{ id: 'remedios' }, { id: 'bandagem', n: 3 }, { id: 'kit', n: 1 }] },
  peca1: { items: [{ id: 'peca_radio' }, { id: 'leve', n: 24 }, { id: 'bandagem', n: 1 }] },
  peca2: { items: [{ id: 'peca_radio' }, { id: 'bateria', n: 3 }, { id: 'eletronicos', n: 2 }] },
  peca3: { items: [{ id: 'peca_radio' }, { id: 'ar7', r: 1, mag: 30 }, { id: 'fuzil', n: 30 }] },
  diario: { items: [{ id: 'diario' }, { id: 'peixe', n: 2 }, { id: 'cartucho', n: 12 }] },
  tesouro1: { items: [{ id: 'cofre' }, { id: 'joia', n: 1 }] }, tesouro2: { items: [{ id: 'cofre' }, { id: 'fuzil', n: 40 }] }, tesouro3: { items: [{ id: 'cofre' }, { id: 'cristal', n: 2 }] },
  carga1: { items: [{ id: 'carga' }, { id: 'kit', n: 1 }] }, carga2: { items: [{ id: 'carga' }, { id: 'granada', n: 2 }] }, carga3: { items: [{ id: 'carga' }, { id: 'reparo', n: 1 }] },
  bunker1: { items: [{ id: 'lancador', r: 2 }, { id: 'granada40', n: 8 }, { id: 'granada', n: 3 }, { id: 'pem', n: 2 }] },
  bunker2: { items: [{ id: 'ar7', r: 3 }, { id: 'fuzil', n: 90 }, { id: 'armadura_pesada', r: 2 }, { id: 'kit', n: 2 }] },
};

// Armaduras extras: chance de vir uma peça (capacete, peitoral ou calça) em quase todo lugar que dá para revistar
const ARMOR_POOL = [
  ['colete_leve', 'capacete', 'calca_leve', 'calca_metal', 'armadura_branca', 'capacete_branco', 'calca_branca', 'armadura_deserto', 'calca_deserto'],
  ['colete_tatico', 'capacete_tatico', 'calca_tatica', 'armadura_noturna', 'calca_noturna', 'armadura_vermelha', 'calca_vermelha'],
  ['armadura_pesada', 'calca_pesada', 'visor_noturno'],
];
const ARMOR_CHANCE = { armario: 0.45, caixa_militar: 0.7, suprimento: 0.7, mochila: 0.35, cofre: 0.35, porta_malas: 0.25, caixa: 0.25, corpo: 0.3, gaveta: 0.12, ferramentas: 0.15, arquivo: 0.08, armario_armas: 0.3, entulho: 0.06 };
function rollArmor(rng, tier) { const pool = ARMOR_POOL.slice(0, Math.min(3, Math.max(1, tier))).flat(); const id = pool[rng.int(0, pool.length - 1)]; return { id, r: rollRarity(rng, tier), n: 1 }; }
export function rollLoot(c, seed) {
  if (FIXED[c.id]) { const f = FIXED[c.id]; return { items: f.items.map((e) => ({ ...e, n: e.n || 1, mag: e.mag ?? (WEAPONS[e.id] ? magSize({ id: e.id, r: e.r || 0 }) : undefined), r: e.r ?? (WEAPONS[e.id] || ['body', 'head', 'offhand'].includes(ITEMS[e.id]?.type) ? 0 : undefined) })), sucata: f.sucata || 0 }; }
  const rng = new RNG(seed);
  let table = T[c.type] || T.caixa;
  if (c.type === 'corpo' && c.soldier) table = T.corpo_soldado;
  if (c.type === 'carga' || c.type === 'coronel' || c.type === 'ogiva') table = T.suprimento;
  const tier = c.tier || 1;
  const n = c.type === 'entulho' ? rng.int(0, 2) : rng.int(1, 2) + (tier >= 2 ? rng.int(0, 1) : 0) + (tier >= 3 ? 1 : 0);
  const items = [];
  const entries = table.filter((e) => e[1] > 0).map((e) => [e, e[1]]);
  for (let k = 0; k < n; k++) {
    const e = rng.weighted(entries); let id = e[0]; if (id === 'nada') continue;
    const isW = !!WEAPONS[id];
    if (isW) { const r = rollRarity(rng, tier); items.push({ id, r, mag: magSize({ id, r }), n: 1 }); continue; }
    const d = ITEMS[id]; if (!d) continue;
    if (['body', 'head', 'legs', 'offhand'].includes(d.type)) { items.push({ id, r: rollRarity(rng, tier), n: 1 }); continue; }
    const cnt = e[2] ? rng.int(e[2], e[3]) : 1;
    const mult = d.type === 'ammo' ? (1 + (tier - 1) * 0.35) : 1;
    const ex = items.find((x) => x.id === id && !WEAPONS[x.id]);
    if (ex) ex.n += Math.round(cnt * mult); else items.push({ id, n: Math.max(1, Math.round(cnt * mult)) });
  }
  const ac = c.type === 'corpo' && c.soldier ? 0.6 : ARMOR_CHANCE[c.type] || 0;
  if (ac && rng.chance(ac)) items.push(rollArmor(rng, tier));
  const sucata = c.type === 'entulho' ? (rng.chance(0.4) ? rng.int(1, 4) : 0) : rng.chance(0.65) ? rng.int(2, 8) * tier : 0;
  return { items, sucata };
}
// Itens soltos no chão (chance menor e coisas pequenas)
export function rollGroundItem(seed, tier) {
  const rng = new RNG(seed);
  if (!rng.chance(0.55)) return null;
  if (rng.chance(0.1)) return rollArmor(rng, tier || 1); // às vezes uma peça de armadura largada no chão
  const id = rng.weighted([['leve', 4], ['bandagem', 3], ['bolinha', 3], ['comida', 2], ['bateria', 2], ['fuzil', 1.5], ['cartucho', 1], ['granada', 0.6], ['cristal', 0.4 * tier]]);
  const n = ITEMS[id].type === 'ammo' ? rng.int(6, 16) : 1;
  return { id, n };
}
// Saque dos aliens abatidos
export function rollAlienDrop(species, rng) {
  const out = [];
  if (species === 'robo' || species === 'drone' || species === 'tita') { if (rng.chance(0.6)) out.push({ id: rng.pick(['fuzil', 'leve', 'cartucho']), n: rng.int(10, 22) }); if (rng.chance(0.4)) out.push({ id: 'eletronicos', n: rng.int(1, 2) }); if (rng.chance(0.3)) out.push({ id: rng.pick(['kit', 'bandagem', 'granada']), n: 1 }); return out; }
  if (rng.chance(species === 'colosso' || species === 'ceifador' ? 1 : 0.35)) out.push({ id: 'cristal', n: species === 'colosso' || species === 'ceifador' ? rng.int(2, 4) : 1 });
  if (species === 'sentinela' && rng.chance(0.45)) out.push({ id: 'plasma', n: rng.int(8, 20) });
  if (species === 'sentinela' && rng.chance(0.06)) { const r = rollRarity(rng, 2); out.push({ id: 'rifle_plasma', r, mag: magSize({ id: 'rifle_plasma', r }), n: 1 }); }
  if (species === 'vigia' && rng.chance(0.5)) out.push({ id: 'eletronicos', n: rng.int(1, 3) });
  if (rng.chance(species === 'colosso' || species === 'ceifador' ? 0.45 : 0.1)) out.push(rollArmor(rng, species === 'colosso' || species === 'ceifador' ? 3 : 2)); // aliens às vezes deixam armadura
  return out;
}
