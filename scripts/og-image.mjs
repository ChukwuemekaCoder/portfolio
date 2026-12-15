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

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:1200px;height:630px;background:${t.page};}
  body{font-family:'JetBrains Mono',ui-monospace,Menlo,monospace;display:grid;place-items:center;}
  .card{box-sizing:border-box;width:1120px;height:550px;background:${t.card};
    border:1px solid ${t.border};border-radius:24px;padding:88px 96px;display:flex;flex-direction:column;justify-content:center;}
  h1{margin:0;font-size:76px;line-height:1.05;letter-spacing:-0.03em;color:${t.text};font-weight:500;}
  .nick{margin-top:14px;font-size:34px;color:${t.muted};}
  .bar{margin-top:40px;width:140px;height:6px;background:${t.accent};}
  .line{margin-top:40px;font-size:24px;line-height:1.5;max-width:900px;color:${t.text};}
</style></head><body><div class="card">
  <h1>${esc(profile.firstName)}<br>${esc(profile.lastName)}</h1>
  <div class="nick">${esc(profile.secondaryName)}</div>
  <div class="bar"></div>
  <div class="line">${esc(site.ogTagline)}</div>
</div></body></html>`;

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
