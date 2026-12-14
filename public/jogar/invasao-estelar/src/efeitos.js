// Efeitos visuais (só desenho): faíscas, pedaços de nave, ondas de choque, pontos subindo, tremor de tela e
// rastro do motor. Ficam separados do motor da partida: o motor diz o que aconteceu (eventos), aqui se decide
// como mostrar. Nada daqui muda a partida.
import * as L from './logica.js?v=20';
import { TIPOS } from './naves.js?v=20';
import { RUGIDO } from './chefes.js?v=20';
import { AMEACA } from './dados.js?v=20';
import { CORES_MELHORIA, nomeDaMelhoria } from './desenho-oficina.js?v=20';

const TAU = Math.PI * 2;
const FONTE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export const CORES_CAPSULA = {
  duplo: '#5ef2ff',
  leque: '#7dd3ff',
  escudo: '#7f9bff',
  energia: '#3dffa5',
  lento: '#c08bff',
  bomba: '#ff9a3c',
};
export const NOMES_CAPSULA = {
  duplo: 'TIRO DUPLO',
  leque: 'LEQUE',
  escudo: 'ESCUDO',
  energia: '+10 S DE ENERGIA',
  lento: 'CÂMERA LENTA',
  bomba: 'BOMBA!',
};

// `rand`: sorteio só dos efeitos (não é o da partida). `tremorMax`: 0 a 1, para a opção "menos tremor".
export function novosEfeitos(rand = Math.random) {
  // fator: quanto das faíscas aparece (a qualidade automática diminui em celular fraco)
  return {
    rand, particulas: [], pedacos: [], ondas: [], textos: [], bolas: [], fumaca: [],
    tremor: 0, clarao: 0, corClarao: '255,120,60', fator: 1, tremorMax: 1,
    pedacos3d: false, // visual 3D: os pedaços das naves, dos chefões e do escudo da lâmina são da camada 3D (não são desenhados aqui)
  };
}

// Bola de fogo (ou de luz, com `luz`): um clarão que cresce rápido e some. `luz` é a cor de um brilho sem fogo
// (o clarão do tiro da nave, por exemplo).
function bola(ef, x, y, raio, dur = 0.34, luz = null) {
  ef.bolas.push({ x, y, t: 0, dur, raio, luz });
}

// Fumaça: nuvens escuras que saem devagar, crescem e somem.
function fumaca(ef, x, y, quantidade, espalha = 12, tom = 62) {
  const r = ef.rand;
  const total = Math.round(quantidade * ef.fator);
  for (let i = 0; i < total; i++) {
    const a = r() * TAU;
    const v = 8 + r() * 26;
    ef.fumaca.push({
      x: x + Math.cos(a) * espalha * r(), y: y + Math.sin(a) * espalha * r(), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 14,
      r: 4 + r() * 5, cresce: 9 + r() * 11, vida: 0.6 + r() * 0.5, max: 1.1, tom: tom + Math.round(r() * 26),
    });
  }
}

// Brasas: pontinhos acesos que caem devagar depois da explosão.
function brasas(ef, x, y, quantidade, forca) {
  const r = ef.rand;
  const total = Math.round(quantidade * ef.fator);
  for (let i = 0; i < total; i++) {
    const a = r() * TAU;
    const v = forca * (0.15 + r() * 0.35);
    ef.particulas.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, peso: 90,
      vida: 0.9 + r() * 0.7, max: 1.6, r: 1 + r() * 1.3, cor: r() < 0.5 ? '#ffb347' : '#ff7a3c',
    });
  }
}

function faiscas(ef, x, y, cor, quantidade, forca) {
  const r = ef.rand;
  const total = Math.max(2, Math.round(quantidade * ef.fator));
  for (let i = 0; i < total; i++) {
    const a = r() * TAU;
    const v = forca * (0.25 + r() * 0.75);
    ef.particulas.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      vida: 0.45 + r() * 0.45, max: 0.9, r: 1.2 + r() * 2.2, rastro: true,
      cor: r() < 0.3 ? '#ffffff' : r() < 0.55 ? '#ffd45e' : cor,
    });
  }
}

// Explosão: clarão e bola de fogo, faíscas com rastro, onda de choque, fumaça e brasas.
function explosao(ef, x, y, cor, quantidade, forca) {
  faiscas(ef, x, y, cor, quantidade, forca);
  ef.ondas.push({ x, y, t: 0, dur: 0.42, raio: forca * 0.3, cor });
  bola(ef, x, y, 12 + forca * 0.11, 0.3 + forca / 1500);
  fumaca(ef, x, y, 1 + quantidade / 7, forca * 0.05);
  brasas(ef, x, y, 2 + quantidade / 6, forca);
}

// A nave quebra em pedaços que giram e caem.
function quebrar(ef, x, y, cor, quantidade, tam = 1) {
  const r = ef.rand;
  const total = Math.max(3, Math.round(quantidade * Math.max(0.5, ef.fator)));
  for (let i = 0; i < total; i++) {
    const a = r() * TAU;
    const v = 60 + r() * 140;
    ef.pedacos.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      ang: r() * TAU, va: (r() - 0.5) * 14,
      tam: (3 + r() * 5) * tam, vida: 0.7 + r() * 0.5, max: 1.2,
      cor: r() < 0.35 ? '#2a2236' : cor,
    });
  }
}

function texto(ef, x, y, txt, cor, tam = 13, dur = 0.9) {
  ef.textos.push({ x, y, txt, cor, tam, vida: dur, max: dur });
}

function tremer(ef, quanto) {
  ef.tremor = Math.max(ef.tremor, quanto * ef.tremorMax);
}

// Transforma o que o motor avisou em efeitos na tela. Devolve quantos segundos o jogo deve parar (pausa
// curtinha nos impactos grandes); 0 na maioria das vezes.
export function reagir(ef, ev) {
  switch (ev.tipo) {
    case 'explosao': {
      const cor = TIPOS[ev.nave].cor;
      const tam = ev.filhote ? 0.6 : 1;
      explosao(ef, ev.x, ev.y, ev.elite ? '#ffd45e' : cor, ev.filhote ? 10 : ev.mini ? 40 : 18, ev.filhote ? 130 : ev.mini ? 300 : 190);
      if (ev.mini) {
        // o mini-chefão estoura grande, como um pedaço de chefão
        bola(ef, ev.x, ev.y, 70, 0.5);
        fumaca(ef, ev.x, ev.y, 8, 30);
        ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.8, raio: 220, cor: '#ffd45e' });
        texto(ef, ev.x, ev.y + 40, 'MINI-CHEFÃO DERROTADO!', '#ffd45e', 14, 1.6);
        tremer(ef, 0.4);
      }
      if (!ef.pedacos3d) quebrar(ef, ev.x, ev.y, cor, ev.mini ? 16 : ev.grande ? 10 : 7, ev.mini ? 2 : tam);
      if (ev.pontos) texto(ef, ev.x, ev.y - 6, ev.mult > 1 ? `+${ev.pontos} ×${ev.mult}` : `+${ev.pontos}`, ev.mult > 1 ? '#ffd45e' : '#ffffff', ev.mult > 1 ? 14 : 12);
      if (ev.grande) {
        tremer(ef, 0.18);
        return 0.05;
      }
      return 0;
    }
    case 'dano':
      faiscas(ef, ev.x, ev.y + 10, ev.elite ? '#ffd45e' : '#ffffff', ev.elite ? 9 : 6, 120);
      bola(ef, ev.x, ev.y + 10, ev.mini ? 22 : 11, 0.12);
      return 0;
    // etapa D: monstros mais espertos
    case 'protecao':
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.35, raio: 34, cor: '#5ff2ff' });
      return 0;
    case 'protecao_quebrou':
    case 'protecao_some':
      if (!ef.pedacos3d) quebrar(ef, ev.x, ev.y, '#5ff2ff', 6, 0.7);
      faiscas(ef, ev.x, ev.y, '#bff9ff', 8, 130);
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.3, raio: 36, cor: '#5ff2ff' });
      if (ev.tipo === 'protecao_quebrou') texto(ef, ev.x, ev.y - 26, 'ESCUDO!', '#5ff2ff', 10, 0.6);
      return 0;
    case 'raiva':
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.4, raio: 85, cor: '#ff3b3b' });
      return 0;
    case 'travou':
      ef.ondas.push({ x: ev.alvo, y: L.Y_JOGADOR, t: 0, dur: 0.25, raio: 22, cor: '#ff3355' });
      return 0;
    case 'mini':
      texto(ef, L.LARGURA / 2, 205, 'MINI-CHEFÃO!', '#ffd45e', 18, 1.6);
      tremer(ef, 0.25);
      return 0;
    case 'escudo_quebrou':
      if (!ef.pedacos3d) quebrar(ef, ev.x, ev.y + 14, '#7fe9ff', 8, 0.8);
      ef.ondas.push({ x: ev.x, y: ev.y + 12, t: 0, dur: 0.3, raio: 40, cor: '#7fe9ff' });
      return 0.03;
    case 'furia':
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.4, raio: 50, cor: '#ff3b3b' });
      texto(ef, ev.x, ev.y - 22, 'FÚRIA!', '#ff5a5a', 11, 0.7);
      return 0.03;
    case 'perdeu':
      explosao(ef, ev.x, ev.y, '#ff8a3c', 36, 260);
      if (!ef.pedacos3d) quebrar(ef, ev.x, ev.y, '#c9d4ff', 10, 1.1);
      tremer(ef, 0.45);
      ef.clarao = 0.35;
      ef.corClarao = '255,120,60';
      return 0.12;
    case 'escudo_gasto':
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.5, raio: 70, cor: '#7f9bff' });
      faiscas(ef, ev.x, ev.y, '#a9bcff', 14, 160);
      texto(ef, ev.x, ev.y - 40, 'ESCUDO!', '#a9bcff', 12, 0.8);
      tremer(ef, 0.12);
      return 0.05;
    case 'tiro':
      // clarão na ponta da nave a cada tiro
      bola(ef, ev.x, ev.y + 2, 10, 0.08, '140,245,255');
      for (let i = 0; i < Math.max(1, Math.round(3 * ef.fator)); i++) {
        ef.particulas.push({ x: ev.x, y: ev.y, vx: (ef.rand() - 0.5) * 70, vy: -20 - ef.rand() * 40, vida: 0.15, max: 0.15, r: 1.4, cor: '#9ff6ff' });
      }
      return 0;
    case 'bomba':
      explosao(ef, ev.x, ev.y, '#ffb02e', 14, 150);
      return 0;
    case 'raio':
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.25, raio: 30, cor: '#ff3b3b' });
      return 0;
    case 'teia':
      faiscas(ef, ev.x, ev.y, '#e6e6ff', 10, 90);
      texto(ef, ev.x, ev.y - 40, 'TEIA!', '#e6e6ff', 11, 0.7);
      return 0;
    case 'capsula':
      ef.ondas.push({ x: ev.x, y: ev.y + 20, t: 0, dur: 0.45, raio: 55, cor: CORES_CAPSULA[ev.capsula] || '#ffffff' });
      texto(ef, ev.x, ev.y - 20, NOMES_CAPSULA[ev.capsula] || '', CORES_CAPSULA[ev.capsula] || '#ffffff', 13, 1.1);
      return 0;
    case 'bomba_jogador':
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.7, raio: 520, cor: '#ffe0a8' });
      ef.clarao = 0.25;
      ef.corClarao = '255,230,170';
      return 0.06;
    case 'meteoro_quebrou':
      quebrar(ef, ev.x, ev.y, '#8a6a52', 9, 1.2);
      faiscas(ef, ev.x, ev.y, '#ff9a3c', 12, 160);
      fumaca(ef, ev.x, ev.y, 5, 10, 80); // poeira da pedra
      return 0;
    case 'meteoro_passou':
      return 0;
    case 'fugiram':
      texto(ef, ev.x, ev.y, 'AS NAVES FUGIRAM!', '#ffd45e', 16, 1.4);
      return 0;
    // chefões
    case 'casco':
      faiscas(ef, ev.x, ev.y, '#ffb02e', 4, 110);
      bola(ef, ev.x, ev.y, 8, 0.1, '255,190,90');
      return 0;
    case 'dano_chefe':
      faiscas(ef, ev.x, ev.y, '#ffffff', 5, 120);
      bola(ef, ev.x, ev.y, 13, 0.14);
      return 0;
    case 'parte_caiu':
      explosao(ef, ev.x, ev.y, '#ff6a4c', 22, 210);
      bola(ef, ev.x, ev.y, 46, 0.45);
      if (!ef.pedacos3d) quebrar(ef, ev.x, ev.y, '#57475f', 9, 1.1);
      tremer(ef, 0.2);
      return 0.06;
    case 'parte':
    case 'chefe_caiu':
      if (ev.pontos) texto(ef, ev.x, ev.y - 16, `+${ev.pontos}`, '#ffd45e', ev.tipo === 'chefe_caiu' ? 22 : 16, 1.3);
      return 0;
    case 'ameaca': {
      // onda perfeita: a ameaça sobe (issue #37). O texto fica acima da faixa da próxima onda.
      const mult = (1 + AMEACA.pontosPorNivel * ev.nivel).toFixed(1).replace('.', ',');
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 1.1, raio: 340, cor: '#ff5f6d' });
      texto(ef, ev.x, 228, 'ONDA PERFEITA!', '#7dff9a', 17, 2.1);
      texto(ef, ev.x, 250, `AMEAÇA ${ev.nivel} · PONTOS ×${mult}`, '#ff7a84', 13, 2.1);
      return 0;
    }
    case 'chefe_fase2':
      // 2ª fase: o chefão ruge (onda de choque vermelha, a tela treme e o aviso)
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.9, raio: 320, cor: '#ff3b3b' });
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.6, raio: 150, cor: '#ffd45e' });
      faiscas(ef, ev.x, ev.y, '#ff6a4c', 18, 260);
      tremer(ef, 0.5);
      ef.clarao = 0.3;
      ef.corClarao = '255,50,50';
      texto(ef, ev.x, ev.y + 74, 'FÚRIA!', '#ff5a5a', 22, 1.6);
      return 0;
    // Colosso Lunar (etapa F)
    case 'soco':
      // o punho bate no chão: onda de choque, poeira e pedrinhas da lua, e a tela treme
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.45, raio: 70, cor: '#9fe8ff' });
      if (!ef.pedacos3d) quebrar(ef, ev.x, ev.y, '#5e5674', 6, 1);
      fumaca(ef, ev.x, ev.y, 5, 16, 90);
      faiscas(ef, ev.x, ev.y, '#9fe8ff', 8, 150);
      tremer(ef, 0.3);
      return 0;
    case 'peito':
      // as placas do peito abriram: o coração fica à mostra (as 3 primeiras vezes, a dica)
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.5, raio: 60, cor: '#6fe0ff' });
      ef.dicasDoCoracao = (ef.dicasDoCoracao || 0) + 1;
      if (ef.dicasDoCoracao <= 3) texto(ef, ev.x, ev.y + 52, 'ATIRE NO CORAÇÃO!', '#9fe8ff', 12, 1.1);
      return 0;
    case 'chefe_derrotado':
      explosao(ef, ev.x, ev.y, '#ffd45e', 60, 340);
      bola(ef, ev.x, ev.y, 120, 0.9);
      fumaca(ef, ev.x, ev.y, 14, 60);
      if (!ef.pedacos3d) quebrar(ef, ev.x, ev.y, '#57475f', 22, 1.8);
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 1.1, raio: 420, cor: '#ffffff' });
      tremer(ef, 0.6);
      ef.clarao = 0.6;
      ef.corClarao = '255,230,190';
      texto(ef, ev.x, ev.y + 60, 'CHEFÃO DERROTADO!', '#ffd45e', 20, 2);
      return 0.3;
    case 'salto':
      return 0;
    case 'fase':
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.9, raio: 260, cor: '#ffd45e' });
      return 0;
    case 'vida':
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.7, raio: 90, cor: '#7dff9a' });
      texto(ef, ev.x, ev.y - 44, '+1 NAVE', '#7dff9a', 13, 1.1);
      return 0;
    // oficina (etapa E): a melhoria escolhida chega na nave; o escudo extra volta; o drone atira
    case 'melhoria': {
      const cor = CORES_MELHORIA[ev.melhoria] || '#ffffff';
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.9, raio: 150, cor });
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.55, raio: 70, cor: '#ffffff' });
      faiscas(ef, ev.x, ev.y, cor, 26, 220);
      const nome = nomeDaMelhoria(ev.melhoria).toUpperCase();
      texto(ef, ev.x, ev.y - 56, ev.nivel > 1 ? `${nome} ${ev.nivel}` : nome, cor, 14, 1.6);
      ef.clarao = 0.2;
      ef.corClarao = '255,255,255';
      return 0;
    }
    case 'escudo_novo':
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.6, raio: 60, cor: '#8fa8ff' });
      faiscas(ef, ev.x, ev.y, '#a9bcff', 10, 120);
      texto(ef, ev.x, ev.y - 44, 'ESCUDO EXTRA', '#a9bcff', 11, 1.1);
      return 0;
    case 'tiro_drone':
      bola(ef, ev.x, ev.y + 2, 7, 0.07, '125,255,154');
      return 0;
    // esquadrão (Etapa 4)
    case 'resgate':
      ef.ondas.push({ x: ev.x, y: ev.y, t: 0, dur: 0.8, raio: 110, cor: '#7dff9a' });
      texto(ef, ev.x, ev.y - 50, 'RESGATE!', '#7dff9a', 15, 1.3);
      return 0;
    case 'caiu':
      texto(ef, ev.x, ev.y - 64, 'PASSE POR CIMA PARA SALVAR', '#ff8fb8', 10, 2);
      return 0;
    default:
      return 0;
  }
}

export function atualizarEfeitos(ef, dt) {
  for (const p of ef.particulas) {
    p.vida -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 1 - Math.min(1, 2.2 * dt);
    p.vy *= 1 - Math.min(1, 2.2 * dt);
    if (p.peso) p.vy += p.peso * dt; // brasas caem
  }
  for (const b of ef.bolas) b.t += dt;
  ef.bolas = ef.bolas.filter((b) => b.t < b.dur);
  for (const f of ef.fumaca) {
    f.vida -= dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vx *= 1 - Math.min(1, 1.6 * dt);
    f.vy = f.vy * (1 - Math.min(1, 1.6 * dt)) - 6 * dt; // sobe devagar
  }
  ef.fumaca = ef.fumaca.filter((f) => f.vida > 0);
  ef.particulas = ef.particulas.filter((p) => p.vida > 0);
  for (const p of ef.pedacos) {
    p.vida -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt; // os pedaços caem
    p.vx *= 1 - Math.min(1, 1.2 * dt);
    p.ang += p.va * dt;
  }
  ef.pedacos = ef.pedacos.filter((p) => p.vida > 0);
  for (const o of ef.ondas) o.t += dt;
  ef.ondas = ef.ondas.filter((o) => o.t < o.dur);
  for (const t of ef.textos) {
    t.vida -= dt;
    t.y -= 38 * dt;
  }
  ef.textos = ef.textos.filter((t) => t.vida > 0);
  ef.tremor = Math.max(0, ef.tremor - dt);
  ef.clarao = Math.max(0, ef.clarao - dt);
}

// Inimigo ferido (quem aguenta 2 tiros, depois do 1º): solta fumaça e, às vezes, faíscas.
export function fumacaDeDano(ef, x, y, dt) {
  const r = ef.rand;
  if (r() < dt * 9 * ef.fator) {
    ef.fumaca.push({
      x: x + (r() - 0.5) * 18, y: y - 6, vx: (r() - 0.5) * 10, vy: -20 - r() * 14,
      r: 3 + r() * 3, cresce: 10 + r() * 8, vida: 0.6 + r() * 0.3, max: 0.9, tom: 50 + Math.round(r() * 20),
    });
  }
  if (r() < dt * 2.5) faiscas(ef, x + (r() - 0.5) * 16, y, '#ffb347', 2, 90);
}

// Enquanto o chefão cai: explosões pipocando pelo corpo dele.
export function chefeExplodindo(ef, x, y, larg, dt) {
  const r = ef.rand;
  if (r() < dt * 14) {
    const ex = x + (r() - 0.5) * larg;
    const ey = y + (r() - 0.5) * 60;
    explosao(ef, ex, ey, r() < 0.5 ? '#ff9a3c' : '#ffd45e', 12, 150);
    if (r() < 0.4) quebrar(ef, ex, ey, '#3a2c44', 4, 1);
  }
}

// Faíscas saindo dos motores da nave do jogador.
export function rastroDoMotor(ef, x, y, dt) {
  const r = ef.rand;
  if (r() < dt * 40 * ef.fator) {
    ef.particulas.push({
      x: x + (r() - 0.5) * 8, y: y + 28, vx: (r() - 0.5) * 24, vy: 70 + r() * 60,
      vida: 0.3, max: 0.3, r: 1 + r() * 1.2, cor: r() < 0.5 ? '#ffb347' : '#8fe9ff',
    });
  }
}

export function deslocamentoDoTremor(ef) {
  if (ef.tremor <= 0) return { x: 0, y: 0 };
  const f = Math.min(1, ef.tremor / 0.45) * 7;
  return { x: (ef.rand() - 0.5) * f, y: (ef.rand() - 0.5) * f };
}

// Quando o chefão chega (e quando ruge, ao entrar na 2ª fase), a câmera chega um pouco mais perto: tudo cresce até
// 6% em volta de um ponto entre o chefão e a nave (y = Y_APROXIMACAO), e depois volta. Nessas horas ele não ataca.
// Só desenho (vale para o 2D e o 3D). Com "menos tremor", não. Devolve { zoom, zy }, para juntar ao tremor.
export const Y_APROXIMACAO = 380;
const suaveEntre = (a, b, x) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export function aproximacaoDoChefe(p, ef) {
  const c = p.chefe;
  if (!c || !c.vivo || ef.tremorMax <= 0) return { zoom: 1, zy: Y_APROXIMACAO };
  let z = 0.06 * suaveEntre(0.1, 1.3, c.t) * (1 - suaveEntre(2.3, 3.3, c.t));
  if (c.rugido > 0) z = Math.max(z, 0.045 * Math.sin(Math.PI * (1 - c.rugido / RUGIDO)));
  return { zoom: 1 + z, zy: Y_APROXIMACAO };
}

// Imagens prontas (feitas uma vez só, no navegador): fogo, luz de cada cor e fumaça de cada tom.
const imagens = new Map();
function imagem(chave, paradas) {
  let c = imagens.get(chave);
  if (!c) {
    c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const gc = c.getContext('2d');
    const gr = gc.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [k, cor] of paradas) gr.addColorStop(k, cor);
    gc.fillStyle = gr;
    gc.fillRect(0, 0, 64, 64);
    imagens.set(chave, c);
  }
  return c;
}
const FOGO = [[0, 'rgba(255,255,240,1)'], [0.22, 'rgba(255,232,150,.95)'], [0.45, 'rgba(255,150,60,.75)'], [0.75, 'rgba(215,60,30,.3)'], [1, 'rgba(120,20,10,0)']];
const luz = (rgb) => [[0, 'rgba(255,255,255,1)'], [0.3, `rgba(${rgb},.8)`], [1, `rgba(${rgb},0)`]];
const nuvem = (t) => [[0, `rgba(${t},${t},${t + 10},.85)`], [0.55, `rgba(${t},${t},${t + 10},.4)`], [1, `rgba(${t},${t},${t + 10},0)`]];

export function desenharEfeitos(g, ef) {
  // fumaça (por baixo do resto, sem brilho)
  for (const f of ef.fumaca) {
    const k = Math.max(0, f.vida / f.max);
    const tom = Math.round(f.tom / 10) * 10;
    const raio = f.r + f.cresce * (1 - k);
    g.globalAlpha = Math.min(1, k * 1.4) * 0.55;
    g.drawImage(imagem(`f${tom}`, nuvem(tom)), f.x - raio, f.y - raio, raio * 2, raio * 2);
  }
  g.globalAlpha = 1;
  // pedaços (sem brilho, por cima do fundo)
  for (const p of ef.pedacos) {
    const k = Math.max(0, p.vida / p.max);
    g.globalAlpha = Math.min(1, k * 1.6);
    g.fillStyle = p.cor;
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.ang);
    g.beginPath();
    g.moveTo(-p.tam, -p.tam * 0.6);
    g.lineTo(p.tam, -p.tam * 0.2);
    g.lineTo(-p.tam * 0.3, p.tam * 0.8);
    g.closePath();
    g.fill();
    g.restore();
  }
  g.globalAlpha = 1;
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const o of ef.ondas) {
    const k = o.t / o.dur;
    g.globalAlpha = (1 - k) * 0.85;
    g.strokeStyle = o.cor;
    g.lineWidth = 3 * (1 - k) + 0.5;
    g.beginPath();
    g.arc(o.x, o.y, 6 + o.raio * k, 0, TAU);
    g.stroke();
  }
  // bolas de fogo e clarões: crescem rápido e somem
  for (const b of ef.bolas) {
    const k = b.t / b.dur;
    const raio = b.raio * (0.35 + 0.65 * (1 - (1 - k) * (1 - k)));
    const img = b.luz ? imagem(`l${b.luz}`, luz(b.luz)) : imagem('fogo', FOGO);
    if (!b.luz && b.raio >= 40) {
      // a luz das explosões grandes clareia em volta
      g.globalAlpha = 0.16 * (1 - k);
      g.drawImage(img, b.x - raio * 2.6, b.y - raio * 2.6, raio * 5.2, raio * 5.2);
    }
    g.globalAlpha = Math.max(0, 1 - k * k);
    g.drawImage(img, b.x - raio, b.y - raio, raio * 2, raio * 2);
  }
  g.lineCap = 'round';
  for (const p of ef.particulas) {
    const k = p.vida / p.max;
    g.globalAlpha = Math.max(0, Math.min(1, k * 1.2));
    if (p.rastro) {
      // faísca com rastro: um risco na direção em que voa
      g.strokeStyle = p.cor;
      g.lineWidth = p.r * (0.5 + k * 0.6);
      g.beginPath();
      g.moveTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
      g.lineTo(p.x, p.y);
      g.stroke();
      continue;
    }
    g.fillStyle = p.cor;
    g.beginPath();
    g.arc(p.x, p.y, p.r * (0.5 + k * 0.7), 0, TAU);
    g.fill();
  }
  g.restore();
  g.globalAlpha = 1;
  // pontos e avisos subindo
  if (ef.textos.length) {
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const t of ef.textos) {
      const k = t.vida / t.max;
      g.globalAlpha = Math.min(1, k * 2.2);
      g.font = `900 ${t.tam}px ${FONTE}`;
      g.lineWidth = 3;
      g.strokeStyle = 'rgba(3,4,18,.85)';
      g.strokeText(t.txt, t.x, t.y);
      g.fillStyle = t.cor;
      g.fillText(t.txt, t.x, t.y);
    }
    g.restore();
    g.globalAlpha = 1;
  }
}
