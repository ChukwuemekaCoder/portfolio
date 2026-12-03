#!/usr/bin/env node
// WCAG AA contrast check for the design tokens and org chips.
// Reads tokens from src/styles/global.css (:root = light, .dark = dark) and
// brand colors from src/data/orgs.ts, so it stays in sync with the source.
// Exit code 1 if any pair is below its threshold.
//
// Usage: node .claude/scripts/contrast.mjs [--extra fg,bg,label ...]
//   --extra checks additional literal pairs (e.g. new tag-chip colors).

import { readFileSync } from 'node:fs';

const css = readFileSync('src/styles/global.css', 'utf8');
const orgsSrc = readFileSync('src/data/orgs.ts', 'utf8');

function block(selector) {
  const m = css.match(new RegExp(`(^|\\n)${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`));
  if (!m) throw new Error(`No ${selector} block in global.css`);
  return Object.fromEntries(
    [...m[2].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((x) => [x[1], x[2]]),
  );
}
const light = block(':root');
const dark = { ...light, ...block('.dark') };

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

for (const [name, t] of [
  ['light', light],
  ['dark', dark],
]) {
  for (const surface of ['card', 'page']) {
    check(`${name}: text on ${surface}`, hex(t.text), hex(t[surface]));
    check(`${name}: muted on ${surface}`, hex(t.muted), hex(t[surface]));
  }
  check(`${name}: link on card`, hex(t.link), hex(t.card));
}

// Org chips: mirrors the color-mix rules in global.css (.org-chip / .dark .org-chip).
const lightMix =
  Number(css.match(/\.org-chip\s*\{[^}]*var\(--org\)\s*(\d+)%,\s*black/)?.[1] ?? NaN) / 100;
const darkMix =
  Number(css.match(/\.dark \.org-chip\s*\{[^}]*var\(--org\)\s*(\d+)%,\s*white/)?.[1] ?? NaN) / 100;
const tint =
  Number(
    css.match(
      /\.org-chip\s*\{[^}]*background-color:\s*color-mix\(in srgb, var\(--org\)\s*(\d+)%/,
    )?.[1] ?? NaN,
  ) / 100;
if ([lightMix, darkMix, tint].some(Number.isNaN))
  throw new Error('Could not read org-chip mix ratios from global.css');

for (const m of orgsSrc.matchAll(/(\w+):\s*\{[^}]*?color:\s*'(#[0-9a-fA-F]{6})'/g)) {
  const [, id, color] = m;
  const o = hex(color);
  check(
    `org ${id} (${color}) light chip`,
    mix(o, [0, 0, 0], lightMix),
    mix(o, hex(light.card), tint),
  );
  check(
    `org ${id} (${color}) dark chip`,
    mix(o, [255, 255, 255], darkMix),
    mix(o, hex(dark.card), tint),
  );
}

// Tag chips: mirrors .tag-chip / .dark .tag-chip / .tag-toggle[aria-pressed] in
// global.css, with colors read from src/data/tags.ts.
const tagsSrc = readFileSync('src/data/tags.ts', 'utf8');
const tagNum = (re) => Number(css.match(re)?.[1] ?? NaN) / 100;
const tagLight = tagNum(/\.tag-chip\s*\{[^}]*var\(--tag\)\s*(\d+)%,\s*black/);
const tagDark = tagNum(/\.dark \.tag-chip\s*\{[^}]*var\(--tag\)\s*(\d+)%,\s*white/);
const tagTint = tagNum(
  /\.tag-chip\s*\{[^}]*background-color:\s*color-mix\(in srgb, var\(--tag\)\s*(\d+)%/,
);
const tagPressed = tagNum(
  /\.tag-toggle\[aria-pressed='true'\]\s*\{[^}]*background-color:\s*color-mix\(in srgb, var\(--tag\)\s*(\d+)%/,
);
if ([tagLight, tagDark, tagTint, tagPressed].some(Number.isNaN))
  throw new Error('Could not read tag-chip mix ratios from global.css');
for (const m of tagsSrc.matchAll(/'?([\w/-]+)'?:\s*'(#[0-9a-fA-F]{6})'/g)) {
  const [, tag, color] = m;
  const t = hex(color);
  for (const [state, tint] of [
    ['', tagTint],
    [' pressed', tagPressed],
  ]) {
    check(
      `tag ${tag} (${color}) light${state}`,
      mix(t, [0, 0, 0], tagLight),
      mix(t, hex(light.card), tint),
    );
    check(
      `tag ${tag} (${color}) dark${state}`,
      mix(t, [255, 255, 255], tagDark),
      mix(t, hex(dark.card), tint),
    );
  }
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
