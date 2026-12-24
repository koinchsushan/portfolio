import type { RoomTone } from './types'

export type NavTone = RoomTone | 'paper' | 'coral'

export interface Destination {
  href: string
  label: string
  tone: NavTone
  /** The piece that pops out, in `public/nav`, at its natural size. */
  piece: { src: string; width: number; height: number }
  /** A document rather than a place on the site, so it opens in its own tab. */
  newTab?: boolean
}

export const destinations: Destination[] = [
  { href: '/', label: 'Home', tone: 'paper', piece: { src: '/nav/home.webp', width: 196, height: 166 } },
  { href: '/#work', label: 'Work', tone: 'matcha', piece: { src: '/nav/work.webp', width: 292, height: 154 } },
  { href: '/research', label: 'Research', tone: 'blue', piece: { src: '/nav/research.webp', width: 142, height: 178 } },
  { href: '/#skills', label: 'Skills', tone: 'coral', piece: { src: '/nav/skills.webp', width: 138, height: 138 } },
  { href: '/#journey', label: 'Journey', tone: 'yellow', piece: { src: '/nav/journey.webp', width: 200, height: 200 } },
  { href: '/#contact', label: 'Contact', tone: 'teal', piece: { src: '/nav/contact.webp', width: 238, height: 168 } },
  { href: '/resume', label: 'CV', tone: 'night', piece: { src: '/nav/cv.webp', width: 166, height: 200 }, newTab: true },
]
