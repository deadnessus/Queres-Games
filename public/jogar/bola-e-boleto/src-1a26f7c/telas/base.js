// Ajudas de tela. Todo texto que vem de dados passa por esc().
import { info, com } from '../motor/clubes.js';
import { SETOR } from '../motor/tecnico.js';
import { lesaoDe } from '../motor/corpo.js';
import { tecnico } from '../motor/treinadores.js';
import { obra } from '../dados/estrutura.js';
export { minuscula } from '../motor/estrutura.js';

const semQuebra = (s) => s.replace(/R\$ (\d[\d.,]*)(?: (mil|mi)\b)?/g, (_, n, m) => `R$\u00a0${n}${m ? '\u00a0' + m : ''}`); // "R$ 63 mil" nunca parte no fim da linha
export const esc = (s) => semQuebra(String(s ?? '')).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = (v) => Math.round(v).toLocaleString('pt-BR');
export function reais(v, sinal = false) {
  const a = Math.abs(v), s = v < 0 ? '−' : sinal ? '+' : '';
  const t = a >= 999500 ? (a / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi' : a >= 10000 ? Math.round(a / 1000) + ' mil' : num(a);
  return `${s}R$ ${t}`.replaceAll(' ', '\u00a0');
}
export const plural = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;
export const minuto = (m) => (m > 90 ? `90+${m - 90}'` : `${m}'`);
export const barra = (v, max, classe = '') => `<span class="barra ${classe}"><i style="width:${Math.max(2, Math.min(100, (v / max) * 100))}%"></i></span>`;
export const forma = (f) => `<span class="forma">${[...f].map((r) => `<b class="r${r}">${r}</b>`).join('')}</span>`;
const sinal = (v, casas = 0) => (v > 0 ? '+' : '−') + Math.abs(v).toLocaleString('pt-BR', { maximumFractionDigits: casas });

// ---------- clubes e jogadores ----------
export const clube = (id) => ({ id, ...info(id) });
export const nomeDe = (id) => esc(info(id)?.nome);
export const comNome = (palavra, id) => esc(com(palavra, id)); // 'da Ponte Preta', 'do Treze'
export const NOME_SETOR = { GOL: 'Goleiros', DEF: 'Defesa', MEI: 'Meio-campo', ATA: 'Ataque' };
export const NO_SETOR = { GOL: 'no gol', DEF: 'na defesa', MEI: 'no meio-campo', ATA: 'no ataque' };
export const setorDe = (j) => SETOR[j.pos];
export const idade = (j) => `${j.idade % 1 ? '~' : ''}${Math.floor(j.idade)} anos`; // com "~" a idade é estimada
export const teto = (j) => (j.idade < 24 && j.pot > j.forca + 1 ? `pode chegar a ${Math.max(j.forca + 1, j.pot - 3)}–${Math.min(92, j.pot + 2)}` : '');
export const ela = (e) => !!tecnico(e.tecnico.id)?.f; // o clube tem técnica, e não técnico
// ---------- técnicos ----------
const NOTAS = [['Olho', 'olho'], ['Tática', 'tatica'], ['Motivação', 'motivacao'], ['Base', 'base']];
export const ESTILO = { ofensivo: 'ofensivo', equilibrado: 'equilibrado', retranqueiro: 'defensivo' };
export const emLista = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0]);
export const notas = (t) => `<span class="notas">${NOTAS.map(([n, k]) => `<span><small>${n}</small>${barra(t[k], 10)}</span>`).join('')}</span>`;
export const notasPorExtenso = (t) => emLista(NOTAS.map(([n, k]) => `${n.toLowerCase()}\u00a0${t[k]}`)).replace(/^./, (x) => x.toUpperCase());
export const anosDoTecnico = (t, ano) => (t.nasc && t.nasc % 1 === 0 ? `${ano - t.nasc} anos` : ''); // sem o ano de nascimento certo, a tela não chuta
// Técnico inventado tem uma frase. O de verdade tem a idade e o que as notas dizem, sem piada.
export function perfil(t, ano) {
  if (t.frase) return t.frase;
  const v = NOTAS.map(([n, k]) => [n.toLowerCase(), t[k]]), alto = Math.max(...v.map((x) => x[1])), baixo = Math.min(...v.map((x) => x[1])), quais = (n) => emLista(v.filter((x) => x[1] === n).map((x) => x[0]));
  return [anosDoTecnico(t, ano), alto - baixo < 2 ? 'Notas parecidas em tudo' : `Ponto forte: ${quais(alto)}`, alto - baixo < 2 ? '' : `Ponto fraco: ${quais(baixo)}`].filter(Boolean).join('. ') + '.';
}

// O que aconteceu com ele no ano: vale para jogador de qualquer clube.
export const semanas = (n) => plural(n, 'semana', 'semanas');
export const baixa = (j) => (j.lesao ? `${lesaoDe(j).nome}, ${semanas(j.lesao)}` : j.suspenso ? 'suspenso' : ''); // por que não pode jogar agora
export const noAno = (j) => (j.jogos ? plural(j.jogos, 'jogo', 'jogos') + (j.gols ? `, ${plural(j.gols, 'gol', 'gols')}` : '') : '');
export const linhaJogador = (j, extra = '') => `<span class="forca">${j.forca}</span><span class="quem"><b>${esc(j.nome)}</b><small>${j.pos}, ${idade(j)}${extra}</small></span>`;
export const avisosDe = (j) => `${baixa(j) ? `<span class="tag ruim">${esc(baixa(j))}</span>` : ''}${j.para ? '<span class="tag ruim">para no fim do ano</span>' : ''}`;
export const FASE = { 2: 'grande fase', 1: 'boa fase', '-1': 'má fase', '-2': 'péssima fase' };
// Um jogo de qualquer clube: o placar e, embaixo, gols, expulsões e lesões. Os mais antigos de uma carreira salva só têm o placar.
export function jogoDoPais({ casa, fora, placar, f }, cor = '') {
  const lado = (k) => { // dois gols da mesma pessoa ficam numa linha só; o espaço que não quebra segura o minuto junto do nome
    const v = []; for (const [min, l, t, quem, sem] of f ?? []) if (l === k) { const igual = t === 'g' && v.find((x) => x.t === 'g' && x.quem === quem); if (igual) igual.min.push(minuto(min)); else v.push({ t, quem, min: [minuto(min)], sem }); }
    return v.map((x) => `<span class="l-${x.t}">${esc(`${x.quem}\u00a0${x.min.join(', ')}`)}${{ p: ' (pênalti)', v: ' (expulso)', l: ` (lesão,\u00a0${x.sem}\u00a0sem.)` }[x.t] ?? ''}</span>`).join('');
  };
  return `<li class="${cor}"><span>${nomeDe(casa)}</span><b>${placar}</b><span>${nomeDe(fora)}</span>${f?.length ? `<small>${lado(0)}</small><i></i><small>${lado(1)}</small>` : ''}</li>`;
}
// A força do titular mais fraco de cada setor: diz na hora se um jogador entraria no time.
export function piorTitular(eu) {
  const v = {}; for (const j of eu.elenco) if (eu.titulares.includes(j.id)) v[setorDe(j)] = Math.min(v[setorDe(j)] ?? 99, j.forca);
  return v;
}
export function comparar(eu, j) {
  const p = piorTitular(eu)[setorDe(j)]; if (p === undefined) return '<span class="tag bom">falta gente no setor</span>';
  return j.forca > p ? `<span class="tag bom">+${j.forca - p} ${NO_SETOR[setorDe(j)]}</span>` : `<span class="tag">reserva ${NO_SETOR[setorDe(j)]}</span>`;
}

// O efeito de cada escolha, em números. O que depende da sorte ou volta depois é avisado, sem contar o resultado.
export function etiquetas(o) {
  const v = [], põe = (bom, t) => v.push(`<span class="tag ${bom ? 'bom' : 'ruim'}">${t}</span>`), e = o.ef ?? {};
  if (e.caixa) põe(e.caixa > 0, reais(e.caixa, true));
  if (e.semanal) põe(e.semanal.valor > 0, `${reais(e.semanal.valor, true)}/semana por ${e.semanal.semanas} semanas`);
  if (e.torcida) põe(e.torcida > 0, `torcida ${sinal(e.torcida * 100, 1)}%`);
  for (const [k, n] of [['moral', 'moral'], ['conselho', 'conselho'], ['gramado', 'gramado'], ['energia', 'energia']]) if (e[k]) põe(e[k] > 0, `${n} ${sinal(e[k])}`);
  if (e.publico) põe(e.publico > 1, `público em casa ${sinal((e.publico - 1) * 100)}%`);
  if (e.mando) v.push('<span class="tag ruim">jogo fora de casa, sem bilheteria</span>');
  if (e.forca) põe(e.forca > 0, `força no jogo ${sinal(e.forca, 1)}`);
  if (e.tecnico?.salario) põe(false, `salário do técnico +${Math.round(e.tecnico.salario * 100)}%`);
  if (e.tecnico?.sai) põe(false, 'o técnico sai');
  if (e.alvo?.salario) põe(false, `salário +${Math.round(e.alvo.salario * 100)}%`);
  if (e.alvo?.forca) põe(e.alvo.forca > 0, `força dele ${sinal(e.alvo.forca)}`);
  if (e.alvo?.energia) põe(e.alvo.energia > 0, `energia dele ${sinal(e.alvo.energia)}`);
  if (e.alvo?.fase) põe(e.alvo.fase > 0, FASE[e.alvo.fase]);
  if (e.membro?.salario) põe(false, `salário +${Math.round(e.membro.salario * 100)}%`);
  if (e.membro?.sai) põe(false, 'deixa o clube');
  if (e.seguro) põe(true, `salário de machucado coberto por ${e.seguro} semanas`);
  if (e.marca) põe(e.marca > 0, `marca ${sinal(e.marca, 1)}`);
  if (e.obra) põe(e.obra < 0, `obra ${sinal(e.obra)} ${Math.abs(e.obra) === 1 ? 'semana' : 'semanas'}`);
  if (e.camisa) põe(e.camisa > 1, `venda de camisas ${sinal((e.camisa - 1) * 100)}%`);
  if (e.desconto) põe(false, `camisa ${pct(e.desconto)} mais barata`);
  if (e.estoque) põe(e.estoque > 0, `estoque de camisas ${sinal(e.estoque * 100)}%`);
  if (e.vem) põe(true, `mais ${plural(e.vem, 'garoto', 'garotos')} na base`);
  if (e.turma) põe(e.turma > 0, `futuro dos garotos ${sinal(e.turma)}`);
  if (e.garoto?.pot) põe(e.garoto.pot > 0, `futuro dele ${sinal(e.garoto.pot)}`);
  if (e.garoto?.vende || e.garoto?.sai) põe(false, 'ele deixa a base');
  if (e.clima === 'chuva') põe(false, 'jogo com chuva');
  if (o.incerto) v.push('<span class="tag risco">resultado incerto</span>');
  if (o.volta) v.push('<span class="tag risco">volta depois</span>');
  if (o.adiar) v.push('<span class="tag">vale se você não responder</span>');
  return v.length ? v.join('') : '<span class="tag">sem efeito imediato</span>';
}

// O que cada nível de uma obra dá ao clube, em números (dados/estrutura.js).
const centavos = (v) => `R$\u00a0${v.toLocaleString('pt-BR', v % 1 ? { minimumFractionDigits: 2 } : {})}`;
const NA_OBRA = {
  arquibancada: (x) => [`${num(x.lugares)} lugares`],
  gramado: (x) => [x.volta && `recupera ${dec(x.volta)} por semana`, `perde só ${x.desgaste} por jogo`, x.chuva < 1 && `chuva estraga ${pct(1 - x.chuva)} menos`],
  luz: (x) => [`cota de TV +${pct(x.cota)}`, `público de quarta +${pct(x.noite)}`],
  lanchonete: (x) => [`+${centavos(x.consumo)} por torcedor`],
  loja: (x) => [`vende ${pct(x.vende - 1)} mais camisas`],
  campos: (x) => [`garotos crescem +${dec(x.cresce)} por ano`, `futuro deles +${x.futuro}`, 'jovens do elenco evoluem mais'],
  academia: (x) => [`+${dec(x.energia)} de energia por semana`, `${pct(x.evita)} menos lesões`],
};
export const efeitosDaObra = (id, nivel) => (nivel || id === 'arquibancada' ? NA_OBRA[id](obra(id).niveis[nivel]).filter(Boolean) : []);

// O que cada profissional da comissão faz, em números (dados/comissao.js).
const pct = (x) => Math.round(Math.abs(x) * 100) + '%', dec = (x) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
export function etiquetasDaComissao(ef) {
  const v = [], põe = (bom, t) => v.push(`<span class="tag ${bom ? 'bom' : 'ruim'}">${t}</span>`);
  if (ef.cura) põe(true, `lesões ${pct(ef.cura)} mais curtas`);
  if (ef.sequela) põe(ef.sequela > 0, `${pct(ef.sequela)} ${ef.sequela > 0 ? 'menos' : 'mais'} sequelas`);
  if (ef.recaida) põe(true, `${pct(ef.recaida)} menos recaídas`);
  if (ef.volta) põe(true, `volta com +${ef.volta} de energia`);
  if (ef.evita) põe(ef.evita > 0, `${pct(ef.evita)} ${ef.evita > 0 ? 'menos' : 'mais'} lesões`);
  if (ef.energia) põe(true, `+${dec(ef.energia)} de energia por semana`);
  if (ef.folego) põe(true, `gasta ${dec(ef.folego)} a menos por jogo`);
  if (ef.forca) põe(true, `+${dec(ef.forca)} de força no time`);
  if (ef.gol) põe(true, `+${dec(ef.gol)} de força no gol`);
  if (ef.penal) põe(true, `+${pct(ef.penal)} nos pênaltis`);
  if (ef.jovem) põe(true, ef.jovem > 0.02 ? 'garotos evoluem rápido' : 'garotos evoluem mais');
  if (ef.luva) põe(true, ef.luva > 0.035 ? 'goleiro evolui rápido' : 'goleiro pode evoluir');
  if (ef.nomes) { // olheiro
    v.push(`<span class="tag ${ef.raio ? 'bom' : ''}">${['conhece só a sua divisão', 'conhece a sua divisão e as vizinhas', 'conhece as quatro divisões'][ef.raio]}</span>`); põe(true, `${ef.nomes} reforços por semana`); põe(ef.erro < 0.2, `erra o preço em até ${pct(ef.erro)}`);
    if (ef.compra) põe(true, `compra ${pct(ef.compra)} mais barato`); if (ef.venda) põe(true, `vende ${pct(ef.venda)} mais caro`); if (ef.garimpo) põe(true, `garotos novos com +${ef.garimpo} de futuro`);
  }
  return v.join('');
}

// ---------- o caixa da semana (motor/previsao.js) ----------
export const sobraOuFalta = (v) => (Math.abs(v) < 500 ? 'Esta semana empata' : v > 0 ? `Esta semana sobram ${reais(v)}` : `Esta semana faltam ${reais(-v)}`);
// Antes de gastar: com quanto o caixa fecha a semana se este negócio e tudo o que já foi oferecido derem certo. salario: o que o jogador passa a custar por semana.
export function seDerCerto(e, valor, salario) {
  const p = e.previsao, fica = p.semanas[0].caixa - p.preso - valor - salario;
  return `<p class="dica ${fica < 0 ? 'furo' : ''}">${p.preso ? 'Se tudo o que você ofereceu der certo' : 'Se der certo'}, o caixa fecha esta semana perto de <b>${reais(fica)}</b>, já com o salário dele.${fica < 0 ? ' No vermelho, o clube paga juros.' : ''}</p>`;
}

// ---------- janelas e recados ----------
const janela = () => document.getElementById('janela');
export function abrirJanela(html, classe = '') { const j = janela(), y = j.open ? j.scrollTop : 0; j.className = classe; j.innerHTML = (classe === 'alta' ? '<button type="button" class="fechar" id="btn-fechar" aria-label="Fechar">×</button>' : '') + html; if (!j.open) j.showModal(); j.scrollTop = y; }
export const fecharJanela = () => { const j = janela(); if (j.open) j.close(); };
let apaga = 0;
export function recado(texto, bom = false) {
  const el = document.getElementById('recado'); if (!el) return;
  if (janela().open) janela().append(el); else document.body.append(el); // a janela fica por cima de tudo: o recado vai junto
  el.textContent = texto; el.className = `recado-curto ${bom ? 'bom' : ''} aparece`; clearTimeout(apaga); apaga = setTimeout(() => { el.className = 'recado-curto'; }, bom ? 2200 : 4200);
}
// Passo do valor de uma proposta: sempre um número redondo, perto de 5%.
export function passoDe(v, minimo = 100, parte = 0.05) { const alvo = Math.max(minimo, v * parte), p = 10 ** Math.floor(Math.log10(alvo)); return [1, 2, 5, 10].map((x) => x * p).reduce((a, b) => (Math.abs(b - alvo) < Math.abs(a - alvo) ? b : a)); }
export const seletor = (valor, acao, rotulo, texto = reais(valor)) => `<div class="preco"><button type="button" data-acao="${acao}" data-d="-1" aria-label="Baixar ${rotulo}">−</button><strong aria-live="polite">${texto}</strong><button type="button" data-acao="${acao}" data-d="1" aria-label="Aumentar ${rotulo}">+</button></div>`;
