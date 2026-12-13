// Marks [data-reveal] elements "seen" the first time they scroll into view
// (linesman flags go up, the ball rolls).
const targets = document.querySelectorAll('[data-reveal]');

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('seen');
      observer.unobserve(entry.target);
    }
  },
  { threshold: 0.6 },
);
targets.forEach((t) => observer.observe(t));
