// Types the hero name in a loop: full name, erase, nickname, erase, repeat.
// The server renders the full name, so the loop starts by holding it (nothing
// flashes). When motion is paused or reduced, the full name stays on screen.
import { isStill, onMotionChange } from './motion';

const target = document.querySelector<HTMLElement>('[data-typing]');

if (target) {
  const phrases: string[] = JSON.parse(target.dataset.typing!);
  let phrase = 0;
  let length = phrases[0].length;
  let erasing = true;
  let timer = 0;

  const step = () => {
    length += erasing ? -1 : 1;
    target.textContent = phrases[phrase].slice(0, length);
    let wait = erasing ? 45 : 95;
    if (erasing && length <= 0) {
      erasing = false;
      phrase = (phrase + 1) % phrases.length;
      wait = 450;
    } else if (!erasing && length >= phrases[phrase].length) {
      erasing = true;
      wait = 1800;
    }
    timer = window.setTimeout(step, wait);
  };

  const sync = () => {
    window.clearTimeout(timer);
    phrase = 0;
    length = phrases[0].length;
    erasing = true;
    target.textContent = phrases[0];
    if (!isStill()) timer = window.setTimeout(step, 1800);
  };

  onMotionChange(sync);
  sync();
}
