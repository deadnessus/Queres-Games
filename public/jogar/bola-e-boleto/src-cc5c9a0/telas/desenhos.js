// Desenhos do jogo, todos em SVG feitos aqui. Nenhum escudo oficial: todo clube usa um escudo genérico com as cores dele.
const bola = (x, y, r) => { // gomo no centro e cinco na beirada
  const p = (k, q, d = 0) => { const a = -Math.PI / 2 + ((k + d) * 2 * Math.PI) / 5; return `${(x + Math.cos(a) * r * q).toFixed(1)} ${(y + Math.sin(a) * r * q).toFixed(1)}`; }, t = '#10182c', cinco = [0, 1, 2, 3, 4];
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><path d="M${cinco.map((k) => p(k, 0.36)).join('L')}z" fill="${t}"/><path d="${cinco.map((k) => `M${p(k, 0.36)}L${p(k, 0.7)}M${p(k, 0.86, 0.2)}L${p(k, 0.86, 0.8)}`).join('')}" stroke="${t}" stroke-width="${r * 0.07}" fill="none"/>${cinco.map((k) => `<path d="M${p(k, 0.66)}L${p(k, 0.86, 0.2)}L${p(k, 1, 0.16)}L${p(k, 1, -0.16)}L${p(k, 0.86, -0.2)}z" fill="${t}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${t}" stroke-width="${r * 0.08}"/>`;
};
const barras = (x, y, w, h, n = 26) => { let s = '', a = x; for (let i = 0; a < x + w - 1; i++) { const l = [1, 2, 1, 3, 1, 1, 2][(i * 5) % 7] * (w / n / 1.9); if (i % 2 === 0) s += `M${a.toFixed(1)} ${y}h${Math.min(l, x + w - a).toFixed(1)}v${h}h-${Math.min(l, x + w - a).toFixed(1)}z`; a += l; } return `<path d="${s}" fill="#10182c"/>`; };
// A marca do jogo: uma bola em cima de um boleto.
export const marca = () => `<svg class="marca" viewBox="0 0 200 190" role="img" aria-label="Uma bola em cima de um boleto"><g transform="rotate(-7 100 95)"><path d="M26 18h146v140l-10-8-10 8-11-8-10 8-11-8-10 8-11-8-10 8-11-8-10 8-11-8-10 8-11-8-10 8z" fill="#fff"/><path d="M26 18h146v26H26z" fill="#d9943a"/><text x="38" y="38" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="20" letter-spacing="2" fill="#10182c">BOLETO</text><path d="M38 60h70M38 74h96M38 88h52" stroke="#c3cadb" stroke-width="7" stroke-linecap="round"/><path d="M38 100h122" stroke="#8b95a8" stroke-width="2" stroke-dasharray="5 4"/>${barras(38, 108, 122, 30)}</g>${bola(146, 138, 40)}</svg>`;

export const luz = (cor) => { const n = parseInt(cor.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000; };
export function escudo(c, t = 40) {
  const [a, b] = c.cores, txt = luz(a) > 150 ? '#111' : '#fff', letras = t < 30 ? '' : `<text x="50" y="52" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="34" fill="${txt}">${c.sigla}</text>`;
  return `<svg class="escudo" width="${t}" height="${t * 1.1}" viewBox="0 0 100 110" aria-hidden="true"><path d="M50 3 94 16v42c0 26-20 41-44 49C26 99 6 84 6 58V16z" fill="${a}" stroke="#8e98ad" stroke-width="5"/><path d="M8 66h84c-4 22-21 34-42 41C29 100 12 88 8 66z" fill="${b}"/><path d="M50 3 94 16v42c0 26-20 41-44 49C26 99 6 84 6 58V16z" fill="none" stroke="#8e98ad" stroke-width="5"/>${letras}</svg>`;
}

export const campo = () => `<svg class="campo" viewBox="0 0 320 120" aria-hidden="true"><rect width="320" height="120" rx="6" fill="#4f9d4a"/>${[0, 2, 4, 6].map((i) => `<rect x="${i * 40}" width="40" height="120" fill="#58aa52"/>`).join('')}<g fill="none" stroke="#fff" stroke-width="2" opacity=".85"><rect x="8" y="8" width="304" height="104"/><path d="M160 8v104M8 34h38v52H8M312 34h-38v52h38M8 48h14v24H8M312 48h-14v24h14"/><circle cx="160" cy="60" r="18"/></g><g id="bola"><circle r="6" fill="#fff" stroke="#111" stroke-width="1.6"/><circle r="2.2" fill="#111"/></g></svg>`;

// Ícones do menu, no mesmo traço.
const ICONES = {
  mesa: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5"/>',
  mercado: '<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/>',
  elenco: '<path d="M8 4 3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3c-1 2-7 2-8 0z"/>',
  tabela: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 14v4M8 20h8"/>',
  dinheiro: '<path d="M3 6h18v12H3z"/><circle cx="12" cy="12" r="3"/><path d="M6 9v0M18 15v0"/>',
  clube: '<path d="M12 3l8 2.500v6c0 5-4 8-8 9.500-4-1.500-8-4.500-8-9.500v-6z"/>',
};
export const icone = (i) => `<svg class="icone" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[i]}</svg>`;
