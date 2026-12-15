// Single source of truth for project/note tags. The `Tag` union, the zod enum in
// content.config.ts and every tag color come from here. Never hard-code tag
// colors anywhere else. Tags are content metadata only; the page does not render them.

export const tagColors = {
  Backend: '#3b82f6',
  'AI/ML': '#a855f7',
  'Full-stack': '#14b8a6',
  Algorithms: '#f59e0b',
  Data: '#22c55e',
  Tools: '#94a3b8',
  Research: '#ec4899',
} as const;

export type Tag = keyof typeof tagColors;

/** Tuple form for `z.enum(...)`. Order here is also the order chips appear in filters. */
export const TAGS = Object.keys(tagColors) as [Tag, ...Tag[]];
