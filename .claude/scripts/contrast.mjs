#!/usr/bin/env node
// WCAG AA contrast check for the Oat theme: design tokens, the amber wash on
// stack tiles, buttons and org chips. Reads tokens from src/styles/global.css
// (:root, light only) and brand colors from src/data/orgs.ts, so it stays in
// sync with the source. Exit code 1 if any pair is below its threshold.
//
// Usage: node .claude/scripts/contrast.mjs [--extra fg,bg,label ...]

import { readFileSync } from 'node:fs';

const css = readFileSync('src/styles/global.css', 'utf8');
const orgsSrc = readFileSync('src/data/orgs.ts', 'utf8');

const root = css.match(/(^|\n):root\s*\{([^}]*)\}/);
if (!root) throw new Error('No :root block in global.css');
const t = Object.fromEntries(
  [...root[2].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((x) => [x[1], x[2]]),
);

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const mix = (a, b, p) => a.map((x, i) => x * p + b[i] * (1 - p)); // p = share of a (srgb color-mix)
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const rows = [];
const check = (label, fg, bg, min = 4.5) => {
  const r = ratio(fg, bg);
  rows.push({ label, ratio: r.toFixed(2), min, pass: r >= min });
};
const num = (re) => {
  const n = Number(css.match(re)?.[1] ?? NaN) / 100;
  if (Number.isNaN(n)) throw new Error(`Could not read a mix ratio: ${re}`);
  return n;
};

const page = hex(t.page);
const card = hex(t.card);
const text = hex(t.text);
// The accent wash on stack tiles (--accent-wash: 12% accent over the surface).
const wash = num(/--accent-wash:\s*color-mix\(in srgb, var\(--accent\)\s*(\d+)%/);

// Text tokens on every surface they appear on.
for (const [name, bg] of [
  ['page', page],
  ['card', card],
])
  for (const fg of ['text', 'muted', 'accent', 'green']) check(`${fg} on ${name}`, hex(t[fg]), bg);
// Only the tile label (page text) sits on the wash.
check('text on accent wash (hovered stack tile)', text, mix(hex(t.accent), card, wash));

// Hero swarm: the name and intro (page text) sit over its light tints.
for (const k of ['swarm-a', 'swarm-b']) check(`text on ${k}`, text, hex(t[k]));

// A dimmed project card (opacity 0.8) with its darkened text colors.
const dim = (c) => mix(c, page, 0.8);
for (const k of ['text', 'dim-muted', 'dim-accent'])
  check(`${k} on page at 80% opacity (dimmed card)`, dim(hex(t[k] ?? t.text)), page);

// Buttons.
check('button text on primary button', hex(t['btn-fg']), hex(t['btn-bg']));
check(
  'button text on hovered primary button',
  hex(t['btn-fg']),
  mix(hex(t['btn-bg']), page, 0.82),
);
check('text on hovered outline button', text, mix(text, page, 0.08));
check('text on page (loader, labels)', text, page);

// Graphics (3:1): link balls, goal posts and the pitch lines are decorative, but
// the balls must still be visible against the net.
for (const k of ['ball-github', 'ball-linkedin', 'ball-cv'])
  check(`${k} patch on ball`, hex(t[k]), hex(t['px-ball']), 3);
check('ball outline on page', text, page, 3);

// Org chips: mirrors the color-mix rules in global.css (.org-chip).
const orgFg = num(/\.org-chip\s*\{[^}]*var\(--org\)\s*(\d+)%,\s*var\(--text\)/);
const orgTint = num(
  /\.org-chip\s*\{[^}]*background-color:\s*color-mix\(in srgb, var\(--org\)\s*(\d+)%/,
);
const orgHover = num(/\.org-chip-static\):hover\s*\{[^}]*var\(--org\)\s*(\d+)%/);
const orgColors = [...orgsSrc.matchAll(/(\w+):\s*\{[^}]*?color:\s*'(#[0-9a-fA-F]{6})'/g)].map(
  ([, id, color]) => [id, color],
);
orgColors.push(['neutral', t.muted]);
for (const [id, color] of orgColors) {
  const o = hex(color);
  for (const [state, tint] of [
    ['', orgTint],
    [' hover', orgHover],
  ])
    check(
      `org ${id} (${color}) chip${state} on page`,
      mix(o, text, orgFg),
      mix(o, page, tint),
    );
}

const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--extra' && args[i + 1]) {
    const [fg, bg, ...label] = args[++i].split(',');
    check(`extra: ${label.join(',') || `${fg} on ${bg}`}`, hex(fg), hex(bg));
  }
}

for (const r of rows)
  console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.ratio.padStart(5)}:1 (min ${r.min})  ${r.label}`);
const failed = rows.filter((r) => !r.pass);
console.log(
  failed.length ? `\n${failed.length} pair(s) fail WCAG AA.` : '\nAll pairs pass WCAG AA.',
);
process.exit(failed.length ? 1 : 0);
