// Dia de jogo: o resumo narrado (ou pular) e o relatório da semana.
import { esc, num, reais, etiquetas, clube, nomeDe, minuto, baixa, jogoDoPais, ela } from './base.js';
import { escudo, campo } from './desenhos.js';
import { aviso } from './mesa.js';
import { info } from '../motor/clubes.js';
import { ligaDe } from '../motor/liga.js';
import { melhoresLances, CLIMAS } from '../motor/partida.js';
import { rodadaDa } from '../motor/regras.js';
import { resumoDoPublico } from '../motor/plateia.js';
import { membro } from '../dados/comissao.js';
import * as N from '../dados/narracao.js';

const pega = (v, l) => v[(l.min * 7 + l.nome.length * 3) % v.length];
const tempo = (u) => CLIMAS[u.clima]?.nome ?? '';
export function narrar(l) {
  const t = (s) => s.replaceAll('{j}', l.nome).replaceAll('{p}', l.passe ?? '').replaceAll('{g}', l.goleiro ?? 'o goleiro');
  if (l.tipo === 'vermelho') return ['Confusão no meio-campo...', t(l.segundo ? N.SEGUNDO : N.VERMELHO)];
  if (l.tipo === 'lesao') return ['O jogo parou...', t(N.LESAO)];
  if (l.penal) return N.PENALTI.map(t);
  return [t(pega(N.ANTES, l)), t(l.tipo === 'gol' ? pega(N.GOL, l) + (l.passe ? pega(N.GOL_PASSE, l) : '') : pega({ defesa: N.DEFESA, trave: N.TRAVE, anulado: N.ANULADO, fora: N.FORA }[l.tipo], l))];
}
const placar = (u, a, b) => { const c = clube(u.casa), f = clube(u.fora); return `<div class="placar"><span>${escudo(c, 52)}<b>${esc(c.nome)}</b></span><strong><i data-gc>${a}</i> x <i data-gf>${b}</i></strong><span>${escudo(f, 52)}<b>${esc(f.nome)}</b></span></div>`; };

// Online: a rodada virou enquanto a pessoa não estava olhando.
export function telaVirou(v) {
  const r = v.eu.rel, n = r.jogos.length;
  return `<main class="cortina"><p class="passo">${r.ano}, semana ${r.semana}</p>${escudo(clube(v.eu.id), 110)}<h1>A rodada virou</h1><p>${n ? `${nomeDe(v.eu.id)} jogou contra ${[...new Set(r.jogos.map((j) => nomeDe(j.rival)))].join(' e ')}. O placar já está decidido.` : 'O clube não teve jogo nesta semana.'}</p>
${n ? '<button type="button" class="grande" id="btn-ver-resumo">Assistir ao resumo</button><button type="button" id="btn-ver-resultado">Pular para o resultado</button>' : '<button type="button" class="grande" id="btn-ver-resultado">Ver a semana</button>'}</main>`;
}

// Os gols dos outros jogos da rodada, na ordem em que saem: passam no plantão enquanto se assiste ao próprio jogo.
export function plantao(v, u) {
  if (!v.eu?.rel || u.comp !== 'liga') return []; const saida = [];
  for (const [a, b, , , f] of v.ligas[ligaDe(v, v.eu.id)].ultima) if (a !== u.casa && f) { let x = 0, y = 0; for (const [min, lado, t, quem] of f) if (t === 'g' || t === 'p') { if (lado) y++; else x++; saida.push({ min, quem, txt: `${info(a).nome} ${x} x ${y} ${info(b).nome}` }); } }
  return saida.sort((p, q) => p.min - q.min);
}
export const telaResumo = (u, outros = []) => `<main class="partida"><p class="fase">${esc([u.nome, tempo(u)].filter(Boolean).join('. '))}</p>${placar(u, 0, 0)}<p class="relogio"><b id="relogio">0'</b></p>${campo()}
${outros.length ? '<section class="plantao" aria-label="Gols nos outros jogos"><b>Outros jogos</b><ol id="plantao"></ol></section>' : ''}
<div id="narracao" class="narracao" aria-live="polite"><p>Começa o jogo.</p></div><ol id="lances" class="lances"></ol>
<div class="acao dupla"><button type="button" id="btn-velocidade" aria-pressed="false">Mais rápido</button><button type="button" class="grande" id="btn-pular-resumo">Pular para o resultado</button></div></main>`;

// Anda pelos lances. Para sozinho quando a aba fica escondida. Devolve uma função que cancela.
export function rodarResumo(u, aoFim, outros = []) {
  const lances = melhoresLances(u), $ = (i) => document.getElementById(i), gols = (k) => document.querySelector(`.partida [data-${k}]`);
  let vivo = true, rapido = false, a = 0, b = 0, min = 0, visto = 0;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = (ms) => new Promise((ok) => { let falta = ms, antes = performance.now(); const passo = () => { if (!vivo) return; const t = performance.now(); if (!document.hidden) falta -= (t - antes) * (rapido ? 2.6 : 1); antes = t; if (falta <= 0) ok(); else setTimeout(passo, 60); }; passo(); });
  const bola = (x, y) => { const el = $('bola'); if (el) el.style.transform = `translate(${x}px,${y}px)`; };
  const gira = () => { const el = $('plantao'); while (el && visto < outros.length && outros[visto].min <= min) { const g = outros[visto++]; el.insertAdjacentHTML('afterbegin', `<li>${minuto(g.min)} ${esc(g.txt)}, ${esc(g.quem)}</li>`); if (el.children.length > 3) el.lastElementChild.remove(); } };
  const relogio = async (ate) => { const de = min, n = calmo ? 1 : 8; for (let i = 1; i <= n; i++) { await espera(850 / n); min = Math.round(de + ((ate - de) * i) / n); $('relogio').textContent = minuto(min); gira(); if (!calmo) bola(160 + Math.sin(min * 1.7) * 60, 60 + Math.cos(min * 2.3) * 32); } };
  bola(160, 60);
  $('btn-velocidade').onclick = (ev) => { rapido = !rapido; ev.target.setAttribute('aria-pressed', rapido); ev.target.textContent = rapido ? 'Mais devagar' : 'Mais rápido'; };
  $('btn-pular-resumo').onclick = () => { vivo = false; aoFim(); };
  (async () => {
    await espera(900);
    for (const l of lances) {
      await relogio(l.min);
      const [antes, depois] = narrar(l), caixa = $('narracao'), dir = l.lado === 'casa' ? 1 : -1, y = 34 + ((l.min * 13) % 52);
      caixa.className = 'narracao ' + (l.lado === u.meu ? 'nosso' : 'deles'); caixa.innerHTML = `<p>${esc(antes)}</p>`; bola(160 + dir * 96, y);
      await espera(1500);
      const gol = l.tipo === 'gol'; if (gol) { if (l.lado === 'casa') gols('gc').textContent = ++a; else gols('gf').textContent = ++b; }
      if (['gol', 'trave', 'defesa', 'anulado', 'fora'].includes(l.tipo)) bola(160 + dir * (gol || l.tipo === 'anulado' ? 150 : 140), gol || l.tipo === 'anulado' ? 60 : l.tipo === 'fora' ? 24 : l.tipo === 'trave' ? 47 : 58);
      caixa.innerHTML = `<p>${esc(depois)}</p>`; if (gol) caixa.classList.add('gol');
      $('lances').insertAdjacentHTML('afterbegin', `<li class="${gol ? 'gol' : ''}"><b>${minuto(l.min)}</b><span>${nomeDe(l.lado === 'casa' ? u.casa : u.fora)}: ${['defesa', 'trave', 'fora'].includes(l.tipo) ? `chute de ${esc(l.nome)}. ` : ''}${esc(depois)}</span></li>`);
      await espera(gol ? 2900 : 2000);
    }
    await relogio(93); $('narracao').className = 'narracao'; $('narracao').innerHTML = '<p>Fim de jogo!</p>'; await espera(1300);
    if (u.pen) { $('narracao').innerHTML = '<p>Vai para os pênaltis...</p>'; await espera(2200); $('narracao').className = 'narracao gol ' + (u.passou ? 'nosso' : 'deles'); $('narracao').innerHTML = `<p>${nomeDe(u.pen[0] > u.pen[1] ? u.casa : u.fora)} vence por ${Math.max(...u.pen)} a ${Math.min(...u.pen)}!</p>`; await espera(2800); }
    vivo = false; aoFim();
  })();
  return () => { vivo = false; };
}

const TITULOS = { V: ['Vitória', 'Resultado para respeitar', 'Hoje deu certo'], E: ['Empate', 'Um gosto de nada', 'Tudo igual'], D: ['Derrota', 'Noite para esquecer', 'A torcida saiu em silêncio'] };
const titulo = (u, r) => (u.passou === true ? (u.pen ? 'Passou nos pênaltis' : 'Classificado') : u.passou === false ? (u.pen ? 'Caiu nos pênaltis' : 'Eliminado') : TITULOS[u.res][r.semana % 3]);
function faixa(u, r) {
  const gols = (lado) => u.lances.filter((l) => (l.tipo === 'gol' || l.tipo === 'vermelho') && l.lado === lado).map((l) => `${esc(l.nome)} ${minuto(l.min)}${l.penal ? ' (pênalti)' : l.tipo === 'vermelho' ? ' (expulso)' : ''}`).join('<br>'), cor = u.passou === true ? 'V' : u.passou === false ? 'D' : u.res;
  return `<section class="faixa r${cor}"><p class="fase">${esc([u.nome, tempo(u)].filter(Boolean).join('. '))}</p><h1>${titulo(u, r)}</h1>${placar(u, u.gc, u.gf)}${u.pen ? `<p>Pênaltis: ${u.pen[0]} a ${u.pen[1]}</p>` : ''}<div class="autores"><p>${gols('casa')}</p><p>${gols('fora')}</p></div></section>`;
}
// Como foi a rodada de um presidente: o placar é público, o resto do clube dele não.
export function rodadaDe(p, nova = false) {
  const c = clube(p.clube), j = p.jogos.map((x) => { const a = [nomeDe(p.clube), x.gf], b = [nomeDe(x.rival), x.gs], [m, f] = x.casa ? [a, b] : [b, a]; return `<li><span>${m[0]}</span><b class="r${x.passou === true ? 'V' : x.passou === false ? 'D' : x.r}">${m[1]} x ${f[1]}</b><span>${f[0]}</span></li>`; }).join('');
  return `<li class="resumo-clube"><div>${escudo(c, 30)}<b>${esc(p.nome ?? c.nome)}</b><small>${nova ? `agora na Série ${p.div}` : `${p.pos}º na Série ${p.div}`}</small></div>${j ? `<ul class="placares">${j}</ul>` : ''}</li>`;
}
// O que a comissão técnica fez sozinha na semana: a carga do treino, quem se machucou, quem voltou e quem evoluiu.
function comissaoNaSemana(e, r) {
  const t = r.treino, p = membro(e.comissao.preparador?.id); if (!t) return ''; // relatório de uma versão antiga
  const porque = !t.carga || !p ? 'Sem preparador físico, cada um treinou do seu jeito.' : t.carga === 'leve' ? `${esc(p.nome)} aliviou o treino: ${t.dois ? 'vêm dois jogos na semana' : 'o time estava cansado'}.` : t.carga === 'forte' ? `${esc(p.nome)} apertou o treino, porque sobrava perna.${t.forca ? ` O time entra ${t.forca.toLocaleString('pt-BR')} mais forte no próximo jogo.` : ''}` : `${esc(p.nome)} manteve a carga de sempre.`;
  return `<h2>Comissão técnica</h2><p class="nota">${porque} Energia ${t.jogou ? 'de quem jogou' : 'do elenco'}: de ${t.antes} para ${t.depois}.</p>${r.boletim.length ? `<ul class="avisos">${r.boletim.map(aviso).join('')}</ul>` : ''}`;
}
// Os outros jogos da mesma rodada, com o que aconteceu em cada um.
function restoDaRodada(v, r) {
  const n = rodadaDa(r.semana), lg = v.ligas[ligaDe(v, v.eu.id)]; if (!n || r.fimDeTemporada || lg.rodada !== n) return '';
  const gente = new Set(v.presidentes.map((p) => p.clube)), v2 = lg.ultima.filter(([a, b]) => a !== v.eu.id && b !== v.eu.id);
  return `<h2>O resto da rodada</h2><ul class="placares pais">${v2.map(([casa, fora, x, y, f]) => jogoDoPais({ casa, fora, placar: `${x} x ${y}`, f }, gente.has(casa) || gente.has(fora) ? 'gente' : '')).join('')}</ul>`;
}
// Um assunto que se resolveu sem o presidente: o que valeu, o que aconteceu e o efeito.
const semVoce = (x) => `<li><b>${esc(x.titulo)}.</b> ${x.opcao ? `Valeu a alternativa incerta: ${esc(x.opcao)}. ${esc(x.resultado ?? '')}` : 'Ficou para trás.'}<p class="tags">${x.efs.map((ef) => etiquetas({ ef })).join('') || '<span class="tag">sem prejuízo</span>'}${x.volta ? '<span class="tag risco">volta depois</span>' : ''}</p></li>`;
export function telaResultado(v) {
  const e = v.eu, r = e.rel, ultimo = r.jogos.at(-1), publico = Math.max(0, ...r.jogos.map((j) => j.publico)), baixas = e.elenco.filter((j) => j.lesao || j.suspenso), fim = !!r.fimDeTemporada, dica = r.jogos.map((j) => j.dica).find(Boolean), mudou = r.conselho.depois - r.conselho.antes, outros = v.modo === 'online' ? v.presidentes.filter((p) => p.clube !== e.id) : [];
  const deFora = Math.max(0, ...r.jogos.map((j) => j.ficaramFora ?? 0)), emObra = e.obras.some((o) => o.id === 'arquibancada'), nomeDoGasto = (x) => esc(x.nome) + (x.nome === 'Camisas' && r.camisas ? ` (${num(r.camisas)})` : '');
  const mata = r.jogos.filter((j) => j.comp === 'mata'), soma = mata.length ? `<p class="dica">Na soma dos dois jogos: ${mata.reduce((s, j) => s + j.fiz, 0)} a ${mata.reduce((s, j) => s + j.levei, 0)}. ${r.fimDeTemporada?.subiu ? 'O clube subiu.' : 'A vaga ficou com o outro lado.'}</p>` : '';
  return `<main class="resultado">${r.jogos.length ? r.jogos.map((u) => faixa(u, r)).join('') : `<section class="faixa"><p class="fase">${r.ano}, semana ${r.semana}</p><h1>Semana sem jogo</h1></section>`}
<ul class="numeros"><li><strong>${r.pos}º</strong><span>${r.div === 'D' ? 'no grupo' : `na Série ${r.div}`}</span></li><li><strong>${publico ? num(publico) : r.jogos.length ? 'Fora' : 'Zero'}</strong><span>${publico ? 'de público em casa' : !r.jogos.length ? 'de público' : r.jogos.some((j) => j.comp === 'copa' && !j.vendido) ? 'de casa, só a parte de visitante' : 'de casa, sem bilheteria'}</span></li><li><strong class="${r.saldo < 0 ? 'neg' : 'pos'}">${reais(r.saldo, true)}</strong><span>na semana</span></li></ul>${soma}${deFora ? `<p class="dica">Casa cheia: ${num(deFora)} ${deFora === 1 ? 'pessoa ficou' : 'pessoas ficaram'} de fora.${emObra ? ' A obra na arquibancada está andando.' : ' Mais lugares só com obra: veja em Clube, Estádio.'}</p>` : ''}
${publico && e.plateia.length ? `<p class="nota">Média de público em casa em ${r.ano}: ${num(resumoDoPublico(e.plateia.at(-1)).media)}. <button type="button" class="elo" id="btn-ver-publico">Ver jogo por jogo</button></p>` : ''}
${ultimo ? `<h2>${ultimo.real ? 'Depois do jogo' : `${esc(e.tecnico.nome)} falou`}</h2>${ultimo.real ? `<p class="vestiario">${esc(ultimo.fala)}</p>` : `<blockquote>${esc(ultimo.fala)}</blockquote>`}${dica ? `<p class="dica">A imprensa questiona: ${esc(dica.banco)} ficou no banco e vive momento melhor que ${esc(dica.titular)}. ${ultimo.real ? 'A escolha foi do técnico.' : ela(e) ? 'A técnica discorda.' : 'O técnico discorda.'}</p>` : ''}` : ''}
${fim ? '' : comissaoNaSemana(e, r)}
${baixas.length && !fim ? `<p class="dica">Fora do próximo jogo: ${baixas.map((j) => `${esc(j.nome)} (${esc(baixa(j))})`).join('; ')}.</p>` : ''}
${r.mesa?.length ? `<h2>O que ficou sem resposta</h2><ul class="avisos">${r.mesa.map(semVoce).join('')}</ul>` : ''}
${outros.length ? `<h2>Os outros presidentes</h2><ul class="rodada">${outros.map((p) => rodadaDe(p, fim)).join('')}</ul>` : ''}
${r.avisos.length ? `<h2>Mercado e bastidores</h2><ul class="avisos">${r.avisos.map(aviso).join('')}</ul>` : ''}
<h2>O dinheiro da semana</h2><ul class="extrato">${r.extrato.map((x) => `<li><span>${nomeDoGasto(x)}</span><b class="${x.valor < 0 ? 'neg' : 'pos'}">${reais(x.valor, true)}</b></li>`).join('')}<li class="total"><span>Caixa do clube${r.previsto === undefined || fim ? '' : `<small>A previsão, sem contar os negócios, era ${reais(r.previsto)}</small>`}</span><b class="${r.caixa < 0 ? 'neg' : ''}">${reais(r.caixa)}</b></li></ul>
${Math.abs(mudou) >= 1 && !fim ? `<p class="nota">Confiança do conselho: ${Math.round(r.conselho.depois)} de 100 (${mudou > 0 ? '+' : '−'}${Math.abs(mudou).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}).${r.conselho.depois < 25 ? ' Se chegar a zero, você perde o cargo.' : ''}</p>` : ''}
${restoDaRodada(v, r)}
<div class="acao"><button type="button" class="grande" id="btn-proxima">${fim ? 'Ver o fim da temporada' : 'Próxima semana'}</button></div></main>`;
}
