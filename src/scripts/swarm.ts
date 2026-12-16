// Swarm cursor, hero only (the canvas spans the whole hero: the text column on
// mobile, the full viewport width on desktop) (settings from React Bits SwarmCursor: 800 particles,
// size 2.6, spread 90, swirl 0.6, click burst). This is a compact Canvas 2D
// version, not a port of the WebGL fluid solver: particles drift, and near the
// pointer they gather into a ring and swirl around it; a click pushes them out.
// Colors are light tints from the theme (--swarm-a, --swarm-b) so the name stays
// readable on top. Runs only while the hero is visible, starts when the browser
// is idle, caps DPR at 2 and the frame step, and stops when paused or reduced.
import { fine, isStill, onMotionChange } from './motion';

const COUNT = 800, SIZE = 2.6, SPREAD = 90, SWIRL = 0.6;
const hero = document.querySelector<HTMLElement>('[data-swarm]');
const host = hero?.querySelector<HTMLElement>('[data-swarm-host]');
const canvas = host?.querySelector<HTMLCanvasElement>('canvas');
const ctx = canvas?.getContext('2d');

if (hero && host && canvas && ctx) {
  const x = new Float32Array(COUNT), y = new Float32Array(COUNT);
  const vx = new Float32Array(COUNT), vy = new Float32Array(COUNT);
  const phase = new Float32Array(COUNT), tone = new Uint8Array(COUNT);
  let w = 1, h = 1, dpr = 1, raf = 0, last = 0, time = 0;
  let visible = false, ready = false, colors = ['', ''];
  const ptr = { x: 0, y: 0, in: false };

  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
  };

  const seed = () => {
    for (let i = 0; i < COUNT; i++) {
      x[i] = Math.random() * w;
      y[i] = Math.random() * h;
      phase[i] = Math.random() * 6.283;
      tone[i] = Math.random() < 0.35 ? 1 : 0;
    }
  };

  const step = (dt: number) => {
    const damp = Math.exp(-dt * 1.6);
    const reach = SPREAD * 2.2, ring = SPREAD * 0.45, inv = 1 / (SPREAD * SPREAD * 0.55);
    for (let i = 0; i < COUNT; i++) {
      // Slow wandering flow.
      const a = Math.sin(x[i] * 0.006 + time * 0.3 + phase[i]) * 3 + Math.cos(y[i] * 0.007 - time * 0.25) * 3;
      vx[i] += Math.cos(a) * 10 * dt;
      vy[i] += Math.sin(a) * 10 * dt;
      if (ptr.in) {
        const dx = ptr.x - x[i], dy = ptr.y - y[i];
        const d2 = dx * dx + dy * dy;
        if (d2 < reach * reach) {
          const d = Math.sqrt(d2) + 0.001, wgt = Math.exp(-d2 * inv);
          const pull = (d - ring) * 5 * wgt, spin = 260 * SWIRL * wgt;
          vx[i] += ((dx / d) * pull - (dy / d) * spin) * dt;
          vy[i] += ((dy / d) * pull + (dx / d) * spin) * dt;
        }
      }
      vx[i] *= damp;
      vy[i] *= damp;
      x[i] += vx[i] * dt;
      y[i] += vy[i] * dt;
      if (x[i] < 0) x[i] += w;
      else if (x[i] > w) x[i] -= w;
      if (y[i] < 0) y[i] += h;
      else if (y[i] > h) y[i] -= h;
    }
  };

  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (let t = 0; t < 2; t++) {
      ctx.fillStyle = colors[t];
      ctx.beginPath();
      for (let i = 0; i < COUNT; i++) {
        if (tone[i] !== t) continue;
        const r = SIZE * (0.6 + 0.4 * Math.sin(phase[i] + time)) * 0.5 + 0.4;
        ctx.moveTo(x[i] + r, y[i]);
        ctx.arc(x[i], y[i], r, 0, 6.283);
      }
      ctx.fill();
    }
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(last ? (now - last) / 1000 : 1 / 60, 1 / 30);
    last = now;
    time += dt;
    step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  };

  const sync = () => {
    const run = ready && visible && fine.matches && !isStill();
    if (run && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    } else if (!run) {
      cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  // The canvas can be wider than the hero (full viewport on desktop), so listen on
  // the window and count the pointer as "in" over the hero's rows and the
  // canvas's columns.
  const over = (e: PointerEvent) => {
    const h = hero.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    return e.clientY >= h.top && e.clientY <= h.bottom && e.clientX >= Math.min(c.left, h.left) && e.clientX <= Math.max(c.right, h.right);
  };
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!over(e)) {
        ptr.in = false;
        return;
      }
      const r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.in = true;
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => (ptr.in = false));
  // Click burst: push everything near the pointer outward.
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || !raf || !over(e)) return;
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top, rr = SPREAD * 3;
    for (let i = 0; i < COUNT; i++) {
      const dx = x[i] - px, dy = y[i] - py, d = Math.hypot(dx, dy) + 0.001;
      if (d > rr) continue;
      const k = (1 - d / rr) ** 2 * 520;
      vx[i] += (dx / d) * k;
      vy[i] += (dy / d) * k;
    }
  });

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  }).observe(canvas);
  new ResizeObserver(() => {
    if (!ready) return;
    resize();
    for (let i = 0; i < COUNT; i++) {
      x[i] %= w;
      y[i] %= h;
    }
  }).observe(canvas);
  fine.addEventListener('change', sync);
  onMotionChange(sync);

  // Start once the browser is idle, so it never competes with first paint.
  const start = () => {
    const css = getComputedStyle(document.documentElement);
    colors = [css.getPropertyValue('--swarm-a').trim(), css.getPropertyValue('--swarm-b').trim()];
    resize();
    seed();
    ready = true;
    sync();
  };
  if (fine.matches) {
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 2000 });
    else setTimeout(start, 400);
  }
}
