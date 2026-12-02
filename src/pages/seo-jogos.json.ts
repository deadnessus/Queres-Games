// Arquivo de trabalho do build (NÃO é publicado): o scripts/pos-build.mjs lê dist/seo-jogos.json para pôr título,
// descrição, imagem e dados estruturados na página de cada jogo (dist/jogar/<pasta>/index.html) e depois apaga o arquivo.
import { getCollection } from 'astro:content';
import { pastaDoJogo, tituloDoJogo, resumir, imagemDoJogo, absoluto, jsonLdJogo } from '../data/seo';

export async function GET() {
  const saida: Record<string, unknown> = {};
  for (const j of await getCollection('jogos')) {
    const pasta = pastaDoJogo(j);
    if (!pasta) continue;
    const img = imagemDoJogo(j);
    saida[pasta] = {
      titulo: tituloDoJogo(j),
      tituloCurto: j.data.titulo,
      descricao: resumir(j.data.descricao),
      url: absoluto(j.data.url),
      imagem: { url: absoluto(img.src), largura: img.largura, altura: img.altura, alt: `Cena do jogo ${j.data.titulo}` },
      jsonld: jsonLdJogo(j),
    };
  }
  return new Response(JSON.stringify(saida), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
