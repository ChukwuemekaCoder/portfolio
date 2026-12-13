/** One SVG path per color in a sprite. `key` is the grid character. */
export interface SpritePath {
  key: string;
  d: string;
}

/**
 * Turns a string grid ('.' = empty, any other character = a color key) into one
 * SVG path per color, merging horizontal runs into single rectangles. Runs in
 * Astro frontmatter, so sprites ship as static SVG.
 */
export function buildSprite(rows: readonly string[]): SpritePath[] {
  const paths = new Map<string, string>();
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x];
      let n = 1;
      while (row[x + n] === key) n++;
      if (key !== '.') paths.set(key, `${paths.get(key) ?? ''}M${x} ${y}h${n}v1h-${n}z`);
      x += n;
    }
  });
  return [...paths].map(([key, d]) => ({ key, d }));
}
