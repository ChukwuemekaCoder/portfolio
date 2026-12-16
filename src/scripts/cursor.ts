// Target cursor (port of React Bits TargetCursor: spinDuration 2, parallaxOn).
// Four spinning brackets and a dot follow the pointer on springs; over anything
// clickable they snap onto it. Mouse-like pointers only; paused or reduced
// motion removes it and brings the normal cursor back. It never touches focus.
import { fine, isStill, onMotionChange } from './motion';

const TARGETS = 'a, button, .tile, .project, [role="button"]';
const SIZE = 36, CORNER = 12, THICK = 3, PAD = 6, HOVER = 0.2, DOT = 4, SPIN = 2, LEAN = 0.08;
const ANGLES = [0, 90, 180, 270];
const Q = Math.PI / 2;
type Spring = { x: number; v: number };
const spring = (s: Spring, goal: number, k: number, c: number, dt: number) => {
  const h = dt / 2;
  for (let i = 0; i < 2; i++) {
    s.v += (k * (goal - s.x) - c * s.v) * h;
    s.x += s.v * h;
  }
};
const sp = (): Spring => ({ x: 0, v: 0 });

let off: (() => void) | null = null;

function enable() {
  const root = document.createElement('div');
  root.className = 'target-cursor';
  root.setAttribute('aria-hidden', 'true');
  const corners = ANGLES.map(() => {
    const c = document.createElement('span');
    c.className = 'target-cursor__corner';
    Object.assign(c.style, { width: CORNER + 'px', height: CORNER + 'px', borderWidth: `${THICK}px 0 0 ${THICK}px` });
    return c;
  });
  const dot = document.createElement('span');
  dot.className = 'target-cursor__dot';
  Object.assign(dot.style, { width: DOT + 'px', height: DOT + 'px' });
  root.append(...corners, dot);
  document.body.append(root);

  const ptr = { x: 0, y: 0, inside: false, seen: false, down: false };
  const cx = sp(), cy = sp(), hw = sp(), hh = sp(), rad = sp(), turn = sp(), lock = sp(), press = sp(), pres = sp();
  let target: Element | null = null;
  let targetRadius = 0, quarter = 0, spin = 0, raf = 0, last = 0;
  const html = document.documentElement;

  // The native cursor is hidden only while a target is locked.
  const syncNative = () => html.toggleAttribute('data-target-cursor', !!target && ptr.inside);

  const lockOn = (next: Element | null) => {
    if (next === target) return;
    target = next;
    syncNative();
    if (next) {
      quarter = Math.round(turn.x / Q);
      targetRadius = parseFloat(getComputedStyle(next).borderTopLeftRadius) || 0;
      spin = 0;
    }
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    if (target && !target.isConnected) lockOn(null);
    const rect = target?.getBoundingClientRect();
    const locked = !!rect && ptr.inside;
    const w0 = 4.6 / HOVER, k = w0 * w0, c = 2 * 0.62 * w0;

    spring(pres, ptr.inside ? 1 : 0, 260, 32, dt);
    spring(lock, locked ? 1 : 0, k, 2 * w0, dt);
    spring(press, ptr.down ? 1 : 0, 900, 40, dt);

    let gx = ptr.x, gy = ptr.y, gw = SIZE / 2, gh = SIZE / 2, gr = Math.min(2, CORNER / 4);
    if (locked) {
      const mx = rect.left + rect.width / 2, my = rect.top + rect.height / 2;
      gx = mx + (ptr.x - mx) * LEAN;
      gy = my + (ptr.y - my) * LEAN;
      const odd = Math.abs(quarter) % 2 === 1;
      const w = rect.width / 2 + PAD, h = rect.height / 2 + PAD;
      gw = odd ? h : w;
      gh = odd ? w : h;
      gr = Math.min(targetRadius + PAD, CORNER);
    }
    if (!ptr.inside && pres.x < 0.01) ptr.seen = false;
    if (!ptr.seen) {
      cx.x = gx; cy.x = gy; hw.x = gw; hh.x = gh;
      ptr.seen = ptr.inside;
    }
    const f = locked ? k : 2200, fc = locked ? c : 2 * Math.sqrt(2200);
    spring(cx, gx, f, fc, dt);
    spring(cy, gy, f, fc, dt);
    spring(hw, gw, k, c, dt);
    spring(hh, gh, k, c, dt);
    spring(rad, gr, k, 2 * w0, dt);
    if (locked) spring(turn, quarter * Q, k, c, dt);
    else {
      spin += ((Math.PI * 2) / SPIN - spin) * (1 - Math.exp(-dt * 3));
      turn.v = spin;
      turn.x += spin * dt;
    }

    const sq = 1 - press.x * 0.14;
    const cos = Math.cos(turn.x), sin = Math.sin(turn.x);
    const w = Math.max(0, hw.x) * sq, h = Math.max(0, hh.x) * sq;
    const local = [[-w, -h], [w, -h], [w, h], [-w, h]];
    const r = Math.max(0, Math.min(rad.x, CORNER));
    const deg = (turn.x * 180) / Math.PI;
    corners.forEach((el, i) => {
      const [lx, ly] = local[i];
      const x = cx.x + lx * cos - ly * sin, y = cy.x + lx * sin + ly * cos;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(ANGLES[i] + deg).toFixed(2)}deg)`;
      el.style.borderTopLeftRadius = `${r.toFixed(2)}px`;
    });
    dot.style.transform = `translate3d(${ptr.x}px, ${ptr.y}px, 0) translate(-50%, -50%) scale(${(1 - press.x * 0.35).toFixed(3)})`;
    // Visible only while locked on a target; the normal cursor shows everywhere else.
    root.style.opacity = Math.max(0, Math.min(1, pres.x * lock.x)).toFixed(3);

    const resting = !ptr.inside && pres.x < 0.002 && Math.abs(pres.v) < 0.002 && Math.abs(lock.x) < 0.002 && Math.abs(press.x) < 0.002;
    const moving =
      Math.abs(cx.v) + Math.abs(cy.v) + Math.abs(hw.v) + Math.abs(hh.v) + Math.abs(turn.v) > 0.01 ||
      Math.abs(gx - cx.x) + Math.abs(gy - cy.x) > 0.05 ||
      Math.abs(lock.v) + Math.abs(press.v) + Math.abs(pres.v) > 0.001;
    if (!resting && (moving || locked)) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const find = (x: number, y: number, el?: Element | null) =>
    (el || document.elementFromPoint(x, y))?.closest(TARGETS) ?? null;
  const setInside = (v: boolean) => {
    ptr.inside = v;
    syncNative();
  };

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    if (!ptr.inside) setInside(true);
    lockOn(find(ptr.x, ptr.y, e.target as Element));
    wake();
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    ptr.down = true;
    wake();
  };
  const up = () => {
    ptr.down = false;
    wake();
  };
  const leave = () => {
    ptr.down = false;
    lockOn(null);
    setInside(false);
    wake();
  };
  const scroll = () => {
    if (!ptr.inside) return;
    lockOn(find(ptr.x, ptr.y));
    wake();
  };
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerdown', down, { passive: true });
  addEventListener('pointerup', up, { passive: true });
  addEventListener('scroll', scroll, { passive: true, capture: true });
  html.addEventListener('pointerleave', leave);
  addEventListener('blur', leave);

  off = () => {
    cancelAnimationFrame(raf);
    removeEventListener('pointermove', move);
    removeEventListener('pointerdown', down);
    removeEventListener('pointerup', up);
    removeEventListener('scroll', scroll, { capture: true });
    html.removeEventListener('pointerleave', leave);
    removeEventListener('blur', leave);
    html.removeAttribute('data-target-cursor');
    root.remove();
  };
}

const sync = () => {
  const on = fine.matches && !isStill();
  if (on && !off) enable();
  else if (!on && off) {
    off();
    off = null;
  }
};
fine.addEventListener('change', sync);
onMotionChange(sync);
sync();
