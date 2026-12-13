// The projects as a 4-3-3, drawn as a neural network on the home page and
// printed by the terminal's `lineup` command. Positions, jersey numbers and
// stats come from the reference design; everything else on a player's card
// comes from the project's entry in src/content/projects/ (`id` = file name).

export interface Player {
  id: string;
  no: number;
  /** Short name under the shirt. */
  name: string;
  position: string;
  stat: string;
}

export interface LineupLine {
  line: 'GK' | 'DEF' | 'MID' | 'ATT';
  /** Label under the pitch. */
  layer: string;
  /** Horizontal position, percent of the pitch. */
  x: number;
  /** Top to bottom; `y` in percent. No `player` = an open slot. */
  slots: { y: number; player?: Player }[];
}

export const lineup: LineupLine[] = [
  {
    line: 'GK',
    layer: 'input · GK',
    x: 6,
    slots: [
      {
        y: 50,
        player: {
          id: 'this-site',
          no: 1,
          name: 'This site',
          position: 'Goalkeeper',
          stat: 'Lighthouse 95+ on every page',
        },
      },
    ],
  },
  {
    line: 'DEF',
    layer: 'hidden · DEF',
    x: 28,
    slots: [
      { y: 14 },
      {
        y: 38,
        player: {
          id: 'google-news-cli',
          no: 4,
          name: 'News CLI',
          position: 'Centre-back',
          stat: 'Deployed',
        },
      },
      {
        y: 62,
        player: {
          id: 'ai-model-changelog-feed',
          no: 5,
          name: 'Changelog',
          position: 'Centre-back',
          stat: 'Deployed',
        },
      },
      { y: 86 },
    ],
  },
  {
    line: 'MID',
    layer: 'hidden · MID',
    x: 52,
    slots: [
      { y: 24 },
      {
        y: 50,
        player: {
          id: 'food-bank-platform',
          no: 8,
          name: 'Food Bank',
          position: 'Central midfield',
          stat: '61 pytest tests',
        },
      },
      { y: 76 },
    ],
  },
  {
    line: 'ATT',
    layer: 'output · ATT',
    x: 78,
    slots: [
      {
        y: 20,
        player: {
          id: 'stock-sentiment-analyzer',
          no: 11,
          name: 'Sentiment',
          position: 'Left wing',
          stat: 'Deployed on Vercel',
        },
      },
      {
        y: 50,
        player: {
          id: 'koala',
          no: 9,
          name: 'Koala',
          position: 'Striker',
          stat: '77 pytest tests',
        },
      },
      { y: 80 },
    ],
  },
];

/** The player whose card is open before anything is clicked. */
export const defaultPlayer = 'koala';

export const formationCopy = {
  hint: '4-3-3 · forward pass · pick a player',
  openSlot: 'open',
  allProjects: 'All projects, filterable by tag',
};
