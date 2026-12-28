// Jeito de cada armadura: segunda cor, cor do traje de tecido, cor das listras, camuflagem e quanto a tinta está gasta.
// zones = quais pedaços do soldado usam a segunda cor.
const ZN = { ombro: 1, antebraco: 2, barras: 3, botas: 4, canela: 5, gola: 6, topo: 7, maos: 8, costas: 9 };
const z = (...n) => n.reduce((a, k) => a | (1 << (ZN[k] - 1)), 0);
const NONE = { t2: [0.33, 0.35, 0.32], accent: [0.5, 0.12, 0.1], suit: [1, 0.98, 0.92], wear: 1, zones: z('barras', 'botas', 'maos') };
const LOOK = {
  // aço verde-oliva da tropa de elite, ferragens cor de chumbo e listras laranja
  armadura_metal: { t2: [0.3, 0.31, 0.29], accent: [0.86, 0.42, 0.1], suit: [1, 0.96, 0.85], wear: 1.1, zones: z('barras', 'ombro', 'maos', 'gola'), visor: [0.05, 0.028, 0.004] },
  colete_leve: { t2: [0.4, 0.31, 0.22], accent: [0.82, 0.76, 0.62], suit: [1.5, 1.25, 0.9], wear: 0.8, camo: 1, c1: [0.5, 0.42, 0.3], c2: [0.33, 0.31, 0.2], zones: z('barras', 'ombro', 'antebraco', 'maos') },
  colete_tatico: { t2: [0.2, 0.22, 0.25], accent: [0.16, 0.5, 0.82], suit: [0.8, 0.88, 1], wear: 0.6, camo: 2, c1: [0.27, 0.31, 0.36], c2: [0.16, 0.18, 0.21], zones: z('barras', 'antebraco', 'maos', 'gola') },
  armadura_pesada: { t2: [0.2, 0.21, 0.19], accent: [0.93, 0.68, 0.08], suit: [0.75, 0.78, 0.68], wear: 1.3, zones: z('barras', 'antebraco', 'maos', 'costas', 'gola'), visor: [0.06, 0.036, 0.002] },
  armadura_branca: { t2: [0.42, 0.47, 0.52], accent: [0.82, 0.08, 0.07], suit: [0.7, 0.82, 1.05], wear: 0.55, zones: z('barras', 'antebraco', 'maos'), visor: [0.01, 0.045, 0.07] },
  armadura_noturna: { t2: [0.1, 0.105, 0.115], accent: [0.05, 0.62, 0.58], suit: [0.55, 0.58, 0.65], wear: 0.35, camo: 3, zones: z('ombro', 'maos', 'gola'), visor: [0.0, 0.07, 0.055] },
  armadura_deserto: { t2: [0.52, 0.38, 0.24], accent: [0.22, 0.3, 0.2], suit: [2.1, 1.7, 1.2], wear: 1.1, camo: 1, c1: [0.7, 0.54, 0.35], c2: [0.45, 0.35, 0.24], zones: z('barras', 'antebraco', 'maos') },
  armadura_vermelha: { t2: [0.15, 0.15, 0.16], accent: [1, 0.84, 0.16], suit: [0.8, 0.78, 0.75], wear: 1, zones: z('barras', 'antebraco', 'maos', 'gola'), visor: [0.07, 0.03, 0.0] },
  armadura_sombra: { t2: [0.16, 0.18, 0.22], accent: [0.84, 0.42, 0.12], suit: [0.75, 0.78, 0.7], wear: 0.9, zones: z('barras', 'maos', 'gola'), visor: [0.0, 0.04, 0.07] },
  exotraje: { t2: [0.36, 0.2, 0.58], accent: [0.42, 1, 0.93], suit: [0.5, 0.42, 0.75], wear: 0.12, camo: 4, c1: [0.4, 0.95, 0.9], c2: [0.45, 0.25, 0.85], zones: z('barras', 'antebraco', 'maos', 'gola'), visor: [0.01, 0.12, 0.1] },
};
const LEG = { metal: 'armadura_metal', leve: 'colete_leve', tatica: 'colete_tatico', pesada: 'armadura_pesada', branca: 'armadura_branca', noturna: 'armadura_noturna', deserto: 'armadura_deserto', vermelha: 'armadura_vermelha', sombra: 'armadura_sombra', alien: 'exotraje' };
const HEADS = { capacete: 'armadura_metal', capacete_branco: 'armadura_branca', capacete_tatico: 'colete_tatico', visor_noturno: 'armadura_noturna', capacete_sombra: 'armadura_sombra', capacete_alien: 'exotraje' };
const cache = new Map();
export function armorLook(id) {
  if (!id) return NONE; if (LOOK[id]) return LOOK[id]; if (cache.has(id)) return cache.get(id);
  let b = NONE; if (HEADS[id]) b = { ...LOOK[HEADS[id]], zones: z('topo') }; else if (id.startsWith('calca_') && LEG[id.slice(6)]) b = { ...LOOK[LEG[id.slice(6)]], zones: z('botas', 'canela') };
  cache.set(id, b); return b;
}
