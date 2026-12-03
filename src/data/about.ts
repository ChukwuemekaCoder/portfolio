// About-page prose. `{org:id}` renders as an org chip (ids live in orgs.ts).
// TODO: verify every wording before publishing (see CLAUDE.md "Starter content").

export const intro: string[] = [
  "I'm a CS major at {org:oru} with minors in Math and Economics. I'm interested in backend AI engineering and ML research.",
  'Recent roles: Backend AI Engineer Intern at {org:flyrank}, AI Engineer Extern at {org:pfizer} via {org:extern} (RAG + OCR pipelines for pharmaceutical document intelligence), and undergraduate ML researcher with Prof. Leighanne Locke (mapping student learning patterns).',
];

export const misc: string[] = [
  "I'm a competitive track & field and soccer athlete at the state and national level.",
  'TODO: one more personal line.',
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
    label: 'ML for learning',
    text: 'research with Prof. Leighanne Locke on mapping how students learn.',
  },
  {
    label: 'Shipping full-stack products',
    text: 'FastAPI + React apps with real test suites, deployed and maintained.',
  },
];
