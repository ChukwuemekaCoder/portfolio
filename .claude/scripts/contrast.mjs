#!/usr/bin/env node
// WCAG AA contrast check for the design tokens and org chips.
// Reads tokens from src/styles/global.css (:root, night only) and brand colors from src/data/orgs.ts, so it stays in sync with the source.
// Exit code 1 if any pair is below its threshold.
//
// Usage: node .claude/scripts/contrast.mjs [--extra fg,bg,label ...]
//   --extra checks additional literal pairs (e.g. new tag-chip colors).

import { readFileSync } from 'node:fs';

const css = readFileSync('src/styles/global.css', 'utf8');
const orgsSrc = readFileSync('src/data/orgs.ts', 'utf8');

function block(selector) {
  const m = css.match(new RegExp(`(^|\\n)${selector}\\s*\\{([^}]*)\\}`));
  if (!m) throw new Error(`No ${selector} block in global.css`);
  return Object.fromEntries(
    [...m[2].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((x) => [x[1], x[2]]),
  );
}
const t = block(':root');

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

// Text tokens on every surface they appear on.
for (const surface of ['page', 'stripe', 'card', 'night'])
  for (const fg of ['text', 'muted', 'link', 'link-hover', 'mint'])
    check(`${fg} on ${surface}`, hex(t[fg]), hex(t[surface]));
check('text on pill', hex(t.text), hex(t.pill));
check('muted on pill', hex(t.muted), hex(t.pill));
check('ink on amber button', hex(t.ink), hex(t['accent-amber']));
check('ink on hovered button', hex(t.ink), hex(t['link-hover']));
for (const fg of [
  'text',
  'link-hover',
  'term-dim',
  'term-prompt',
  'term-value',
  'term-ok',
  'term-err',
])
  check(`terminal ${fg}`, hex(t[fg]), hex(t.term));

// Text on the bare pitch can cross the background network: composite each of
// its colors at the SVG's opacity over both stripes.
const opacity = Number(css.match(/--net-opacity:\s*([\d.]+)/)?.[1] ?? NaN);
if (Number.isNaN(opacity)) throw new Error('Could not read --net-opacity');
const overNetwork = ['net-edge', 'net-node', 'net-pulse'].flatMap((layer) =>
  ['page', 'stripe'].map((surface) => [
    `${layer} over ${surface}`,
    mix(hex(t[layer]), hex(t[surface]), opacity),
  ]),
);
for (const [where, bg] of overNetwork)
  for (const fg of ['text', 'muted', 'link', 'link-hover', 'mint'])
    check(`${fg} on ${where}`, hex(t[fg]), bg);

// Chips: mirrors the color-mix rules in global.css (.org-chip / .tag-chip).
const num = (re) => {
  const n = Number(css.match(re)?.[1] ?? NaN) / 100;
  if (Number.isNaN(n)) throw new Error(`Could not read a mix ratio: ${re}`);
  return n;
};
const orgFg = num(/\.org-chip\s*\{[^}]*var\(--org\)\s*(\d+)%,\s*white/);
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
    for (const [where, under] of [['page', hex(t.page)], ['card', hex(t.card)], ...overNetwork])
      check(
        `org ${id} (${color}) chip${state} on ${where}`,
        mix(o, [255, 255, 255], orgFg),
        mix(o, under, tint),
      );
}

const tagsSrc = readFileSync('src/data/tags.ts', 'utf8');
const tagFg = num(/\.tag-chip\s*\{[^}]*var\(--tag\)\s*(\d+)%,\s*white/);
const tagTint = num(
  /\.tag-chip\s*\{[^}]*background-color:\s*color-mix\(in srgb, var\(--tag\)\s*(\d+)%/,
);
const tagPressed = num(
  /\.tag-toggle\[aria-pressed='true'\]\s*\{[^}]*background-color:\s*color-mix\(in srgb, var\(--tag\)\s*(\d+)%/,
);
for (const m of tagsSrc.matchAll(/'?([\w/-]+)'?:\s*'(#[0-9a-fA-F]{6})'/g)) {
  const [, tag, color] = m;
  const c = hex(color);
  for (const [state, tint] of [
    ['', tagTint],
    [' pressed', tagPressed],
  ])
    for (const [where, under] of [['page', hex(t.page)], ['card', hex(t.card)], ...overNetwork])
      check(
        `tag ${tag} (${color})${state} on ${where}`,
        mix(c, [255, 255, 255], tagFg),
        mix(c, under, tint),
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
