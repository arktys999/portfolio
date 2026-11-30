// Defines what a Project is (see GLOSSARY.md).
// Every file in src/content/projects/ must match this shape, or the build fails
// and tells you which field is wrong.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES, STATUSES } from './lib/projects';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      category: z.enum(CATEGORIES),
      status: z.enum(STATUSES),
      // When the Project started; newer Projects sort first.
      date: z.coerce.date(),
      // One sentence from your Reflection, shown on the card.
      reflectionTeaser: z.string().max(140),
      tags: z.array(z.string()).max(3).default([]),
      cover: image(),
      coverAlt: z.string(),
      links: z
        .array(z.object({ label: z.string(), url: z.string() }))
        .default([]),
    }),
});

export const collections = { projects };
