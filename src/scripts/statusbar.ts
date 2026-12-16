// Bottom bar: live clock (Tulsa time) and the footer year.
import { isStill, onMotionChange } from './motion';

const year = document.querySelector<HTMLElement>('[data-year]');
if (year) year.textContent = String(new Date().getFullYear());

const clock = document.querySelector<HTMLTimeElement>('[data-clock]');
if (clock) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: clock.dataset.tz,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const fmtMin = new Intl.DateTimeFormat('en-GB', {
    timeZone: clock.dataset.tz,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  let timer = 0;
  const tick = () => {
    const now = new Date();
    // Still (paused / reduced motion): minute precision, updated once a minute.
    clock.textContent = isStill() ? `${fmtMin.format(now)}:00` : fmt.format(now);
    const step = isStill() ? 60000 - (now.getTime() % 60000) : 1000 - (now.getTime() % 1000);
    timer = window.setTimeout(tick, step + 20);
  };
  const restart = () => {
    clearTimeout(timer);
    tick();
  };
  onMotionChange(restart);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) restart();
  });
  tick();
}
