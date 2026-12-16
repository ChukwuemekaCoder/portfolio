// Burger menu, current-section highlight and the pause button.
import { setPaused, isPaused } from './motion';

const header = document.querySelector<HTMLElement>('[data-header]')!;
const burger = header.querySelector<HTMLButtonElement>('[data-burger]')!;
const links = [...header.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')];

// Open / close. aria-expanded is the single source of truth; CSS reads .open.
const setOpen = (open: boolean) => {
  burger.setAttribute('aria-expanded', String(open));
  header.classList.toggle('open', open);
};
const isOpen = () => burger.getAttribute('aria-expanded') === 'true';

burger.addEventListener('click', () => setOpen(!isOpen()));
links.forEach((link) => link.addEventListener('click', () => setOpen(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isOpen()) {
    setOpen(false);
    burger.focus();
  }
});
document.addEventListener('click', (e) => {
  if (isOpen() && !header.contains(e.target as Node)) setOpen(false);
});
// Tabbing out of the menu closes it.
header.addEventListener('focusout', (e) => {
  if (isOpen() && e.relatedTarget && !header.contains(e.relatedTarget as Node)) setOpen(false);
});

// Highlight the section that is under the reading line.
const targets = links
  .map((link) => document.getElementById(link.hash.slice(1)))
  .filter((el): el is HTMLElement => el !== null);
const sectionLabel = document.querySelector<HTMLElement>('[data-section]');
let queued = false;
const update = () => {
  queued = false;
  const line = window.innerHeight * 0.35;
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const passed = targets.filter((t) => t.getBoundingClientRect().top <= line);
  const active = atEnd ? targets.at(-1) : passed.at(-1);
  if (sectionLabel) sectionLabel.textContent = active ? active.id : 'home';
  links.forEach((link) => {
    if (active && link.hash === `#${active.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
};
const queue = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(update);
};
window.addEventListener('scroll', queue, { passive: true });
window.addEventListener('resize', queue);
update();

// Pause button: stops typing, cursor and shootout motion; the choice is kept.
const toggle = header.querySelector<HTMLButtonElement>('[data-motion-toggle]');
if (toggle) {
  toggle.hidden = false;
  const sync = () => {
    const paused = isPaused();
    toggle.setAttribute('aria-label', paused ? 'Play animations' : 'Pause animations');
  };
  toggle.addEventListener('click', () => setPaused(!isPaused()));
  document.addEventListener('motionchange', sync);
  sync();
}
