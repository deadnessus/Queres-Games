import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const jogos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/jogos' }),
  schema: z.object({
    titulo: z.string(),
    descricao: z.string(),
    // o que o jogo é, em poucas palavras (entra no título da página do jogo para o Google: "Ginga — futebol de drible para celular")
    genero: z.string().optional(),
    status: z.enum(['jogavel', 'em-desenvolvimento']),
    // 'pai' só aparece nos créditos do card (não entra em "Quem faz")
    autores: z.array(z.enum(['jojo', 'bento', 'pai'])),
    ordem: z.number(),
    destaque: z.boolean().default(false),
    // destaque TEMPORÁRIO: até esse instante o jogo é o destaque da página inicial e o 1º dos cards, por cima do "mais jogado".
    // Passou da data, volta sozinho ao normal (sem precisar publicar de novo). Veja src/data/destaque.ts
    destaque_ate: z.coerce.date().optional(),
    // dia em que o jogo chegou ao site (para a etiqueta NOVO). Sem isso, vale a data do 1º post do blog com "jogo: <slug>"
    lancamento: z.coerce.date().optional(),
    // caminho da imagem de capa dentro de /public (ex.: /capas/heroi.webp)
    capa: z.string().optional(),
    // cores do degradê usado quando o jogo ainda não tem capa
    cores: z.tuple([z.string(), z.string()]).default(['#3b2f8f', '#ff8a5b']),
    // onde o jogo abre
    url: z.string(),
    // links extras ao lado do botão Jogar (ex.: manual em PDF)
    links: z.array(z.object({ rotulo: z.string(), url: z.string() })).default([]),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    titulo: z.string(),
    resumo: z.string(),
    data: z.coerce.date(),
    // slug (nome do arquivo) do jogo ao qual o post se refere, se houver
    jogo: z.string().optional(),
  }),
});

export const collections = { jogos, blog };
