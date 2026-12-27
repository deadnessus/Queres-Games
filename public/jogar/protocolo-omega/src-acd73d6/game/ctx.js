// Contexto global compartilhado entre os sistemas do jogo.
export const G = {
  state: 'loading', // loading | menu | intro | play | panel | dialogue | paused | dead | victory | cutscene
  diff: 1, seed: 1337,
  settings: { quality: -1, sens: 1, touchSens: 1, fov: 72, vol: 0.8, music: 0.5, invert: false, dyn: true, touch: 'auto' },
  time: 0, // segundos jogados nesta partida
  stats: { kills: 0, shots: 0, hits: 0, containers: 0, takedowns: 0, deaths: 0 },
  flags: {},
  noises: [], noiseLog: [],
  inShip: false,
};

export const DIFF = [
  { name: 'Recruta', dmgTaken: 0.6, alienHp: 0.8, detect: 0.75, alienDmg: 0.7 },
  { name: 'Soldado', dmgTaken: 1, alienHp: 1, detect: 1, alienDmg: 1 },
  { name: 'Elite', dmgTaken: 1.4, alienHp: 1.25, detect: 1.3, alienDmg: 1.25 },
];

// Evento de barulho: os aliens próximos podem ouvir.
export function noise(x, y, z, r, kind = 'geral', src = null) {
  const n = { x, y, z, r, kind, src, t: G.time }; G.noises.push(n);
  G.noiseLog.push(n); if (G.noiseLog.length > 48) G.noiseLog.shift(); // o HUD usa para mostrar o seu barulho
}

// Notificações simples usadas por vários sistemas (o HUD substitui estas funções).
export const Bus = {
  notify: (txt, cls) => {}, // eslint-disable-line no-unused-vars
  radio: (who, txt, dur) => {}, // eslint-disable-line no-unused-vars
  banner: (title, sub) => {}, // eslint-disable-line no-unused-vars
  hint: (txt, dur) => {}, // eslint-disable-line no-unused-vars
  toast: (txt) => {}, // eslint-disable-line no-unused-vars
  hitmarker: (kill) => {}, // eslint-disable-line no-unused-vars
  dmgNum: (pos, n, crit) => {}, // eslint-disable-line no-unused-vars
  event: (type, data) => {}, // eslint-disable-line no-unused-vars
};
