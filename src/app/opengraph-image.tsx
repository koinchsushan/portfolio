import { identity } from '@/content'
import { OG_SIZE, ogCard } from '@/lib/ogCard'

export const alt = `${identity.name}, ${identity.title}. ${identity.tagline}`
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return ogCard({
    tone: 'studio',
    lines: [
      { text: 'I make complex', width: 70, size: 92 },
      { text: 'systems', width: 119, size: 92 },
      { text: 'legible.', width: 150, size: 92 },
    ],
    caption: `${identity.name}, ${identity.title}`,
    still: { file: 'hero.png', width: 520, height: 559, right: 28, bottom: 34 },
  })
}
