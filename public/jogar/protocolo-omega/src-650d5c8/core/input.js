// Entrada: teclado, mouse (com pointer lock ou arrastar), toque (joystick virtual) e controle (gamepad).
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

// Gamepad (layout padrão)
const GP_BTN = { 0: 'jump', 1: 'crouch', 2: 'interact', 3: 'swap', 4: 'ball', 5: 'grenade', 6: 'aim', 7: 'fire', 8: 'map', 9: 'pause', 10: 'sprint', 11: 'melee', 12: 'light', 13: 'heal', 14: 'reload', 15: 'gadget' };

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
  gpHeld: {}, gpPrev: {}, gpMove: { x: 0, y: 0 }, gpLook: { x: 0, y: 0 }, hasGamepad: false,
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
      this.keys.add(e.code);
      const acts = CODE2ACT[e.code];
      if (acts) for (const a of acts) this.pressedSet.add(a);
      if (this.touchMode && !this._forcedTouch) this.setTouchMode(false);
    });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); });
    addEventListener('blur', () => { this.keys.clear(); this.mouse.fire = this.mouse.aim = false; this.touchHeld = {}; });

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
    addEventListener('gamepadconnected', () => { this.hasGamepad = true; });
  },

  setTouchMode(on, forced = false) {
    this.touchMode = on;
    if (forced) this._forcedTouch = on;
    document.body.classList.toggle('touch', on);
  },

  requestLock() {
    if (this.touchMode) return;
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

  poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads && [...pads].find((p) => p && p.connected);
    if (!gp) { this.gpMove.x = this.gpMove.y = this.gpLook.x = this.gpLook.y = 0; this.gpHeld = {}; return; }
    this.hasGamepad = true;
    const dz = (v) => (Math.abs(v) < 0.15 ? 0 : (v - Math.sign(v) * 0.15) / 0.85);
    this.gpMove.x = dz(gp.axes[0] || 0); this.gpMove.y = -dz(gp.axes[1] || 0);
    this.gpLook.x = dz(gp.axes[2] || 0); this.gpLook.y = dz(gp.axes[3] || 0);
    const held = {};
    gp.buttons.forEach((b, i) => {
      const a = GP_BTN[i]; if (!a) return;
      const on = b.pressed || b.value > 0.5;
      if (on) held[a] = true;
      if (on && !this.gpPrev[a]) this.pressedSet.add(a);
    });
    this.gpPrev = held; this.gpHeld = held;
  },

  keyDown(a) { const c = BINDS[a]; if (!c) return false; for (const k of c) if (this.keys.has(k)) return true; return false; },
  down(a) {
    if (a === 'fire') return this.mouse.fire || !!this.touchHeld.fire || !!this.gpHeld.fire;
    if (a === 'aim') return this.mouse.aim || this.aimToggle || !!this.gpHeld.aim;
    if (a === 'sprint') return this.keyDown('sprint') || !!this.gpHeld.sprint || (this.touchMode && Math.hypot(this.joy.x, this.joy.y) > 0.94);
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
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    return { x, y };
  },
  // Retorna delta de olhar em "pixels de mouse" equivalentes.
  look(dt, sens = 1, touchSens = 1) {
    let dx = this.mdx * sens, dy = this.mdy * sens;
    dx += this.tdx * 1.6 * touchSens; dy += this.tdy * 1.6 * touchSens;
    dx += this.gpLook.x * 900 * dt * sens; dy += this.gpLook.y * 620 * dt * sens;
    const k = 700 * dt;
    if (this.keyDown('lookL')) dx -= k; if (this.keyDown('lookR')) dx += k;
    if (this.keyDown('lookU')) dy -= k * 0.7; if (this.keyDown('lookD')) dy += k * 0.7;
    this.mdx = this.mdy = this.tdx = this.tdy = 0;
    return { dx, dy };
  },
  endFrame() { this.pressedSet.clear(); this.wheel = 0; },
  clearLook() { this.mdx = this.mdy = this.tdx = this.tdy = 0; },
};
