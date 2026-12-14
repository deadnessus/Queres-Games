// Os ícones das melhorias da oficina (etapa E, issue #35): nos cartões da escolha, no painel da partida e na tela do
// fim. Cada ícone é desenhado no centro (0, 0) numa caixa de `tam` px. Só desenho: o que cada melhoria faz está em
// oficina.js e motor.js.
import { MELHORIAS } from './dados.js?v=20';

const TAU = Math.PI * 2;
const FONTE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// A cor de cada melhoria (o brilho do cartão, do ícone e do efeito quando a nave recebe a melhoria).
export const CORES_MELHORIA = {
  drone: '#7dff9a',
  largo: '#5ef2ff',
  veloz: '#ffd45e',
  ima: '#ff5f6d',
  escudo: '#8fa8ff',
  turbo: '#ff9ad2',
  combo: '#ff9a3c',
  nave: '#c9d4ff',
};

export const nomeDaMelhoria = (id) => (MELHORIAS.find((m) => m.id === id) || { nome: id }).nome;

function brilho(g, cor, raio) {
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, raio);
  gr.addColorStop(0, cor + '55');
  gr.addColorStop(1, cor + '00');
  g.fillStyle = gr;
  g.beginPath(); g.arc(0, 0, raio, 0, TAU); g.fill();
}

// nave pequena vista de cima (o bico para cima)
function navezinha(g, cor, k = 1) {
  g.save();
  g.scale(k, k);
  g.fillStyle = cor;
  g.beginPath();
  g.moveTo(0, -11);
  g.lineTo(3.4, -3);
  g.lineTo(11, 5);
  g.lineTo(11, 8);
  g.lineTo(3, 5.5);
  g.lineTo(2, 9);
  g.lineTo(-2, 9);
  g.lineTo(-3, 5.5);
  g.lineTo(-11, 8);
  g.lineTo(-11, 5);
  g.lineTo(-3.4, -3);
  g.closePath();
  g.fill();
  g.fillStyle = '#59d8ff';
  g.beginPath(); g.ellipse(0, -3, 1.8, 3.2, 0, 0, TAU); g.fill();
  g.restore();
}

// o drone: corpo redondo escuro, o anel verde aceso, o canhão para cima e o olho
export function desenharDroneIcone(g, t = 0, cor = CORES_MELHORIA.drone) {
  g.fillStyle = '#26324c';
  g.fillRect(-1.6, -15, 3.2, 9);
  g.fillStyle = '#c9f7d4';
  g.fillRect(-1.1, -17, 2.2, 2.4);
  g.fillStyle = '#1b2338';
  g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill();
  g.strokeStyle = cor;
  g.lineWidth = 2.6;
  g.beginPath(); g.arc(0, 0, 10.5, 0, TAU); g.stroke();
  // as luzinhas do anel giram
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 3; i++) {
    const a = t * 3 + (i * TAU) / 3;
    g.beginPath(); g.arc(Math.cos(a) * 10.5, Math.sin(a) * 10.5, 1.3, 0, TAU); g.fill();
  }
  g.fillStyle = cor;
  g.beginPath(); g.arc(0, 0, 3.2, 0, TAU); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(-1, -1, 1.1, 0, TAU); g.fill();
}

const DESENHOS = {
  drone(g, t, cor) {
    // o drone ao lado de uma nave pequena (o drone na frente, grande)
    g.save();
    g.translate(-9, 6);
    g.globalAlpha = 0.55;
    navezinha(g, '#c9d4ff', 0.75);
    g.restore();
    g.save();
    g.translate(6, -2);
    desenharDroneIcone(g, t, cor);
    g.restore();
  },
  largo(g, t, cor) {
    // um laser bem grosso e as setas abrindo para os lados
    g.fillStyle = cor + '66';
    g.beginPath(); g.roundRect ? g.roundRect(-7, -17, 14, 34, 7) : g.rect(-7, -17, 14, 34); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.roundRect ? g.roundRect(-3.6, -15, 7.2, 30, 3.6) : g.rect(-3.6, -15, 7.2, 30); g.fill();
    g.strokeStyle = cor;
    g.lineWidth = 2.4;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(s * 11, -5); g.lineTo(s * 17, 0); g.lineTo(s * 11, 5);
      g.stroke();
    }
  },
  veloz(g, t, cor) {
    // o laser subindo com riscos de velocidade atrás
    const sobe = (t * 30) % 8;
    g.strokeStyle = cor;
    g.lineCap = 'round';
    g.lineWidth = 2;
    for (const [x, comp] of [[-8, 12], [8, 12], [-4, 18], [4, 18]]) {
      g.globalAlpha = 0.7;
      g.beginPath(); g.moveTo(x, 4 + sobe); g.lineTo(x, 4 + sobe + comp * 0.6); g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = cor + '77';
    g.beginPath(); g.roundRect ? g.roundRect(-4, -16, 8, 28, 4) : g.rect(-4, -16, 8, 28); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.roundRect ? g.roundRect(-2, -16, 4, 20, 2) : g.rect(-2, -16, 4, 20); g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.2;
    g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-6, -12); g.lineTo(0, -18); g.lineTo(6, -12); g.stroke();
  },
  ima(g, t, cor) {
    // o ímã em U (pontas prateadas) puxando uma cápsula
    g.lineCap = 'butt';
    g.strokeStyle = cor;
    g.lineWidth = 7;
    g.beginPath(); g.arc(0, 2, 10, 0, Math.PI); g.stroke();
    g.beginPath(); g.moveTo(-10, 2); g.lineTo(-10, -7); g.moveTo(10, 2); g.lineTo(10, -7); g.stroke();
    g.strokeStyle = '#e6ebf5';
    g.beginPath(); g.moveTo(-10, -7); g.lineTo(-10, -12); g.moveTo(10, -7); g.lineTo(10, -12); g.stroke();
    // a cápsula vindo
    const k = (t * 1.2) % 1;
    g.globalAlpha = 1 - k * 0.4;
    g.fillStyle = '#ffd45e';
    g.beginPath(); g.roundRect ? g.roundRect(-4.5, -19 + k * 6, 9, 6, 3) : g.rect(-4.5, -19 + k * 6, 9, 6); g.fill();
    g.globalAlpha = 1;
  },
  escudo(g, t, cor) {
    // a bolha do escudo em volta da nave, com um "+"
    navezinha(g, '#c9d4ff', 0.85);
    g.strokeStyle = cor;
    g.lineWidth = 2.4;
    g.globalAlpha = 0.75 + 0.25 * Math.sin(t * 5);
    g.beginPath(); g.arc(0, 0, 15.5, 0, TAU); g.stroke();
    g.globalAlpha = 1;
    g.fillStyle = cor + '33';
    g.beginPath(); g.arc(0, 0, 15.5, 0, TAU); g.fill();
    g.fillStyle = '#ffffff';
    g.fillRect(10, -18, 3, 9);
    g.fillRect(7, -15, 9, 3);
  },
  turbo(g, t, cor) {
    // duas cápsulas e estrelinhas
    for (const [x, y, c] of [[-6, 4, '#ffd45e'], [6, -4, cor]]) {
      g.fillStyle = c;
      g.beginPath(); g.roundRect ? g.roundRect(x - 7, y - 4.5, 14, 9, 4.5) : g.rect(x - 7, y - 4.5, 14, 9); g.fill();
      g.fillStyle = '#ffffff';
      g.globalAlpha = 0.6;
      g.fillRect(x - 4, y - 2.6, 5, 1.6);
      g.globalAlpha = 1;
    }
    g.fillStyle = '#ffffff';
    for (const [x, y, f] of [[-12, -10, 0], [13, 9, 1.7], [0, -15, 3.1]]) {
      const r = 2 + 1.2 * Math.sin(t * 6 + f);
      g.beginPath();
      g.moveTo(x, y - r * 1.6); g.lineTo(x + r * 0.5, y); g.lineTo(x, y + r * 1.6); g.lineTo(x - r * 0.5, y);
      g.closePath(); g.fill();
      g.beginPath();
      g.moveTo(x - r * 1.6, y); g.lineTo(x, y + r * 0.5); g.lineTo(x + r * 1.6, y); g.lineTo(x, y - r * 0.5);
      g.closePath(); g.fill();
    }
  },
  combo(g, t, cor) {
    // "×5" com o relógio do combo em volta
    g.strokeStyle = 'rgba(255,255,255,.2)';
    g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.stroke();
    g.strokeStyle = cor;
    g.beginPath(); g.arc(0, 0, 16, -Math.PI / 2, -Math.PI / 2 + TAU * 0.8); g.stroke();
    g.fillStyle = cor;
    g.font = `900 15px ${FONTE}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('×5', 0, 1);
  },
  nave(g, t, cor) {
    navezinha(g, cor, 1.05);
    g.fillStyle = '#7dff9a';
    g.font = `900 11px ${FONTE}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('+1', 11, -12);
  },
};

// Desenha o ícone da melhoria `id` no centro (0, 0), numa caixa de `tam` px. `fundo`: com o círculo escuro em volta
// (o painel da partida); sem ele, só o desenho com o brilho (os cartões e a tela do fim).
export function desenharIconeMelhoria(g, id, t = 0, tam = 40, { fundo = false, halo = true } = {}) {
  const cor = CORES_MELHORIA[id] || '#ffffff';
  const desenho = DESENHOS[id];
  if (!desenho) return;
  g.save();
  g.scale(tam / 40, tam / 40);
  if (fundo) {
    g.fillStyle = 'rgba(8,12,40,.85)';
    g.strokeStyle = cor;
    g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.fill(); g.stroke();
    g.scale(0.78, 0.78);
  } else if (halo) {
    brilho(g, cor, 22);
  }
  desenho(g, t, cor);
  g.restore();
}
