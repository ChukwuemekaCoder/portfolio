// The experience line is scroll-linked: it fills from the top as you scroll down
// and retracts as you scroll up. Each entry's dot and bullets glow whenever the
// line reaches the entry, in either direction (a small dead zone keeps a
// jittery scroll from replaying it). Paused or reduced motion: the line is full
// and nothing glows.
import { isStill, onMotionChange } from './motion';

const wrap = document.querySelector<HTMLElement>('[data-timeline]');

if (wrap) {
  const entries = [...wrap.querySelectorAll<HTMLElement>('[data-entry]')];
  const reached = new Map<HTMLElement, boolean>();
  let queued = false;

  const glow = (entry: HTMLElement) => {
    entry.classList.remove('glow');
    void entry.offsetWidth; // restart the animation
    entry.classList.add('glow');
  };

  const update = () => {
    queued = false;
    const box = wrap.getBoundingClientRect();
    const still = isStill();
    const p = still ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.6 - box.top) / box.height));
    wrap.style.setProperty('--p', p.toFixed(4));
    const tip = box.top + p * box.height;
    for (const entry of entries) {
      const dot = entry.querySelector('.node')!.getBoundingClientRect();
      const y = dot.top + dot.height / 2;
      const was = reached.get(entry);
      const now = was ? y <= tip + 6 : y <= tip;
      reached.set(entry, now);
      if (was === undefined || was === now) continue; // first look: no glow
      if (still) entry.classList.remove('glow');
      else glow(entry);
    }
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
