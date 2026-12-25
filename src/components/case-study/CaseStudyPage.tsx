import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import type { CaseStudy } from '@/content'
import { ExternalLink } from '@/components/primitives/ExternalLink'
import { projectScenes } from '@/components/scenes/projectScenes'

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid grid-cols-1 gap-x-14 gap-y-5 lg:grid-cols-12">
      <h2 id={id} className="font-display text-28 leading-tight sm:text-40 lg:col-span-4">
        {title}
      </h2>
      <div className="flex max-w-[62ch] flex-col gap-5 text-18 leading-relaxed lg:col-span-8">{children}</div>
    </section>
  )
}

/**
 * A case study: the project's room and its scene first, then the story in
 * three short parts, then everything else that shipped. The foot of the page
 * is the door to the next room, in the next room's colour.
 */
export function CaseStudyPage({ caseStudy, next }: { caseStudy: CaseStudy; next: CaseStudy }) {
  const { room } = caseStudy
  return (
    <>
      <article aria-labelledby="case-study-heading">
        <header data-tone={room.tone} className={`room-${room.tone} -mt-16 rounded-b-[2.5rem] pb-16 pt-32 sm:pt-36`}>
          <div className="room-inner mx-auto max-w-[1400px] px-6">
            <h1
              id="case-study-heading"
              className="room-title"
              style={{ '--letters': caseStudy.client.length } as CSSProperties}
            >
              {caseStudy.client}
            </h1>
            <div className="mt-8 grid grid-cols-1 gap-x-14 gap-y-6 lg:grid-cols-12">
              <p className="max-w-[34ch] text-22 leading-snug sm:text-28 lg:col-span-7">{room.sentence}</p>
              <p className="text-16 leading-relaxed lg:col-span-5">
                {caseStudy.role}
                {caseStudy.employer !== caseStudy.client && ` at ${caseStudy.employer}`}
                <br />
                {caseStudy.dates}
                <br />
                Built with {caseStudy.stack.join(', ')}
              </p>
            </div>
            <div className="mx-auto mt-10 max-w-[980px] lg:pt-16">{projectScenes[caseStudy.slug]}</div>
          </div>
        </header>

        <div className="mx-auto flex max-w-[1400px] flex-col gap-20 px-6 py-20 sm:gap-28 sm:py-28">
          <Part id="problem" title="The problem">
            {caseStudy.situation.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p data-testid="constraint" className="font-bold">
              {caseStudy.constraint}
            </p>
          </Part>

          <Part id="decision" title="What I built">
            {caseStudy.decision.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Part>

          <Part id="result" title="What changed">
            <dl className="flex flex-col gap-x-14 gap-y-8 sm:flex-row sm:flex-wrap">
              {caseStudy.outcomes.map((metric) => (
                <div key={metric.value} data-testid="outcome-metric" className="max-w-[26ch]">
                  <dt className="font-display text-64 leading-none">{metric.value}</dt>
                  <dd className="mt-2">{metric.label}</dd>
                </div>
              ))}
            </dl>
          </Part>

          <Part id="also" title="Also shipped">
            <ul className="flex list-disc flex-col gap-3 pl-5">
              {caseStudy.also.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <ul aria-label="Related links" className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
              {caseStudy.links.map((link) => (
                <li key={link.href}>
                  <ExternalLink href={link.href}>{link.label}</ExternalLink>
                </li>
              ))}
            </ul>
          </Part>
        </div>
      </article>

      <nav aria-label="Next project" data-tone={next.room.tone} className={`room-${next.room.tone} rounded-t-[2.5rem]`}>
        <Link href={`/work/${next.slug}`} className="next-room room-inner mx-auto block max-w-[1400px] px-6 py-16 sm:py-24">
          <span className="text-22">Next project</span>
          <span className="room-title mt-4 block" style={{ '--letters': next.client.length } as CSSProperties}>
            {next.client}
          </span>
        </Link>
      </nav>
    </>
  )
}
