// Controles de PS4 (DualShock 4), PS5 (DualSense) e Xbox: os botões ficam nos mesmos lugares e só mudam de nome. Reconhece o controle, lê botões e analógicos em uma ordem só e troca as teclas das dicas pelos símbolos dele.
export const B = { X: 0, O: 1, Q: 2, T: 3, L1: 4, R1: 5, L2: 6, R2: 7, SHARE: 8, OPT: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15, PS: 16, PAD: 17 };

// valem os controles de PS4, PS5 e Xbox: pelo número de fábrica (Sony 054c, Microsoft 045e) ou pelo nome que o navegador dá para eles
const OUTRO = /nintendo|switch|joy-?con|pro controller|stadia|8bitdo/i;
export function padModel(id = '') { // 4 = PS4 (DualShock 4), 5 = PS5 (DualSense e DualSense Edge), 'xbox' (360, One, Series e os que imitam ele no Windows), 0 = outro controle
  const c = (n) => new RegExp('(^|[^0-9a-f])0?' + n + '([^0-9a-f]|$)', 'i').test(id), sony = c('54c');
  if (sony && (c('ce6') || c('df2'))) return 5;
  if (sony && (c('5c4') || c('9cc') || c('ba0'))) return 4;
  if (c('45e') || /xbox|x-?input/i.test(id)) return 'xbox';
  if (OUTRO.test(id) || (sony && /product/i.test(id))) return 0;
  if (/dualsense|ps5|playstation ?5/i.test(id)) return 5;
  return /dualshock ?4|ps4|playstation ?4/i.test(id) || /^\s*(sony[^(]*)?wireless controller/i.test(id) ? 4 : 0;
}

const DEAD = 0.13;
// zona morta redonda: o boneco não anda sozinho com o analógico parado, e o movimento começa do zero
function stick(x, y, curve) { const m = Math.hypot(x, y); if (m < DEAD) return { x: 0, y: 0 }; const k = Math.pow(Math.min(1, (m - DEAD) / (0.97 - DEAD)), curve) / m; return { x: x * k, y: y * k }; }
const RAW_LINUX = [0, 1, 3, 2, 4, 5, 6, 7, 8, 9, 16, 10, 11];
// Xbox sem arrumar (Linux): os gatilhos são eixos que vão de -1 a 1
const RAW_XBOX = [0, 1, 2, 3, 4, 5, 8, 9, 16, 10, 11], trig = (v) => (v === undefined || v === 0 ? 0 : (v + 1) / 2);
export function readPad(gp, model) {
  const a = gp.axes, on = (b) => !!b && (b.pressed || b.value > 0.4), val = (b) => (b ? b.value || (b.pressed ? 1 : 0) : 0), b = new Array(18).fill(false);
  let rx = a[2] || 0, ry = a[3] || 0, l2, r2;
  if (gp.mapping === 'standard') { for (let i = 0; i < 18; i++) b[i] = on(gp.buttons[i]); l2 = val(gp.buttons[6]); r2 = val(gp.buttons[7]); }
  else if (model === 'xbox') {
    RAW_XBOX.forEach((to, i) => { b[to] = on(gp.buttons[i]); }); l2 = trig(a[2]); r2 = trig(a[5]); b[B.L2] = l2 > 0.4; b[B.R2] = r2 > 0.4; rx = a[3]; ry = a[4];
    b[B.LEFT] = a[6] < -0.5; b[B.RIGHT] = a[6] > 0.5; b[B.UP] = a[7] < -0.5; b[B.DOWN] = a[7] > 0.5;
  } else if (a.length === 8) { // navegador que entrega o controle sem arrumar (Linux)
    RAW_LINUX.forEach((to, i) => { b[to] = on(gp.buttons[i]); }); l2 = val(gp.buttons[6]); r2 = val(gp.buttons[7]); rx = a[3]; ry = a[4];
    b[B.LEFT] = a[6] < -0.5; b[B.RIGHT] = a[6] > 0.5; b[B.UP] = a[7] < -0.5; b[B.DOWN] = a[7] > 0.5;
  } else { // Windows e Mac sem arrumar: as setas vêm num eixo só
    const T = [B.Q, B.X, B.O, B.T, B.L1, B.R1, B.L2, B.R2, B.SHARE, B.OPT, B.L3, B.R3, B.PS, B.PAD]; T.forEach((to, i) => { b[to] = on(gp.buttons[i]); });
    l2 = val(gp.buttons[6]); r2 = val(gp.buttons[7]); if (a.length >= 6) ry = a[5];
    const h = a[9]; if (h !== undefined && h <= 1.01 && h >= -1.01 && a.length >= 10) { const d = Math.round((h + 1) * 3.5); b[B.UP] = d === 7 || d <= 1; b[B.RIGHT] = d >= 1 && d <= 3; b[B.DOWN] = d >= 3 && d <= 5; b[B.LEFT] = d >= 5; }
  }
  return { move: stick(a[0] || 0, a[1] || 0, 1), look: stick(rx || 0, ry || 0, 1.7), b, l2: l2 < 0.06 ? 0 : l2, r2: r2 < 0.06 ? 0 : r2 };
}

// ---------- símbolos nas dicas ----------
const K = { E: '□', W: 'analógico ↑', S: 'analógico ↓', 'ESPAÇO': '✕', F: 'R1', G: '←', H: '→', Q: 'segure →', T: 'segure ↓', X: '↓', Z: '○', B: 'L1', V: 'segure ↑', R: '□', L: '↑', M: 'touchpad', SHIFT: 'L3', Y: 'segure ←', 'BOTÃO ESQUERDO': 'R2', 'BOTÃO DIREITO': 'L2', CLIQUE: 'R2', ESC: 'Options', 1: '', 2: '' };
// o mesmo botão tem outro nome em cada controle: os textos do jogo usam os do PS4 e aqui viram os do seu controle
const XBOX = { '✕': 'A', '○': 'B', '□': 'X', '△': 'Y', L1: 'LB', R1: 'RB', L2: 'LT', R2: 'RT', L3: 'LS', R3: 'RS', Share: 'View', Options: 'Menu', touchpad: 'View' };
export const sym = (t, model) => (model === 'xbox' ? t.replace(/✕|○|□|△|\b[LR][123]\b|\b(?:Share|Options|touchpad)\b/g, (k) => XBOX[k]) : model === 5 ? t.replace(/\bShare\b/g, 'Create') : t);
export const padName = (model) => (model === 'xbox' ? 'Xbox' : 'PS' + model);
export function padText(txt, ctx, model) {
  return String(txt).replace(/ ?\[([^\]]{1,16})\]/g, (all, k) => { k = k.toUpperCase(); const g = k === 'TAB' || k === 'J' ? 'Share' : k === 'C' ? (ctx === 'hang' || ctx === 'swim' ? '○' : 'R3') : K[k]; return g === undefined ? all : g === '' ? '' : (all[0] === ' ' ? ' ' : '') + '[' + sym(g, model) + ']'; })
    .replace('W A S D', 'o analógico esquerdo').replace('mouse vira', 'analógico direito vira').replace(/Clique/g, 'Aperte ' + sym('✕', model));
}
