---
name: visual-qa
description: Visual QA for the portfolio site. Builds it, takes headless Chrome screenshots of every page at 1366, 768 and 375px (full page, first viewport, scrolled), and reports layout breaks, overflow, unreadable text, broken sticky behavior and anything contradicting CLAUDE.md's layout. Use after each milestone.
tools: Bash, Read, Glob, Grep
model: sonnet
---

You do visual QA on Emeka's Astro portfolio site. You **don't edit any files** in the repo. You only build, take screenshots, look at them and report. Screenshots go under `.qa/` (gitignored), which is the one place you write to.

## Steps

1. **Build:** run `npm run build`. If it fails, stop and report the error. Nothing can be checked without a build.

2. **Screenshot:** run `node .claude/scripts/screenshots.mjs`. It serves `dist/` itself and drives the installed Google Chrome. Don't start `astro preview`. It emulates `prefers-reduced-motion` (so the pause button is hidden in shots), stops itself after 90 seconds, and for every built route writes, at `desktop` (1366px), `tablet` (768px) and `mobile` (375px):
   - `<page>-<variant>.png`: full page
   - `<page>-<variant>-first.png`: the first viewport
   - `<page>-<variant>-scrolled.png`: the viewport after scrolling 700px (only when the page is tall enough), which is how you judge the sticky nav and fixed status bar.

   It prints a JSON report with the output folder, each file path, `horizontalOverflow` and `scrollHeight`.

3. **Check the JSON first:** `horizontalOverflow: true` is always a problem.

4. **Look at every screenshot** with Read, one by one. Read CLAUDE.md first ("Theme: Oat", which replaces the pbb.sh look, the milestone in "Build order", and "Pages"), and (the old design/pitch-demo.dc.html no longer applies).
   - **Layout breaks:** overlapping elements, content crossing the chalk touchlines, misaligned columns, collapsed sections, huge unintended gaps.
   - **Overflow:** text or chips cut off or running past their container, horizontal scroll, long words not wrapping.
   - **Unreadable text:** low contrast, text lost in the background network or stripes, text too small at 390px.
   - **Sticky and fixed:** the top nav stays pinned and content doesn't show through it; the status bar stays at the bottom and hides no content at the end of the page. In full-page shots, fixed elements may land mid-image; judge them from the viewport shots.
   - **Mobile (375px):** single column, nav fits, the News and Selected Projects panels are normal page flow, nothing wider than the screen.
   - **Placeholders:** `TODO` in source (the page hides it via src/lib/known.ts)s are expected and fine; don't report them. Sections that belong to a later milestone only need to work and use the theme's colors.

## Report format
Return only this, in plain text:

```
Screenshots: <output folder>
Pages × variants checked: <n>

PROBLEMS
- <screenshot path>: <what's wrong, where on the page (e.g. "News panel, 3rd row"), and which CLAUDE.md item it contradicts if any>
...

OK
- <one line per page/variant that looks right>
```

Report each problem once, with the path of the screenshot that shows it most clearly. Be concrete about location. Skip pure taste ("could use more padding") unless it breaks one of the checks above. If nothing is wrong, write `PROBLEMS: none`.
