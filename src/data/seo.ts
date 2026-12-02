// Peças comuns de SEO (busca do Google e prévia de links no WhatsApp).
// Só usa o que já é público nos cards dos jogos e nos posts: nada sobre quem joga.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { CollectionEntry } from 'astro:content';

export const SITE = 'https://queres.games';
export const NOME_SITE = 'queres.games';
// Imagem padrão para compartilhar o site (1200x630, gerada uma vez; ver CLAUDE.md, seção SEO)
export const IMAGEM_PADRAO = { src: '/og/queres-games.jpg', largura: 1200, altura: 630 };

export const absoluto = (caminho: string) => new URL(caminho, SITE).href;

// Pasta do jogo no site (de "/jogar/ginga/" sai "ginga"); jogo fora do site devolve null.
export function pastaDoJogo(jogo: CollectionEntry<'jogos'>): string | null {
  const m = /^\/jogar\/([^/]+)\/?$/.exec(jogo.data.url);
  return m ? m[1] : null;
}

// Capa para compartilhar: a versão .jpg (WhatsApp e redes leem melhor) se existir; senão a capa .webp do card.
export function imagemDoJogo(jogo: CollectionEntry<'jogos'> | undefined) {
  if (!jogo || !jogo.data.capa) return IMAGEM_PADRAO;
  const jpg = jogo.data.capa.replace(/\.webp$/i, '.jpg');
  const src = jpg !== jogo.data.capa && existsSync(join(process.cwd(), 'public', jpg)) ? jpg : jogo.data.capa;
  return { src, largura: 800, altura: 450 };
}

// Título da página do jogo: "Ginga (Dribble Game) — futebol de drible para celular · jogue grátis no queres.games"
export function tituloDoJogo(jogo: CollectionEntry<'jogos'>) {
  const g = jogo.data.genero ? ` — ${jogo.data.genero}` : '';
  return `${jogo.data.titulo}${g} · jogue grátis no ${NOME_SITE}`;
}

// Descrição curta (até ~160 letras, cortada numa palavra)
export function resumir(texto: string, max = 160) {
  const t = texto.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const corte = t.slice(0, max - 1);
  return corte.slice(0, corte.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '…';
}

export const PUBLICADOR = { '@type': 'Organization', name: NOME_SITE, url: `${SITE}/` };

// Dados estruturados de um jogo (schema.org/VideoGame). Sem nota/avaliação inventada e sem nome de criança.
export function jsonLdJogo(jogo: CollectionEntry<'jogos'>, idioma = 'pt-BR') {
  const img = imagemDoJogo(jogo);
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: jogo.data.titulo,
    description: jogo.data.descricao,
    url: absoluto(jogo.data.url),
    image: absoluto(img.src),
    ...(jogo.data.genero ? { genre: jogo.data.genero } : {}),
    inLanguage: idioma,
    gamePlatform: 'Navegador (computador, celular e tablet)',
    applicationCategory: 'Game',
    operatingSystem: 'Qualquer sistema com navegador',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
    publisher: PUBLICADOR,
  };
}

// JSON dentro de <script type="application/ld+json">, sem deixar "</script>" quebrar a página
export const jsonParaHtml = (obj: unknown) => JSON.stringify(obj).replace(/</g, '\\u003c');
