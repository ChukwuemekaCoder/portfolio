// Project rows: the spotlight follows the pointer (CSS reads --mx and --my).
// The lift is CSS. Mouse-like pointers only, and not while paused or under
// reduced motion. The links' magnet is magnet.ts.
import { fine, isStill } from './motion';

document.querySelectorAll<HTMLElement>('.tl-hover .body').forEach((row) =>
  row.addEventListener(
    'pointermove',
    (e) => {
      if (!fine.matches || isStill() || e.pointerType !== 'mouse') return;
      const r = row.getBoundingClientRect();
      row.style.setProperty('--mx', `${e.clientX - r.left}px`);
      row.style.setProperty('--my', `${e.clientY - r.top}px`);
    },
    { passive: true },
  ),
);
