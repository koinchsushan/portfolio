import type { Role } from './types'

// Condensed from the CV dated 18 December 2026, newest first, ordered as they are
// there. The London Metropolitan University research role is listed last,
// as in the CV, even though its dates overlap with Foundermatcha's.
export const roles: Role[] = [
  {
    org: 'Foundermatcha',
    location: 'London, United Kingdom',
    title: 'Software Engineer',
    dates: 'Jun 2026 - Current',
    stack: ['TypeScript', 'React', 'Flutter', 'Python/Flask', 'LangGraph', 'Firebase'],
    context: 'Early-stage AI matching platform on iOS, Android and web, ~4,000 users.',
    bullets: [
      'Owns features end to end across mobile, web, admin panel and AI backend in a team of four, on weekly cycles.',
      'Built the trust and safety system, AI onboarding, and co-built subscriptions.',
    ],
  },
  {
    org: 'Viveka Services',
    location: 'Remote',
    title: 'Frontend Engineer',
    dates: 'Jul 2024 - Mar 2025',
    stack: ['TypeScript', 'React', 'Single-SPA', 'Redux', 'PostgreSQL'],
    context: 'US healthcare client, 450,000+ users.',
    bullets: [
      'Shipped micro-frontend modules, live file status over WebSockets, and a shared accessible component library.',
      'Cut bundle size by about 30% and owned the frontend CI pipeline.',
    ],
  },
  {
    org: 'Javra Software',
    location: 'Remote, Netherlands',
    title: 'Frontend Engineer',
    dates: 'Mar 2022 - Jun 2024',
    stack: ['React', 'TypeScript', 'Canvas', 'Node.js', 'Docker', 'Azure'],
    progression: ['Intern', 'Junior Developer', 'Frontend Developer'],
    context: 'Netherlands aerospace client, Proponent.',
    bullets: [
      'Built the frontend for a quotation system reading 10,000+ emails a day.',
      'Maintained a shared component library that cut build time per feature by 20-30%.',
    ],
  },
  {
    org: 'London Metropolitan University',
    title: 'Lead Developer & Co-Author',
    dates: 'Sep 2025 - Sep 2026',
    stack: ['Python', 'Flask', 'Pandas', 'Chart.js', 'SQLite', 'Render'],
    context: 'Psychology research study with the University of Sussex.',
    bullets: [
      "Combined five researchers' separate analyses into one web app, and wrote about 77% of the code.",
      'Co-authored the resulting paper, now under review.',
    ],
  },
]
