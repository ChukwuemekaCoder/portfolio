#!/usr/bin/env node
// Screenshots of every built page at 1366px, 768px and 375px: full page, first
// viewport, and a scrolled viewport for checking the sticky nav and status bar.
// Chrome runs with prefers-reduced-motion, so shots are deterministic and no
// animation burns CPU. A watchdog closes the browser if a run stalls.
// No dependencies: drives the installed Google Chrome over the DevTools
// protocol using Node's built-in WebSocket.
//
// Usage (from the repo root, after `npm run build`):
//   node .claude/scripts/screenshots.mjs [outDir]
// Default outDir: .qa/screenshots/<timestamp>. Prints a JSON report to stdout.

import { spawn } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 4391;
const BASE = `http://127.0.0.1:${PORT}`;
const outDir = resolve(
  process.argv[2] ?? join('.qa', 'screenshots', new Date().toISOString().replace(/[:.]/g, '-')),
);
mkdirSync(outDir, { recursive: true });

const VARIANTS = [
  { name: 'desktop', width: 1366, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 375, height: 812 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Every dist/**/index.html becomes a route.
function routes(dir = 'dist') {
  const found = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) found.push(...routes(p));
    else if (entry === 'index.html') {
      // Redirect stubs (/experience, /projects) have nothing to look at.
      if (readFileSync(p, 'utf8').includes('http-equiv="refresh"')) continue;
      const r = '/' + relative('dist', dir).split(sep).join('/');
      found.push(r === '/' ? '/' : r.replace(/\/?$/, '/'));
    }
  }
  return found.sort();
}

// Minimal static server for dist/ (avoids clashing with a running `astro preview`).
const TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.json': 'application/json',
  '.pdf': 'application/pdf',
};
function serveDist() {
  const root = resolve('dist');
  const server = createServer((req, res) => {
    let p = join(root, decodeURIComponent(new URL(req.url, BASE).pathname));
    if (!p.startsWith(root)) return res.writeHead(403).end();
    if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
    if (!existsSync(p)) return res.writeHead(404).end('not found');
    res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' });
    res.end(readFileSync(p));
  });
  return new Promise((ok) => server.listen(PORT, '127.0.0.1', () => ok(server)));
}

function launchChrome() {
  const profile = mkdtempSync(join(tmpdir(), 'qa-chrome-'));
  const proc = spawn(CHROME, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--hide-scrollbars',
    'about:blank',
  ]);
  return new Promise((ok, fail) => {
    let buf = '';
    proc.stderr.on('data', (d) => {
      buf += d;
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) ok({ proc, wsUrl: m[1] });
    });
    proc.on('exit', () => fail(new Error('Chrome exited: ' + buf)));
  });
}

function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { ok, fail } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? fail(new Error(JSON.stringify(msg.error))) : ok(msg.result);
    } else listeners.forEach((l) => l(msg));
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((ok, fail) => {
      const mid = ++id;
      pending.set(mid, { ok, fail });
      ws.send(JSON.stringify({ id: mid, method, params, sessionId }));
    });
  const once = (method, sessionId) =>
    new Promise((ok) => {
      const l = (m) => {
        if (m.method === method && m.sessionId === sessionId) {
          listeners.splice(listeners.indexOf(l), 1);
          ok(m.params);
        }
      };
      listeners.push(l);
    });
  return new Promise((ok) => (ws.onopen = () => ok({ send, once, close: () => ws.close() })));
}

if (!existsSync('dist')) throw new Error('No dist/ folder: run `npm run build` first.');
const server = await serveDist();
let chrome;
// Hard timeout for the whole run. It also covers being killed from outside.
const stop = (code) => {
  chrome?.proc.kill('SIGKILL');
  process.exit(code);
};
setTimeout(() => stop(124), 90_000).unref();
for (const signal of ['SIGINT', 'SIGTERM', 'SIGALRM']) process.on(signal, () => stop(130));
const report = { outDir, shots: [] };
try {
  chrome = await launchChrome();
  const { send, once, close } = await cdp(chrome.wsUrl);

  for (const route of routes()) {
    for (const v of VARIANTS) {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const s = (m, p) => send(m, p, sessionId);
      await s('Page.enable');
      await s('Emulation.setDeviceMetricsOverride', {
        width: v.width,
        height: v.height,
        deviceScaleFactor: 1,
        mobile: v.width < 900,
      });
      await s('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      });
      const loaded = once('Page.loadEventFired', sessionId);
      await s('Page.navigate', { url: BASE + route });
      await loaded;
      await sleep(300);
      // Full-page captures don't scroll, so raise the flags as scrolling would.
      await s('Runtime.evaluate', {
        expression:
          "document.querySelectorAll('[data-reveal], .reveal').forEach((e) => e.classList.add('seen'))",
      });
      await sleep(100);

      const evalJs = async (expr) =>
        (await s('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;
      const metrics = await evalJs(`({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        scrollHeight: document.documentElement.scrollHeight,
      })`);

      const slug = route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replace(/\//g, '_');
      const first = join(outDir, `${slug}-${v.name}-first.png`);
      const firstData = await s('Page.captureScreenshot', { format: 'png' });
      writeFileSync(first, Buffer.from(firstData.data, 'base64'));
      const full = join(outDir, `${slug}-${v.name}.png`);
      const { data } = await s('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width: v.width, height: metrics.scrollHeight, scale: 1 },
      });
      writeFileSync(full, Buffer.from(data, 'base64'));
      const shot = {
        route,
        variant: v.name,
        file: full,
        firstFile: first,
        horizontalOverflow: metrics.scrollWidth > v.width,
        ...metrics,
      };

      if (metrics.scrollHeight > v.height + 200) {
        await evalJs('window.scrollTo(0, 700)');
        await sleep(200);
        const scrolled = join(outDir, `${slug}-${v.name}-scrolled.png`);
        const shotData = await s('Page.captureScreenshot', { format: 'png' });
        writeFileSync(scrolled, Buffer.from(shotData.data, 'base64'));
        shot.scrolledFile = scrolled;
      }
      report.shots.push(shot);
      await send('Target.closeTarget', { targetId });
    }
  }
  close();
} finally {
  chrome?.proc.kill();
  server.close();
}
console.log(JSON.stringify(report, null, 2));
