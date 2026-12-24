import { caseStudies } from '@/content'
import { Diagram } from '@/components/graphics/Diagram'
import { QuoteMachine } from '@/components/scenes/quote/QuoteMachine'
import { ProjectRoom } from './ProjectRoom'

/** The three commercial projects, each in its own room. */
export function Work() {
  return (
    <section id="work" aria-labelledby="work-heading">
      <h2 id="work-heading" className="mx-auto max-w-[1400px] px-6 pb-20 pt-16 font-display text-40 sm:text-64">
        Selected work
      </h2>
      {caseStudies.map((study) => (
        <ProjectRoom key={study.slug} study={study}>
          {study.slug === 'proponent' ? (
            <QuoteMachine />
          ) : (
            // Holds the earlier drawing until this room's own scene is built.
            <div className="on-paper rounded-[1.75rem] p-6 sm:p-10">
              <Diagram id={study.diagram} className="w-full" />
            </div>
          )}
        </ProjectRoom>
      ))}
    </section>
  )
}
