// Shuffle (ported from React Bits): slide, direction right, evenodd, one roll,
// 0.35s power3.out, 0.03s stagger. Cells are built in Astro (ShuffleText); this
// slides each cell's strip from -2ch to 0. data-shuffle="scroll" plays every time
// the element scrolls in (threshold 0.1, offset 100px) and again on hover;
// "hover" plays on hover only. Text is always readable: before, between and
// after runs every cell shows its own glyph.
import { isStill, onMotionChange } from './motion';

const DURATION = 350;
const STAGGER = 30;
const EASE = 'cubic-bezier(0.215, 0.61, 0.355, 1)';
const running = new WeakSet<Element>();

function play(el: HTMLElement) {
  if (isStill() || running.has(el)) return;
  const cells = el.querySelectorAll<HTMLElement>('.si');
  const odd = cells.length >> 1;
  const evenStart = odd ? (DURATION + Math.max(0, odd - 1) * STAGGER) * 0.7 : 0;
  running.add(el);
  const done = [...cells].map(
    (cell, i) =>
      cell.animate(
        [{ transform: 'translateX(-2ch)' }, { transform: 'translateX(0)' }],
        {
          duration: DURATION,
          delay: i % 2 ? (i >> 1) * STAGGER : evenStart + (i / 2) * STAGGER,
          easing: EASE,
          fill: 'backwards',
        },
      ).finished,
  );
  Promise.allSettled(done).then(() => running.delete(el));
}

const els = document.querySelectorAll<HTMLElement>('[data-shuffle]');
els.forEach((el) => el.addEventListener('mouseenter', () => play(el)));

const onScroll = [...els].filter((el) => el.dataset.shuffle === 'scroll');
if (onScroll.length) {
  // Replays every time the heading scrolls in (triggerOnce false): it arms at
  // 10% visible and re-arms once it has fully left, so it can't retrigger at the edge.
  const inside = new WeakSet<Element>();
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const el = e.target as HTMLElement;
        if (e.intersectionRatio >= 0.1 && !inside.has(el)) {
          inside.add(el);
          play(el);
        } else if (!e.isIntersecting) inside.delete(el);
      }),
    { rootMargin: `0px 0px ${-(innerHeight * 0.1 + 100)}px 0px`, threshold: [0, 0.1] },
  );
  onScroll.forEach((el) => observer.observe(el));
}

// Pausing or reduced motion: stop mid-run and show the final text at once.
onMotionChange(() => {
  if (!isStill()) return;
  els.forEach((el) => el.getAnimations({ subtree: true }).forEach((a) => a.cancel()));
});
