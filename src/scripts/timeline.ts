// The scroll line, shared by Experience and Projects. Everything is scroll-linked
// and runs both ways:
//  - the amber line fills from the top to the focus point (the middle of the
//    screen) and retracts when you scroll up; at rest, off-screen, it is empty;
//  - a glowing head leads the fill;
//  - each entry has a tick and index; entries near the focus lean right (max
//    10px, smooth falloff) and their tick lengthens (proximity, as in React Bits'
//    LineSidebar);
//  - the entry nearest the focus is active (amber, heavier, glowing), and when
//    the focus moves to another entry a pulse travels along the line from the old
//    dot to the new one (the baton, as in AgentRelay).
// Paused or reduced motion: the line is full and still, nothing leans or glows.
import { isStill, onMotionChange } from './motion';

const REACH = 0.3; // proximity range, as a share of the viewport height
const SWITCH = 0.06; // the next entry must be this much nearer to take over

class Line {
  entries: HTMLElement[];
  lead: HTMLElement;
  pulse: HTMLElement;
  active: HTMLElement | null = null;
  reached = new Map<HTMLElement, boolean>();
  anim: Animation | null = null;

  constructor(public wrap: HTMLElement) {
    this.entries = [...wrap.querySelectorAll<HTMLElement>('[data-entry]')];
    this.lead = wrap.querySelector<HTMLElement>('.lead')!;
    this.pulse = wrap.querySelector<HTMLElement>('.pulse')!;
  }

  dotY(entry: HTMLElement) {
    const r = entry.querySelector('.node')!.getBoundingClientRect();
    return r.top + r.height / 2;
  }

  settle() {
    this.anim?.cancel();
    this.anim = null;
    this.wrap.style.setProperty('--p', '1');
    this.wrap.style.setProperty('--lead', '0');
    this.active?.classList.remove('active');
    this.active = null;
    for (const e of this.entries) {
      e.style.removeProperty('--near');
      e.classList.add('reached');
      this.reached.set(e, true);
    }
  }

  baton(from: HTMLElement, to: HTMLElement) {
    const top = this.wrap.getBoundingClientRect().top;
    const a = this.dotY(from) - top - 4, b = this.dotY(to) - top - 4;
    this.anim?.cancel();
    this.anim = this.pulse.animate(
      [
        { transform: `translateY(${a}px)`, opacity: 1 },
        { transform: `translateY(${b}px)`, opacity: 1, offset: 0.85 },
        { transform: `translateY(${b}px)`, opacity: 0 },
      ],
      { duration: 650, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
    );
  }

  update() {
    if (isStill()) return this.settle();
    const box = this.wrap.getBoundingClientRect();
    const focus = innerHeight * 0.5;
    const p = Math.min(1, Math.max(0, (focus - box.top) / box.height));
    this.wrap.style.setProperty('--p', p.toFixed(4));
    this.wrap.style.setProperty('--lead', p > 0.004 && p < 0.996 ? '1' : '0');
    const tip = box.top + p * box.height;
    const reach = innerHeight * REACH;
    let best: HTMLElement | null = null, bestNear = 0;
    const near = new Map<HTMLElement, number>();
    for (const e of this.entries) {
      const y = this.dotY(e);
      const was = this.reached.get(e);
      const now = was ? y <= tip + 6 : y <= tip;
      this.reached.set(e, now);
      e.classList.toggle('reached', now);
      const s = Math.max(0, 1 - Math.abs(y - focus) / reach);
      const n = s * s * (3 - 2 * s); // smoothstep falloff
      near.set(e, n);
      e.style.setProperty('--near', n.toFixed(3));
      if (n > bestNear) (best = e), (bestNear = n);
    }
    // Keep the current entry unless another is clearly nearer (no flicker).
    const mine = this.active ? near.get(this.active) ?? 0 : 0;
    const keep = this.active && mine > 0.001 && mine + SWITCH >= bestNear;
    const next = keep ? this.active : bestNear > 0.001 ? best : null;
    if (next !== this.active) {
      const prev = this.active;
      prev?.classList.remove('active');
      next?.classList.add('active');
      if (prev && next && !this.wrap.classList.contains('tl-hover')) this.baton(prev, next);
      this.active = next;
    }
  }
}

const lines = [...document.querySelectorAll<HTMLElement>('[data-timeline]')].map((w) => new Line(w));

if (lines.length) {
  let queued = false;
  const update = () => {
    queued = false;
    lines.forEach((l) => l.update());
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  onMotionChange(queue);
  update();
}
