// Marks [data-reveal] elements "seen" the first time they scroll into view.
// CSS does the fade (sections fade up 12px; stack tiles stagger in).
const targets = document.querySelectorAll('[data-reveal]');

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('seen');
      observer.unobserve(entry.target);
    }
  },
  { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
);
targets.forEach((t) => observer.observe(t));
