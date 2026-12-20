// Pequenas ferramentas de matemática usadas pelo jogo todo.

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const rnd = (a, b) => a + Math.random() * (b - a);

// Fator para suavizar um movimento de forma igual em qualquer velocidade de quadro.
export const suave = (taxa, dt) => 1 - Math.exp(-taxa * dt);

// Diferença entre dois ângulos, sempre entre -PI e PI.
export function angDif(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

// Gira o ângulo "atual" em direção ao "alvo", no máximo "max" radianos.
export function girarPara(atual, alvo, max) {
  return atual + clamp(angDif(atual, alvo), -max, max);
}

// Sorteio com semente: o mundo sai igual toda vez que o jogo abre.
export function semente(s) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const dist2d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
