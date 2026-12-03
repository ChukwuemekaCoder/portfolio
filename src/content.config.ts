import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TAGS } from './data/tags';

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

/**
 * Projects: one Markdown file per project in src/content/projects/.
 * The body is the longer description shown on /projects.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One line, shown on every card. */
      summary: z.string(),
      /** Omit until known: the card then shows a visible TODO instead of a date. */
      date: z.coerce.date().optional(),
      /** Overrides the formatted date, e.g. "2026" or "Fall 2026". */
      dateLabel: z.string().optional(),
      /** Meta-line context, e.g. "Personal project" or "Hackathon". */
      context: z.string().optional(),
      tags: z.array(z.enum(TAGS)).min(1),
      stack: z.array(z.string()),
      /** Featured projects appear in the Selected Projects panel on the home page. */
      featured: z.boolean().default(false),
      /** Lower comes first; breaks ties when dates are equal or missing. */
      order: z.number().default(100),
      /** Own screenshot or simple diagram (src/assets/projects/). Omit → visible TODO placeholder. */
      thumbnail: image().optional(),
      thumbnailAlt: z.string().optional(),
      links: z
        .object({
          live: z.string().optional(),
          github: z.string().optional(),
          writeup: z.string().optional(),
        })
        .default({}),
    }),
});

export const collections = { news, projects };
