import type { RoomTone } from './types'

/**
 * The timeline, in the order things began. Dates and facts match `roles.ts`
 * and `education.ts`; a test holds them together.
 */
export interface JourneyStop {
  year: string
  place: string
  dates: string
  line: string
  tone: RoomTone | 'paper' | 'coral'
}

export const journey: JourneyStop[] = [
  {
    year: '2018',
    place: 'Tribhuvan University',
    dates: '2018 - 2023',
    line: 'BSc in Computer Science and Information Technology, in Nepal.',
    tone: 'paper',
  },
  {
    year: '2022',
    place: 'Javra Software',
    dates: 'Mar 2022 - Jun 2024',
    line: 'Joined as an intern, left as a frontend developer on an aerospace quotation system.',
    tone: 'night',
  },
  {
    year: '2024',
    place: 'Viveka Services',
    dates: 'Jul 2024 - Mar 2025',
    line: 'Micro-frontends for a US healthcare platform with 450,000+ users.',
    tone: 'teal',
  },
  {
    year: '2025',
    place: 'London Met, MSc',
    dates: 'May 2025 - Jun 2026',
    line: 'Moved to London. MSc in Data Analytics, with Distinction.',
    tone: 'coral',
  },
  {
    year: '2025',
    place: 'London Met, research',
    dates: 'Sep 2025 - Sep 2026',
    line: 'Led the engineering on a psychology study with the University of Sussex.',
    tone: 'blue',
  },
  {
    year: '2026',
    place: 'Foundermatcha',
    dates: 'Jun 2026 - Current',
    line: 'Software engineer across the app, web, AI backend and billing.',
    tone: 'matcha',
  },
]
