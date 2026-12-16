import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TAGS } from './data/tags';
import { orgs, type OrgId } from './data/orgs';

const ORG_IDS = Object.keys(orgs) as [OrgId, ...OrgId[]];

/**
 * Projects: one Markdown file per project in src/content/projects/.
 * The body is a longer description; the page shows the summary, stack and links.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One line. */
      summary: z.string(),
      /** Omit until known: the card then shows no date. */
      date: z.coerce.date().optional(),
      /** Overrides the formatted date, e.g. "2026" or "Fall 2026". */
      dateLabel: z.string().optional(),
      /** Meta-line context, e.g. "Personal project" or "Hackathon". */
      context: z.string().optional(),
      tags: z.array(z.enum(TAGS)).min(1),
      stack: z.array(z.string()),
      /** At most two short bullets, taken from the summary and body text. */
      bullets: z.array(z.string()).min(1).max(2).optional(),
      /** Lower comes first; breaks ties when dates are equal or missing. */
      order: z.number().default(100),
      /** Own screenshot or simple diagram (src/assets/projects/). Omit → no thumbnail. */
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

/**
 * Experience: one YAML file per timeline entry in src/content/experience/. Education,
 * work and leadership share one list (`kind` only groups them in the content).
 * `start`/`end` are display labels ("2026", "Fall 2026", "May 2029 (expected)", "TODO").
 */
const experience = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/experience' }),
  schema: z.object({
    kind: z.enum(['education', 'work', 'leadership']),
    role: z.string(),
    org: z.enum(ORG_IDS),
    /** Optional second org, e.g. Pfizer *via* Extern. */
    via: z.enum(ORG_IDS).optional(),
    start: z.string(),
    /** Omit for ongoing roles that started at `start` ("Since 2015"). */
    end: z.string().optional(),
    /** At most two short bullets. */
    bullets: z.array(z.string()).min(1).max(2),
    /** Position in the one timeline; lower comes first. */
    order: z.number(),
  }),
});

export const collections = { projects, experience };
