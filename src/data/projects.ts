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
    description: 'A pipeline that segments micro-CT scans of snow up to 70 GB.',
    detail: 'It runs inside XamFlow on SLF’s servers and takes each micro-CT sample through the full pipeline.',
    tags: ['data pipelines', 'segmentation', 'reproducibility'],
  },
  {
    context: 'ETH Energy Now Challenge – 1st place',
    title: 'Heat pump controller',
    description: 'A prototype controller that optimizes large-scale heat pump operation.',
    detail: 'I built the ML pipeline behind our first MVP. Our team won first place in December 2024, which led to a presentation at MAN Energy Solutions in Hardbrücke.',
    tags: ['ml pipeline', 'energy'],
  },
  {
    context: 'WSL – research assistant',
    title: 'Food web robustness',
    description: 'I contributed validation, analysis and visualization to a species-level metaweb dataset for Switzerland.',
    detail: 'I then went on to develop a node-removal algorithm, which I used in simulations to assess food web robustness under species and habitat loss. Co-author of two papers in Nature Portfolio journals.',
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
    detail: 'Built on the Geoarches framework (ArchesWeather and ArchesWeatherGen), with gradient-based guidance added for guided rollouts.',
    tags: ['flow matching', 'ML weather models', 'generative models'],
    href: 'https://github.com/AlainJoss/guiding-generative-probabilistic-weather-models',
    linkLabel: 'Thesis repository',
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
