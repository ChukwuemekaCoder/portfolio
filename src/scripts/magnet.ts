// Magnet (port of React Bits Magnet: padding 100, magnetStrength 2, spring
// 170/16/1, exclusive: only the nearest element is pulled). Elements move with
// the `translate` property, so it never fights their own transforms or
// transitions. Mouse-like pointers only; paused or reduced motion: no pull.
import { fine, isStill, onMotionChange } from './motion';

const PADDING = 100, STRENGTH = 2, STIFF = 170, DAMP = 16;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
interface Item { el: HTMLElement; x: number; y: number; vx: number; vy: number }
const items: Item[] = [...document.querySelectorAll<HTMLElement>('[data-magnet]')].map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0 }));
const pointer = { x: 0, y: 0, on: false };
let owner: Item | null = null;
let raf = 0, last = 0, listening = false;

// Reach is measured from the resting position, so the pull can't feed back.
const reach = (it: Item) => {
  const r = it.el.getBoundingClientRect();
  const w = r.width / 2, h = r.height / 2;
  const dx = pointer.x - (r.left - it.x + w), dy = pointer.y - (r.top - it.y + h);
  return { dx, dy, out: Math.hypot(Math.max(0, Math.abs(dx) - w), Math.max(0, Math.abs(dy) - h)) };
};

const pick = () => {
  owner = null;
  if (!pointer.on) return;
  let best = Infinity, bestCenter = Infinity;
  for (const it of items) {
    const { dx, dy, out } = reach(it);
    const center = Math.hypot(dx, dy);
    if (out > PADDING || out > best || (out === best && center >= bestCenter)) continue;
    owner = it;
    best = out;
    bestCenter = center;
  }
};

const frame = (now: number) => {
  raf = 0;
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  let busy = false;
  for (const it of items) {
    let tx = 0, ty = 0;
    if (it === owner) {
      const { dx, dy, out } = reach(it);
      const pull = 1 - smooth(PADDING * 0.5, PADDING, out);
      tx = (dx / STRENGTH) * pull;
      ty = (dy / STRENGTH) * pull;
    }
    for (let i = 0; i < 2; i++) {
      const h = dt / 2;
      it.vx += (STIFF * (tx - it.x) - DAMP * it.vx) * h;
      it.vy += (STIFF * (ty - it.y) - DAMP * it.vy) * h;
      it.x += it.vx * h;
      it.y += it.vy * h;
    }
    const rest = Math.abs(tx - it.x) < 0.05 && Math.abs(ty - it.y) < 0.05 && Math.abs(it.vx) + Math.abs(it.vy) < 0.05;
    if (rest) {
      it.x = tx;
      it.y = ty;
      it.vx = it.vy = 0;
    } else busy = true;
    it.el.style.translate = it.x || it.y ? `${it.x.toFixed(2)}px ${it.y.toFixed(2)}px` : '';
  }
  if (busy) raf = requestAnimationFrame(frame);
  else last = 0;
};
const wake = () => {
  pick();
  if (!raf) raf = requestAnimationFrame(frame);
};

const move = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.on = true;
  wake();
};
const leave = () => {
  pointer.on = false;
  wake();
};

const sync = () => {
  const on = items.length > 0 && fine.matches && !isStill();
  if (on && !listening) {
    addEventListener('pointermove', move, { passive: true });
    addEventListener('scroll', wake, { passive: true, capture: true });
    document.documentElement.addEventListener('pointerleave', leave);
    addEventListener('blur', leave);
    listening = true;
  } else if (!on && listening) {
    removeEventListener('pointermove', move);
    removeEventListener('scroll', wake, { capture: true });
    document.documentElement.removeEventListener('pointerleave', leave);
    removeEventListener('blur', leave);
    listening = false;
    pointer.on = false;
    cancelAnimationFrame(raf);
    raf = 0;
    items.forEach((it) => {
      it.x = it.y = it.vx = it.vy = 0;
      it.el.style.translate = '';
    });
  }
};
fine.addEventListener('change', sync);
onMotionChange(sync);
sync();
