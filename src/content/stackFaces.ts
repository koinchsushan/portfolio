/**
 * Face assignments for the interactive stack object (Task G). Separate from
 * the `content` barrel on purpose: this file is imported only from inside
 * the lazily-loaded 3D component (`components/three/StackObject.tsx`) and
 * the static-tier SVG, never from `@/content`, so nothing here can leak into
 * the eagerly-rendered page bundle.
 *
 * Every `context` line is a paraphrase of prose or a `stack`/`context` field
 * that already exists in `src/content/caseStudies.ts` or `src/content/roles.ts`
 * , see task-G-report.md for the exact source sentence behind each one. No
 * fact here goes beyond what those files state, and entries with no genuine
 * supporting sentence carry no `context` at all: the face then shows the bare
 * name, per the brief ("do not invent usage").
 *
 * `icon` is a named export key from the `simple-icons` package (e.g.
 * `'siReact'`), resolved to real brand path data only inside the 3D
 * component. Entries with no Simple Icons entry (`icon` omitted) render as a
 * text wordmark instead, never a hand-drawn approximation of a mark that
 * does not exist.
 *
 * `skill` must match an entry string in `src/content/skills.ts` verbatim ,
 * a test asserts every face name resolves there, so this list can never
 * drift into inventing a technology the CV does not list.
 */
export interface StackFace {
  /** Verbatim entry from `skillGroups` in `src/content/skills.ts`. */
  skill: string
  /** Display name on the face when it differs from `skill` (e.g. the
   * underlying product behind a compound skill entry like "Figma-to-code"). */
  label?: string
  /** `simple-icons` named export, e.g. `'siReact'`. Omit for a wordmark face. */
  icon?: string
  /** One line of real context, or omitted where none is supported. */
  context?: string
}

export const stackFaces: StackFace[] = [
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
