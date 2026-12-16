// Project cards: the spotlight follows the pointer (CSS reads --mx and --my).
// Lift and dimming are CSS. Mouse-like pointers only, and not while paused.
import { fine, isStill } from './motion';

document.querySelectorAll<HTMLElement>('.project').forEach((card) =>
  card.addEventListener(
    'pointermove',
    (e) => {
      if (!fine.matches || isStill() || e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    },
    { passive: true },
  ),
);
