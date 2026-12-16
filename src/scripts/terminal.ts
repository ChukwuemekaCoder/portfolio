// The hero terminal. Pure data in, text out: the answers come from the JSON the
// page embeds (built from the site's own data files) and are written with
// textContent. Smooth scrolling for `cd` goes through motion.ts, so reduced
// motion and the pause button get an instant jump.
import { isStill } from './motion';

interface Data {
  sections: string[];
  about: string[];
  whois: string[];
  stack: string[];
  resume: string;
  email: string;
  prompt: string;
  tz: string;
}

const root = document.querySelector<HTMLElement>('[data-terminal]');

if (root) {
  const data: Data = JSON.parse(root.dataset.term || '{}');
  const log = root.querySelector<HTMLElement>('[data-log]')!;
  const input = root.querySelector<HTMLInputElement>('[data-input]')!;
  const form = root.querySelector<HTMLFormElement>('[data-form]')!;
  const PROMPT = data.prompt;
  const history: string[] = [];
  let at = 0; // position while walking the history with Up/Down

  const print = (text: string, cls = '') => {
    const row = document.createElement('div');
    if (cls) row.className = cls;
    row.textContent = text;
    log.append(row);
    while (log.childElementCount > 200) log.firstElementChild?.remove();
    log.scrollTop = log.scrollHeight;
  };
  const printAll = (lines: string[]) => lines.forEach((l) => print(l));

  const commands: Record<string, (args: string[]) => void> = {
    help: () =>
      printAll([
        'commands:',
        '  help            list commands',
        '  ls              list sections',
        '  cd <section>    jump to a section',
        '  cat about.md    read the about text',
        '  whois           who I am',
        '  stack           what I reach for',
        '  resume          open resume.pdf',
        '  clear           clear the screen',
        '  sudo hire-me    get my email',
      ]),
    ls: () => print(data.sections.map((s) => `${s}/`).join('  ')),
    cd: ([name]) => {
      if (!name) return print('usage: cd <section>');
      const target = name === '..' || name === '~' ? 'top' : name.replace(/\/$/, '');
      const el = target === 'top' ? document.getElementById('top') : data.sections.includes(target) ? document.getElementById(target) : null;
      if (!el) return print(`cd: no such section: ${name}`);
      el.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth', block: 'start' });
      print(target === 'top' ? '~' : `~/${target}`, 'dim');
    },
    cat: ([file]) => {
      if (!file) return print('usage: cat <file>');
      if (file !== 'about.md') return print(`cat: ${file}: no such file`);
      data.about.forEach((l, i) => (l.startsWith('# ') && i && print(''), print(l, l.startsWith('# ') ? 'cmd' : '')));
    },
    whois: () => printAll(data.whois),
    stack: () => printAll(data.stack),
    resume: () => {
      print('opening resume.pdf ...', 'dim');
      window.open(data.resume, '_blank', 'noopener');
    },
    clear: () => (log.textContent = ''),
    sudo: (args) => {
      if (args.join(' ') !== 'hire-me') return print('command not found. try help.');
      print(`permission granted. say hi: ${data.email}`);
    },
  };

  const run = (raw: string) => {
    const line = raw.trim().replace(/\s+/g, ' ');
    print(`${PROMPT} ${raw}`, 'cmd');
    if (!line) return;
    if (history[history.length - 1] !== line) history.push(line);
    at = history.length;
    const [name, ...args] = line.split(' ');
    const fn = Object.hasOwn(commands, name) ? commands[name] : null;
    if (fn) fn(args);
    else print('command not found. try help.');
  };

  const complete = () => {
    const parts = input.value.replace(/^\s+/, '').split(/\s+/);
    const last = parts.pop() ?? '';
    let pool: string[];
    if (!parts.length) pool = Object.keys(commands);
    else if (parts[0] === 'cd' && parts.length === 1) pool = [...data.sections, '..'];
    else if (parts[0] === 'cat' && parts.length === 1) pool = ['about.md'];
    else if (parts[0] === 'sudo' && parts.length === 1) pool = ['hire-me'];
    else return;
    const hits = pool.filter((p) => p.startsWith(last));
    if (!hits.length) return;
    let common = hits[0];
    for (const h of hits) while (!h.startsWith(common)) common = common.slice(0, -1);
    input.value = [...parts, common].join(' ') + (hits.length === 1 && common !== '..' ? ' ' : '');
    if (hits.length > 1) print(hits.join('  '), 'dim');
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(input.value);
    input.value = '';
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey && input.value.trim()) {
      e.preventDefault();
      complete();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.min(history.length, Math.max(0, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[at] ?? '';
    }
  });
  root.querySelectorAll<HTMLButtonElement>('[data-cmd]').forEach((b) =>
    b.addEventListener('click', () => {
      run(b.dataset.cmd!);
      input.focus({ preventScroll: true });
    }),
  );

  // First line: when the page loaded, in Tulsa time (filled in here; the HTML
  // holds a same-size placeholder). textContent only.
  const stamp = new Intl.DateTimeFormat('en-US', {
    timeZone: data.tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());
  const session = log.querySelector<HTMLElement>('[data-session]');
  if (session) session.textContent = `${PROMPT.replace(':~$', '')} · session started ${stamp}`;

  print('Welcome. Type help to list commands.', 'dim');
}
