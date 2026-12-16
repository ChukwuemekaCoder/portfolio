# CLAUDE.md — Emeka's portfolio site

Project brief for Claude Code. Read this whole file before writing any code, and keep to it on every task.

## Goal

A personal portfolio for **Chukwuemeka "Emeka" Obinna** (CS @ Oral Roberts University, minors in Math & Economics) aimed at **SWE / backend-AI internship recruiters** and **ML research contacts**. A recruiter should understand who I am, what I've shipped, and how to reach me within about 30 seconds.

The layout takes after **pbb.sh** (Pingbang Hu's academic site). Borrow its **layout patterns and interaction ideas only**. Do NOT copy its source code, text, images, illustrations, or exact color values. Build every component from scratch, and use my content and my palette.

## Stack

- **Astro** + **TypeScript** (strict), **Tailwind CSS**
- Content lives in **Astro content collections** (Markdown/YAML + zod schemas). Use the content-collections API for whatever Astro version gets installed, and check the docs instead of guessing.
- Ship no JS by default. Small vanilla TS scripts only: the hero typing, the header (burger, current section, pause button), the loader skip, scroll reveal, the Shuffle text effect, and the penalty shootout (with its retake and Copy buttons), plus one tiny inline `<head>` script that applies a remembered pause and decides whether the loader shows. Add a React island only if something truly needs one.
- Deploy target: **Vercel** (static output). Domain: `emxkka.dev` (set as `site` in `astro.config.mjs`).
- Package manager: npm. Formatting: Prettier + `prettier-plugin-astro`.

## What to borrow from pbb.sh (patterns, not code)

1. **One rounded "card" shell.** The whole site sits inside one large, centered rounded container (about 1200–1280px max width, large radius around 2.5rem) on a slightly darker page background.
2. **Two columns, with a sticky profile sidebar on the left** (about 300px):
   - a big rounded-rectangle photo (large corner radius, not a circle)
   - the name set as light first name + **bold last name**, with a small secondary line under it (pbb uses his Chinese name; I use my nickname, "Emeka")
   - a row of icon links: Resume (text "CV"), GitHub, LinkedIn, Email (plus Scholar/X later if they ever apply)
   - a location line with a pin icon
3. **Right column header:** a large bold page title with a short **two-tone gradient underline bar** under it (amber → blue for me). Top-right nav lists the *other* pages, and hovering a link shows a soft pill. The theme toggle sits in the card's top-right corner. The page title and nav stay sticky while the content scrolls.
4. **Section headings:** emoji + heading text + thin accent-colored underline the width of the text.
5. **Org chips (the signature detail):** inline pills for organizations. Each has a small logo, the org name in the brand color, a background tinted with that color at about 12% opacity, a faint border, and a small radius. They're used inline in prose ("I'm a Backend AI Engineer Intern at [FlyRank AI chip]").
6. **News feed:** each row has a monospace date pill (`Nov 2026`), an emoji, one sentence, and optional mini-badges linking to a project or post. The feed lives in a **fixed-height panel that scrolls internally**.
7. **Selected work cards:** title, a meta line (date | context | color-coded tag chips), a one-line summary, and a thumbnail illustration on the right. Also inside an internally scrolling panel on the home page.
8. **Experience page:** a vertical timeline with org logos as the nodes. Each entry has the **role in bold**, an org chip, muted dates, then **Focus area**: one-line description.
9. **Filterable list page:** a bordered "Filters" box of colored tag chips. Clicking a tag filters the cards. Multi-select, plus a clear option.
10. **Posts grid:** three columns of cards, each with a square image, a **monospace code-style title** (e.g. `solve(schedule, constraints);`), tags, and a one-line emoji description.
11. **Footer:** muted "© {year} Chukwuemeka Obinna" (build-time year, corrected on load). No build date or "last updated" text anywhere.
12. **Theme:** dark by default, plus a light theme, and the choice is remembered. Use the system font stack (no web-font dependency).

## Pages

| Route | pbb.sh equivalent | Content |
|---|---|---|
| `/` About | About | intro paragraph with org chips · 🧭 What I work on · 🗞️ News · the 4-3-3 formation · the goal (contact) · 🧩 Misc |
| `/experience` | Experience | 🎓 Education · 💼 Experience · 🤝 Leadership & Service (all timelines) |
| `/projects` | Research | full project list + tag filters |
| `/notes` | Posts | write-ups (start with a Koala CSP deep-dive); this page can ship later |

On mobile (< 900px) the sidebar collapses into a compact header above the content, the nav becomes a horizontal row, and the scroll panels turn into normal page flow.

## Content model (`src/content/`)

- `news` — `{ date: Date, emoji: string, text: string (markdown, may contain org chips), links?: {label, href}[] }`
- `projects` — `{ title, summary, date, tags: Tag[], stack: string[], featured: boolean, thumbnail, links: {live?, github?, writeup?} }` + markdown body
- `experience` — `{ kind: 'education'|'work'|'leadership', role, org: OrgId, start, end?, focus?, description }`
- `notes` — `{ title (code-style), tags, emoji, blurb, image, date }` + markdown body
- `src/data/orgs.ts` — a single registry: `OrgId → { name, logo, color, href }`. `<OrgChip id="flyrank" />` reads from this. Never hard-code org colors anywhere else.
- `Tag` is a union type defined once, with each tag's color defined in one place.

## Design tokens

Defined once as CSS variables in `src/styles/global.css` and used through Tailwind. Tune for WCAG AA contrast.

### Theme: Oat (light only; replaces Matchday and the pbb.sh look)

One single page. No dark styles, no theme toggle.

- **Colors** (tokens in `src/styles/global.css`): bg `#ede6d8`, text `#2e2a24`, muted `#6b6252` (darkened from `#756c5c`, which was 4.17:1), border `#d6ccb8`, amber accent `#8a5c12` (darkened from `#9a6a1e`, which was 3.80:1; now 4.67:1 on the bg), primary button `#2e2a24` with `#ede6d8` text. Everything must pass WCAG AA (`node .claude/scripts/contrast.mjs`).
- **Font:** JetBrains Mono for everything (`@fontsource/jetbrains-mono`), weights 400 and 500 only (never bold).
- **Layout:** one column about 720px wide on mobile (up to 767px, unchanged), 8px spacing scale, quiet hover underlines. From 768px up the desktop layout takes over (`.wrap` in `global.css`): content up to 1280px (1440px from 1600px; from 1920px the root font size and container scale up together) with 6vw side padding and a full-width header; a full-height hero (100svh minus the header) with a name up to 9rem and the swarm canvas spanning the full viewport; About and Experience as two columns (sticky heading, about 30%); Projects as a 2-column grid (3 from 1440px) of equal-height cards; Stack as 2x2 (4 in a row from 1280px); the contact scene scaled with CSS `zoom` steps to the container width; 10vh padding above and below each section. Sticky header: `<emeka/>` on the left; the pause button and a burger on the right. The burger morphs into an X and opens a staggered row of section links (about, experience, projects, stack, contact); it closes on link click, Esc or an outside click, and the current section is highlighted.
- **Page order:** Hero (typing name with space reserved, intro line, `$` status lines, Resume and Say hi) → `<about/>` (3 to 4 lines) → `<experience/>` (one compact timeline with leadership, at most 2 bullets each) → `<projects/>` (the same scroll-line timeline as experience: name, a label line of kind and tags, at most 2 bullets, stack tags, Live/GitHub only where they exist) → `<stack/>` (four cards of logo tiles from `src/data/stack.ts`, logos from `simple-icons` inlined at build time) → `<contact/>` (the penalty shootout recolored for light, plus plain links; the scene is capped at 760px, never zoomed, and the whole section fits one 800px screen). From 768px the hero also has a terminal card (`Terminal.astro`, `terminal.ts`: help, ls, cd, cat about.md, whois, stack, resume, clear, sudo hire-me; answers come only from site data and are written with textContent; hidden on mobile).
- **Loader:** first visit per session (`sessionStorage`), a full-screen overlay shows a sparkle, "Loading…" and a running timer pill over a four-step checklist ("Lacing up the boots", "Setting the lineup", "Loading experience and projects", "Kickoff") that ticks off on a timed sequence of about 2s (not real progress), then "Loaded in X.Xs" and a fade. Click or any key skips it; reduced motion and a remembered pause skip it. A CSS fallback fades it even if the script fails, and the page content stays in the HTML.
- **Shuffle:** a vanilla port of React Bits' Shuffle (slide, right, evenodd, 1 roll, 0.35s power3.out, 0.03s stagger) on the section headings (replays every time it scrolls in, and on hover) and the burger links (hover). Characters are split at build time (`ShuffleText.astro`), each cell is 1ch wide, and `src/scripts/shuffle.ts` (~0.65 kB gzipped) slides them. It is used nowhere else, and there is no gradient text. No React, GSAP or motion.
- **Cursor and hover motion (vanilla ports, fine pointers only):** target cursor (`cursor.ts`, shown only while locked on a clickable item; the normal cursor shows everywhere else), magnet on the contact links and stack tiles (`magnet.ts`), a hero swarm (`swarm.ts`, a compact Canvas 2D version, not the WebGL original), and the scroll line shared by Experience and Projects (`TimelineShell.astro`, `timeline.ts`): empty at rest, filling to the middle of the screen with a glowing head and retracting going up, an index and tick per entry that lean right near the focus (max 10px), the active entry in amber with a glow, and a pulse that travels from the old dot to the new one. All go through `motion.ts`.
- **Bottom bar:** `StatusBar.astro`, fixed, 2.25rem (`--bar-h`), 1px top border: monogram (hidden on mobile), dot + current section (set by the `header.ts` scroll-spy, `home` at the top), and `Tulsa, OK · HH:MM:SS` (America/Chicago, `statusbar.ts`; each minute when paused or reduced motion). The page has bottom padding for it.
- **Projects hover (simpler than Experience):** the shared scroll line with the fill and reveals, but no glowing head or baton, no target-cursor lock, no sibling dimming and no accent border. Each row lifts 2px and shows a soft warm pointer glow (10% accent), and the Live/GitHub links keep the magnet. Fine pointers only; paused or reduced motion has no lift, glow or magnet, just an instant accent title on hover.
- **Motion:** scroll animations play in both directions: sections reveal as in React Bits AnimatedContent (100px, 40px at 480px or less, 0.8s power3.out, 0.08s stagger) entering from below (slide up) or above (slide down), and fade out the same way when they leave. Enter at 10% visible, leave at 2% (hysteresis); only opacity and transform change, so content is never hidden from crawlers or screen readers, and pause or reduced motion shows everything static; smooth anchor scroll with `scroll-margin`; the pause button stops typing, cursor and shootout motion and is remembered in `localStorage`; everything stops under `prefers-reduced-motion`.
- `/experience` and `/projects` redirect to `/#experience` and `/#projects` (`redirects` in `src/data/site.ts`, wired in `astro.config.mjs`). The sitemap lists only `/`.
- **Removed from Matchday:** news feed, hero terminal, formation graphic, neural-network background, scroll flags, pitch stripes and touchlines, tag filters.
- Hero bio (decided): "Electrical engineering and computer science major with a double minor in math and economics. ORU ('29)." The Education entry matches. `public/resume.pdf` has not been updated to say this yet.
- Stack tools are limited to those on the site or the resume; a tool without a simple-icons mark gets a letter tile.

## Starter content (verify every date and every wording before publishing)

**Intro:** CS major at [ORU chip] with minors in Math and Economics. I'm interested in backend AI engineering and ML research. Recent roles: Backend AI Engineer Intern at [FlyRank AI chip], AI Engineer Extern at [Pfizer chip] via [Extern chip] (RAG + OCR pipelines for pharmaceutical document intelligence), and undergraduate ML researcher with Prof. Leighanne Locke (mapping student learning patterns).

**News (TODO: exact months):**
- 🏛️ Founded ORU's first-ever NSBE chapter and serve as president
- ✈️ Took the chapter to the NSBE Fall Regional Conference (Nov 2026)
- 🔬 Started undergraduate ML research with Prof. Leighanne Locke (Fall 2026)
- 💼 Backend AI Engineer Intern at FlyRank AI (2026)
- 💊 AI Engineer Extern at Pfizer via Extern (2026)
- 🏆 AWS AI & ML Scholars Program fellow (TODO: confirm status/date)
- 🏀 OKC Thunder Fellows Program, data science & AI curriculum (TODO: date)

**Projects:**
- **Koala** (featured, flagship): degree-audit and schedule optimizer for ORU students, modeled as a constraint-satisfaction problem. Backtracking with four simultaneous constraints (time conflicts, prerequisite-chain pruning, tiered program priority, credit-hour bounds). FastAPI + Docker on Render, Supabase (Postgres + Auth), Redis, React + TS + Vite on Vercel, GitHub Actions CI. 77 passing pytest tests. Tags: Algorithms, Backend, Full-stack
- **Food Bank Management Platform** (featured): FastAPI, PostgreSQL, SQLAlchemy, React/TS, shadcn/ui, SendGrid; 61-test pytest suite. Tags: Backend, Full-stack
- **Stock Sentiment Analyzer** (featured): Gemini API with structured output + Google Search grounding, Vercel serverless. Repo: `ChukwuemekaCoder/Stock-Sentiment-Analyzer`. Tags: AI/ML, Backend
- **AI Model Changelog Feed**: Flask; aggregates RSS from OpenAI/Anthropic/Google/Mistral. Tags: Tools, Backend
- **Google News CLI**: Node.js, rss-parser. Tags: Tools

**Experience timeline:** ORU B.S. Computer Science (exp. May 2029, 4.0 GPA, optional), FlyRank AI, Pfizer/Extern, ORU Research (Prof. Locke), ORU Math & Computing Tutor/Proctor.

**Leadership & Service:** NSBE ORU chapter (founder & president) · Akitha Foundation IT literacy program (70+ orphans).

**Misc:** competitive track & field and soccer athlete (state and national level). TODO: one more personal line.

**Links:** GitHub `https://github.com/ChukwuemekaCoder` · LinkedIn `https://www.linkedin.com/in/emeka-obinna12/` · email `emekaobinna1207@gmail.com` (shown publicly on the site) · `public/resume.pdf` TODO

## Confirmed content (from Emeka, beyond the starter content above)

> Matchday-era items below (news, terminal, formation, status bar, hero lines about the terminal) no longer apply; see the Oat theme section.

- Nickname under the name: "Emeka".
- Org colors: ORU `#c5b783` (official Vegas Gold; gold, not navy, so the chip doesn't read as a link) · FlyRank `#54e399` (mint accent from flyrank.ai) · Extern `#18dd4c` (green from the Extern logo) · Pfizer: placeholder until the official SVG logo is added, then use the hex from its fill.
- Org links: `https://oru.edu/`, `https://flyrank.ai/`, `https://www.pfizer.com/`, `https://www.extern.com/` (checked that they load).
- 🧭 What I work on (numbered, bold labels), between the intro and News:
  1. **Backend AI systems:** services that put models to work, like RAG and OCR pipelines for pharmaceutical documents.
  2. **Algorithms for real constraints:** Koala turns course scheduling into a constraint-satisfaction problem.
  3. **ML for learning:** research with Prof. Leighanne Locke on mapping how students learn.
  4. **Shipping full-stack products:** FastAPI + React apps with real test suites, deployed and maintained.
- News items are one Markdown file each in `src/content/news/`. The sentence is the file body, not a `text` field, so it renders as Markdown and can contain `{org:id}` chips. `dateLabel` overrides the date pill when the exact month isn't known (e.g. `Fall 2026`, `TODO`).

- NSBE chapter founding: "Fall 2026" (news pill and Experience start date).
- From the reference design: the formation's positions, numbers and stats, and the "This site" project summary. The "This site" Lighthouse stat says "95+", the bar this brief sets.
- No photo and no tagline (decided).
- Confirmed by Emeka: the terminal's `stack` list and "seeking summer 2027 internships".
- Hero lines (from the reference design): status "seeking summer 2027 internships", position "ML · AI · hardware", based "Tulsa, OK".
- Terminal (from the reference design): the `cat about.md` text, the `stack` list and the 4-3-3 jersey numbers in the `lineup` command.
- Location line: "Tulsa, OK". Second Misc line: "I love Black Clover! 🍀". Show the 4.0 GPA on the ORU degree entry.
- Experience wording: FlyRank focus "Backend AI Engineering" (description still TODO). Tutor: "**Tutoring:** help students work through math and computing coursework, and proctor exams." Akitha role "IT Literacy Program Lead", description "Lead an IT literacy program that has reached 70+ orphans."
- Locke research news item sorts as September 2026 (pill still says "Fall 2026").
- Project context lines: Koala "Personal project · built for ORU students"; Stock Sentiment Analyzer, AI Model Changelog Feed and Google News CLI "Personal project". Food Bank context still TODO.
- NSBE org link: `https://nsbe.org`.
- Confirmed by Emeka: the Tools tag on "This site", the "95+" Lighthouse stat, and "Deployed" for both Google News CLI and the Changelog Feed.

## Resume (source of truth)

`public/resume.pdf` is the source of truth. Where it disagrees with "Starter content" or "Confirmed content" above, the resume and these decisions from Emeka win:

- NSBE chapter and presidency start Jul 2026 (not "Fall 2026").
- Research with Prof. Locke is linguistics research on how students learn calculus: don't call it ML. Hero line: the EE/CS major line in `src/data/hero.ts`; the OG image and meta say "ML · AI · Hardware". The focus item is "Research on learning".
- Koala lists Supabase next to PostgreSQL, and says "built for ORU's 5,000+ students". Live links for Koala and Stock Sentiment Analyzer are the resume's "Website" URLs.
- Keep "via Extern". Misc gives the state gold medal counts, not "national level". No Express in the stack.
- Unknown (stays `TODO` in source, hidden on the page): Thunder Fellows and AWS dates, ORU start date, other project dates and links, thumbnails, the Food Bank and "This site" context lines.

## Conventions / guardrails

- Content goes in collections or `src/data`, never hard-coded inside components. Adding a news item or project should only mean adding a file.
- Keep components small and single-purpose: `Shell`, `TopNav`, `Hero`, `Terminal`, `StatusBar`, `PitchBackground`, `Sprite`, `PageHeader`, `SectionHeading`, `OrgChip`, `TagChip`, `NewsList`, `ProjectCard`, `Timeline`, `TagFilter`.
- Accessibility: semantic landmarks, visible focus rings, keyboard-usable filters and toggle, alt text on every image, `prefers-reduced-motion` respected.
- Performance: Lighthouse ≥ 95 on every category, optimized images via `astro:assets`, no layout shift.
- SEO: per-page `<title>` and description, Open Graph image, sitemap, `robots.txt`.
- Org logos: use official logos only for organizations I'm actually part of, sized small. Project thumbnails are my own screenshots or simple diagrams.
- Ask before adding a dependency. Don't invent content. If something is missing, leave a `TODO` in `src/data` or `src/content`; the page hides it (`src/lib/known.ts`), so no "TODO" text reaches the live site.
- Approved dependencies (no need to ask): @astrojs/sitemap, @fontsource/jetbrains-mono, simple-icons, and lighthouse as a devDependency for the ≥ 95 audit. Anything else still needs my approval.

## Build order

1. ✅ Scaffold Astro + TS + Tailwind, design tokens, theme toggle (no flash), `Shell` + `Sidebar` + `PageHeader`. (Done: builds with 0 errors. Site content lives in `src/data/site.ts`. The sidebar collapses at the custom `desk:` breakpoint, 900px.)
2. ✅ `OrgChip` + org registry, `SectionHeading`, About page intro + Misc.
3. ✅ 🧭 What I work on (numbered list with bold labels, content in `src/data/about.ts`, placed between the intro and News), then the News collection + scrolling `NewsList` panel.
4. ✅ Projects collection, `ProjectCard`, Selected Projects panel, `/projects` with `TagFilter`. (Tags and their colors live in `src/data/tags.ts`; the contrast script checks every tag chip.)
5. ✅ Experience collection + `Timeline`, `/experience`. (One YAML file per entry in `src/content/experience/`. Orgs without a confirmed color/link render as neutral, unlinked chips.)
6. ✅ Mobile layout pass, accessibility pass, SEO/OG, Lighthouse. (Lighthouse 100 in all four categories on every page, mobile + desktop. OG image: `npm run og` → `public/og.png`. Sitemap/robots are dependency-free endpoints that fill in absolute URLs once `site` is set.)
7. Deploy to Vercel. `/notes` comes after.
8. ✅ Matchday theme, part 1: theme (striped pitch, touchlines, network background), top nav, hero with typing name, terminal, status bar.
9. ✅ Halfway line with the players, plus the about and news sections with linesman flags and the rolling ball.
10. ✅ The formation as a neural network, plus the goal with the link balls and corner flags.

Work through the remaining milestones without stopping between them. For each milestone:

1. Build it. `npm run build` must pass (a Stop hook in `.claude/settings.json` blocks ending a turn on a broken build).
2. Run the `brief-reviewer` and `visual-qa` subagents (`.claude/agents/`) on it. Tell them the milestone number, and pass along any facts I confirmed in conversation that aren't written in this file yet.
3. Fix every GAP and PROBLEM they report. For each UNVERIFIED item, either point to its source or replace it with a `TODO` in the source file. Rerun whichever agent reported something until it comes back clean.
4. Mark the milestone ✅ above. Don't commit: I handle all commits myself.
5. Continue with the next milestone.

Stop only for an item in "Open decisions", or for something only I can provide: logos, photo, wording, dates, domain, the Vercel account, or approval for a new dependency (see guardrails). Before stopping, list exactly what you need from me.

## Open decisions (ask me, don't guess)

- **Signature interaction:** my previous portfolio had a cursor-reactive scatter effect on "MEKA". Should it come back on the sidebar name (now "EMEKA"), or should the site stay calm like pbb.sh?
- ~~**Location:**~~ decided: "Tulsa, OK".

## Build order (Oat redesign)

11. ✅ Oat redesign: one-page light theme, loader, burger header, stack grid, redirects, new contrast script.
