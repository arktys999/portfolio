// Defines what a Project is (see GLOSSARY.md).
// Each Project is a folder in src/content/projects/ holding an index.md and
// an assets/ folder for its cover and images. The folder name becomes its
// address: src/content/projects/homelab/ → /projects/homelab/.
// Every index.md must match this shape, or the build fails and tells you
// which field is wrong.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES, STATUSES } from './lib/projects';

const projects = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    // The tests swap in their own Projects through PORTFOLIO_CONTENT_DIR.
    base: `${process.env.PORTFOLIO_CONTENT_DIR ?? './src/content'}/projects`,
    // "homelab/index.md" → "homelab"
    generateId: ({ entry }) => entry.replace(/\/index\.md$/, ''),
  }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        category: z.enum(CATEGORIES),
        status: z.enum(STATUSES),
        // Optional. 1, 2 or 3 makes this a Featured Project in that slot on the
        // Home Page. Two Projects can't share a slot (checked in lib/projects.ts).
        featured: z.number().int().min(1).max(3).optional(),
        // When the Project started; newer Projects sort first.
        date: z.coerce.date(),
        // One sentence from your Reflection, shown on the card.
        // Required once a Project is Completed; optional while In Progress.
        reflectionTeaser: z.string().max(140).optional(),
        tags: z.array(z.string()).max(3).default([]),
        cover: image(),
        coverAlt: z.string(),
        links: z
          .array(z.object({ label: z.string(), url: z.string() }))
          .default([]),
      })
      .refine((p) => p.status !== 'completed' || p.reflectionTeaser, {
        message: 'Completed Projects need a reflectionTeaser (one sentence from your Reflection).',
        path: ['reflectionTeaser'],
      }),
});

export const collections = { projects };
