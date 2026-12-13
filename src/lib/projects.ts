import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** Newest first; undated projects after dated ones; `order` breaks ties. */
export async function getProjects(filter?: (p: Project) => boolean): Promise<Project[]> {
  const all = await getCollection('projects', filter);
  return all.sort((a, b) => {
    const da = a.data.date?.valueOf() ?? -Infinity;
    const db = b.data.date?.valueOf() ?? -Infinity;
    return db - da || a.data.order - b.data.order;
  });
}

// Frontmatter dates parse as UTC midnight; format in UTC so US time zones don't
// show the previous month.
const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Date shown on a card: `dateLabel`, else "Nov 2026", else nothing. */
export const projectDateLabel = (p: Project): string | undefined =>
  p.data.dateLabel ?? (p.data.date ? fmt.format(p.data.date) : undefined);
