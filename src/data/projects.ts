export type Project = {
  /** Where and in what role the work was done. Shown above the title. */
  context: string;
  title: string;
  description: string;
  detail?: string;
  tags: string[];
  href?: string;
  /** Footer label. Only shown for cards that link somewhere. */
  linkLabel?: string;
  /**
   * A second, smaller link for a card that points to two places. Needs `href` and `linkLabel`.
   * The card is then an article whose title link is stretched over the whole card, and this
   * link sits above that overlay, so no link is nested inside another.
   */
  secondaryLink?: { label: string; href: string };
};

/**
 * Rendered in this order: strongest production proof first (the pipeline that runs on SLF's
 * servers, then the prototype that won in front of a jury), then the papers, then the thesis.
 */
export const projects: Project[] = [
  {
    context: 'SLF – research assistant',
    title: 'Snow micro-CT pipeline',
    description: 'A pipeline that segments micro-CT scans of snow up to 100 GB.',
    // TODO(Alain): confirm the spelling "SamFlow". It is not in the CV.
    detail: 'It runs inside SamFlow on SLF’s servers, where it takes micro-CT samples through every step.',
    tags: ['data pipelines', 'segmentation', 'reproducibility'],
  },
  {
    context: 'ETH Energy Now Challenge – 1st place',
    title: 'Heat pump controller',
    description: 'A prototype controller that optimizes large-scale heat pump operation.',
    // TODO(Alain): confirm the exact company name behind "MAN".
    detail: 'I built the ML pipeline, the first MVP the team showcased in front of the jury. The team won first place in December 2024, and that led to presenting to MAN at Hardbrücke. Two team members are now developing the prototype into the startup Elenir.',
    tags: ['ml pipeline', 'energy'],
  },
  {
    context: 'WSL – research assistant',
    title: 'Food web robustness',
    description: 'For a species-level metaweb dataset for Switzerland, I contributed to validation, analysis and visualization.',
    detail: 'For a second study, I developed a node-removal algorithm for directed graphs and the simulations that assess food web robustness under species and habitat loss. Co-author of two papers published in Nature Portfolio journals.',
    tags: ['data validation', 'graph algorithms', 'simulation'],
    href: 'https://www.nature.com/articles/s42003-025-08396-y',
    linkLabel: 'Communications Biology',
    secondaryLink: { label: 'Scientific Data', href: 'https://www.nature.com/articles/s41597-025-05487-7' },
  },
  {
    // TODO(Alain): add a one-sentence result and one number from the thesis, e.g. as
    // `detail: '...'`. Alain supplies both. Do not invent them.
    context: 'Master’s thesis – Swiss Data Science Center',
    title: 'Guided Flow Matching for Extreme Weather Scenarios',
    description:
      'Guidance methods that steer a flow-matching-based generative weather model towards a prescribed extreme weather scenario.',
    tags: ['flow matching', 'ML weather models', 'generative models'],
    href: 'https://github.com/AlainJoss/guiding-generative-probabilistic-weather-models',
    linkLabel: 'Thesis repository on GitHub',
  },
  // TODO(Alain): Finance app. Goes live around Dec 31. Alain supplies the content.
  // Hidden slot: keep it commented out until then, so it does not render.
  // {
  //   context: '',
  //   title: 'Finance app',
  //   description: '',
  //   detail: '',
  //   tags: [],
  //   href: '',
  //   linkLabel: '',
  // },
];

// Add the forecasting project's content and URL here when it is ready.
export const forecasting: Project | null = null;
