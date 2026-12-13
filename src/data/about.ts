// About-page prose. `{org:id}` renders as an org chip (ids live in orgs.ts).
// TODO: verify every wording before publishing (see CLAUDE.md "Starter content").

export const intro: string[] = [
  'Recent roles: Software Engineer Intern at {org:flyrank}, Software Engineer Extern at {org:pfizer} via {org:extern} (RAG + OCR pipelines for pharmaceutical document intelligence), and undergraduate researcher with Prof. Leighanne Locke (modeling how students learn calculus).',
];

export const misc: string[] = [
  "I'm a competitive track & field and soccer athlete, with 6× state gold in the 4×100m relay (2023–2025) and 4× state gold in soccer.",
  'I love Black Clover! 🍀',
];

export interface FocusArea {
  /** Rendered bold. */
  label: string;
  /** May contain {org:id} tokens. */
  text: string;
}

export const focusAreas: FocusArea[] = [
  {
    label: 'Backend AI systems',
    text: 'services that put models to work, like RAG and OCR pipelines for pharmaceutical documents.',
  },
  {
    label: 'Algorithms for real constraints',
    text: 'Koala turns course scheduling into a constraint-satisfaction problem.',
  },
  {
    label: 'Research on learning',
    text: 'linguistics research with Prof. Leighanne Locke, modeling how students learn calculus.',
  },
  {
    label: 'Shipping full-stack products',
    text: 'FastAPI + React apps with real test suites, deployed and maintained.',
  },
];
