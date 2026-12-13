// Status bar: current section, a live Tulsa clock and the pause/play button.
import { isPaused, onMotionChange, setPaused } from './motion';

const clock = document.querySelector<HTMLElement>('[data-clock]');
const current = document.querySelector<HTMLElement>('[data-current-section]');

if (clock) {
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const tick = () => (clock.textContent = format.format(new Date()));
  tick();
  window.setInterval(tick, 1000);
}

const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];

if (current && sections.length) {
  let queued = false;
  const update = () => {
    queued = false;
    const line = window.innerHeight * 0.4;
    const atEnd =
      window.scrollY > 0 &&
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const passed = sections.filter((s) => s.getBoundingClientRect().top <= line);
    const active = atEnd ? sections.at(-1) : (passed.at(-1) ?? sections[0]);
    current.textContent = active!.dataset.section!;
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
}

const toggle = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');

if (toggle) {
  const label = () =>
    toggle.setAttribute('aria-label', isPaused() ? 'Play animations' : 'Pause animations');
  toggle.addEventListener('click', () => setPaused(!isPaused()));
  onMotionChange(label);
  label();
  toggle.hidden = false;
}
