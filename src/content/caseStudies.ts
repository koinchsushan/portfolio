import type { CaseStudy } from './types'

// Facts come from the CV dated 18 December 2026, except Foundermatcha's user
// count: foundermatcha.com showed 3,692 on 2026-12-24, so the owner chose 3,600+
// here over the CV's ~4,000. Where an earlier CV carries
// an achievement the new one leaves out, it appears here and nowhere else.
// The internal quotation product name is never written, only "a machine
// learning quotation system", per the original spec's confidentiality rule.
export const caseStudies: CaseStudy[] = [
  {
    slug: 'foundermatcha',
    index: '01',
    client: 'Foundermatcha',
    employer: 'Foundermatcha',
    role: 'Software Engineer',
    dates: 'Jun 2026 - Current',
    stack: ['TypeScript', 'React', 'Flutter', 'Python/Flask', 'LangGraph', 'Firebase'],
    situation: [
      'Foundermatcha is an early-stage AI matching platform on iOS, Android and web, with more than 3,600 users.',
      'The business depends on conversations staying on the platform, and on new people seeing its value before they lose interest.',
    ],
    constraint:
      'Four engineers cover the mobile app, web, admin panel and AI backend, and features go from written proposal to production on weekly cycles.',
    decision: [
      'I designed and own the trust and safety system, built from scratch, that keeps conversations on the platform across text, media and calls. No false positives have been reported since launch.',
      'I built voice and text onboarding on LangGraph and the OpenAI Realtime API, with a guest experience that comes before sign-up. I write the assistants\' prompts and test them against sample conversations, so hallucinations are caught before release.',
    ],
    outcomes: [
      { value: '3,600+', label: 'users on the live product' },
      { value: '2×', label: 'connections made, after I designed the networking layer' },
      { value: '4 → 1', label: 'chat systems merged into one shared layer' },
    ],
    also: [
      'Co-built subscriptions across the App Store, Google Play and web checkout, with safeguards against duplicate billing.',
      'Replaced a third-party email marketing tool with an in-house newsletter platform.',
      'Replaced email-only support with in-app chat and an admin help desk.',
      'Built call scheduling across app, web and backend.',
      'Added stricter data-access rules, a staging environment that deploys like production, and mandatory app updates.',
    ],
    links: [
      { label: 'foundermatcha.com', href: 'https://foundermatcha.com/' },
      { label: 'App Store', href: 'https://apps.apple.com/gb/app/foundermatcha/id6502861320' },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.foundermatcha.fm' },
    ],
    room: {
      tone: 'matcha',
      sentence:
        'I build AI onboarding, trust and safety, and billing for a founder-matching app, as one of four engineers.',
      figure: { value: '3,600+', label: 'users' },
    },
  },
  {
    slug: 'viveka-health',
    index: '02',
    client: 'Viveka Health',
    employer: 'Viveka Services',
    role: 'Frontend Engineer',
    dates: 'Jul 2024 - Mar 2025',
    stack: ['TypeScript', 'React', 'Single-SPA', 'Redux', 'PostgreSQL'],
    situation: [
      'Viveka Health is a US healthcare benefits platform serving more than 450,000 users, covering a mobile app, eligibility, claims and payments, remittance and fraud.',
      'Every squad shipped through one coordinated release train, and people refreshed the page by hand to see whether a file had finished processing.',
    ],
    constraint: 'One shared release train meant a change in any product area had to wait for all the others.',
    decision: [
      'I shipped micro-frontend modules with Single-SPA, so each squad could deploy on its own.',
      'Eligibility files now report their status live over WebSockets, with reconnect and fallback handling. I agreed API contracts, filtering and pagination with backend engineers, and wrote PostgreSQL queries to track data bugs to their source.',
    ],
    outcomes: [
      { value: '450,000+', label: 'users on the platform' },
      { value: '~30%', label: 'smaller bundle, with better Core Web Vitals on the busiest workflows' },
      { value: '5', label: 'product areas able to deploy independently' },
    ],
    also: [
      'Designed and built the shared React component library to WCAG 2.1 AA, used by two to three squads.',
      'Owned the frontend GitLab CI pipeline, so every merge to main was ready to release.',
      'Rebuilt global and async state so stale records stopped reaching users.',
    ],
    links: [{ label: 'vivekahealth.com', href: 'https://www.vivekahealth.com/' }],
    room: {
      tone: 'teal',
      sentence: 'I helped replace one shared release train with modules each squad could ship on its own.',
      figure: { value: '450,000+', label: 'users' },
    },
  },
  {
    slug: 'proponent',
    index: '03',
    client: 'Proponent',
    employer: 'Javra Software',
    role: 'Frontend Engineer',
    dates: 'Mar 2022 - Jun 2024',
    stack: ['React', 'TypeScript', 'Canvas', 'Node.js', 'Docker', 'Azure'],
    situation: [
      'Proponent is an aerospace parts distributor. Its operations team turned more than 10,000 emails a day into quotes by hand.',
      'At Javra Software, its engineering partner, I joined as an intern and became a frontend developer on the system built to replace that work.',
    ],
    constraint: 'The emails were free text, so nothing could be quoted until the details inside had become reliable fields.',
    decision: [
      'I built the React and TypeScript frontend for a machine learning quotation system that extracts structured data from those emails, replacing a manual process that would otherwise have needed more staff.',
      'I designed interactive dashboards with client stakeholders, and embedded React components into live jQuery and .NET MVC systems, so older software could be modernised without a rewrite.',
    ],
    outcomes: [
      { value: '10,000+', label: 'emails processed a day' },
      { value: '20-30%', label: 'less build time per feature, through a shared component library' },
    ],
    also: [
      'Built a canvas logo customiser for an e-commerce client, with upload, drag, resize, rotate and live product preview.',
      'Developed against a mock API and a docker-compose stack before the backend was ready, then deployed the frontend to Azure.',
      'Maintained an Ant Design component library used across client products by a team of four to six.',
    ],
    links: [
      { label: 'proponent.com', href: 'https://www.proponent.com/' },
      { label: 'javra.com', href: 'https://javra.com/' },
    ],
    room: {
      tone: 'night',
      sentence: 'I built the interface for a machine-learning system that turns emails into structured quotes.',
      figure: { value: '10,000+', label: 'emails a day' },
    },
  },
]

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((cs) => cs.slug === slug)
}
