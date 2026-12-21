// Controles: teclado, mouse e toque na tela.
// O resto do jogo só lê o objeto "entrada".

export const entrada = {
  mx: 0, my: 0,          // direção de andar (x = direita, y = frente)
  garra: false,          // apertou garra neste quadro
  fogo: false,           // está segurando o fogo
  esquiva: false,        // apertou esquiva neste quadro
  pular: false,          // apertou pular neste quadro (no ar: voar)
  pausa: false,          // pediu pausa
  trocar: false,         // trocar de arma (tecla Q)
  rugido: false,         // Rugido do Dragão (tecla E)
  avancar: false,        // avançar o diálogo
  toque: false,          // está usando tela de toque
};

const teclas = new Set();
let fogoToque = false;
let joyId = null, joyCx = 0, joyCy = 0, joyX = 0, joyY = 0;
const RAIO = 56;

let base, pino;

function mostrarJoy(ativo) {
  if (!base) return;
  base.classList.toggle('ativo', ativo);
  if (ativo) {
    base.style.left = joyCx + 'px';
    base.style.top = joyCy + 'px';
    base.style.bottom = 'auto';
  } else {
    base.style.left = '';
    base.style.top = '';
    base.style.bottom = '';
    pino.style.transform = '';
  }
}

export function usarToque() {
  if (entrada.toque) return;
  entrada.toque = true;
  document.body.classList.add('toque');
}

export function iniciarEntrada(alvo) {
  base = document.getElementById('joyBase');
  pino = document.getElementById('joyPino');

  addEventListener('keydown', (e) => {
    const k = e.code;
    if (!teclas.has(k)) {
      if (k === 'KeyJ') entrada.garra = true;
      if (k === 'Space') entrada.pular = true;
      if (k === 'KeyL' || k === 'ShiftLeft' || k === 'ShiftRight') entrada.esquiva = true;
      if (k === 'Enter' || k === 'Space' || k === 'KeyJ') entrada.avancar = true;
      if (k === 'Escape' || k === 'KeyP') entrada.pausa = true;
      if (k === 'KeyQ') entrada.trocar = true;
      if (k === 'KeyE') entrada.rugido = true;
    }
    teclas.add(k);
    if (k === 'Space' || k.startsWith('Arrow')) e.preventDefault();
  });
  addEventListener('keyup', (e) => teclas.delete(e.code));
  addEventListener('blur', () => { teclas.clear(); fogoToque = false; });

  alvo.addEventListener('pointerdown', (e) => {
    entrada.avancar = true;
    if (e.pointerType === 'mouse') return;
    usarToque();
    if (e.clientX < innerWidth * 0.5 && joyId === null) {
      joyId = e.pointerId; joyCx = e.clientX; joyCy = e.clientY; joyX = 0; joyY = 0;
      mostrarJoy(true);
    }
  });

  addEventListener('pointermove', (e) => {
    if (e.pointerId === joyId) {
      let dx = e.clientX - joyCx, dy = e.clientY - joyCy;
      const m = Math.hypot(dx, dy);
      if (m > RAIO) { dx *= RAIO / m; dy *= RAIO / m; }
      joyX = dx / RAIO; joyY = -dy / RAIO;
      pino.style.transform = `translate(${dx}px, ${dy}px)`;
    }
  });

  const soltar = (e) => {
    if (e.pointerId === joyId) { joyId = null; joyX = 0; joyY = 0; mostrarJoy(false); }
  };
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);

  function botao(id, aoApertar, aoSoltar) {
    const b = document.getElementById(id);
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      usarToque();
      b.classList.add('ativo');
      try { b.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      aoApertar();
    });
    const solta = () => { b.classList.remove('ativo'); if (aoSoltar) aoSoltar(); };
    b.addEventListener('pointerup', solta);
    b.addEventListener('pointercancel', solta);
    b.addEventListener('lostpointercapture', solta);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  botao('bGarra', () => { entrada.garra = true; entrada.avancar = true; });
  botao('bFogo', () => { fogoToque = true; }, () => { fogoToque = false; });
  botao('bEsquiva', () => { entrada.esquiva = true; });
  botao('bPular', () => { entrada.pular = true; entrada.avancar = true; });
  botao('bRugido', () => { entrada.rugido = true; });

  document.getElementById('dialogo').addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    entrada.avancar = true;
  });
}

// Lê o estado contínuo (andar e fogo) uma vez por quadro.
export function lerEntrada(dt) {
  let x = 0, y = 0;
  if (teclas.has('KeyA') || teclas.has('ArrowLeft')) x -= 1;
  if (teclas.has('KeyD') || teclas.has('ArrowRight')) x += 1;
  if (teclas.has('KeyW') || teclas.has('ArrowUp')) y += 1;
  if (teclas.has('KeyS') || teclas.has('ArrowDown')) y -= 1;
  if (joyId !== null) {
    x = joyX; y = joyY;
    if (Math.hypot(x, y) < 0.15) { x = 0; y = 0; }
  }
  const m = Math.hypot(x, y);
  if (m > 1) { x /= m; y /= m; }
  entrada.mx = x;
  entrada.my = y;
  entrada.fogo = teclas.has('KeyK') || fogoToque;
}

// Limpa os "apertos" de um quadro só.
export function limparEntrada() {
  entrada.garra = false;
  entrada.esquiva = false;
  entrada.pular = false;
  entrada.rugido = false;
  entrada.pausa = false;
  entrada.avancar = false;
  entrada.trocar = false;
}

export function soltarTudo() {
  teclas.clear();
  fogoToque = false;
  joyId = null; joyX = 0; joyY = 0;
  mostrarJoy(false);
}
