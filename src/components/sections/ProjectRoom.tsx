import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import type { Metric, RoomTone } from '@/content'

/** One project, one colour. The facts are page text; the scene is the proof. */
export function ProjectRoom({
  slug,
  tone,
  title,
  sentence,
  role,
  dates,
  figure,
  link,
  children,
}: {
  slug: string
  tone: RoomTone
  title: string
  sentence: string
  role: string
  dates: string
  figure: Metric
  link: { href: string; label: string }
  children: ReactNode
}) {
  const id = `room-${slug}`
  return (
    <article aria-labelledby={id} data-tone={tone} className={`room-${tone} relative -mt-10 overflow-hidden rounded-t-[2.5rem] pb-24 pt-16 sm:pt-24`}>
      <div className="room-inner mx-auto max-w-[1400px] px-6">
        <h3 id={id} className="room-title" style={{ '--letters': title.length } as CSSProperties}>
          {title}
        </h3>
        <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="max-w-[30ch] text-22 leading-snug sm:text-28">{sentence}</p>
            <p className="mt-8 text-16 leading-relaxed">
              {role}
              <br />
              {dates}
            </p>
            <p className="mt-8 flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-64 leading-none">{figure.value}</span>
              <span className="text-18">{figure.label}</span>
            </p>
            <p className="mt-8">
              <Link href={link.href} aria-label={`${link.label}: ${title}`} className="stretch-link stretch-button press inline-grid text-16" data-label={link.label}>
                <span>{link.label}</span>
              </Link>
            </p>
          </div>
          <div className="min-w-0 lg:col-span-8">{children}</div>
        </div>
      </div>
    </article>
  )
}
