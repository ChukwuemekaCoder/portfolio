import type { ImageMetadata } from 'astro';

// Site-wide profile + navigation data. Components read from here; nothing
// personal is hard-coded inside components.

export type IconName = 'cv' | 'github' | 'linkedin' | 'email';

export interface ProfileLink {
  icon: IconName;
  label: string;
  /** `null` = not provided yet; rendered as a visible TODO instead of a dead link. */
  href: string | null;
}

export const profile = {
  firstName: 'Chukwuemeka',
  lastName: 'Obinna',
  secondaryName: 'Emeka',
  // TODO: confirm location wording.
  location: 'TODO: location',
  // TODO: tagline is an open decision in CLAUDE.md.
  tagline: 'TODO: tagline',
  // TODO: photo + crop are an open decision in CLAUDE.md. When chosen, put it in
  // src/assets/ and import it here (e.g. `import portrait from '../assets/portrait.jpg'`)
  // so <Image> optimizes it and reserves its 4:5 box (no layout shift).
  photo: null as ImageMetadata | null,
  links: [
    { icon: 'cv', label: 'Resume (CV)', href: null }, // TODO: add public/resume.pdf, then '/resume.pdf'
    { icon: 'github', label: 'GitHub', href: 'https://github.com/ChukwuemekaCoder' },
    { icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/emeka-obinna12/' },
    { icon: 'email', label: 'Email', href: null }, // TODO: email address, as 'mailto:…'
  ] satisfies ProfileLink[],
};

export const site = {
  title: 'Chukwuemeka (Emeka) Obinna',
  description:
    'Portfolio of Chukwuemeka "Emeka" Obinna: CS at Oral Roberts University, backend AI engineering and ML research.',
  /** One line on the Open Graph image (scripts/og-image.mjs → public/og.png). */
  ogTagline: 'CS @ Oral Roberts University · Backend AI engineering · ML research',
  /** Alt text for the Open Graph image. */
  ogImageAlt:
    'Chukwuemeka "Emeka" Obinna: CS @ Oral Roberts University, backend AI engineering and ML research.',
};

/** Per-page meta descriptions (the About page uses `site.description`). */
export const pageDescriptions = {
  experience: 'Education, experience, and leadership & service of Chukwuemeka (Emeka) Obinna.',
  projects: 'Projects by Chukwuemeka (Emeka) Obinna, filterable by tag.',
};

export interface NavPage {
  href: string;
  label: string;
}

/** Top-level pages. The header nav shows every page except the current one. */
export const pages: NavPage[] = [
  { href: '/', label: 'About' },
  { href: '/experience', label: 'Experience' },
  { href: '/projects', label: 'Projects' },
  // { href: '/notes', label: 'Notes' }, // ships after milestone 7
];
