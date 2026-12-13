// Unknown values stay in the content files as "TODO" so they're easy to find,
// and never reach the page: components render a value only if it passes here.
export const known = (value?: string | null) =>
  value && !value.includes('TODO') ? value : undefined;
