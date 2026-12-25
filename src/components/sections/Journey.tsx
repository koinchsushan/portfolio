import type { CSSProperties } from 'react'
import { Portrait } from '@/components/about/Portrait'
import { bio } from '@/content'
import { Timeline } from './Timeline'

/** Who is behind the work: a face, a short story, and how it got here. */
export function Journey() {
  return (
    <section id="journey" aria-labelledby="journey-heading" className="relative isolate overflow-hidden border-t border-grid">
      <div aria-hidden className="studio-light absolute left-[4%] top-[4%] -z-10 h-[46rem] w-[42rem]" />
      <div className="room-inner mx-auto max-w-[1400px] px-6 py-20 sm:py-28">
        <h2 id="journey-heading" className="room-title" style={{ '--letters': 13 } as CSSProperties}>
          Journey
        </h2>
        <div className="mt-10 grid grid-cols-1 items-end gap-x-14 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Portrait />
          </div>
          <div className="lg:col-span-7">
            <p data-testid="about-pull" className="font-display text-28 leading-[1.12] sm:text-40">
              {bio.pull}
            </p>
            <div className="mt-8 flex max-w-[60ch] flex-col gap-5 text-18 leading-relaxed">
              {bio.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-16">
          <Timeline />
        </div>
      </div>
    </section>
  )
}
