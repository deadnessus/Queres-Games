// Desenho dos chefões (canvas): Nave-mãe, Rainha Aranha, Olho Gigante e o Colosso Lunar (etapa F, só na campanha),
// os avisos dos ataques deles e a barra de vida. A lógica fica em chefes.js; aqui só se desenha.
import * as L from './logica.js?v=20';
import { CHEFES } from './dados.js?v=20';
import { CASCO_NAVE_MAE, DURACAO_MORTE, RUGIDO, vidaDoChefe, COLOSSO, AVISO_CHEFE, SOCO_SEG, SOCO_DESCIDA, VOLTA_DO_PUNHO } from './chefes.js?v=20';

const TAU = Math.PI * 2;
const FONTE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// A cor do chefão: na 2ª fase (furioso) ela muda (dados.js, cor2).
export function corDoChefe(c) {
  const def = CHEFES[c.indice] || CHEFES[0];
  return c.fase2 ? def.cor2 : def.cor;
}

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

function brilho(g, x, y, r, cor, forca, halos) {
  if (halos) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(cor, 0.9 * forca));
    gr.addColorStop(1, rgba(cor, 0));
    g.fillStyle = gr;
  } else {
    g.fillStyle = rgba(cor, 0.35 * forca);
    r *= 0.6;
  }
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}

/* ---------- casco da nave-mãe (desenhado uma vez e guardado) ---------- */

let cascoGuardado = null;
let cascoEscala = 0;

function cascoNaveMae(escala) {
  if (cascoGuardado && cascoEscala === escala) return cascoGuardado;
  const l = 280;
  const a = 110;
  const c = document.createElement('canvas');
  c.width = Math.ceil(l * escala);
  c.height = Math.ceil(a * escala);
  const g = c.getContext('2d');
  g.scale(escala, escala);
  g.translate(l / 2, 70); // centro do chefão
  const k = CASCO_NAVE_MAE;
  // casco: um disco achatado, de metal escuro, com bordas vermelhas
  const corpo = g.createLinearGradient(0, -k.cima, 0, k.baixo);
  corpo.addColorStop(0, '#5a4a66');
  corpo.addColorStop(0.45, '#2e2338');
  corpo.addColorStop(1, '#140e1c');
  g.fillStyle = corpo;
  g.strokeStyle = '#0a0610';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-62, -k.cima);
  g.lineTo(62, -k.cima);
  g.lineTo(112, -30);
  g.lineTo(k.larg, -10);
  g.lineTo(118, k.baixo);
  g.lineTo(-118, k.baixo);
  g.lineTo(-k.larg, -10);
  g.lineTo(-112, -30);
  g.closePath();
  g.fill();
  g.stroke();
  // faixa vermelha e painéis
  g.strokeStyle = 'rgba(255,106,76,.75)';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(-120, -12); g.lineTo(120, -12); g.stroke();
  g.strokeStyle = 'rgba(160,140,190,.25)';
  g.lineWidth = 1;
  for (const x of [-90, -60, -30, 30, 60, 90]) { g.beginPath(); g.moveTo(x, -40); g.lineTo(x * 1.08, -2); g.stroke(); }
  // cúpula de comando
  const cupula = g.createRadialGradient(0, -44, 2, 0, -40, 34);
  cupula.addColorStop(0, '#ffd0c0');
  cupula.addColorStop(0.35, '#ff6a4c');
  cupula.addColorStop(1, '#5a1410');
  g.fillStyle = cupula;
  g.strokeStyle = '#0a0610';
  g.lineWidth = 1.5;
  g.beginPath(); g.ellipse(0, -44, 34, 12, 0, Math.PI, TAU); g.closePath(); g.fill(); g.stroke();
  // luzes de posição
  for (const x of [-118, -96, -74, 74, 96, 118]) {
    g.fillStyle = '#ff8a6a';
    g.beginPath(); g.arc(x, -6, 1.8, 0, TAU); g.fill();
  }
  // escotilhas dos caças, perto do núcleo
  g.fillStyle = '#0d0912';
  g.strokeStyle = 'rgba(255,106,76,.5)';
  for (const s of [-1, 1]) {
    g.beginPath(); g.rect(s * 30 - 7, -6, 14, 7); g.fill(); g.stroke();
  }
  cascoGuardado = c;
  cascoEscala = escala;
  return c;
}

/* ---------- avisos e raios ---------- */

function linhaDeAviso(g, x, y0, k, t, cor = '#ff3b3b') {
  const forte = Math.floor(t * (10 + 14 * k)) % 2 === 0;
  g.save();
  g.strokeStyle = cor;
  g.globalAlpha = forte ? 1 : 0.45;
  g.lineWidth = 2.5 + 1.5 * k;
  g.setLineDash([10, 6]);
  g.beginPath(); g.moveTo(x, y0); g.lineTo(x, L.ALTURA + 400); g.stroke();
  g.setLineDash([]);
  g.fillStyle = cor;
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.moveTo(x + lado * 9, L.Y_JOGADOR - 52);
    g.lineTo(x + lado * 20, L.Y_JOGADOR - 60);
    g.lineTo(x + lado * 20, L.Y_JOGADOR - 44);
    g.closePath();
    g.fill();
  }
  g.restore();
}

function raioVertical(g, x, yTopo, t, vista, halos) {
  const y1 = L.ALTURA + vista.ey;
  const tremida = 0.85 + 0.15 * Math.sin(t * 60);
  g.save();
  g.globalCompositeOperation = 'lighter';
  if (halos) {
    const gr = g.createLinearGradient(x - 20, 0, x + 20, 0);
    gr.addColorStop(0, 'rgba(255,40,40,0)');
    gr.addColorStop(0.5, `rgba(255,60,60,${0.6 * tremida})`);
    gr.addColorStop(1, 'rgba(255,40,40,0)');
    g.fillStyle = gr;
    g.fillRect(x - 20, yTopo, 40, y1 - yTopo);
  }
  g.fillStyle = `rgba(255,120,110,${0.9 * tremida})`;
  g.fillRect(x - L.RAIO_LARGURA / 2, yTopo, L.RAIO_LARGURA, y1 - yTopo);
  g.fillStyle = '#fff4f0';
  g.fillRect(x - 3, yTopo, 6, y1 - yTopo);
  g.restore();
}

// As linhas de aviso e os raios, por cima de tudo (no 3D, o corpo do chefão é da camada 3D e isto fica por cima).
function desenharAvisosDoChefe(g, p, c, x, y, t, halos, vista) {
  if (c.id === 'colosso') {
    avisosDoColosso(g, p, c, x, y, t, halos);
    return;
  }
  const a = c.ataque;
  if (!a) return;
  if (a.tipo === 'raio') {
    if (a.fase === 'aviso') linhaDeAviso(g, a.x, y + 34, 1 - a.t / 1.0, t);
    else raioVertical(g, a.x, y + 28, t, vista, halos);
  } else if (a.tipo === 'varredura') {
    // a fatia que o raio vai varrer fica pintada antes (começa na borda do olho)
    const longe = 900;
    const borda = 40;
    if (a.fase === 'aviso') {
      const forte = Math.floor(t * 12) % 2 === 0;
      g.save();
      g.fillStyle = `rgba(255,50,50,${forte ? 0.22 : 0.12})`;
      g.strokeStyle = 'rgba(255,80,80,.7)';
      g.lineWidth = 2;
      g.setLineDash([8, 6]);
      g.beginPath();
      g.moveTo(x + Math.cos(a.de) * borda, y + Math.sin(a.de) * borda);
      g.lineTo(x + Math.cos(a.de) * longe, y + Math.sin(a.de) * longe);
      g.lineTo(x + Math.cos(a.ate) * longe, y + Math.sin(a.ate) * longe);
      g.lineTo(x + Math.cos(a.ate) * borda, y + Math.sin(a.ate) * borda);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    } else {
      const x0 = x + Math.cos(a.ang) * borda;
      const y0 = y + Math.sin(a.ang) * borda;
      const fx = x + Math.cos(a.ang) * longe;
      const fy = y + Math.sin(a.ang) * longe;
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.lineCap = 'round';
      if (halos) {
        g.strokeStyle = 'rgba(255,60,60,.45)';
        g.lineWidth = 30;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(fx, fy); g.stroke();
      }
      g.strokeStyle = 'rgba(255,130,120,.95)';
      g.lineWidth = 12;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(fx, fy); g.stroke();
      g.strokeStyle = '#fff4f0';
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(fx, fy); g.stroke();
      g.restore();
    }
  } else if (a.tipo === 'rajada' && a.fase === 'aviso') {
    // 2ª fase da nave-mãe: as 5 direções do leque piscam antes (viradas para onde a nave está agora)
    const o = p.onda || {};
    const vy = o.velDisparo || 240;
    const mira = L.clamp((p.jx - x) * 0.3 * Math.max(0.5, o.mira ?? 1), -60, 60);
    const k = 1 - a.t / 0.7;
    const forte = Math.floor(t * (10 + 14 * k)) % 2 === 0;
    g.save();
    g.strokeStyle = corDoChefe(c);
    g.globalAlpha = forte ? 0.95 : 0.45;
    g.lineWidth = 2.5;
    g.setLineDash([8, 6]);
    for (let i = -2; i <= 2; i++) {
      const vx = mira + i * 65;
      const n = Math.hypot(vx, vy);
      const comp = 50 + 90 * k;
      g.beginPath();
      g.moveTo(x + (vx / n) * 26, y + 34 + (vy / n) * 26);
      g.lineTo(x + (vx / n) * (26 + comp), y + 34 + (vy / n) * (26 + comp));
      g.stroke();
    }
    g.restore();
  }
}

/* ---------- nave-mãe ---------- */

function desenharNaveMae(g, c, x, y, t, escala, halos) {
  const a = c.ataque;
  g.drawImage(cascoNaveMae(escala), x - 140, y - 70, 280, 110);
  if (c.fase2) {
    // 2ª fase: o casco racha e as rachaduras brilham na cor da fúria
    const cor = corDoChefe(c);
    const pulsa = 0.6 + 0.4 * Math.sin(t * 7);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = rgba(cor, 0.7 * pulsa);
    g.lineWidth = 2;
    g.beginPath();
    for (const [x0, y0, x1, y1, x2, y2] of [[-104, -28, -84, -16, -92, -4], [-60, -40, -46, -24, -58, -8], [58, -40, 44, -26, 54, -10], [100, -30, 86, -18, 96, -6]]) {
      g.moveTo(x + x0, y + y0); g.lineTo(x + x1, y + y1); g.lineTo(x + x2, y + y2);
    }
    g.stroke();
    for (const dx of [-90, -50, 50, 90]) brilho(g, x + dx, y - 16, 22, cor, 0.5 * pulsa, halos);
    g.restore();
  }
  // escotilhas brilhando: vai soltar caças
  if (c.chocando) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) brilho(g, x + s * 30, y - 2, 16, '#ffb02e', 0.6 + 0.4 * Math.sin(t * 30), halos);
    g.restore();
  }
  for (const [i, pt] of c.partes.entries()) {
    const px = x + pt.dx;
    const py = y + pt.dy;
    if (pt.tipo === 'canhao') {
      if (!pt.viva) {
        // toco queimado
        g.fillStyle = '#1a1016';
        g.beginPath(); g.arc(px, py - 4, 9, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,120,40,.6)';
        g.beginPath(); g.arc(px, py - 4, 3 + Math.sin(t * 9 + i) * 1.2, 0, TAU); g.fill();
        continue;
      }
      const mirando = a && a.tipo === 'canhao' && a.parte === i && a.fase === 'aviso';
      g.fillStyle = pt.flash > 0 ? '#ffffff' : '#3a2c44';
      g.strokeStyle = '#ff6a4c';
      g.lineWidth = 2;
      g.beginPath(); g.arc(px, py - 3, pt.r - 3, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = pt.flash > 0 ? '#ffffff' : '#57475f';
      g.fillRect(px - 3, py, 6, 16);
      // luzinha de vida do canhão
      g.fillStyle = pt.vida > pt.max / 2 ? '#7dff9a' : '#ffd45e';
      g.beginPath(); g.arc(px, py - 4, 3, 0, TAU); g.fill();
      if (mirando) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        brilho(g, px, py + 18, 8 + 14 * (1 - a.t / 0.45), '#9dff3c', 1, halos);
        g.restore();
      }
    } else {
      const protegido = c.partes.some((q) => q.tipo === 'canhao' && q.viva);
      const pulsa = 0.8 + 0.2 * Math.sin(t * (protegido ? 4 : 10));
      const rajada = a && a.tipo === 'rajada' && a.fase === 'aviso';
      g.save();
      g.globalCompositeOperation = 'lighter';
      brilho(g, px, py, pt.r * 1.6, protegido ? '#ffb02e' : corDoChefe(c), pulsa, halos);
      if (rajada) brilho(g, px, py + 8, pt.r * (1 + 1.4 * (1 - a.t / 0.7)), '#fff0c0', 0.8 + 0.2 * Math.sin(t * 40), halos);
      g.restore();
      g.fillStyle = pt.flash > 0 ? '#ffffff' : protegido ? '#ff9a3c' : c.fase2 ? corDoChefe(c) : '#ff4d5e';
      g.beginPath(); g.arc(px, py, pt.r * 0.62, 0, TAU); g.fill();
      g.fillStyle = '#fff2d8';
      g.beginPath(); g.arc(px, py, pt.r * 0.25, 0, TAU); g.fill();
      if (protegido) {
        // escudo do núcleo: só cai quando os canhões caem
        g.strokeStyle = `rgba(127,233,255,${0.55 + 0.25 * Math.sin(t * 5)})`;
        g.lineWidth = 2;
        g.beginPath();
        for (let k = 0; k <= 6; k++) {
          const ang = (k / 6) * TAU + t * 0.6;
          const sx = px + Math.cos(ang) * (pt.r + 4);
          const sy = py + Math.sin(ang) * (pt.r + 4);
          if (k === 0) g.moveTo(sx, sy);
          else g.lineTo(sx, sy);
        }
        g.stroke();
      }
    }
  }
}

/* ---------- rainha aranha ---------- */

function pernaDeAranha(g, x, y, lado, i, t, andando, agachada) {
  const base = [-14, -4, 8, 18][i];
  const ombroX = x + lado * 26;
  const ombroY = y + base;
  const passo = andando ? Math.sin(t * 14 + i * 1.7 + (lado > 0 ? Math.PI : 0)) * 8 : Math.sin(t * 2 + i) * 2;
  const abre = agachada ? 0.65 : 1;
  const joelhoX = ombroX + lado * (30 + i * 4) * abre;
  const joelhoY = ombroY - 26 + i * 6 + passo;
  const peX = ombroX + lado * (44 + i * 8) * abre;
  const peY = ombroY + 24 + i * 10 - passo * 0.5;
  g.beginPath();
  g.moveTo(ombroX, ombroY);
  g.lineTo(joelhoX, joelhoY);
  g.lineTo(peX, peY);
  g.stroke();
}

// Cores da rainha: roxa e, na 2ª fase, vermelha.
const PELE_RAINHA = {
  normal: { perna: '#2a1240', pernaLuz: '#7a3cb0', abd: ['#a061d8', '#5a2490', '#25103e'], cab: ['#6c3398', '#1e0c32'], marca: '#ff4d6d' },
  furia: { perna: '#3a0a12', pernaLuz: '#d0405a', abd: ['#ff7a6a', '#a01830', '#3e0a14'], cab: ['#c03040', '#320810'], marca: '#ffd45e' },
};

function desenharRainha(g, c, x, y, t, halos) {
  const a = c.ataque;
  const agachada = c.estado === 'agachada';
  const andando = c.estado === 'atravessando';
  const pisca = agachada && Math.floor(t * 16) % 2 === 0;
  const pele = c.fase2 ? PELE_RAINHA.furia : PELE_RAINHA.normal;
  const ferroando = a && a.tipo === 'ferroadas' && a.fase === 'aviso';
  // pernas
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = pisca ? '#ff5a5a' : pele.perna;
  g.lineWidth = 6;
  for (const lado of [-1, 1]) for (let i = 0; i < 4; i++) pernaDeAranha(g, x, y, lado, i, t, andando, agachada);
  g.strokeStyle = pisca ? '#ffb0b0' : pele.pernaLuz;
  g.lineWidth = 2;
  for (const lado of [-1, 1]) for (let i = 0; i < 4; i++) pernaDeAranha(g, x, y, lado, i, t, andando, agachada);
  g.restore();
  const flash = c.partes[0].flash > 0;
  // abdômen (atrás), com a marca vermelha; brilha quando vai botar ovos
  if (c.chocando) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    brilho(g, x, y - 22, 60, '#ff5fd2', 0.5 + 0.4 * Math.sin(t * 24), halos);
    g.restore();
  }
  if (ferroando) {
    // vai ferroar: o abdômen brilha e o ferrão aparece por cima da cabeça
    g.save();
    g.globalCompositeOperation = 'lighter';
    brilho(g, x, y - 22, 64, '#ff5a3c', 0.6 + 0.4 * Math.sin(t * 30), halos);
    g.restore();
  }
  const abd = g.createRadialGradient(x - 12, y - 34, 4, x, y - 22, 46);
  abd.addColorStop(0, flash ? '#ffffff' : pele.abd[0]);
  abd.addColorStop(0.6, flash ? '#ffffff' : pele.abd[1]);
  abd.addColorStop(1, flash ? '#dddddd' : pele.abd[2]);
  g.fillStyle = abd;
  g.strokeStyle = '#120820';
  g.lineWidth = 2;
  g.beginPath(); g.ellipse(x, y - 22, 44, 34, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = pele.marca;
  g.beginPath();
  g.moveTo(x - 9, y - 40); g.lineTo(x + 9, y - 40); g.lineTo(x + 2, y - 28); g.lineTo(x + 9, y - 16);
  g.lineTo(x - 9, y - 16); g.lineTo(x - 2, y - 28); g.closePath(); g.fill();
  // cabeça
  const cab = g.createRadialGradient(x, y + 10, 3, x, y + 18, 30);
  cab.addColorStop(0, flash ? '#ffffff' : pele.cab[0]);
  cab.addColorStop(1, flash ? '#dddddd' : pele.cab[1]);
  g.fillStyle = cab;
  g.beginPath(); g.ellipse(x, y + 18, 30, 24, 0, 0, TAU); g.fill(); g.stroke();
  // olhos acesos
  for (const [ox, oy, r] of [[-9, 18, 4], [9, 18, 4], [-17, 12, 2.6], [17, 12, 2.6], [-4, 9, 2.2], [4, 9, 2.2]]) {
    g.fillStyle = '#ff2b4f';
    g.beginPath(); g.arc(x + ox, y + oy, r, 0, TAU); g.fill();
    g.fillStyle = '#ffd0d8';
    g.beginPath(); g.arc(x + ox - r * 0.3, y + oy - r * 0.3, r * 0.35, 0, TAU); g.fill();
  }
  // presas
  g.fillStyle = '#e8e0f0';
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(x + s * 6, y + 34); g.lineTo(x + s * 11, y + 36); g.lineTo(x + s * 7, y + 48); g.closePath(); g.fill();
  }
  if (ferroando) {
    // o ferrão curvado, saindo do abdômen por cima da cabeça, com a ponta acesa
    const k = 1 - a.t / 0.6;
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = '#1a0610';
    g.lineWidth = 7;
    g.beginPath(); g.moveTo(x, y - 50); g.quadraticCurveTo(x + 30, y - 4, x, y + 22 + 6 * k); g.stroke();
    g.strokeStyle = '#ff8a6a';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y - 50); g.quadraticCurveTo(x + 30, y - 4, x, y + 22 + 6 * k); g.stroke();
    g.globalCompositeOperation = 'lighter';
    brilho(g, x, y + 26 + 6 * k, 8 + 12 * k, '#ffd45e', 1, halos);
    g.restore();
  }
  // vai soltar teias: a boca brilha
  if (a && a.tipo === 'teias' && a.fase === 'aviso') {
    g.save();
    g.globalCompositeOperation = 'lighter';
    brilho(g, x, y + 42, 8 + 16 * (1 - a.t / 0.6), '#f0f0ff', 1, halos);
    g.restore();
  }
}

/* ---------- olho gigante ---------- */

function desenharOlho(g, c, x, y, t, jx, halos) {
  const a = c.ataque;
  // tentáculos
  g.save();
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const ang = Math.PI * (0.15 + (i / 6) * 0.7);
    const bx = x + Math.cos(ang) * 40;
    const by = y + Math.sin(ang) * 40;
    const onda = Math.sin(t * 3 + i * 1.3) * 10;
    g.strokeStyle = c.fase2 ? '#7a1e1e' : '#5a1e34';
    g.lineWidth = 7 - Math.abs(i - 3);
    g.beginPath();
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + Math.cos(ang) * 22 + onda, by + 30, bx + Math.cos(ang) * 30 - onda, by + 52);
    g.stroke();
  }
  g.restore();
  // borda de carne
  g.fillStyle = '#4a1a2e';
  g.beginPath(); g.arc(x, y, 50, 0, TAU); g.fill();
  const olho = c.partes[0];
  const flash = olho.flash > 0;
  if (c.fechado) {
    // pálpebras fechadas: o tiro bate e volta
    const pele = g.createLinearGradient(0, y - 44, 0, y + 44);
    pele.addColorStop(0, '#8a4458');
    pele.addColorStop(1, '#4e2232');
    g.fillStyle = pele;
    g.beginPath(); g.arc(x, y, 44, 0, TAU); g.fill();
    g.strokeStyle = '#2a0c18';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(x - 42, y); g.quadraticCurveTo(x, y + 12, x + 42, y); g.stroke();
    for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(x + k * 10, y + 6 - Math.abs(k)); g.lineTo(x + k * 11, y + 14 - Math.abs(k)); g.stroke(); }
    return;
  }
  // branco do olho, com veias
  const branco = g.createRadialGradient(x - 12, y - 14, 6, x, y, 46);
  branco.addColorStop(0, flash ? '#ffffff' : '#fff6f2');
  branco.addColorStop(0.75, flash ? '#ffffff' : '#f0c8c8');
  branco.addColorStop(1, flash ? '#eeeeee' : '#b06070');
  g.fillStyle = branco;
  g.beginPath(); g.arc(x, y, 44, 0, TAU); g.fill();
  // veias (na 2ª fase, o olho fica vermelho de raiva)
  g.strokeStyle = c.fase2 ? 'rgba(220,30,40,.8)' : 'rgba(200,40,60,.45)';
  g.lineWidth = c.fase2 ? 2 : 1.2;
  for (let k = 0; k < (c.fase2 ? 12 : 8); k++) {
    const ang = (k / (c.fase2 ? 12 : 8)) * TAU + 0.3;
    g.beginPath();
    g.moveTo(x + Math.cos(ang) * 44, y + Math.sin(ang) * 44);
    g.quadraticCurveTo(x + Math.cos(ang + 0.2) * 34, y + Math.sin(ang + 0.2) * 34, x + Math.cos(ang - 0.1) * 26, y + Math.sin(ang - 0.1) * 26);
    g.stroke();
  }
  // íris olhando para a nave (fica vermelha antes da varredura; na 2ª fase, laranja; treme antes das lágrimas)
  const chorando = a && a.tipo === 'lagrimas' && a.fase === 'aviso';
  const dirAng = Math.atan2(L.Y_JOGADOR - y, jx - x);
  const treme = chorando ? Math.sin(t * 80) * 2.5 : 0;
  const ix = x + Math.cos(dirAng) * 13 + treme;
  const iy = y + Math.sin(dirAng) * 13;
  const brava = a && a.tipo === 'varredura';
  const iris = g.createRadialGradient(ix, iy, 3, ix, iy, 20);
  iris.addColorStop(0, brava ? '#ffd0c0' : c.fase2 ? '#ffe0b0' : '#f4ffb0');
  iris.addColorStop(0.6, brava ? '#ff3b3b' : c.fase2 ? '#ff6a2a' : '#c8f03c');
  iris.addColorStop(1, brava ? '#6a0a10' : c.fase2 ? '#5a1a06' : '#3a5a10');
  g.fillStyle = iris;
  g.beginPath(); g.arc(ix, iy, 20, 0, TAU); g.fill();
  const guiando = a && a.tipo === 'guiados' && a.fase === 'aviso';
  if (guiando) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    brilho(g, ix, iy, 26, '#ff5fd2', 0.8 + 0.2 * Math.sin(t * 30), halos);
    g.restore();
  }
  g.fillStyle = '#05030a';
  g.beginPath(); g.arc(ix, iy, guiando ? 11 : 8, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)';
  g.beginPath(); g.arc(ix - 5, iy - 6, 3.4, 0, TAU); g.fill();
  if (chorando) {
    // 4 lágrimas de fogo crescendo embaixo do olho
    const k = 1 - a.t / 0.6;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const dx of [-36, -12, 12, 36]) brilho(g, x + dx, y + 40, 6 + 10 * k, '#ffb02e', 0.7 + 0.3 * Math.sin(t * 30 + dx), halos);
    g.restore();
  }
}

/* ---------- Colosso Lunar (etapa F) ---------- */
// O mesmo gigante de pedra da lua do 3D, desenhado no canvas: tronco, ombros, braços, cabeça com olhos de cristal,
// pedaços soltos embaixo, os punhos soltos (sobem antes do soco e voam até a coluna) e o coração atrás das placas.

const suave = (k) => k * k * (3 - 2 * k);
// rachaduras do corpo (px a partir do meio do chefão, y para baixo), como no 3D
const RACHADURAS_2D = [
  [[-16, -18], [-22, -26], [-18, -34], [-28, -41]], [[16, -18], [23, -25], [19, -34], [29, -40]], [[-3, -21], [2, -30], [-2, -40]],
  [[-26, 14], [-31, 22], [-27, 30]], [[26, 16], [31, 24]], [[-40, -25], [-50, -33], [-60, -27]], [[40, -26], [51, -35], [61, -29]],
];
const SOLTOS_2D = [[-22, 52, 10, 1.1], [18, 56, 9, 2.3], [-2, 66, 7.5, 3.7], [33, 45, 7, 4.1], [-36, 41, 6, 5.3]];

// Pedra irregular em volta de (x, y): `semente` muda o formato.
function pedra2d(g, x, y, rx, ry, semente, furia, claro = 0) {
  g.beginPath();
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + semente;
    const k = 0.82 + 0.18 * Math.sin(semente * 3.7 + i * 2.3);
    const px = x + Math.cos(a) * rx * k;
    const py = y + Math.sin(a) * ry * k;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.closePath();
  const gr = g.createLinearGradient(x - rx * 0.6, y - ry, x + rx * 0.4, y + ry);
  gr.addColorStop(0, furia ? '#9a7682' : ['#8c8f9b', '#a6a9b3'][claro]);
  gr.addColorStop(1, furia ? '#3e2630' : '#373943');
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = '#120e1a';
  g.lineWidth = 1.5;
  g.stroke();
}

// Onde está o punho `i` (0 o esquerdo), quanto ele está aceso (0 a 1) e o tamanho (cresce ao descer no soco).
function punho2d(c, i, x, y, t) {
  const [bx, by] = COLOSSO.punhos[i];
  const s = i ? 1 : -1;
  const px = x + bx;
  const py = y + by + Math.sin(t * 2.1 + i * 2) * 1.6;
  const chao = L.Y_JOGADOR + 8;
  const a = c.ataque;
  if (a && a.tipo === 'pedras' && a.fase === 'aviso') {
    // os dois sobem por cima da cabeça antes da chuva de pedras
    const k = suave(L.clamp(1 - a.t / AVISO_CHEFE.pedras, 0, 1));
    return [px + (x + s * 31 - px) * k, py + (y - 50 - py) * k, 0.6 * k, 1];
  }
  if (a && (a.tipo === 'soco' || a.tipo === 'punhos') && a.punhos.includes(i)) {
    if (a.fase === 'aviso') {
      const k = L.clamp(1 - a.t / AVISO_CHEFE[a.tipo], 0, 1);
      return [px + s * 6 * k + Math.sin(t * 60 + i) * 1.4 * k, py - 22 * suave(k), k, 1];
    }
    const k = L.clamp((SOCO_SEG - a.t) / SOCO_DESCIDA, 0, 1);
    const sx = px + s * 6;
    const sy = py - 22;
    const ex = a.xs[a.punhos.indexOf(i)];
    return [sx + (ex - sx) * k * k, sy + (chao - sy) * k * k, k >= 1 ? 0.4 : 1, 1 + 0.45 * k * k];
  }
  if (c.retorno && c.retorno.punhos.includes(i)) {
    const k = suave(1 - Math.max(0, c.retorno.t) / VOLTA_DO_PUNHO);
    const ex = c.retorno.deCima ? x + s * 31 : c.retorno.xs[c.retorno.punhos.indexOf(i)];
    const ey = c.retorno.deCima ? y - 50 : chao;
    return [ex + (px - ex) * k, ey + (py - ey) * k, c.retorno.deCima ? 0 : 0.4 * (1 - k), c.retorno.deCima ? 1 : 1 + 0.45 * (1 - k)];
  }
  return [px, py, 0, 1];
}

// Placa do peito (a mesma do 3D): laje com a borda de dentro em zigue-zague, da dobradiça (x = 0) até o meio do peito
// (y para cima). Abrindo, fica estreita (vista de lado) e vai para fora.
const PLACA_2D = [[-1, 19], [-12, 21.5], [-22.5, 18.5], [-22, 11], [-24.6, 4], [-22, -4], [-24.6, -11], [-22.5, -18.5], [-12, -21.5], [-1, -19], [1, 0]];
const VEIAS_PLACA_2D = [[[-3, 15], [-9, 9], [-7, 2]], [[-5, -7], [-12, -12], [-10, -18]], [[-15, 17], [-18, 10]]];
function placa2d(g, x, cy, s, ab, furia, cor, t) {
  const hx = x + s * (27 + 5 * ab);
  const larg = 1 - 0.72 * ab;
  const ponto = ([dx, dy]) => [hx + s * dx * larg, cy - dy];
  g.beginPath();
  PLACA_2D.forEach((pt, i) => {
    const [px, py] = ponto(pt);
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  });
  g.closePath();
  const gr = g.createLinearGradient(hx, cy - 22, hx - s * 24 * larg, cy + 22);
  gr.addColorStop(0, furia ? '#9a7682' : '#a6a9b3');
  gr.addColorStop(1, furia ? '#3e2630' : '#4a4d58');
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = '#120e1a';
  g.lineWidth = 1.5;
  g.stroke();
  if (larg < 0.5) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = cor;
  g.lineWidth = 1.3;
  g.globalAlpha = 0.7 + 0.2 * Math.sin(t * 3.2);
  for (const linha of VEIAS_PLACA_2D) {
    g.beginPath();
    linha.forEach((pt, i) => {
      const [px, py] = ponto(pt);
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    });
    g.stroke();
  }
  g.restore();
}

// Quanto as placas do peito estão abertas (0 a 1), pelo tempo que falta para fechar.
function aberturaDoPeito(c) {
  if (c.fechado) return 0;
  const def = CHEFES[c.indice];
  const total = def.aberto * (c.fase2 ? 0.85 : 1);
  return L.clamp(Math.min((total - c.estadoT) / 0.25, c.estadoT / 0.2), 0, 1);
}

function desenharColosso(g, c, x, y, t, jx, halos) {
  const a = c.ataque;
  const furia = c.fase2;
  const cor = corDoChefe(c);
  const ruge = c.rugido > 0 ? c.rugido / RUGIDO : 0;
  const kp = a && a.tipo === 'pedras' && a.fase === 'aviso' ? L.clamp(1 - a.t / AVISO_CHEFE.pedras, 0, 1) : 0;
  // pedaços soltos embaixo (flutuam, presos por energia)
  for (const [dx, dy, tam, sem] of SOLTOS_2D) {
    const px = x + dx + Math.sin(t * 1.3 + sem) * 1.6;
    const py = y + dy + Math.sin(t * 1.9 + sem) * 2.4;
    if (halos) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      brilho(g, px, py, tam * 1.8, cor, 0.25, halos);
      g.restore();
    }
    pedra2d(g, px, py, tam, tam * 0.8, sem, furia);
  }
  // braços: do ombro ao cotovelo e ao pulso (o punho fica solto)
  for (const s of [-1, 1]) {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = '#120e1a';
    g.lineWidth = 19;
    g.beginPath(); g.moveTo(x + s * 48, y - 28); g.lineTo(x + s * 62, y); g.lineTo(x + s * 64, y + 11); g.stroke();
    g.strokeStyle = furia ? '#6a4c58' : '#5d606b';
    g.lineWidth = 15;
    g.stroke();
  }
  // tronco: quadril, barriga, peito e as pedras dos lados
  pedra2d(g, x, y + 35, 26, 10, 0.4, furia);
  pedra2d(g, x, y + 5, 33, 25, 1.3, furia);
  pedra2d(g, x - 31, y - 8, 14, 13, 2.1, furia, 1);
  pedra2d(g, x + 31, y - 8, 14, 13, 2.9, furia, 1);
  pedra2d(g, x, y - 24, 44, 21, 0.7, furia, 1);
  // ombros
  for (const s of [-1, 1]) pedra2d(g, x + s * 50, y - 31, 19, 17, 3.3 + s, furia, 1);
  // o buraco do coração e o coração
  const ab = aberturaDoPeito(c);
  const cy = y + COLOSSO.coracao[1];
  g.fillStyle = '#120e1a';
  g.beginPath(); g.arc(x, cy, 26, 0, TAU); g.fill();
  const coracao = c.partes[0];
  if (ab <= 0.05 && halos) {
    // fechado: a luz do coração escapa pelas frestas das placas
    g.save();
    g.globalCompositeOperation = 'lighter';
    brilho(g, x, cy, 16 + 3 * Math.sin(t * 6), cor, 0.45, halos);
    g.restore();
  }
  if (ab > 0.05) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    brilho(g, x, cy, 30 + 14 * ab, cor, 0.5 + 0.5 * ab, halos);
    g.restore();
    const bate = 1 + 0.08 * Math.max(0, Math.sin(t * 6));
    const gr = g.createLinearGradient(x - 11, cy - 16, x + 11, cy + 16);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.5, coracao.flash > 0 ? '#ffffff' : cor);
    gr.addColorStop(1, coracao.flash > 0 ? '#ffffff' : furia ? '#6a1a08' : '#0e5a78');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x, cy - 17 * bate); g.lineTo(x + 11 * bate, cy); g.lineTo(x, cy + 17 * bate); g.lineTo(x - 11 * bate, cy);
    g.closePath();
    g.fill();
  }
  // as placas do peito: fechadas cobrem o coração; abertas vão para os lados
  for (const s of [-1, 1]) placa2d(g, x, cy, s, ab, furia, cor, t);
  if (ab <= 0.05) {
    // fechado: a luz do coração escapa pelas frestas do meio
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const dy of [-11, 4]) brilho(g, x, cy + dy, 7 + Math.sin(t * 6), cor, 0.75, halos);
    g.strokeStyle = cor;
    g.lineWidth = 1.4;
    g.globalAlpha = 0.8;
    g.beginPath(); g.moveTo(x, cy - 19); g.lineTo(x + 1.5, cy - 11); g.lineTo(x - 1, cy - 4); g.lineTo(x + 1.5, cy + 4); g.lineTo(x - 1, cy + 11); g.lineTo(x, cy + 19); g.stroke();
    g.restore();
  }
  // rachaduras acesas
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = cor;
  g.lineWidth = 1.6 + ruge;
  g.globalAlpha = 0.75 + 0.2 * Math.sin(t * 3.2) + (furia ? 0.1 : 0);
  for (const linha of RACHADURAS_2D) {
    g.beginPath();
    linha.forEach(([dx, dy], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
    g.stroke();
  }
  g.restore();
  // espinhos de cristal nos ombros e a cabeça (olha para a nave) com a coroa de cristal
  g.fillStyle = cor;
  for (const s of [-1, 1]) {
    for (const [bx, by, px, py] of [[50, -42, 58, -62], [60, -36, 74, -50], [41, -40, 42, -55]]) {
      g.beginPath(); g.moveTo(x + s * (bx - 3), y + by); g.lineTo(x + s * px, y + py); g.lineTo(x + s * (bx + 3), y + by + 2); g.closePath(); g.fill();
    }
  }
  const hx = x + L.clamp((jx - x) / 26, -4, 4);
  const hy = y - 45;
  for (const [bx, py] of [[-10, -17.5], [0, -20.5], [10, -17.5]]) {
    g.beginPath(); g.moveTo(hx + bx - 3, hy - 10); g.lineTo(hx + bx * 1.4, hy + py); g.lineTo(hx + bx + 3, hy - 10); g.closePath(); g.fill();
  }
  pedra2d(g, hx, hy, 18.5, 15.5, 5.1, furia, 1);
  // boca: abre no rugido
  g.fillStyle = '#120e1a';
  g.fillRect(hx - 8.5, hy + 6, 17, 2.5 + ruge * 7);
  g.strokeStyle = '#120e1a';
  g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(hx - 17, hy - 6); g.lineTo(hx + 17, hy - 6); g.stroke(); // a testa
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) {
    brilho(g, hx + s * 8, hy - 1, 9 + 6 * kp, cor, 0.7 + 0.3 * kp, halos);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(hx + s * 3, hy + 0.5); g.lineTo(hx + s * 12.5, hy - 3); g.stroke();
  }
  if (kp > 0) brilho(g, x, y - 62, 12 + 26 * kp, cor, 0.4 + 0.6 * kp, halos); // a energia entre as mãos
  g.restore();
  // punhos
  for (const i of [0, 1]) {
    const [px, py, carga, e] = punho2d(c, i, x, y, t);
    if (carga > 0.02) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      brilho(g, px, py + 4, (14 + 28 * carga) * e, carga > 0.8 ? '#ffffff' : cor, 0.35 + 0.65 * carga, halos);
      g.restore();
    }
    pedra2d(g, px, py, 16 * e, 15 * e, 6.2 + i, furia, 1);
    for (let k = 0; k < 4; k++) pedra2d(g, px + (-9 + k * 6) * e, py + 11 * e, 4.4 * e, 4 * e, 7 + k, furia);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = cor;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(px - 10 * e, py - 6 * e); g.lineTo(px - 3 * e, py - 2 * e); g.lineTo(px + 4 * e, py - 7 * e); g.lineTo(px + 11 * e, py - 3 * e);
    g.stroke();
    g.restore();
  }
  if (furia && halos) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) brilho(g, x + s * 50, y - 44, 20 + 5 * Math.sin(t * 11 + s), '#ff8a3a', 0.45, halos);
    g.restore();
  }
}

// Avisos do Colosso: a coluna onde o punho vai cair (pisca) e, depois, a onda de choque; os lugares da chuva de pedras.
function colunaDoSoco(g, cx, y0, k, t, cor) {
  const meia = COLOSSO.larguraDoSoco / 2;
  const forte = Math.floor(t * (10 + 14 * k)) % 2 === 0;
  g.save();
  g.fillStyle = rgba(cor, forte ? 0.2 : 0.1);
  g.fillRect(cx - meia, y0, meia * 2, L.ALTURA + 400 - y0);
  g.strokeStyle = cor;
  g.globalAlpha = forte ? 0.95 : 0.5;
  g.lineWidth = 2.5;
  g.setLineDash([10, 6]);
  for (const lado of [-1, 1]) { g.beginPath(); g.moveTo(cx + lado * meia, y0); g.lineTo(cx + lado * meia, L.ALTURA + 400); g.stroke(); }
  g.setLineDash([]);
  g.fillStyle = cor;
  // setas apontando para baixo, perto da nave, e o círculo onde o punho vai bater
  for (const lado of [-1, 1]) {
    const bx = cx + lado * 14;
    g.beginPath();
    g.moveTo(bx, L.Y_JOGADOR - 60);
    g.lineTo(bx - 8, L.Y_JOGADOR - 74);
    g.lineTo(bx + 8, L.Y_JOGADOR - 74);
    g.closePath();
    g.fill();
  }
  g.lineWidth = 2;
  g.beginPath(); g.ellipse(cx, L.Y_JOGADOR + 8, meia * (0.6 + 0.4 * k), 8, 0, 0, TAU); g.stroke();
  g.restore();
}

function choqueDoSoco(g, cx, y0, t, k, cor, halos) {
  const meia = COLOSSO.larguraDoSoco / 2;
  g.save();
  g.globalCompositeOperation = 'lighter';
  const forca = 1 - k * 0.7;
  if (halos) {
    const gr = g.createLinearGradient(cx - meia - 10, 0, cx + meia + 10, 0);
    gr.addColorStop(0, rgba(cor, 0));
    gr.addColorStop(0.5, rgba(cor, 0.55 * forca));
    gr.addColorStop(1, rgba(cor, 0));
    g.fillStyle = gr;
    g.fillRect(cx - meia - 10, y0, meia * 2 + 20, L.ALTURA + 400 - y0);
  }
  g.fillStyle = rgba(cor, 0.6 * forca);
  g.fillRect(cx - 4, y0, 8, L.ALTURA + 400 - y0);
  g.restore();
}

function avisosDoColosso(g, p, c, x, y, t, halos) {
  const a = c.ataque;
  const cor = corDoChefe(c);
  // onde cada pedra da chuva vai cair (um alvo na altura da nave, que fecha conforme ela chega)
  for (const s of p.disparos) {
    if (s.tipo !== 'pedra' || s.y > L.Y_JOGADOR - 20) continue;
    const k = L.clamp(1 - (L.Y_JOGADOR - s.y) / 600, 0, 1);
    g.save();
    g.strokeStyle = cor;
    g.globalAlpha = 0.5 + 0.4 * k;
    g.lineWidth = 2;
    g.beginPath(); g.ellipse(s.x, L.Y_JOGADOR + 4, 22 - 8 * k, 6, 0, 0, TAU); g.stroke();
    g.restore();
  }
  if (!a) return;
  if ((a.tipo === 'soco' || a.tipo === 'punhos') && a.fase === 'aviso') {
    const k = L.clamp(1 - a.t / AVISO_CHEFE[a.tipo], 0, 1);
    for (const cx of a.xs) colunaDoSoco(g, cx, y + 40, k, t, furiaOuAviso(c));
  } else if (a.tipo === 'soco' || a.tipo === 'punhos') {
    const passou = SOCO_SEG - a.t;
    if (passou >= SOCO_DESCIDA) {
      const k = (passou - SOCO_DESCIDA) / (SOCO_SEG - SOCO_DESCIDA);
      for (const cx of a.xs) choqueDoSoco(g, cx, y + 40, t, k, cor, halos);
    } else {
      for (const cx of a.xs) colunaDoSoco(g, cx, y + 40, 1, t, furiaOuAviso(c));
    }
  } else if (a.tipo === 'pedras' && a.fase === 'aviso') {
    // os lugares das pedras piscam: uma linha tracejada do alto e o alvo na altura da nave
    const k = L.clamp(1 - a.t / AVISO_CHEFE.pedras, 0, 1);
    const forte = Math.floor(t * (10 + 14 * k)) % 2 === 0;
    g.save();
    g.strokeStyle = cor;
    g.globalAlpha = forte ? 0.9 : 0.45;
    g.lineWidth = 2;
    g.setLineDash([6, 8]);
    for (const cx of a.xs) { g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, L.Y_JOGADOR - 14); g.stroke(); }
    g.setLineDash([]);
    for (const cx of a.xs) { g.beginPath(); g.ellipse(cx, L.Y_JOGADOR + 4, 22, 6, 0, 0, TAU); g.stroke(); }
    g.restore();
  }
}
// a coluna do soco avisa em vermelho (como os outros avisos de perigo); na fúria, na cor da fúria
const furiaOuAviso = (c) => (c.fase2 ? corDoChefe(c) : '#ff3b3b');

/* ---------- chefão inteiro e barra de vida ---------- */

// `escala`: pixels por unidade do jogo (para o casco guardado ficar nítido). `halos`: brilhos (qualidade).
// `soAvisos` (com o 3D): o corpo do chefão é da camada 3D; aqui ficam só as linhas de aviso e os raios, por cima.
export function desenharChefe(g, p, t, alfa, vista, escala, halos, soAvisos = false) {
  const c = p.chefe;
  if (!c) return;
  if (!c.vivo && c.morrendo <= 0) return;
  const x = L.entre(c.xa, c.x, alfa);
  const y = L.entre(c.ya, c.y, alfa);
  if (soAvisos) {
    if (c.vivo) desenharAvisosDoChefe(g, p, c, x, y, t, halos, vista);
    return;
  }
  if (c.vivo) desenharAvisosDoChefe(g, p, c, x, y, t, halos, vista);
  g.save();
  if (!c.vivo) {
    // explodindo: treme, pisca e vai sumindo
    const k = c.morrendo / DURACAO_MORTE;
    g.globalAlpha = Math.max(0, Math.min(1, k * 1.4));
    g.translate(Math.sin(t * 90) * 3 * k, Math.cos(t * 77) * 2 * k);
  } else if (c.rugido > 0) {
    // rugindo (entrou na 2ª fase): treme no lugar
    const k = c.rugido / RUGIDO;
    g.translate(Math.sin(t * 70) * 3.5 * k, Math.cos(t * 61) * 2.5 * k);
  }
  if (c.id === 'nave-mae') desenharNaveMae(g, c, x, y, t, escala, halos);
  else if (c.id === 'rainha') desenharRainha(g, c, x, y, t, halos);
  else if (c.id === 'colosso') desenharColosso(g, c, x, y, t, p.jx, halos);
  else desenharOlho(g, c, x, y, t, p.jx, halos);
  g.restore();
}

// Barra de vida no topo, logo abaixo do painel (desenhada no mesmo lugar do painel).
export function desenharBarraDoChefe(g, p, t) {
  const c = p.chefe;
  if (!c || (!c.vivo && c.morrendo <= 0) || c.y < 0) return;
  const def = CHEFES[c.indice];
  const frac = vidaDoChefe(c);
  const larg = 200;
  const x0 = (L.LARGURA - larg) / 2;
  const y0 = 112;
  g.save();
  g.textAlign = 'center';
  g.font = `900 10px ${FONTE}`;
  const cor = corDoChefe(c);
  g.fillStyle = cor;
  g.fillText(c.fase2 ? `${def.nome.toUpperCase()} · FÚRIA` : def.nome.toUpperCase(), L.LARGURA / 2, y0 - 4);
  g.fillStyle = 'rgba(8,10,30,.85)';
  g.fillRect(x0 - 2, y0 - 2, larg + 4, 10);
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(x0, y0, larg, 6);
  const pulsa = frac < 0.25 ? 0.7 + 0.3 * Math.sin(t * 12) : 1;
  g.globalAlpha = pulsa;
  g.fillStyle = cor;
  g.fillRect(x0, y0, larg * frac, 6);
  g.restore();
}
