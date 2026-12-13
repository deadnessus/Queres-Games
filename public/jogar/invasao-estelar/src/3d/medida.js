// Quadros por segundo do visual 3D (etapa A do plano 3D, issue #31): o resumo do fim da partida (a média, o pior
// segundo e se o celular foi ficando mais lento, que é o sinal de que esquentou). Desde a etapa C (issue #33), com o 3D
// como padrão, o texto só aparece com ?qps no endereço; sem ele, o fim da partida só avisa quando o 3D ficou pesado.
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
  if (!r.segundos) return '3D: a partida foi curta demais para medir.';
  const partes = [`3D: ${r.media} quadros por segundo em média (o pior segundo teve ${r.pior}).`];
  if (r.comeco !== null) {
    const caiu = r.comeco - r.fim >= 6;
    partes.push(`No primeiro minuto, ${r.comeco}; no último, ${r.fim}${caiu ? ': foi ficando mais lento, o celular pode ter esquentado' : ''}.`);
  }
  partes.push(nivel > 0 ? `O jogo tirou alguns enfeites para não travar (qualidade ${4 - nivel} de 4).` : 'Qualidade máxima o tempo todo.');
  return partes.join(' ');
}

// O 3D ficou pesado demais neste aparelho: mesmo com a qualidade mais baixa (`nivel` 3, o último de qualidade.js), a
// média ficou abaixo de 28 quadros por segundo numa partida de pelo menos 20 segundos medidos. Aí o fim da partida
// sugere o visual 2D (Opções).
export const QPS_PESADO = 28;
export function pesadoDemais(r, nivel) {
  return r.segundos >= 20 && nivel >= 3 && r.media < QPS_PESADO;
}
