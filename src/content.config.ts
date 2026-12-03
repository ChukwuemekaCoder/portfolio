import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * News: one Markdown file per item in src/content/news/.
 * The body is the one-sentence text (Markdown; `{org:id}` renders an org chip).
 */
const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    /** Used for sorting, and shown as "Nov 2026" unless `dateLabel` is set. */
    date: z.coerce.date(),
    /** Overrides the date pill when the exact month isn't known, e.g. "Fall 2026" or "TODO". */
    dateLabel: z.string().optional(),
    emoji: z.string(),
    /** Optional mini-badges linking to a project or post. */
    links: z.array(z.object({ label: z.string(), href: z.string() })).optional(),
  }),
});

export const collections = { news };
