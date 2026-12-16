// One switch for looping motion: the visitor's pause button (remembered) or the
// system's reduced-motion setting. CSS reads :root[data-paused]; scripts
// subscribe with onMotionChange.
const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const EVENT = 'motionchange';

/** A mouse-like pointer: the cursor effects only run here. */
export const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

export const isPaused = () => root.hasAttribute('data-paused');
export const isStill = () => reduced.matches || isPaused();

export function onMotionChange(callback: () => void) {
  reduced.addEventListener('change', callback);
  document.addEventListener(EVENT, callback);
}

export function setPaused(paused: boolean) {
  root.toggleAttribute('data-paused', paused);
  try {
    localStorage.setItem('motion', paused ? 'paused' : 'playing');
  } catch {
    /* storage unavailable: the choice still applies to this page view */
  }
  document.dispatchEvent(new Event(EVENT));
}
