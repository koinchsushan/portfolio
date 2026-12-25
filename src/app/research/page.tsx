import type { Metadata } from 'next'
import type { CSSProperties, ReactNode } from 'react'
import { research, type RoomTone } from '@/content'
import { DraftNote } from '@/components/primitives/DraftNote'
import { ExternalLink } from '@/components/primitives/ExternalLink'
import { CostChart } from '@/components/research/CostChart'
import { HousingChart } from '@/components/research/HousingChart'
import { CardTable } from '@/components/scenes/puzzle/CardTable'

const description = `Three research projects: ${research.map((item) => item.title).join(', ')}.`

export const metadata: Metadata = {
  title: 'Research',
  description,
  alternates: { canonical: '/research' },
  openGraph: { type: 'website', url: '/research', title: 'Research', description },
  twitter: { card: 'summary_large_image', title: 'Research', description },
}

/** In the order `research` lists them: each study's colour, and its exhibit. */
const EXHIBITS: { tone: RoomTone; exhibit: ReactNode }[] = [
  { tone: 'blue', exhibit: <CardTable /> },
  { tone: 'yellow', exhibit: <HousingChart /> },
  { tone: 'green', exhibit: <CostChart /> },
]

export default function ResearchPage() {
  return (
    <>
      <div className="room-inner mx-auto max-w-[1400px] px-6 pb-20 pt-16 sm:pt-24">
        <h1 className="room-title" style={{ '--letters': 13 } as CSSProperties}>
          Research
        </h1>
        <p className="mt-6 max-w-[44ch] text-22 leading-snug">
          Three studies, each with something to try. Every chart uses real figures.
        </p>
      </div>
      {research.map((item, i) => {
        const { tone, exhibit } = EXHIBITS[i]
        const id = `study-${i + 1}`
        const blurb = <p className="mt-6 text-18 leading-relaxed">{item.blurb}</p>
        return (
          <article
            key={item.repo}
            aria-labelledby={id}
            data-tone={tone}
            className={`room-${tone} relative -mt-10 rounded-t-[2.5rem] pb-28 pt-16 last:mb-0 sm:pt-24`}
          >
            <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-14 gap-y-10 px-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 id={id} className="font-display text-[min(7.6vw,2.5rem)] leading-[1.02] text-balance sm:text-64">
                  {item.title}
                </h2>
                {item.draft ? <DraftNote>{blurb}</DraftNote> : blurb}
                <p className="mt-6 text-16 leading-relaxed">Built with {item.stack?.join(', ')}.</p>
                <p className="mt-6 text-16">
                  <ExternalLink href={`https://${item.repo}`}>View repository</ExternalLink>
                </p>
              </div>
              <div className="min-w-0 lg:col-span-7">{exhibit}</div>
            </div>
          </article>
        )
      })}
    </>
  )
}
