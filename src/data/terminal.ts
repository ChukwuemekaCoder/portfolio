// Everything the home-page terminal says. Command behavior lives in
// src/scripts/terminal.ts.
import { formationCopy, lineup } from './lineup';
import { email, profile } from './site';

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const link = (icon: string) => profile.links.find((l) => l.icon === icon)?.href ?? null;

const github = link('github');
const linkedin = link('linkedin');

export const terminal = {
  title: 'emeka@pitch: ~',
  prompt: 'emeka@pitch:~$',
  intro: ["type 'help' to see commands", 'tab completes · ↑/↓ for history'],
  sessionPrefix: 'emeka@pitch · session started',
  noScript: 'The terminal needs JavaScript.',
  quick: ['help', 'ls', 'cd formation', 'whois'],
  /** [shown, run, description] */
  help: [
    ['ls', 'ls', 'list sections'],
    ['cd <section>', 'cd news', 'jump down the pitch'],
    ['cat about.md', 'cat about.md', 'read about'],
    ['whois', 'whois', 'contact info'],
    ['stack', 'stack', 'tech stack'],
    ['lineup', 'lineup', 'projects as a 4-3-3'],
    ['resume', 'resume', 'open resume.pdf'],
    ['clear', 'clear', 'clear terminal'],
    ['sudo hire-me', 'sudo hire-me', ';)'],
  ] as [string, string, string][],
  /** `ls` entries and the command each one runs when clicked. */
  ls: {
    'about.md': 'cat about.md',
    'news/': 'cd news',
    'formation/': 'cd formation',
    'experience/': 'cd experience',
    'projects/': 'cd projects',
    'stack.toml': 'stack',
    'contact/': 'cd contact',
    'resume.pdf': 'resume',
  } as Record<string, string>,
  /** `cd` targets: a section id on the home page, or another page. */
  cd: {
    about: '#about',
    news: '#news',
    formation: '#formation',
    contact: '#contact',
    experience: '/experience',
    projects: '/projects',
  } as Record<string, string>,
  about:
    'CS major at Oral Roberts University, minors in Math and Economics. I build backend AI systems and research how students learn. Seeking summer 2027 internships.',
  whois: [
    ['name', `${profile.firstName} "${profile.secondaryName}" ${profile.lastName}`],
    ...(github ? [['github', bare(github)]] : []),
    ...(linkedin ? [['linkedin', bare(linkedin)]] : []),
    ['email', email],
    ['based', profile.location],
  ] as [string, string][],
  stack: [
    ['languages', 'Python · C++ · Java · TypeScript · JavaScript · SQL · Bash'],
    ['backend', 'FastAPI · Node.js · PostgreSQL · Redis'],
    ['ai', 'LlamaIndex · PyTorch · Tesseract · PaddleOCR · PyMuPDF · Pandas · NumPy'],
    ['frontend', 'React · Vite · Astro · Tailwind'],
    ['infra', 'Docker · AWS · Vercel · GitHub Actions'],
  ].map(
    // A non-breaking space keeps each separator with the item before it.
    ([key, value]) => [key, value.replaceAll(' · ', '\u00a0· ')],
  ) as [string, string][],
  lineup: lineup.map(({ line, slots }) => {
    const names = slots.map(({ player }) =>
      player ? `#${player.no} ${player.name.toLowerCase()}` : formationCopy.openSlot,
    );
    return `${line.padEnd(5)}${names.join(' · ')}`;
  }),
  resumeHref: link('cv'),
  msg: {
    available: 'available commands:',
    goingTo: '→ heading down the pitch to',
    noSection: (arg: string) => `cd: no such section: ${arg || '(none)'}. try ls.`,
    noFile: (arg: string) => `cat: ${arg || '(none)'}: no such file`,
    noResume: 'resume.pdf is not uploaded yet. try whois.',
    openingResume: 'opening resume.pdf',
    var: 'VAR check complete. no offside. the goal stands.',
    hire: linkedin
      ? `transfer request received. talks open at ${bare(linkedin)}`
      : 'transfer request received.',
    notFound: (cmd: string) => `${cmd}: command not found. try help.`,
  },
  /** Words Tab can complete (the hidden `var` is left out on purpose). */
  completions: [
    'help',
    'ls',
    'cd about',
    'cd news',
    'cd formation',
    'cd contact',
    'cd experience',
    'cd projects',
    'cat about.md',
    'whois',
    'stack',
    'lineup',
    'resume',
    'clear',
    'sudo hire-me',
  ],
};
