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
  /** IANA zone for the bottom-bar clock (handles daylight saving). */
  timeZone: 'America/Chicago',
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
  title: 'Chukwuemeka Obinna',
  description:
    'Portfolio of Chukwuemeka Obinna: electrical engineering and computer science at Oral Roberts University, backend AI engineering and research on how students learn.',
  /** Open Graph image text (scripts/og-image.mjs → public/og.png). */
  ogSubtitle: 'Electrical Engineering & Computer Science at Oral Roberts University',
  ogTagline: 'ML · AI · hardware',
  ogDomain: 'emxkka.dev',
  /** Bump when public/og.png changes, so crawlers refetch it. */
  ogVersion: 2,
  /** Alt text for the Open Graph image. */
  ogImageAlt:
    'Chukwuemeka Obinna: electrical engineering and computer science at Oral Roberts University, backend AI engineering and research on how students learn.',
};

export interface NavPage {
  href: string;
  label: string;
}

/** Burger-menu links: the sections of the one-page site, in page order. */
export const navLinks: NavPage[] = [
  { href: '#about', label: 'about' },
  { href: '#experience', label: 'experience' },
  { href: '#projects', label: 'projects' },
  { href: '#stack', label: 'stack' },
  { href: '#contact', label: 'contact' },
];

/** Pages in the sitemap. /experience and /projects redirect to sections of "/". */
export const pages: NavPage[] = [{ href: '/', label: 'Home' }];

/** Old pages that now live on the home page (astro.config.mjs redirects). */
export const redirects = {
  '/experience': '/#experience',
  '/projects': '/#projects',
};
