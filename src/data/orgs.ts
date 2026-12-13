// Single source of truth for organizations. <OrgChip id="…" /> and `{org:id}`
// tokens in prose read from here. Never hard-code org colors anywhere else.
import type { ImageMetadata } from 'astro';

export interface Org {
  name: string;
  /** Official logo, imported from src/assets/orgs/ via astro:assets. `null` → monogram fallback. */
  logo: ImageMetadata | null;
  /** Brand color. Chip text is derived from it in global.css so it always passes AA.
   *  `null` = not confirmed yet → neutral (muted) chip. */
  color: string | null;
  /** `null` = not confirmed yet → the chip renders without a link. */
  href: string | null;
}

export const orgs = {
  oru: {
    name: 'ORU',
    logo: null, // TODO: official logo
    color: '#c5b783', // Vegas Gold (official). Gold, not navy, so the chip doesn't read as a link.
    href: 'https://oru.edu/',
  },
  flyrank: {
    name: 'FlyRank AI',
    logo: null, // TODO: official logo
    color: '#54e399', // mint accent from flyrank.ai
    href: 'https://flyrank.ai/',
  },
  pfizer: {
    name: 'Pfizer',
    logo: null, // TODO: official logo
    color: '#5b8cff', // TODO: placeholder (the reference design's blue). When the official SVG logo is added, use the hex from its fill.
    href: 'https://www.pfizer.com/',
  },
  extern: {
    name: 'Extern',
    logo: null, // TODO: official logo
    color: '#18dd4c', // green from the Extern logo
    href: 'https://www.extern.com/',
  },
  nsbe: {
    name: 'NSBE',
    logo: null, // TODO: official logo
    color: null, // TODO: brand color
    href: 'https://nsbe.org',
  },
  knegam: {
    name: 'K-NEGAM',
    logo: null, // TODO: official logo
    color: null, // TODO: brand color
    href: null, // TODO: URL
  },
  akitha: {
    name: 'Akitha Foundation',
    logo: null, // TODO: official logo
    color: null, // TODO: brand color
    href: null, // TODO: URL
  },
} satisfies Record<string, Org>;

export type OrgId = keyof typeof orgs;

export const isOrgId = (id: string): id is OrgId => Object.hasOwn(orgs, id);
