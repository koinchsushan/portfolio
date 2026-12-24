import type { ReactNode } from 'react'
import { caseStudies } from '@/content'
import { QuoteMachine } from '@/components/scenes/quote/QuoteMachine'
import { TrainYard } from '@/components/scenes/train/TrainYard'
import { VoiceGate } from '@/components/scenes/voice/VoiceGate'
import { ProjectRoom } from './ProjectRoom'

const SCENES: Record<string, ReactNode> = {
  foundermatcha: <VoiceGate />,
  'viveka-health': <TrainYard />,
  proponent: <QuoteMachine />,
}

/** The three commercial projects, each in its own room. */
export function Work() {
  return (
    <section id="work" aria-labelledby="work-heading">
      <h2 id="work-heading" className="mx-auto max-w-[1400px] px-6 pb-20 pt-16 font-display text-40 sm:text-64">
        Selected work
      </h2>
      {caseStudies.map(({ slug, client, role, dates, room }) => (
        <ProjectRoom
          key={slug}
          slug={slug}
          title={client}
          role={role}
          dates={dates}
          {...room}
          link={{ href: `/work/${slug}`, label: 'How it was built' }}
        >
          {SCENES[slug]}
        </ProjectRoom>
      ))}
    </section>
  )
}
