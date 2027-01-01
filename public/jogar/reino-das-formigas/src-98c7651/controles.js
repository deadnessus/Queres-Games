// Teclado, mouse, toque na tela e controle de PlayStation 4, PlayStation 5 e Xbox.
const TECLAS = { KeyE: 'acao', Enter: 'acao', KeyQ: 'mandar', KeyR: 'chamar', Space: 'correr', KeyF: 'painel', KeyM: 'mochila', KeyC: 'reino', KeyT: 'toca', KeyG: 'construir', KeyH: 'cavar', Digit1: 'investida', Digit2: 'recuar', Digit3: 'gritar', Numpad1: 'investida', Numpad2: 'recuar', Numpad3: 'gritar', KeyN: 'nivel', KeyV: 'cameraFora', KeyB: 'outraCamera', Escape: 'pausa', KeyP: 'pausa' };
const NAVEGA = { ArrowUp: 'cima', ArrowDown: 'baixo', ArrowLeft: 'esq', ArrowRight: 'dir', KeyW: 'cima', KeyS: 'baixo', KeyA: 'esq', KeyD: 'dir', Enter: 'ok', Space: 'ok', KeyE: 'ok', Escape: 'fecha' };
//             0 A/✕    1 B/○      2 X/□     3 Y/△     4 L1            5 R1     6 L2 7 R2 8 Select      9 Start  10 L3 11 R3        12 cima   13 baixo     14 esq         15 dir
const BOTOES = ['acao', 'correr', 'mandar', 'chamar', 'outraCamera', 'painel', null, null, 'nivel', 'pausa', 'toca', 'centro', 'reino', 'cameraFora', 'mochila', 'construir'];
const BNAV = ['ok', 'fecha', null, null, 'abaEsq', 'abaDir', null, null, null, 'fecha', null, null, 'cima', 'baixo', 'esq', 'dir'];
const BLUTA = { 14: 'investida', 15: 'recuar', 12: 'gritar' }; // durante uma luta, as setas do controle dão as ordens da batalha
const DESENHO = {
  teclado: { investida: '1', recuar: '2', gritar: '3', nivel: 'N', cavar: 'H', acao: 'E', mandar: 'Q', chamar: 'R', correr: 'Espaço', painel: 'F', mochila: 'M', construir: 'G', reino: 'C', cameraFora: 'V', outraCamera: 'B', pausa: 'Esc' },
  ps: { investida: '←', recuar: '→', gritar: '↑', acao: '✕', mandar: '□', chamar: '△', correr: '○', painel: 'R1', mochila: '←', construir: '→', reino: '↑', cameraFora: '↓', outraCamera: 'L1', pausa: 'Options' },
  xbox: { investida: '←', recuar: '→', gritar: '↑', acao: 'A', mandar: 'X', chamar: 'Y', correr: 'B', painel: 'RB', mochila: '←', construir: '→', reino: '↑', cameraFora: '↓', outraCamera: 'LB', pausa: '☰' },
};
export class Controles {
  constructor(tela, avisa) {
    this.avisa = avisa; this.menu = false; this.mov = [0, 0]; this.olha = [0, 0]; this.zoom = 0; this.segura = {}; this.teclas = new Set(); this.tipo = matchMedia('(pointer: coarse)').matches ? 'toque' : 'teclado'; this.antes = []; this.rep = 0; this.arrasto = [0, 0]; this.giro = [0, 0]; this.rato = null; this.pega = null; this.dedos = new Map(); this.jx = this.jy = 0;
    addEventListener('keydown', e => { if (e.target.matches?.('input')) return; const n = this.menu ? NAVEGA[e.code] : TECLAS[e.code]; this.usa('teclado'); if (this.menu) { if (n) { e.preventDefault(); if (!e.repeat || ['cima', 'baixo', 'esq', 'dir'].includes(n)) avisa(n); } return; } this.teclas.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); if (n && !e.repeat) { if (n === 'acao') { this.segura.acao = true; document.activeElement?.blur?.(); e.preventDefault(); } avisa(n); } });
    addEventListener('keyup', e => { this.teclas.delete(e.code); if (TECLAS[e.code] === 'acao') this.segura.acao = false; }); addEventListener('blur', () => this.solta());
    tela.addEventListener('contextmenu', e => e.preventDefault());
    tela.addEventListener('pointerdown', e => { this.usa(e.pointerType === 'touch' ? 'toque' : 'teclado'); try { tela.setPointerCapture(e.pointerId); } catch { /* sem captura */ } this.dedos.set(e.pointerId, { t: performance.now(), so: this.dedos.size === 0, gira: e.button === 2, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); });
    tela.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { this.rato = [e.clientX, e.clientY]; this.usa('teclado'); } const d = this.dedos.get(e.pointerId); if (!d) return; const l = [...this.dedos.values()]; if (l.length >= 2) { const o = l.find(q => q !== d), a = Math.hypot(d.x - o.x, d.y - o.y), b = Math.hypot(e.clientX - o.x, e.clientY - o.y); this.zoom -= (b - a) * .012; } else { const a = d.gira ? this.giro : this.arrasto; a[0] += e.clientX - d.x; a[1] += e.clientY - d.y; } d.x = e.clientX; d.y = e.clientY; });
    for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, e => { const d = this.dedos.get(e.pointerId); this.dedos.delete(e.pointerId); if (d && n === 'pointerup' && d.so && !d.gira && !this.menu && performance.now() - d.t < 400 && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 9) avisa('clicou', [e.clientX, e.clientY]); }); tela.addEventListener('wheel', e => { e.preventDefault(); this.zoom += Math.sign(e.deltaY) * .55; }, { passive: false });
    addEventListener('gamepadconnected', e => { this.usa(this.marca(e.gamepad)); avisa('controleLigado', e.gamepad.id); }); addEventListener('gamepaddisconnected', () => { this.usa(matchMedia('(pointer: coarse)').matches ? 'toque' : 'teclado'); avisa('controleDesligado'); });
  }
  solta() { this.teclas.clear(); this.segura = {}; this.jx = this.jy = 0; this.dedos.clear(); }
  // alavanca na tela do celular
  alavanca(base, pino) { let id = null; const mexe = e => { const r = base.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } this.jx = x; this.jy = y; pino.style.transform = `translate(${x * R * .6}px,${y * R * .6}px)`; }; const fim = e => { if (e.pointerId !== id) return; id = null; this.jx = this.jy = 0; pino.style.transform = ''; };
    base.addEventListener('pointerdown', e => { id = e.pointerId; base.setPointerCapture(id); this.usa('toque'); mexe(e); }); base.addEventListener('pointermove', e => e.pointerId === id && mexe(e)); base.addEventListener('pointerup', fim); base.addEventListener('pointercancel', fim); }
  marca(g) { return /054c|sony|dualsense|dualshock|playstation|ps[345]|^wireless controller/i.test(g.id) ? 'ps' : 'xbox'; }
  usa(t) { if (this.tipo !== t) { this.tipo = t; document.body.dataset.controle = t; this.avisa('trocouControle'); } }
  tecla(n) { return DESENHO[this.tipo]?.[n] || ''; }
  treme(forca = .4, ms = 120) { if (this.semTremer || !['ps', 'xbox'].includes(this.tipo)) return; const g = this.pad(); g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: forca * .5, weakMagnitude: forca }).catch(() => {}); }
  pad() { try { return [...(navigator.getGamepads?.() || [])].find(g => g && g.connected && g.buttons.length >= 10); } catch { return null; } }
  quadro(dt) {
    const T = this.teclas, t = (...k) => k.some(q => T.has(q)) ? 1 : 0; let x = this.jx, y = this.jy, ox = 0, oy = 0, z = 0; if (!this.menu) { x += t('KeyD', 'ArrowRight') - t('KeyA', 'ArrowLeft'); y += t('KeyS', 'ArrowDown') - t('KeyW', 'ArrowUp'); ox = t('KeyX') - t('KeyZ'); z = t('Minus', 'NumpadSubtract') - t('Equal', 'NumpadAdd'); }
    const g = this.pad(); if (g) { const m = v => (Math.abs(v) < .17 ? 0 : (v - Math.sign(v) * .17) / .83), a = g.axes.map(m), b = g.buttons.map(q => q.pressed || q.value > .5); if (a.some(v => v) || b.some(v => v)) this.usa(this.marca(g));
      if (!this.menu) { x += a[0] || 0; y += a[1] || 0; ox += a[2] || 0; oy = a[3] || 0; z += (g.buttons[6]?.value || 0) - (g.buttons[7]?.value || 0); } this.segura.pad = !this.menu && b[0];
      b.forEach((v, i) => { if (v && !this.antes[i]) { const n = (!this.menu && this.luta && BLUTA[i]) || (this.menu ? BNAV : BOTOES)[i]; if (n) this.avisa(n); } });
      if (this.menu) { const d = Math.abs(a[0]) > Math.abs(a[1]) ? (a[0] > .4 ? 'dir' : a[0] < -.4 ? 'esq' : null) : (a[1] > .4 ? 'baixo' : a[1] < -.4 ? 'cima' : null), s = [12, 13, 14, 15].find(i => b[i]), q = d || (s && BNAV[s]); this.rolar = a[3] || 0; if (q !== this.dirAnt) { this.dirAnt = q; this.rep = .38; if (d) this.avisa(d); } else if (q && (this.rep -= dt) < 0) { this.rep = .13; this.avisa(q); } } this.antes = b; } else this.segura.pad = false;
    const d = Math.hypot(x, y); this.mov = d > 1 ? [x / d, y / d] : [x, y]; this.olha = [ox, oy]; this.zoom += z * dt * 3.2;
  }
  gastaArrasto() { const a = this.arrasto; this.arrasto = [0, 0]; return a; }
  gastaGiro() { const a = this.giro; this.giro = [0, 0]; return a; }
  gastaZoom() { const z = this.zoom; this.zoom = 0; return z; }
  get segurando() { return !this.menu && (this.segura.acao || this.segura.pad || this.segura.botao); }
}
