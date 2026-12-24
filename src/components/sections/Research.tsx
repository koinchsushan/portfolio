import { research, roles } from '@/content'
import { DraftNote } from '@/components/primitives/DraftNote'
import { ExternalLink } from '@/components/primitives/ExternalLink'
import { CardTable } from '@/components/scenes/puzzle/CardTable'
import { ProjectRoom } from './ProjectRoom'

/** The card study gets a room of its own; the two solo studies follow it. */
export function Research() {
  const [flagship, ...rest] = research
  const role = roles.find((r) => r.org === 'London Metropolitan University')

  return (
    <section id="research" aria-labelledby="research-heading">
      <h2 id="research-heading" className="sr-only">
        Research
      </h2>
      <ProjectRoom
        slug="research"
        tone="green"
        title="Card puzzle"
        sentence={flagship.summary ?? flagship.blurb}
        role={role?.title ?? ''}
        dates={role?.dates ?? ''}
        figure={{ value: '845', label: 'trials, 228 participants' }}
        link={{ href: '/research', label: 'Read about the research' }}
      >
        <CardTable />
      </ProjectRoom>

      <ul className="relative mx-auto grid max-w-[1400px] grid-cols-1 gap-x-12 gap-y-14 px-6 py-20 md:grid-cols-2 sm:py-28">
        {rest.map((item) => {
          const summary = <p className="mt-4 max-w-[46ch] text-18 leading-relaxed text-label">{item.summary ?? item.blurb}</p>
          return (
            <li key={item.repo}>
              <h3 className="font-subhead text-28 leading-tight text-bone">{item.title}</h3>
              {item.draft ? <DraftNote>{summary}</DraftNote> : summary}
              <p className="mt-5">
                <ExternalLink href={`https://${item.repo}`} className="text-16 text-label">
                  View repository
                </ExternalLink>
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
