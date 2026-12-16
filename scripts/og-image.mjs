#!/usr/bin/env node
// Renders the Open Graph image (public/og.png, 1200×630) with the installed
// Google Chrome in headless mode. No dependencies. Text comes from
// src/data/site.ts and colors from the design tokens in src/styles/global.css,
// so nothing is duplicated. Rerun (`npm run og`) after changing either.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { profile, site } from '../src/data/site.ts';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = resolve('public/og.png');

const css = readFileSync('src/styles/global.css', 'utf8');
const block = (sel) =>
  Object.fromEntries(
    [
      ...css
        .match(new RegExp(`(^|\\n)${sel.replace('.', '\\.')}\\s*\\{([^}]*)\\}`))[2]
        .matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g),
    ].map((m) => [m[1], m[2]]),
  );
const t = block(':root');

const font = readFileSync(
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2',
).toString('base64');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:'JB';font-weight:500;src:url(data:font/woff2;base64,${font}) format('woff2');}
  html,body{margin:0;width:1200px;height:630px;background:${t.page};}
  body{box-sizing:border-box;padding:84px 96px 64px;font-family:'JB',monospace;font-weight:500;
    display:flex;flex-direction:column;color:${t.text};}
  .main{flex:1;display:flex;flex-direction:column;justify-content:center;}
  h1{margin:0;font-size:92px;line-height:1.05;letter-spacing:-0.03em;font-weight:500;}
  .bar{margin-top:40px;width:140px;height:6px;background:${t.accent};}
  .sub{margin-top:36px;font-size:22px;line-height:1.4;white-space:nowrap;}
  .tag{margin-top:20px;font-size:28px;color:${t.accent};}
  .dom{font-size:22px;color:${t.muted};}
</style></head><body>
  <div class="main">
    <h1>${esc(profile.firstName)}<br>${esc(profile.lastName)}</h1>
    <div class="bar"></div>
    <div class="sub">${esc(site.ogSubtitle)}</div>
    <div class="tag">${esc(site.ogTagline)}</div>
  </div>
  <div class="dom">${esc(site.ogDomain)}</div>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), 'og-'));
const file = join(dir, 'og.html');
writeFileSync(file, html);
execFileSync(
  CHROME,
  [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--user-data-dir=${join(dir, 'profile')}`,
    '--window-size=1200,630',
    `--screenshot=${out}`,
    pathToFileURL(file).href,
  ],
  { stdio: 'ignore' },
);
console.log(`Wrote ${out}`);
