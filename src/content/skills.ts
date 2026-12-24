import type { SkillGroup } from './types'

// Transcribed verbatim from the CV's Skills section. These are facts about a
// real person's experience , do not add, remove, or "modernise" an entry.
export const skillGroups: SkillGroup[] = [
  {
    label: 'Languages',
    skills: ['TypeScript', 'JavaScript (ES6+)', 'Python', 'SQL', 'Dart', 'HTML5', 'CSS3'],
  },
  {
    label: 'Frontend & Mobile',
    skills: ['React', 'Next.js', 'Redux', 'Vite', 'Flutter', 'Angular', 'Tailwind CSS', 'Material UI', 'Ant Design', 'Chart.js'],
  },
  {
    label: 'Backend & APIs',
    skills: ['Python/Flask', 'Node.js', 'REST API design', 'WebSockets', 'Webhooks', 'Firebase Cloud Functions'],
  },
  {
    label: 'AI & LLM',
    skills: ['LangGraph', 'OpenAI Realtime API', 'Tool/function calling', 'Prompt design', 'LLM output testing', 'Claude Code', 'Codex', 'GitHub Copilot'],
  },
  {
    label: 'Data & Cloud',
    skills: ['PostgreSQL', 'Firestore', 'Firebase', 'Azure', 'Docker', 'Railway', 'pandas', 'scikit-learn'],
  },
  {
    label: 'Delivery & Quality',
    skills: ['GitHub Actions', 'GitLab CI', 'Jest', 'Vitest', 'React Testing Library', 'Playwright', 'pytest', 'TDD', 'A/B testing', 'WCAG 2.1 AA', 'Core Web Vitals'],
  },
  {
    label: 'Product & Integrations',
    skills: ['RevenueCat', 'Revolut', 'Stripe', 'Resend', 'Google Analytics', 'Figma'],
  },
]
