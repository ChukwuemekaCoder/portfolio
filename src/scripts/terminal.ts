// Home-page terminal. All text and data come from src/data/terminal.ts.
// Output is built with textContent only, so typed input is never parsed as HTML.
import { terminal as T } from '../data/terminal';

const root = document.querySelector<HTMLElement>('[data-terminal]');

if (root) {
  const log = root.querySelector<HTMLElement>('[data-log]')!;
  const screen = root.querySelector<HTMLElement>('[data-screen]')!;
  const input = root.querySelector<HTMLInputElement>('input')!;
  const history: string[] = [];
  let cursor = -1;

  const el = (tag: string, className: string, text = '') => {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  };
  const word = (label: string, command: string) => {
    const b = el('button', 't-word', label) as HTMLButtonElement;
    b.type = 'button';
    b.dataset.cmd = command;
    return b;
  };
  const print = (...nodes: Node[]) => log.append(...nodes);
  const say = (text: string, tone = '') => print(el('div', `t-text ${tone}`, text));
  const pairs = (rows: [string, string][]) => {
    for (const [key, value] of rows) {
      const row = el('div', 't-pair');
      row.append(el('span', 't-key', key), el('span', 't-val', value));
      print(row);
    }
  };

  const go = (target: string) => {
    if (!target.startsWith('#')) return window.location.assign(target);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .querySelector(target)
      ?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  };

  const run = (raw: string) => {
    const typed = raw.trim();
    const lower = typed.toLowerCase();
    const [command, ...rest] = lower.split(/\s+/);
    const arg = rest.join(' ');

    const echo = el('div', 't-echo');
    echo.append(el('span', 't-prompt', T.prompt), ` ${typed}`);
    print(echo);
    if (typed) history.push(typed);
    cursor = -1;
    input.value = '';

    if (!typed) {
      // just a new prompt
    } else if (command === 'help') {
      say(T.msg.available);
      for (const [shown, runs, description] of T.help) {
        const row = el('div', 't-help');
        const cell = el('span', '');
        cell.append(word(shown, runs));
        row.append(cell, el('span', 't-key', description));
        print(row);
      }
    } else if (command === 'ls') {
      const list = el('div', 't-ls');
      for (const [name, runs] of Object.entries(T.ls)) list.append(word(name, runs));
      print(list);
    } else if (command === 'cd') {
      const name = arg.replace(/\/$/, '');
      if (Object.hasOwn(T.cd, name)) {
        say(`${T.msg.goingTo} ${name}`, 't-ok');
        go(T.cd[name]);
      } else say(T.msg.noSection(arg), 't-err');
    } else if (lower === 'cat about.md') {
      say(T.about);
    } else if (lower === 'cat stack.toml' || command === 'stack') {
      pairs(T.stack);
    } else if (command === 'cat') {
      say(T.msg.noFile(arg), 't-err');
    } else if (command === 'whois') {
      pairs(T.whois);
    } else if (command === 'lineup') {
      for (const line of T.lineup) say(line);
    } else if (command === 'resume') {
      if (T.resumeHref) {
        say(T.msg.openingResume, 't-ok');
        window.open(T.resumeHref, '_blank', 'noopener');
      } else say(T.msg.noResume, 't-note');
    } else if (command === 'var') {
      say(T.msg.var, 't-ok');
    } else if (lower === 'sudo hire-me') {
      say(T.msg.hire, 't-ok');
    } else if (command === 'clear') {
      log.replaceChildren();
    } else {
      say(T.msg.notFound(command), 't-err');
    }

    screen.scrollTop = screen.scrollHeight;
  };

  root.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-cmd]');
    if (button) run(button.dataset.cmd!);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      run(input.value);
    } else if (event.key === 'Tab' && !event.shiftKey) {
      // Only take Tab when there is something to complete; otherwise it moves
      // focus as usual, so the input is never a keyboard trap.
      const value = input.value.toLowerCase();
      const match = value && T.completions.find((c) => c.startsWith(value) && c !== value);
      if (match) {
        event.preventDefault();
        input.value = match;
      }
    } else if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && history.length) {
      event.preventDefault();
      const from = cursor < 0 ? history.length : cursor;
      cursor = event.key === 'ArrowUp' ? Math.max(0, from - 1) : Math.min(history.length, from + 1);
      input.value = history[cursor] ?? '';
    }
  });

  const started = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date());
  log.prepend(el('div', 't-text t-key', `${T.sessionPrefix} ${started}`));
  input.disabled = false;
  for (const b of root.querySelectorAll<HTMLButtonElement>('button')) b.disabled = false;
}
