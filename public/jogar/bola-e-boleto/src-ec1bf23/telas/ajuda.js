// A janela de ajuda: como se joga, dúvidas comuns e o glossário, com busca. Os textos ficam em dados/ajuda.js.
// A busca acontece aqui, no aparelho: o que a pessoa digita não é guardado nem enviado.
import { esc } from './base.js';
import { COMO, DUVIDAS, GLOSSARIO } from '../dados/ajuda.js';

const TEMAS = { mesa: ['semana', 'papelada'], mercado: ['mercado'], elenco: ['jogadores'], tabela: ['campeonatos'], dinheiro: ['dinheiro'], clube: ['conselho', 'obras', 'tecnico'], obras: ['obras', 'conselho'], online: ['online'] }; // o que vem primeiro em cada tela. O primeiro já vem aberto
const simples = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const palavras = (l) => `<dl>${l.map(([t, x]) => `<div><dt>${esc(t)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>`;
const grupo = (nome, html, aberto, n = '') => `<details class="grupo" ${aberto ? 'open' : ''}><summary>${esc(nome)}${n ? ` <small>${n}</small>` : ''}</summary>${html}</details>`;

export function conteudoDaAjuda(onde, busca = '') {
  const b = simples(busca);
  if (b.length > 1) { // primeiro as palavras que têm o que foi digitado, depois as explicações que falam disso
    const v = [...GLOSSARIO.flatMap((g) => g.termos), ...DUVIDAS], nome = v.filter(([t]) => simples(t).includes(b)), texto = v.filter((x) => !nome.includes(x) && simples(x[1]).includes(b));
    return nome.length + texto.length ? palavras([...nome, ...texto]) : '<p class="dica">Nada com essa palavra. Tente uma parte dela.</p>';
  }
  const abre = TEMAS[onde] ?? [], lugar = (g) => (abre.includes(g.id) ? abre.indexOf(g.id) : 99), temas = [...GLOSSARIO].sort((x, y) => lugar(x) - lugar(y));
  return `${grupo('Como se joga', `<ol class="passos">${COMO.map(([t, x]) => `<li><b>${esc(t)}</b> ${esc(x)}</li>`).join('')}</ol>`, !abre.length)}${grupo('Dúvidas comuns', palavras(DUVIDAS))}
<h3>Glossário</h3>${temas.map((g) => grupo(g.nome, palavras(g.termos), g.id === abre[0], g.termos.length)).join('')}`;
}
export const janelaAjuda = (onde) => `<h2>Ajuda</h2><label class="busca">Procurar uma palavra<input type="search" id="busca-ajuda" maxlength="24" autocomplete="off" spellcheck="false" placeholder="luvas, marca, mata-mata"></label>
<div id="lista-ajuda">${conteudoDaAjuda(onde)}</div><button type="button" class="texto" id="btn-cancelar">Fechar</button>`;
