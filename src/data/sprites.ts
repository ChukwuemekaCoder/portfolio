// Original pixel sprites, as string grids ('.' = empty). Each grid names the
// color token (defined in global.css) behind every character, so no color lives
// here. Drawn with <Sprite name="…" />.

const playerTop = [
  '.....hhhh.....',
  '....hhhhhh....',
  '....hhhhsss...',
  '....hhsssess..',
  '....hssssss...',
  '.....ssss.....',
  '......ss......',
  '....jjjjjj....',
  '...jjjjjjjj...',
];

const playerIdle = [
  ...playerTop,
  '..sjjjjjjjjs..',
  '..sjjjjjjjjs..',
  '..s.jjjjjj.s..',
  '....jjjjjj....',
  '....wwwwww....',
  '....ww..ww....',
  '....ss..ss....',
  '....kk..kk....',
  '....kk..kk....',
  '...bbb..bbb...',
];

const playerKick = [
  ...playerTop,
  '.ssjjjjjjjj...',
  '...jjjjjjjjss.',
  '....jjjjjj....',
  '....jjjjjj....',
  '....wwwwwww...',
  '....ww...wwss.',
  '....ss.....kk.',
  '....kk.....kbb',
  '....kk........',
  '...bbb........',
];

const homeKit = {
  h: 'hair-a',
  s: 'skin-a',
  e: 'hair-a',
  j: 'amber',
  w: 'chalk',
  k: 'amber',
  b: 'boot',
};
const awayKit = {
  h: 'hair-b',
  s: 'skin-b',
  e: 'eye-b',
  j: 'chalk',
  w: 'shorts-b',
  k: 'chalk',
  b: 'boot',
};

export const sprites = {
  playerAIdle: { rows: playerIdle, colors: homeKit },
  playerAKick: { rows: playerKick, colors: homeKit },
  playerBIdle: { rows: playerIdle, colors: awayKit },
  playerBKick: { rows: playerKick, colors: awayKit },
  ball: {
    rows: ['..www..', '.wwbww.', 'wwbbbww', 'wbwbwbw', 'wwbwbww', '.wwwww.', '..www..'],
    colors: { w: 'ball', b: 'ball-patch' },
  },
  linesmanFlag: {
    rows: [
      'pRRYYRR..',
      'pRRYYRR..',
      'pYYRRYY..',
      'pYYRRYY..',
      'pRRYYRR..',
      'pRRYYRR..',
      ...Array<string>(10).fill('p........'),
    ],
    colors: { p: 'pole', R: 'flag-red', Y: 'flag-yellow' },
  },
  cornerFlag: {
    rows: ['pAAAAA', 'pAAAA.', 'pAAA..', 'pAA...', 'pA....', ...Array<string>(8).fill('p.....')],
    colors: { p: 'pole', A: 'amber' },
  },
  pause: {
    rows: Array<string>(7).fill('jj..jj'),
    colors: { j: 'chalk' },
  },
  play: {
    rows: ['j.....', 'jjj...', 'jjjjj.', 'jjjjjj', 'jjjjj.', 'jjj...', 'j.....'],
    colors: { j: 'chalk' },
  },
  shirt: {
    rows: [
      '..jj..jj..',
      '.jjjjjjjj.',
      'jjjjjjjjjj',
      'jjjjjjjjjj',
      '..jjjjjj..',
      '..jjjjjj..',
      '..jjjjjj..',
      '..jjjjjj..',
    ],
    colors: { j: 'chalk' },
  },
} satisfies Record<string, { rows: string[]; colors: Record<string, string> }>;

export type SpriteName = keyof typeof sprites;
