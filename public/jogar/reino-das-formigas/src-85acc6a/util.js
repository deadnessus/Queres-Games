// Continhas usadas no jogo todo.
export const TAU = Math.PI * 2;
export const limita = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mistura = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// aproxima "a" de "b" sem depender dos quadros por segundo
export const amortece = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export function giraPara(a, b, k, dt) {
  let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
  return a + d * (1 - Math.exp(-k * dt));
}
export function sorteio(semente) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const acaso = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const escolhe = (l, r = Math.random) => l[Math.floor(r() * l.length)];
const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function ruido(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return mistura(mistura(h(xi, yi), h(xi + 1, yi), fx), mistura(h(xi, yi + 1), h(xi + 1, yi + 1), fx), fy);
}
export const nuvem = (x, y) => ruido(x, y) * .55 + ruido(x * 2.1 + 7, y * 2.1 + 3) * .3 + ruido(x * 4.3 + 1, y * 4.3 + 9) * .15;
// barulhinho em GLSL, usado nos materiais (o jogo não usa imagens de textura)
export const GLSL_RUIDO = `
float qh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float qn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(qh(i),qh(i+vec2(1,0)),f.x),mix(qh(i+vec2(0,1)),qh(i+vec2(1,1)),f.x),f.y); }
float qf(vec2 p){ return qn(p)*.55+qn(p*2.13+7.1)*.3+qn(p*4.37+3.3)*.15; }
`;
