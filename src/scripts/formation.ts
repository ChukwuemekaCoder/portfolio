// Clicking a shirt on the formation shows that player's card.
const root = document.querySelector<HTMLElement>('[data-formation]');

if (root) {
  const shirts = [...root.querySelectorAll<HTMLButtonElement>('[data-player]')];
  for (const shirt of shirts) {
    shirt.addEventListener('click', () => {
      for (const other of shirts) {
        const selected = other === shirt;
        other.setAttribute('aria-pressed', String(selected));
        document
          .getElementById(other.getAttribute('aria-controls')!)
          ?.toggleAttribute('data-selected', selected);
      }
    });
  }
}
