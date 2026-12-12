// Quadros por segundo do Teste 3D (etapa A do plano 3D, issue #31): mostra na tela durante a partida e faz o resumo
// no fim (a média, o pior segundo e se o celular foi ficando mais lento, que é o sinal de que esquentou).
// Só contas, sem tela: testado com node --test.

const AQUECIMENTO = 2; // segundos ignorados no começo (o celular ainda está carregando coisas)

export function novaMedida() {
  return { aquecimento: AQUECIMENTO, quadros: 0, tempo: 0, segundos: [], noSegundo: 0, tempoNoSegundo: 0, ultimo: 0 };
}

// Conta um quadro que levou `dt` segundos. Pausa ou aba escondida (quadro de mais de 1/4 s) não contam.
export function contarQuadro3d(m, dt) {
  if (!(dt > 0) || dt > 0.25) return;
  if (m.aquecimento > 0) {
    m.aquecimento -= dt;
    return;
  }
  m.quadros++;
  m.tempo += dt;
  m.noSegundo++;
  m.tempoNoSegundo += dt;
  if (m.tempoNoSegundo >= 1) {
    m.ultimo = m.noSegundo / m.tempoNoSegundo;
    m.segundos.push(m.ultimo);
    m.noSegundo = 0;
    m.tempoNoSegundo = 0;
  }
}

const media = (lista) => (lista.length ? lista.reduce((a, b) => a + b, 0) / lista.length : 0);

// Resumo da partida: números redondos. `comeco` e `fim` só aparecem em partidas de 2 minutos ou mais.
export function resumoDaMedida(m) {
  const s = m.segundos;
  const r = {
    media: m.tempo > 0 ? Math.round(m.quadros / m.tempo) : 0,
    pior: s.length ? Math.round(Math.min(...s)) : 0,
    segundos: s.length,
    comeco: null,
    fim: null,
  };
  if (s.length >= 120) {
    r.comeco = Math.round(media(s.slice(0, 60)));
    r.fim = Math.round(media(s.slice(-60)));
  }
  return r;
}

// O texto do fim da partida, em português simples.
export function textoDaMedida(r, nivel) {
  if (!r.segundos) return 'Teste 3D: a partida foi curta demais para medir.';
  const partes = [`Teste 3D: ${r.media} quadros por segundo em média (o pior segundo teve ${r.pior}).`];
  if (r.comeco !== null) {
    const caiu = r.comeco - r.fim >= 6;
    partes.push(`No primeiro minuto, ${r.comeco}; no último, ${r.fim}${caiu ? ': foi ficando mais lento, o celular pode ter esquentado' : ''}.`);
  }
  partes.push(nivel > 0 ? `O jogo tirou alguns enfeites para não travar (qualidade ${4 - nivel} de 4).` : 'Qualidade máxima o tempo todo.');
  return partes.join(' ');
}
