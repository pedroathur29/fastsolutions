import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { pathToFileURL } from 'node:url';

// ARTIGOS_DIR só é usado nos testes, para não tocar na pasta real de artigos.
const pasta = process.env.ARTIGOS_DIR ? pathToFileURL(`${process.env.ARTIGOS_DIR}/`) : './src/content/artigos';

// Cada artigo é um arquivo .md em src/content/artigos. Veja o README para o formato.
const artigos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: pasta }),
  schema: z.object({
    titulo: z.string(),
    data: z.coerce.date(),
    resumo: z.string(),
    rascunho: z.boolean().default(false),
  }),
});

export const collections = { artigos };
