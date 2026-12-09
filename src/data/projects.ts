export type Project = {
  /** Where and in what role the work was done. Shown above the title. */
  context: string;
  title: string;
  description: string;
  detail: string;
  tags: string[];
  href?: string;
  /** Footer label. Only shown for cards that link somewhere. */
  linkLabel?: string;
};

/** The flagship. Rendered on its own, above everything else. */
export const thesis = {
  context: 'Master’s thesis – Swiss Data Science Center',
  title: 'Guided Flow Matching for Extreme Weather Scenarios',
  description:
    'Guidance methods that steer a flow-matching-based generative weather model towards a prescribed extreme weather scenario.',
  steps: [
    { label: 'Specify', text: 'Methods for specifying the extreme weather scenario to generate.' },
    { label: 'Guide', text: 'Guidance of model generation with low computational overhead.' },
    { label: 'Evaluate', text: 'Evaluation of the guidance methods and generation settings.' },
  ],
  tags: ['flow matching', 'generative models', 'weather'],
  href: 'https://github.com/AlainJoss/guiding-generative-probabilistic-weather-models',
  linkLabel: 'Thesis repository on GitHub',
};

export const projects: Project[] = [
  {
    context: 'SLF – research assistant',
    title: 'Snow micro-CT pipeline',
    description: 'A pipeline that segments micro-CT scans of snow up to 100 GB.',
    detail: 'Large-scale scientific data processing, built as a research assistant at SLF.',
    tags: ['data pipelines', 'segmentation'],
  },
  {
    context: 'WSL – research assistant',
    title: 'Food web resilience',
    description: 'How species loss disrupts ecological networks.',
    detail: 'Developed a node-removal algorithm and simulations to assess food-web robustness under species and habitat loss. Co-author of two papers, in Communications Biology and Scientific Data.',
    tags: ['graph algorithms', 'simulation'],
    href: 'https://www.nature.com/articles/s42003-025-08396-y',
    linkLabel: 'Read the Communications Biology paper',
  },
  {
    context: 'ETH Energy Now Challenge – 1st place',
    title: 'Heat pump controller',
    description: 'A prototype controller that optimizes large-scale heat pump operation.',
    detail: 'I built the ML pipeline. Two team members are now developing the prototype into the startup Elenir.',
    tags: ['ml pipeline', 'energy'],
  },
];

// Add the forecasting project's content and URL here when it is ready.
export const forecasting: Project | null = null;
