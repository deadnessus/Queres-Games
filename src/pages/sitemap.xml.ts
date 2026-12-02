// Mapa do site para o Google e o Bing: https://queres.games/sitemap.xml (apontado no robots.txt).
// Entram as páginas públicas, os posts e a página de cada jogo. O /painel fica de fora (é só do dono).
import { getCollection } from 'astro:content';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE, pastaDoJogo } from '../data/seo';

const dia = (d: Date) => d.toISOString().slice(0, 10);

// Data do último commit do jogo publicado (versao.json, gravado a cada publicação)
function dataDoJogo(pasta: string): string | null {
  const arq = join(process.cwd(), 'public', 'jogar', pasta, 'versao.json');
  if (!existsSync(arq)) return null;
  try {
    const v = JSON.parse(readFileSync(arq, 'utf8'));
    const d = new Date(v.data_do_commit || v.gravado_em);
    return Number.isNaN(d.valueOf()) ? null : dia(d);
  } catch { return null; }
}

export async function GET() {
  const posts = (await getCollection('blog')).sort((a, b) => b.data.data.valueOf() - a.data.data.valueOf());
  const jogos = await getCollection('jogos');
  const ultimoPost = posts[0] ? dia(posts[0].data.data) : null;
  const urls: { loc: string; lastmod?: string | null }[] = [
    { loc: '/', lastmod: ultimoPost },
    { loc: '/jogos/', lastmod: ultimoPost },
    { loc: '/blog/', lastmod: ultimoPost },
    { loc: '/sobre/' },
  ];
  for (const j of jogos) {
    const pasta = pastaDoJogo(j);
    if (pasta) urls.push({ loc: `/jogar/${pasta}/`, lastmod: dataDoJogo(pasta) });
  }
  for (const p of posts) urls.push({ loc: `/blog/${p.id}/`, lastmod: dia(p.data.data) });
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(new URL(u.loc, SITE).href)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
