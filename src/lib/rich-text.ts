import { isOrgId, type OrgId } from '../data/orgs';

export type Segment = { kind: 'text'; value: string } | { kind: 'org'; id: OrgId };

const TOKEN = /\{org:([a-z0-9-]+)\}/g;

/**
 * Splits prose like "Intern at {org:flyrank}." into text and org-chip segments.
 * An unknown org id fails the build, so a typo can't ship as a broken chip.
 */
export function parseRichText(input: string): Segment[] {
  const segments: Segment[] = [];
  let last = 0;
  for (const match of input.matchAll(TOKEN)) {
    const id = match[1];
    if (!isOrgId(id)) {
      throw new Error(`Unknown org id "{org:${id}}" in: ${input.slice(0, 60)}…`);
    }
    if (match.index > last) segments.push({ kind: 'text', value: input.slice(last, match.index) });
    segments.push({ kind: 'org', id });
    last = match.index + match[0].length;
  }
  if (last < input.length) segments.push({ kind: 'text', value: input.slice(last) });
  return segments;
}
