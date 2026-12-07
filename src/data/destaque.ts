import type { CollectionEntry } from 'astro:content';

// Destaque TEMPORÁRIO de um jogo (campo "destaque_ate" do card): até esse instante o jogo é o destaque da página
// inicial e o 1º dos cards, por cima do "mais jogado" (src/components/OrdemJogos.astro). Quando passa da data, o site
// volta ao normal sozinho: o OrdemJogos confere a data no navegador, sem precisar publicar de novo.

export const ROTULO_TESTE = '★ AJUDE A TESTAR';

type Jogo = CollectionEntry<'jogos'>;

export function destaqueAtivo(j: Jogo, agora = new Date()): boolean {
  const ate = j.data.destaque_ate;
  return !!ate && ate.getTime() > agora.getTime();
}

// jogo com destaque temporário ainda valendo (o primeiro, se houver mais de um)
export function jogoTemporario(jogos: Jogo[], agora = new Date()): Jogo | undefined {
  return jogos.find((j) => destaqueAtivo(j, agora));
}

// ordem dos cards no HTML: o jogo em destaque temporário primeiro, depois os outros pela ordem do campo "ordem"
export function ordemDosCards(jogos: Jogo[], agora = new Date()): Jogo[] {
  const base = [...jogos].sort((a, b) => a.data.ordem - b.data.ordem);
  const t = jogoTemporario(base, agora);
  return t ? [t, ...base.filter((j) => j !== t)] : base;
}
