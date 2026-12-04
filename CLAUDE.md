# CLAUDE.md — Emeka's portfolio site

Project brief for Claude Code. Read this whole file before writing any code, and keep to it on every task.

## Goal

A personal portfolio for **Chukwuemeka "Emeka" Obinna** (CS @ Oral Roberts University, minors in Math & Economics) aimed at **SWE / backend-AI internship recruiters** and **ML research contacts**. A recruiter should understand who I am, what I've shipped, and how to reach me within about 30 seconds.

The layout takes after **pbb.sh** (Pingbang Hu's academic site). Borrow its **layout patterns and interaction ideas only**. Do NOT copy its source code, text, images, illustrations, or exact color values. Build every component from scratch, and use my content and my palette.

## Stack

- **Astro** + **TypeScript** (strict), **Tailwind CSS**
- Content lives in **Astro content collections** (Markdown/YAML + zod schemas). Use the content-collections API for whatever Astro version gets installed, and check the docs instead of guessing.
- Ship no JS by default. Use small vanilla `<script>` blocks for the theme toggle and tag filters. Add a React island only if something truly needs one.
- Deploy target: **Vercel** (static output). Domain: not decided yet (see "Open decisions"). Until then, leave `site` in `astro.config.mjs` unset.
- Package manager: npm. Formatting: Prettier + `prettier-plugin-astro`.

## What to borrow from pbb.sh (patterns, not code)

1. **One rounded "card" shell.** The whole site sits inside one large, centered rounded container (about 1200–1280px max width, large radius around 2.5rem) on a slightly darker page background.
2. **Two columns, with a sticky profile sidebar on the left** (about 300px):
   - a big rounded-rectangle photo (large corner radius, not a circle)
   - the name set as light first name + **bold last name**, with a small secondary line under it (pbb uses his Chinese name; I use my nickname, "Emeka")
   - a row of icon links: Resume (text "CV"), GitHub, LinkedIn, Email (plus Scholar/X later if they ever apply)
   - a location line with a pin icon
   - a short, playful tagline in curly quotes (see "Open decisions")
3. **Right column header:** a large bold page title with a short **two-tone gradient underline bar** under it (amber → blue for me). Top-right nav lists the *other* pages, and hovering a link shows a soft pill. The theme toggle sits in the card's top-right corner. The page title and nav stay sticky while the content scrolls.
4. **Section headings:** emoji + heading text + thin accent-colored underline the width of the text.
5. **Org chips (the signature detail):** inline pills for organizations. Each has a small logo, the org name in the brand color, a background tinted with that color at about 12% opacity, a faint border, and a small radius. They're used inline in prose ("I'm a Backend AI Engineer Intern at [FlyRank AI chip]").
6. **News feed:** each row has a monospace date pill (`Nov 2026`), an emoji, one sentence, and optional mini-badges linking to a project or post. The feed lives in a **fixed-height panel that scrolls internally**.
7. **Selected work cards:** title, a meta line (date | context | color-coded tag chips), a one-line summary, and a thumbnail illustration on the right. Also inside an internally scrolling panel on the home page.
8. **Experience page:** a vertical timeline with org logos as the nodes. Each entry has the **role in bold**, an org chip, muted dates, then **Focus area**: one-line description.
9. **Filterable list page:** a bordered "Filters" box of colored tag chips. Clicking a tag filters the cards. Multi-select, plus a clear option.
10. **Posts grid:** three columns of cards, each with a square image, a **monospace code-style title** (e.g. `solve(schedule, constraints);`), tags, and a one-line emoji description.
11. **Footer:** muted "Last updated on …" outside the card, generated at build time.
12. **Theme:** dark by default, plus a light theme, and the choice is remembered. Use the system font stack (no web-font dependency).

## Pages

| Route | pbb.sh equivalent | Content |
|---|---|---|
| `/` About | About | intro paragraph with org chips · 🧭 What I work on · 🗞️ News · 🛠️ Selected Projects · 🧩 Misc |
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

## Design tokens (my palette, not pbb's)

Define these once as CSS variables and use them through Tailwind. Tune for WCAG AA contrast.

- Dark: page `#0e1015`, card `#161921`, text `#e7e9ee`, muted `#9aa1ad`, border `#262a35`
- Light: page `#eceef2`, card `#fbfaf7` (paper), text `#1b1e24`, muted `#5f6673`, border `#e0ddd6`
- Accent blue `#5b8cff`, accent amber `#f5b041`; the title underline bar is a gradient from amber to blue
- Links use the accent blue in dark mode (5.6:1). In light mode they use `#3360d6` (5.3:1), because `#5b8cff` only reaches 3.0:1 on paper and fails AA. The title bar always uses the real accent colors. Hover adds an underline.
- Tag chips: a soft tint per tag (Backend, AI/ML, Full-stack, Algorithms, Data, Tools, Research)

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

**Leadership & Service:** NSBE ORU chapter (founder & president) · K-NEGAM, boys' empowerment nonprofit in Africa (since 2015) · Akitha Foundation IT literacy program (70+ orphans).

**Misc:** competitive track & field and soccer athlete (state and national level). TODO: one more personal line.

**Links:** GitHub `https://github.com/ChukwuemekaCoder` · LinkedIn `https://www.linkedin.com/in/emeka-obinna12/` · email TODO · `public/resume.pdf` TODO

## Confirmed content (from Emeka, beyond the starter content above)

- Nickname under the name: "Emeka".
- Org colors: ORU `#c5b783` (official Vegas Gold; gold, not navy, so the chip doesn't read as a link) · FlyRank `#54e399` (mint accent from flyrank.ai) · Extern `#18dd4c` (green from the Extern logo) · Pfizer: placeholder until the official SVG logo is added, then use the hex from its fill.
- Org links: `https://oru.edu/`, `https://flyrank.ai/`, `https://www.pfizer.com/`, `https://www.extern.com/` (checked that they load).
- 🧭 What I work on (numbered, bold labels), between the intro and News:
  1. **Backend AI systems:** services that put models to work, like RAG and OCR pipelines for pharmaceutical documents.
  2. **Algorithms for real constraints:** Koala turns course scheduling into a constraint-satisfaction problem.
  3. **ML for learning:** research with Prof. Leighanne Locke on mapping how students learn.
  4. **Shipping full-stack products:** FastAPI + React apps with real test suites, deployed and maintained.
- News items are one Markdown file each in `src/content/news/`. The sentence is the file body, not a `text` field, so it renders as Markdown and can contain `{org:id}` chips. `dateLabel` overrides the date pill when the exact month isn't known (e.g. `Fall 2026`, `TODO`).

- Location line: "Tulsa, OK". Second Misc line: "I love Black Clover! 🍀". Show the 4.0 GPA on the ORU degree entry.
- Experience wording: FlyRank focus "Backend AI Engineering" (description still TODO). Tutor: "**Tutoring:** help students work through math and computing coursework, and proctor exams." Akitha role "IT Literacy Program Lead", description "Lead an IT literacy program that has reached 70+ orphans."
- Locke research news item sorts as September 2026 (pill still says "Fall 2026").
- Project context lines: Koala "Personal project · built for ORU students"; Stock Sentiment Analyzer, AI Model Changelog Feed and Google News CLI "Personal project". Food Bank context still TODO.
- NSBE org link: `https://nsbe.org`.

## Conventions / guardrails

- Content goes in collections or `src/data`, never hard-coded inside components. Adding a news item or project should only mean adding a file.
- Keep components small and single-purpose: `Shell`, `Sidebar`, `PageHeader`, `SectionHeading`, `OrgChip`, `TagChip`, `NewsList`, `ProjectCard`, `Timeline`, `TagFilter`, `ThemeToggle`.
- Theme: set the class in an inline `<head>` script before first paint so there's no flash, store the choice in `localStorage` wrapped in try/catch, and respect `prefers-color-scheme` when nothing is stored.
- Accessibility: semantic landmarks, visible focus rings, keyboard-usable filters and toggle, alt text on every image, `prefers-reduced-motion` respected.
- Performance: Lighthouse ≥ 95 on every category, optimized images via `astro:assets`, no layout shift.
- SEO: per-page `<title>` and description, Open Graph image, sitemap, `robots.txt`.
- Org logos: use official logos only for organizations I'm actually part of, sized small. Project thumbnails are my own screenshots or simple diagrams.
- Ask before adding a dependency. Don't invent content. If something is missing, leave a visible `TODO` instead.
- Approved dependencies (no need to ask): @astrojs/sitemap, and lighthouse as a devDependency for the ≥ 95 audit. Anything else still needs my approval.

## Build order

1. ✅ Scaffold Astro + TS + Tailwind, design tokens, theme toggle (no flash), `Shell` + `Sidebar` + `PageHeader`. (Done: builds with 0 errors. Site content lives in `src/data/site.ts`. The sidebar collapses at the custom `desk:` breakpoint, 900px.)
2. ✅ `OrgChip` + org registry, `SectionHeading`, About page intro + Misc.
3. ✅ 🧭 What I work on (numbered list with bold labels, content in `src/data/about.ts`, placed between the intro and News), then the News collection + scrolling `NewsList` panel.
4. ✅ Projects collection, `ProjectCard`, Selected Projects panel, `/projects` with `TagFilter`. (Tags and their colors live in `src/data/tags.ts`; the contrast script checks every tag chip.)
5. ✅ Experience collection + `Timeline`, `/experience`. (One YAML file per entry in `src/content/experience/`. Orgs without a confirmed color/link render as neutral, unlinked chips.)
6. ✅ Mobile layout pass, accessibility pass, SEO/OG, Lighthouse. (Lighthouse 100 in all four categories on every page, mobile + desktop. OG image: `npm run og` → `public/og.png`. Sitemap/robots are dependency-free endpoints that fill in absolute URLs once `site` is set.)
7. Deploy to Vercel. `/notes` comes after.

Work through the remaining milestones without stopping between them. For each milestone:

1. Build it. `npm run build` must pass (a Stop hook in `.claude/settings.json` blocks ending a turn on a broken build).
2. Run the `brief-reviewer` and `visual-qa` subagents (`.claude/agents/`) on it. Tell them the milestone number, and pass along any facts I confirmed in conversation that aren't written in this file yet.
3. Fix every GAP and PROBLEM they report. For each UNVERIFIED item, either point to its source or replace it with a visible `TODO`. Rerun whichever agent reported something until it comes back clean.
4. Mark the milestone ✅ above. Don't commit: I handle all commits myself.
5. Continue with the next milestone.

Stop only for an item in "Open decisions", or for something only I can provide: logos, photo, wording, dates, domain, the Vercel account, or approval for a new dependency (see guardrails). Before stopping, list exactly what you need from me.

## Open decisions (ask me, don't guess)

- **Signature interaction:** my previous portfolio had a cursor-reactive scatter effect on "MEKA". Should it come back on the sidebar name (now "EMEKA"), or should the site stay calm like pbb.sh?
- **Tagline:** pbb uses "“ I speak TeX ”". I need my own one-liner.
- **Photo:** which photo, and the crop. The frame is 4:5.
- ~~**Location:**~~ decided: "Tulsa, OK".
- **Domain:** I wanted `emeka.dev`, but someone else has owned it since 2019. Pick another domain. Don't set `site` until I do.
