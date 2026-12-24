import { identity } from '@/content'
import { OG_SIZE, ogCard } from '@/lib/ogCard'

export const alt = `Research by ${identity.name}`
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return ogCard({
    tone: 'green',
    lines: [{ text: 'Research', width: 135, size: 124 }],
    caption: identity.name,
    still: { file: 'puzzle.png', width: 860, height: 430, right: 0, bottom: 10 },
  })
}
