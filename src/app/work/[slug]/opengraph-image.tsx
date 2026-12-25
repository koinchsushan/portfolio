import { caseStudies, getCaseStudy, identity } from '@/content'
import { OG_SIZE, ogCard } from '@/lib/ogCard'

export const alt = 'Case study'
export const size = OG_SIZE
export const contentType = 'image/png'

export function generateStaticParams() {
  return caseStudies.map((cs) => ({ slug: cs.slug }))
}

const STILL: Record<string, { file: string; height: number }> = {
  foundermatcha: { file: 'voice.png', height: 390 },
  'viveka-health': { file: 'train.png', height: 390 },
  proponent: { file: 'quote.png', height: 439 },
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const study = getCaseStudy(slug) ?? caseStudies[0]
  return ogCard({
    tone: study.room.tone,
    lines: [{ text: study.client, width: 135, size: Math.min(120, 1080 / (study.client.length * 1.02)) }],
    caption: `${identity.name}, ${study.role}`,
    still: { ...STILL[study.slug], width: 780, right: 40, bottom: 20 },
  })
}
