// Site-wide profile + navigation data. Components read from here; nothing
// personal is hard-coded inside components.

export type LinkKind = 'cv' | 'github' | 'linkedin' | 'email';

export interface ProfileLink {
  icon: LinkKind;
  label: string;
  /** Short name shown on the goal's link ball. */
  name: string;
  /** `null` = not provided yet: no ball, and a visible TODO instead of a dead link. */
  href: string | null;
}

export const email = 'emekaobinna1207@gmail.com';

export const profile = {
  firstName: 'Chukwuemeka',
  lastName: 'Obinna',
  secondaryName: 'Emeka',
  location: 'Tulsa, OK',
  links: [
    { icon: 'cv', name: 'Resume', label: 'Resume (CV)', href: '/resume.pdf' },
    {
      icon: 'github',
      name: 'GitHub',
      label: 'GitHub',
      href: 'https://github.com/ChukwuemekaCoder',
    },
    {
      icon: 'linkedin',
      name: 'LinkedIn',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/emeka-obinna12/',
    },
    { icon: 'email', name: 'Email', label: 'Email', href: `mailto:${email}` },
  ] satisfies ProfileLink[],
};

export const site = {
  title: 'Chukwuemeka (Emeka) Obinna',
  description:
    'Portfolio of Chukwuemeka "Emeka" Obinna: CS at Oral Roberts University, backend AI engineering and research on how students learn.',
  /** One line on the Open Graph image (scripts/og-image.mjs → public/og.png). */
  ogTagline: 'CS @ Oral Roberts University · Backend AI engineering · Research on learning',
  /** Alt text for the Open Graph image. */
  ogImageAlt:
    'Chukwuemeka "Emeka" Obinna: CS @ Oral Roberts University, backend AI engineering and research on how students learn.',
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

/** Top-nav links: home-page sections and the other pages. */
export const navLinks: NavPage[] = [
  { href: '/#about', label: 'about' },
  { href: '/#news', label: 'news' },
  { href: '/experience', label: 'experience' },
  { href: '/#formation', label: 'formation' },
  { href: '/#contact', label: 'contact' },
];

/** Top-level pages (the sitemap). */
export const pages: NavPage[] = [
  { href: '/', label: 'About' },
  { href: '/experience', label: 'Experience' },
  { href: '/projects', label: 'Projects' },
  // { href: '/notes', label: 'Notes' }, // ships after milestone 7
];
