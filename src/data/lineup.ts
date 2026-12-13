// Projects as a 4-3-3: jersey numbers and positions from the reference design.
// Used by the terminal's `lineup` command (and the formation in milestone 10).

export interface LineupLine {
  line: 'GK' | 'DEF' | 'MID' | 'ATT';
  players: { no: number; name: string }[];
}

export const lineup: LineupLine[] = [
  { line: 'GK', players: [{ no: 1, name: 'this site' }] },
  {
    line: 'DEF',
    players: [
      { no: 4, name: 'news cli' },
      { no: 5, name: 'changelog feed' },
    ],
  },
  { line: 'MID', players: [{ no: 8, name: 'food bank platform' }] },
  {
    line: 'ATT',
    players: [
      { no: 11, name: 'stock sentiment' },
      { no: 9, name: 'koala' },
    ],
  },
];
