# Chukwuemeka Obinna, Portfolio

Personal portfolio site: a single static page built with Astro. Live at https://emxkka.dev.

![Preview](./.qa/preview.png)

## Features

- Light "Oat" theme set entirely in JetBrains Mono (weights 400 and 500)
- First-visit loader with a short checklist, skippable by click or key
- Burger menu with section links and a current-section highlight
- Scroll-driven timeline for Experience and Projects
- Interactive terminal in the hero: `help`, `ls`, `cd`, `cat about.md`, `whois`, `stack`, `resume`, `clear`, `sudo hire-me`
- Penalty shootout in the contact section
- Shuffle text effect on headings and menu links
- Custom target cursor and magnet hover effects (fine pointers only)
- Hero swarm canvas
- Fixed bottom bar with the current section and a live Tulsa clock
- Pause button (remembered) and full `prefers-reduced-motion` support

## Tech stack

- Astro 7, static output
- TypeScript (strict)
- Tailwind CSS 4 via `@tailwindcss/vite`
- Vanilla TS scripts, no UI framework
- Other dependencies: `@fontsource/jetbrains-mono`, `simple-icons`
- Dev tooling: Prettier with `prettier-plugin-astro`
- Hosted on Vercel

## Getting started

Requires Node `>=22.23.4` (from `engines` in `package.json`).

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
npm run preview  # serves the built site
```

Other scripts: `npm run format`, `npm run format:check`, and `npm run og` (regenerates `public/og.png`).

## Project structure

```
src/
  components/   Astro components (Hero, Terminal, Timeline, StatusBar, ...)
  content/      experience/ and projects/ entries (one file each)
  data/         site, hero, about, stack, orgs, tags and other copy
  layouts/      BaseLayout.astro
  pages/        index.astro, robots.txt.ts, sitemap.xml.ts
  scripts/      vanilla TS for the terminal, timeline, shootout, cursor, etc.
  styles/       global.css (design tokens)
public/         favicon, og.png, resume.pdf
```

## Editing content

- Name, links, location, nav: `src/data/site.ts`
- Hero line and facts: `src/data/hero.ts`
- About text (also used by the terminal's `cat about.md`): `src/data/about.ts`
- Experience: one YAML file per entry in `src/content/experience/`
- Projects: one Markdown file per project in `src/content/projects/` (schema in `src/content.config.ts`)
- Stack: `src/data/stack.ts`
- Organizations and their colors: `src/data/orgs.ts`
- Resume: replace `public/resume.pdf`

Values left as `TODO` in the content files are hidden on the page.

## Performance and accessibility

Lighthouse scores 100 in all four categories on mobile and desktop (last run on the current build).
The pause button and `prefers-reduced-motion` stop all looping and scroll motion and show the final state of every effect.

## Deployment

Deployed on Vercel as a static site, with the domain `emxkka.dev` (`site` in `astro.config.mjs`).

## Contact

- Site: https://emxkka.dev
- GitHub: https://github.com/ChukwuemekaCoder
