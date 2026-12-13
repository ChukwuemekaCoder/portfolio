// Home-page hero copy. `{org:id}` renders as an org chip.
import { profile } from './site';

export const hero = {
  line: 'CS at {org:oru} with minors in Math and Economics. Backend AI engineering, plus research on how students learn.',
  facts: [
    { key: 'status', value: 'seeking summer 2027 internships', live: true },
    { key: 'position', value: 'backend · AI', live: false },
    { key: 'based', value: profile.location, live: false },
  ],
  resumeLabel: 'Resume',
  helloLabel: 'Say hi',
};
