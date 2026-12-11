import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    group: z.enum(['A', 'B', 'C', 'D', 'E']),
    order: z.number(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date(),
    verifiedDate: z.coerce.date(),
    sources: z.array(z.string()),
    scope: z.string(),
  }),
});

export const collections = { articles };
