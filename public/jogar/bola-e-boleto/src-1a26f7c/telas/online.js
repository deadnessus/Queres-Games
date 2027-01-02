// A liga online: entrada, sala de espera, entrar com a liga andando e pausa.
import { esc, plural, clube, nomeDe } from './base.js';
import { marca, escudo } from './desenhos.js';
import { estadio } from './cenario.js';
import { faltam } from '../online.js';
import { previaDoClube } from '../motor/mundo.js';

const capa = `<section class="capinha">${estadio({ gramado: 80, noite: true, nivel: 5, iluminacao: 2 })}<div class="heroi">${marca()}</div></section>`;
const regras = `<ul class="regras"><li>Cada pessoa preside um clube da Série D, no próprio celular.</li><li>A rodada dura até 24 horas. Se todos encerrarem antes, ela vira na hora.</li><li>Quem não decidir a tempo fica com o que já fez. O técnico joga assim mesmo.</li><li>O mercado é um só. Nos leilões, cada um manda uma oferta fechada, e a maior leva.</li><li>Quem falta três rodadas seguidas deixa de ser esperado, até voltar.</li><li>Quem fica sem clube não segura a rodada.</li></ul>`;
const AJUDA = '<button type="button" class="texto claro" id="btn-ajuda">Ajuda e glossário</button>';
export function telaOnline(e) {
  if (e.estado === 'abrindo') return '<main class="escolha"><p class="carregando">Procurando o servidor...</p></main>';
  const corpo = {
    'sem-servidor': `<p>A liga online funciona dentro do queres.games, com a conta do site. Aqui ela não está disponível.</p>${regras}<button type="button" class="grande largo-todo" id="btn-solo">Jogar a carreira solo</button>`,
    'jogo-antigo': '<p>O jogo foi atualizado enquanto estava aberto aqui. Recarregue a página para continuar. A sua liga está guardada, do jeito que você deixou.</p><p class="miudo">Se este aviso voltar, espere alguns minutos e recarregue de novo.</p><button type="button" class="grande largo-todo" id="btn-recarregar">Recarregar a página</button>',
    'servidor-antigo': '<p>A liga online está sendo atualizada. Isso leva alguns minutos, e as ligas ficam guardadas.</p><button type="button" class="grande largo-todo" id="btn-online">Tentar de novo</button><button type="button" class="largo-todo" id="btn-solo">Jogar a carreira solo</button>',
    'sem-conta': `<p>Entre na conta do queres.games para o servidor saber qual clube é o seu. A conta tem só um apelido, sem nome nem e-mail.</p>${regras}<button type="button" class="grande" id="btn-conta">Entrar ou criar conta</button>`,
    pronto: pronto(e),
  }[e.estado];
  return `<main class="escolha">${capa}<h1>Liga online</h1>${corpo}${AJUDA}<button type="button" class="texto claro" id="btn-inicio">Voltar</button></main>`;
}
const situacao = (l) => (l.estado === 'espera' ? `Na sala de espera, ${plural(l.gente, 'pessoa', 'pessoas')}` : l.estado === 'pausada' ? 'Pausada' : `${l.temporada}, semana ${l.semana}. ${!l.clube ? 'Sem clube' : l.pronto ? 'Semana encerrada' : 'Falta decidir'}, vira em ${faltam(l.prazo)}`);
function pronto(e) {
  return `<p>Você está como <b>${esc(e.apelido)}</b>. É esse nome que os outros veem.</p>
${e.ligas?.length ? `<h2>As suas ligas</h2><ul class="clubes">${e.ligas.map((l, i) => `<li><button type="button" class="linha-clube" data-acao="abrir-liga" data-i="${i}">${l.clube ? escudo(clube(l.clube), 40) : '<span></span>'}<span><b>${l.clube ? nomeDe(l.clube) : 'Liga ' + l.codigo}</b><small>${situacao(l)}</small></span><span class="direita"><b>Abrir</b></span></button></li>`).join('')}</ul>` : regras}
<h2>Criar uma liga</h2><p>Você recebe um código de 4 letras para mandar aos amigos. Cabem 12 presidentes.</p><button type="button" class="grande largo-todo" id="btn-criar-liga">Criar liga</button>
<h2>Entrar com um código</h2><div class="codigo-campo"><input id="codigo-liga" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" aria-label="Código da liga"><button type="button" id="btn-entrar-codigo">Entrar</button></div>`;
}
const gente = (r) => `<ul class="rodada">${r.presidentes.map((p) => `<li class="resumo-clube"><div>${p.clube ? escudo(clube(p.clube), 34) : '<i class="vago"></i>'}<b>${esc(p.apelido)}${p.eu ? ' (você)' : ''}</b><small>${p.clube ? nomeDe(p.clube) : 'escolhendo o clube'}${p.dono ? ', criou a liga' : ''}</small></div></li>`).join('')}</ul>`;
export function telaSala(r) {
  if (!r.membro) return `<main class="escolha">${capa}<h1>Entrar nesta liga?</h1><p>${plural(r.presidentes.length, 'pessoa já está', 'pessoas já estão')} na sala de espera. Escolha um clube para entrar.</p>${gente(r)}<button type="button" class="grande largo-todo" id="btn-escolher-clube">Escolher o meu clube</button><button type="button" class="texto claro" id="btn-voltar-online">Voltar</button></main>`;
  const eu = r.presidentes.find((p) => p.eu), prontos = r.presidentes.filter((p) => p.clube).length;
  return `<main class="escolha"><p class="passo">Sala de espera</p><h1>Mande este código para os amigos</h1><p class="codigao" aria-label="Código da liga">${r.codigo}</p><button type="button" class="largo-todo" id="btn-copiar-codigo">Copiar o código</button>
<h2>${plural(r.presidentes.length, 'presidente', 'presidentes')}</h2>${gente(r)}
<div class="acao">${eu.clube ? '' : '<button type="button" class="grande" id="btn-escolher-clube">Escolher o meu clube</button>'}${eu.dono ? `<button type="button" class="${eu.clube ? 'grande' : ''}" id="btn-comecar-liga" ${prontos >= 2 && eu.clube ? '' : 'disabled'}>Começar a liga</button><p class="miudo">${prontos >= 2 ? 'Quem ainda não escolheu clube fica de fora, mas pode entrar depois com o mesmo código.' : 'A liga começa com pelo menos dois clubes escolhidos.'}</p>` : `<p class="miudo">Quem criou a liga dá a largada. A partir daí, cada rodada dura até 24 horas.</p>`}
${eu.clube ? '<button type="button" id="btn-escolher-clube">Trocar de clube</button>' : ''}${AJUDA}<button type="button" class="texto claro" id="btn-sair-sala">Sair da liga</button><button type="button" class="texto claro" id="btn-inicio">Voltar ao início</button></div></main>`;
}
// A liga já começou e a pessoa tem o código: entra num clube da metade de baixo da Série D.
export function telaEntrar(r) {
  return `<main class="escolha">${capa}<h1>A liga já começou</h1><p>${r.temporada}, semana ${r.semana}, com ${plural(r.presidentes.length, 'presidente', 'presidentes')}. ${r.vagos.length ? 'Dá para assumir um destes clubes da Série D, com o elenco e a tabela como estão.' : 'Agora nenhum clube está contratando. Tente de novo na próxima rodada.'}</p>
<ul class="clubes">${r.vagos.map((id) => { const c = clube(id); return `<li><button type="button" class="linha-clube" data-acao="entrar-no-meio" data-clube="${id}">${escudo(c, 40)}<span><b>${esc(c.nome)}</b><small>${c.cidade ? `${esc(c.cidade)}, ` : ''}${c.uf}</small></span><span class="direita"><b>força ${previaDoClube(id).forca}</b></span></button></li>`; }).join('')}</ul><h2>Quem já está na liga</h2>${gente(r)}<button type="button" class="texto claro" id="btn-voltar-online">Voltar</button></main>`;
}
export const telaPausada = (r) => `<main class="cortina">${marca()}<h1>A liga está pausada</h1><p>Ninguém decidiu nada nas últimas rodadas, então o campeonato parou para não correr sozinho. Tudo continua guardado.</p><button type="button" class="grande" id="btn-retomar">Retomar a liga</button><p class="miudo">Código da liga: ${r.codigo}. A rodada volta com 24 horas.</p><button type="button" class="texto claro" id="btn-voltar-online">Voltar</button></main>`;
