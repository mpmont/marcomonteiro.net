import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const casos = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/casos' }),
  schema: z.object({
    titulo: z.string(),
    ordem: z.number(),
    ativo: z.boolean(),
    principal: z.boolean(),
    animacao: z.enum(['marketplace', 'dorsais', 'rede']).optional(),
    problema: z.string(),
    decisao: z.string().optional(),
    resultado: z.string().optional(),
  }),
});

const recomendacoes = defineCollection({
  loader: file('./src/content/recomendacoes.yaml'),
  schema: z.object({
    texto: z.string(),
    autor: z.string(),
    papel: z.string(),
    texto_en: z.string(),
    papel_en: z.string(),
    traduzido: z.string().optional(),
    traduzido_en: z.string().optional(),
    ativo: z.boolean(),
    pendente: z.string().optional(),
  }),
});

const percurso = defineCollection({
  loader: file('./src/content/percurso.yaml'),
  schema: z.object({
    tipo: z.enum(['funcao', 'academico']),
    periodo: z.string(),
    periodo_en: z.string(),
    texto: z.string(),
    texto_en: z.string(),
    ordem: z.number(),
  }),
});

export const collections = { casos, recomendacoes, percurso };
