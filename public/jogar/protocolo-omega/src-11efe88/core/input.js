// Entrada: teclado, mouse (com pointer lock ou arrastar), toque (joystick virtual) e controle de PS4, PS5 ou Xbox.
import { B, padModel, readPad, padText, sym } from './ps4.js';
const BINDS = {
  forward: ['KeyW'], back: ['KeyS'], left: ['KeyA'], right: ['KeyD'],
  sprint: ['ShiftLeft', 'ShiftRight'], crouch: ['KeyC', 'ControlLeft'], jump: ['Space'],
  interact: ['KeyE'], melee: ['KeyF'], ball: ['KeyG'], grenade: ['KeyH'], cycleThrow: ['KeyQ'], reload: ['KeyR'],
  w1: ['Digit1'], w2: ['Digit2'], heal: ['KeyX'], light: ['KeyL'], gadget: ['KeyT'], camera: ['KeyV'],
  inventory: ['Tab', 'KeyI'], map: ['KeyM'], journal: ['KeyJ'], pause: ['Escape', 'KeyP'],
  lookL: ['ArrowLeft'], lookR: ['ArrowRight'], lookU: ['ArrowUp'], lookD: ['ArrowDown'],
  n1: ['Digit1', 'Numpad1'], n2: ['Digit2', 'Numpad2'], n3: ['Digit3', 'Numpad3'], n4: ['Digit4', 'Numpad4'], n5: ['Digit5', 'Numpad5'],
  confirm: ['Enter', 'NumpadEnter'],
  dodge: ['KeyZ', 'AltLeft'], block: ['KeyB'], w3: ['Digit3'], enter: ['KeyE'],
};
const CODE2ACT = {};
for (const [a, codes] of Object.entries(BINDS)) for (const c of codes) (CODE2ACT[c] ||= []).push(a);

// Controle (nomes do PS4; no PS5 e no Xbox os botões ficam no mesmo lugar): um botão = uma ação. As setas fazem uma coisa ao tocar e outra ao segurar.
const PS4_BTN = { [B.X]: 'jump', [B.Q]: 'interact', [B.T]: 'swap', [B.L1]: 'block', [B.R1]: 'melee', [B.L2]: 'aim', [B.R2]: 'fire', [B.SHARE]: 'inventory', [B.OPT]: 'pause', [B.R3]: 'crouch', [B.PAD]: 'map' };
const PS4_TAP = { [B.UP]: ['light', 'camera'], [B.LEFT]: ['ball', 'signals'], [B.RIGHT]: ['grenade', 'cycleThrow'], [B.DOWN]: ['heal', 'gadget'] };
const HOLD_MS = 350;

export const Input = {
  keys: new Set(),
  pressedSet: new Set(),
  mouse: { fire: false, aim: false },
  mdx: 0, mdy: 0, tdx: 0, tdy: 0, wheel: 0,
  locked: false, lockFailed: false, wantLock: false,
  touchMode: false,
  joy: { x: 0, y: 0, id: null, ox: 0, oy: 0 },
  lookTouch: null, fireTouch: null,
  touchHeld: {}, aimToggle: false,
  // controle de PS4, PS5 ou Xbox (padModel diz qual)
  padModel: 4,
  gpHeld: {}, gpMove: { x: 0, y: 0 }, gpLook: { x: 0, y: 0 }, hasGamepad: false, padOn: false, pad: null, padEdge: [], padPrev: [], padBlk: [], padT: [], padRun: false, padGone: false,
  padSens: 1, padVib: true, padSlow: 1, ctx: 'walk', hasTarget: false, onPad: null, // ctx e hasTarget: o que o soldado está fazendo (main.js avisa a cada quadro)
  onLockChange: null,
  canvas: null,

  init(canvas) {
    this.canvas = canvas;
    const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    this.setTouchMode(isTouch);

    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      if (['Tab', 'Space', 'AltLeft', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.setPad(false);
      this.keys.add(e.code);
      const acts = CODE2ACT[e.code];
      if (acts) for (const a of acts) this.pressedSet.add(a);
      if (this.touchMode && !this._forcedTouch) this.setTouchMode(false);
    });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); });
    addEventListener('blur', () => { this.keys.clear(); this.mouse.fire = this.mouse.aim = false; this.touchHeld = {}; });

    for (const ev of ['mousedown', 'touchstart']) addEventListener(ev, () => this.setPad(false), { capture: true, passive: true });
    canvas.addEventListener('mousedown', (e) => {
      if (this.touchMode && !this._forcedTouch) this.setTouchMode(false);
      if (e.button === 0) { this.mouse.fire = true; this.pressedSet.add('fire'); }
      if (e.button === 2) { this.mouse.aim = true; this.pressedSet.add('aim'); }
      this.dragging = true;
    });
    addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.fire = false;
      if (e.button === 2) this.mouse.aim = false;
      this.dragging = false;
    });
    addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('mousemove', (e) => {
      if (this.locked || (this.lockFailed && this.dragging)) { this.mdx += e.movementX || 0; this.mdy += e.movementY || 0; }
    });
    canvas.addEventListener('wheel', (e) => { this.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });

    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === canvas;
      if (this.onLockChange) this.onLockChange(this.locked);
    });
    document.addEventListener('pointerlockerror', () => { this.lockFailed = true; });

    this._initTouch();
  },

  setTouchMode(on, forced = false) {
    this.touchMode = on;
    if (forced) this._forcedTouch = on;
    document.body.classList.toggle('touch', on);
  },

  requestLock() {
    if (this.touchMode || this.padOn) return; // com o controle não precisa prender o mouse
    this.wantLock = true;
    try {
      const p = this.canvas.requestPointerLock({ unadjustedMovement: false });
      if (p && p.catch) p.catch(() => { this.lockFailed = true; });
    } catch (e) { this.lockFailed = true; }
  },
  exitLock() {
    this.wantLock = false;
    if (document.pointerLockElement) document.exitPointerLock();
  },

  _initTouch() {
    const zone = document.getElementById('joyZone');
    const base = document.getElementById('joyBase');
    const knob = document.getElementById('joyKnob');
    const R = 55;
    const setKnob = (x, y) => { knob.style.transform = `translate(${x}px,${y}px)`; };
    zone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      if (this.joy.id !== null) return;
      this.joy.id = t.identifier; this.joy.ox = t.clientX; this.joy.oy = t.clientY;
      base.style.left = (t.clientX - 65) + 'px'; base.style.top = (t.clientY - 65) + 'px'; base.style.bottom = 'auto';
      setKnob(0, 0);
    }, { passive: false });
    const joyMove = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joy.id) {
          let dx = t.clientX - this.joy.ox, dy = t.clientY - this.joy.oy;
          const l = Math.hypot(dx, dy);
          if (l > R) { dx *= R / l; dy *= R / l; }
          this.joy.x = dx / R; this.joy.y = -dy / R;
          setKnob(dx, dy);
        } else if (t.identifier === this.lookTouch?.id || t.identifier === this.fireTouch?.id) {
          const lt = t.identifier === this.lookTouch?.id ? this.lookTouch : this.fireTouch;
          this.tdx += t.clientX - lt.x; this.tdy += t.clientY - lt.y;
          lt.x = t.clientX; lt.y = t.clientY;
        }
      }
    };
    const joyEnd = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joy.id) {
          this.joy.id = null; this.joy.x = this.joy.y = 0; setKnob(0, 0);
          base.style.left = '40px'; base.style.top = 'auto'; base.style.bottom = '40px';
        }
        if (t.identifier === this.lookTouch?.id) this.lookTouch = null;
        if (t.identifier === this.fireTouch?.id) this.fireTouch = null;
      }
    };
    addEventListener('touchmove', (e) => { if (this.touchMode) { joyMove(e); } }, { passive: true });
    addEventListener('touchend', joyEnd); addEventListener('touchcancel', joyEnd);

    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (!this.touchMode) this.setTouchMode(true);
      const t = e.changedTouches[0];
      if (!this.lookTouch) this.lookTouch = { id: t.identifier, x: t.clientX, y: t.clientY };
    }, { passive: false });

    for (const b of document.querySelectorAll('#touch .tb')) {
      const act = b.dataset.act;
      b.addEventListener('touchstart', (e) => {
        e.preventDefault(); e.stopPropagation();
        const t = e.changedTouches[0];
        if (act === 'aim') { this.aimToggle = !this.aimToggle; b.classList.toggle('on', this.aimToggle); }
        else if (act === 'crouch') { b.classList.toggle('on'); this.touchHeld[act] = true; }
        else { this.touchHeld[act] = true; b.classList.add('on'); }
        this.pressedSet.add(act);
        if (act === 'fire') this.fireTouch = { id: t.identifier, x: t.clientX, y: t.clientY };
      }, { passive: false });
      const end = (e) => {
        e.preventDefault();
        this.touchHeld[act] = false;
        if (act !== 'aim' && act !== 'crouch') b.classList.remove('on');
      };
      b.addEventListener('touchend', end, { passive: false });
      b.addEventListener('touchcancel', end, { passive: false });
      // Também funciona com clique (útil em telas híbridas)
      b.addEventListener('click', (e) => { if (!this.touchMode) { this.pressedSet.add(act); } });
    }
  },

  setCrouchVisual(on) { const b = document.getElementById('tCrouch'); if (b) b.classList.toggle('on', on); },
  resetAimToggle() { this.aimToggle = false; const b = document.getElementById('tAim'); if (b) b.classList.remove('on'); },

  // está jogando pela tela de toque agora? (com o controle na mão, os botões da tela somem)
  get touchUI() { return this.touchMode && !this.padOn; },
  text(t) { return this.padOn ? padText(t, this.ctx, this.padModel) : t; },
  sym(t) { return sym(t, this.padModel); },
  setPad(on) { if (this.padOn === on) return; this.padOn = on; document.body.classList.toggle('pad', on); if (!on) this.padRun = false; this.onPad?.(on); },
  // menu = tem um menu na frente: os botões do controle vão para o menu (padmenu.js) e não para o soldado
  poll(menu) {
    const all = navigator.getGamepads ? navigator.getGamepads() : []; let gp = null;
    for (const p of all) if (p && p.connected) { const m = padModel(p.id); if (m) { gp = p; if (m !== this.padModel) { this.padModel = m; if (this.padOn) this.onPad?.(true); } break; } this.otherPad = true; }
    const e = this.padEdge; e.length = 0; this.gpHeld = {};
    if (!gp) {
      if (this.pad) { this.pad = null; this.hasGamepad = false; this.padGone = this.padOn; this.setPad(false); this.padPrev = []; this.padBlk = []; this.padT = []; this.gpMove = { x: 0, y: 0 }; this.gpLook = { x: 0, y: 0 }; this.gpL2 = this.gpR2 = 0; }
      return;
    }
    this.hasGamepad = true; this.gp = gp; const r = this.pad = readPad(gp, this.padModel), now = performance.now(), press = (a) => this.pressedSet.add(a);
    let any = Math.hypot(r.move.x, r.move.y) > 0.3 || Math.hypot(r.look.x, r.look.y) > 0.2;
    for (let i = 0; i < 18; i++) { if (r.b[i] && !this.padPrev[i]) { e[i] = true; any = true; } this.padPrev[i] = r.b[i]; if (menu && r.b[i]) this.padBlk[i] = true; else if (!r.b[i]) this.padBlk[i] = false; }
    if (any) this.setPad(true);
    if (menu) { this.gpMove = { x: 0, y: 0 }; this.gpLook = { x: 0, y: 0 }; this.gpL2 = this.gpR2 = 0; this.padRun = false; this.padT = []; return; }
    this.gpMove = { x: r.move.x, y: -r.move.y }; this.gpLook = r.look; this.gpL2 = this.padBlk[B.L2] ? 0 : r.l2; this.gpR2 = this.padBlk[B.R2] ? 0 : r.r2;
    const held = this.gpHeld, free = (i) => r.b[i] && !this.padBlk[i]; // botão que fechou um menu só volta a valer depois de solto
    for (const i in PS4_BTN) if (free(i)) { held[PS4_BTN[i]] = true; if (e[i]) press(PS4_BTN[i]); }
    if (free(B.O)) { const a = this.ctx === 'swim' || this.ctx === 'hang' ? 'crouch' : 'dodge'; held[a] = true; if (e[B.O]) press(a); }
    if (e[B.Q] && !this.hasTarget) press('reload'); // □ usa o que está perto; sem nada perto, recarrega
    for (const k in PS4_TAP) { const [tap, hold] = PS4_TAP[k]; if (free(k)) { if (e[k]) this.padT[k] = now; else if (this.padT[k] > 0 && now - this.padT[k] > HOLD_MS) { this.padT[k] = 0; press(hold); } } else { if (this.padT[k] > 0 && !this.padBlk[k]) press(tap); this.padT[k] = 0; } }
    // L3 liga a corrida; soltar o analógico desliga
    if (e[B.L3]) this.padRun = !this.padRun; if (Math.hypot(r.move.x, r.move.y) < 0.35) this.padRun = false;
  },
  rumble(strong, weak, ms) { if (!this.padOn || !this.padVib || !this.gp) return; try { this.gp.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch (err) { /* controle sem vibração */ } },

  keyDown(a) { const c = BINDS[a]; if (!c) return false; for (const k of c) if (this.keys.has(k)) return true; return false; },
  down(a) {
    if (a === 'fire') return this.mouse.fire || !!this.touchHeld.fire || !!this.gpHeld.fire;
    if (a === 'aim') return this.mouse.aim || this.aimToggle || !!this.gpHeld.aim;
    if (a === 'sprint') return this.keyDown('sprint') || this.padRun || (this.touchMode && Math.hypot(this.joy.x, this.joy.y) > 0.94);
    return this.keyDown(a) || !!this.touchHeld[a] || !!this.gpHeld[a];
  },
  pressed(a) { return this.pressedSet.has(a); },
  consume(a) { this.pressedSet.delete(a); },
  move() {
    let x = 0, y = 0;
    if (this.keyDown('forward')) y += 1;
    if (this.keyDown('back')) y -= 1;
    if (this.keyDown('right')) x += 1;
    if (this.keyDown('left')) x -= 1;
    x += this.joy.x + this.gpMove.x; y += this.joy.y + this.gpMove.y;
    if (this.padOn && this.ctx === 'drive') { const c = (v) => Math.max(-1, Math.min(1, v)); return { x: c(x), y: c(y + (this.gpR2 || 0) - (this.gpL2 || 0)) }; } // R2 acelera, L2 freia
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    return { x, y };
  },
  // Retorna delta de olhar em "pixels de mouse" equivalentes.
  look(dt, sens = 1, touchSens = 1) {
    let dx = this.mdx * sens, dy = this.mdy * sens;
    dx += this.tdx * 1.6 * touchSens; dy += this.tdy * 1.6 * touchSens;
    { const s = this.padSens * this.padSlow * dt; dx += this.gpLook.x * 1150 * s; dy += this.gpLook.y * 760 * s; }
    const k = 700 * dt;
    if (this.keyDown('lookL')) dx -= k; if (this.keyDown('lookR')) dx += k;
    if (this.keyDown('lookU')) dy -= k * 0.7; if (this.keyDown('lookD')) dy += k * 0.7;
    this.mdx = this.mdy = this.tdx = this.tdy = 0;
    return { dx, dy };
  },
  endFrame() { this.pressedSet.clear(); this.wheel = 0; },
  clearLook() { this.mdx = this.mdy = this.tdx = this.tdy = 0; },
};
