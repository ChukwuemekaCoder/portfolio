// The first-visit loader (Loader.astro): a label with a running timer, then a
// checklist that ticks off in turn. The steps are a timed sequence, not tied to
// real load progress.
export const loader = {
  label: 'Loading…',
  done: 'Loaded in',
  steps: ['Lacing up the boots', 'Setting the lineup', 'Loading experience and projects', 'Kickoff'],
  /** Time each step stays active (ms): four steps make about 2 seconds. */
  stepMs: 500,
};
