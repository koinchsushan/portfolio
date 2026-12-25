/**
 * The blocks in the skills pile. Kept out of the `@/content` barrel so the
 * list and its icons load only with the skills section.
 *
 * `skill` must match an entry in `skills.ts` exactly, and a test enforces it,
 * so the pile can never claim a technology the CV does not list. `context`
 * restates something already in the case studies, roles or research; where
 * there is nothing to restate, a block carries its name alone.
 */
export interface SkillBlock {
  skill: string
  /** Shorter name for the block's face, when the CV entry is a compound. */
  label?: string
  /** Named export from the `simple-icons` package. */
  icon: string
  context?: string
}

export const skillBlocks: SkillBlock[] = [
  { skill: 'TypeScript', icon: 'siTypescript', context: 'Primary language at Foundermatcha, Viveka Health and Proponent.' },
  { skill: 'JavaScript (ES6+)', icon: 'siJavascript' },
  { skill: 'Python', icon: 'siPython', context: 'Backend at Foundermatcha, and the card puzzle research app.' },
  { skill: 'Dart', icon: 'siDart', context: 'Language of the Foundermatcha mobile app.' },
  { skill: 'React', icon: 'siReact', context: 'Used at Foundermatcha, Viveka Health and Proponent.' },
  { skill: 'Next.js', icon: 'siNextdotjs' },
  { skill: 'Redux', icon: 'siRedux', context: 'State management at Viveka Health.' },
  { skill: 'Vite', icon: 'siVite' },
  { skill: 'Flutter', icon: 'siFlutter', context: 'The Foundermatcha mobile app.' },
  { skill: 'Angular', icon: 'siAngular' },
  { skill: 'Tailwind CSS', icon: 'siTailwindcss' },
  { skill: 'Material UI', icon: 'siMui', context: 'Shared component library at Viveka Health, to WCAG 2.1 AA.' },
  { skill: 'Ant Design', icon: 'siAntdesign', context: 'Component library at Javra, cutting build time per feature 20 to 30%.' },
  { skill: 'Chart.js', icon: 'siChartdotjs', context: 'Client dashboards at Javra, and the research app.' },
  { skill: 'Python/Flask', label: 'Flask', icon: 'siFlask', context: 'Foundermatcha backend and the research app.' },
  { skill: 'Node.js', icon: 'siNodedotjs', context: 'Mock API for the canvas customiser at Javra.' },
  { skill: 'LangGraph', icon: 'siLanggraph', context: 'Voice and text onboarding at Foundermatcha.' },
  { skill: 'Claude Code', icon: 'siClaudecode', context: 'Used throughout delivery at Foundermatcha.' },
  { skill: 'GitHub Copilot', icon: 'siGithubcopilot' },
  { skill: 'PostgreSQL', icon: 'siPostgresql', context: 'Queries to trace data bugs at Viveka Health.' },
  { skill: 'Firebase', icon: 'siFirebase', context: 'Backend infrastructure at Foundermatcha.' },
  { skill: 'Docker', icon: 'siDocker', context: 'Local stack for the canvas customiser at Javra.' },
  { skill: 'Railway', icon: 'siRailway' },
  { skill: 'pandas', icon: 'siPandas', context: 'Data processing in the research app.' },
  { skill: 'scikit-learn', icon: 'siScikitlearn', context: 'Housing and flight price studies.' },
  { skill: 'GitHub Actions', icon: 'siGithubactions' },
  { skill: 'GitLab CI', icon: 'siGitlab', context: 'Frontend pipeline owned at Viveka Health.' },
  { skill: 'Jest', icon: 'siJest', context: 'Test coverage at Viveka Health.' },
  { skill: 'Vitest', icon: 'siVitest' },
  { skill: 'pytest', icon: 'siPytest' },
  { skill: 'RevenueCat', icon: 'siRevenuecat', context: 'App store subscriptions at Foundermatcha.' },
  { skill: 'Figma', icon: 'siFigma' },
]
