// Penalty shootout: four kicks in a row when the goal scrolls into view. Only
// the pictures move here; the balls are ordinary links and work at any moment.
import { isStill, onMotionChange } from './motion';

const root = document.querySelector<HTMLElement>('[data-shootout]');

if (root) {
  const stage = root.querySelector<HTMLElement>('.stage')!;
  const kicker = root.querySelector<HTMLElement>('.kicker')!;
  const keeper = root.querySelector<HTMLElement>('.keeper')!;
  const shots = [...root.querySelectorAll<HTMLElement>('[data-shot]')];
  const retake = root.querySelector<HTMLButtonElement>('[data-retake]')!;
  let timers: number[] = [];

  const later = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
  const settle = () => {
    timers.forEach(window.clearTimeout);
    timers = [];
    kicker.classList.remove('kicking');
    kicker.style.removeProperty('--run-x');
    kicker.style.removeProperty('--run-y');
    keeper.classList.remove('dive-left', 'dive-right');
  };
  const score = () => shots.forEach((s) => s.classList.add('scored'));

  const play = () => {
    settle();
    if (isStill()) return score();
    shots.forEach((s) => s.classList.remove('scored'));
    shots.forEach((shot, i) => {
      const at = 250 + i * 1100;
      const x = shot.style.getPropertyValue('--spot');
      // Step behind the ball, run up, kick.
      later(at, () => {
        kicker.style.setProperty('--run-x', x);
        kicker.style.setProperty('--run-y', '-22px');
      });
      later(at + 320, () => kicker.style.setProperty('--run-y', '0px'));
      later(at + 600, () => {
        kicker.classList.add('kicking');
        shot.classList.add('scored');
        keeper.classList.add(`dive-${shot.dataset.dive}`);
      });
      later(at + 1050, () => {
        kicker.classList.remove('kicking');
        keeper.classList.remove('dive-left', 'dive-right');
      });
    });
    later(250 + shots.length * 1100, settle);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      play();
    },
    { threshold: 0.5 },
  );
  observer.observe(stage);

  const sync = () => {
    retake.hidden = isStill();
    if (isStill()) {
      settle();
      // Already decided: unpausing doesn't pull the balls back out.
      score();
    }
  };
  retake.addEventListener('click', play);
  onMotionChange(sync);
  retake.hidden = isStill();

  const copy = root.querySelector<HTMLButtonElement>('[data-copy]')!;
  const status = root.querySelector<HTMLElement>('[data-copy-status]')!;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.copy!);
      status.textContent = status.dataset.copied!;
    } catch {
      status.textContent = status.dataset.failed!;
    }
    window.setTimeout(() => (status.textContent = ''), 3000);
  });
}
