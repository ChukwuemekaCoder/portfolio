// Scroll reveal, both directions (React Bits AnimatedContent: 100px, 0.8s
// power3.out, 0.08s stagger). Every [data-reveal] element is in one of three
// states, set from where it sits relative to the viewport:
//   in     at rest, fully visible
//   below  off the bottom: hidden, shifted down (so it slides up when it enters)
//   above  off the top: hidden, shifted up (so it slides down when it enters)
// Hysteresis: it enters at 10% visible and only leaves at 2%, so nothing
// flickers at the edge. Only opacity and transform change, never display, so
// the content stays in the page for crawlers and screen readers. Without JS
// (or before this runs) nothing is hidden; paused or reduced motion forces
// everything visible and still, in CSS.
const ENTER = 0.1;
const LEAVE = 0.02;

document.querySelectorAll('.reveal').forEach((section) =>
  [...section.children].forEach((child, i) => (child as HTMLElement).style.setProperty('--i', String(i))),
);

const observer = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement;
      const now = el.dataset.state;
      let next = now;
      if (e.intersectionRatio >= ENTER) next = 'in';
      else if (e.intersectionRatio <= LEAVE || !now)
        next = e.boundingClientRect.top < (e.rootBounds?.top ?? 0) ? 'above' : 'below';
      if (next !== now) el.dataset.state = next;
    }
  },
  { threshold: [0, LEAVE, ENTER] },
);
document.querySelectorAll('[data-reveal]').forEach((t) => observer.observe(t));
document.documentElement.setAttribute('data-reveal-ready', '');
