'use client'

import { useState } from 'react'
import { journey } from '@/content/journey'

/**
 * Six strips in order, oldest to newest. One is always open; pointing at,
 * focusing or tapping another opens that one instead. The place and year stay
 * readable on every strip, so nothing essential waits for a hover.
 */
export function Timeline() {
  const [open, setOpen] = useState(journey.length - 1)

  return (
    <ol aria-label="Timeline, oldest first" className="timeline">
      {journey.map((stop, i) => (
        <li key={`${stop.place}${stop.dates}`} data-open={open === i} className={`timeline-strip tone-${stop.tone}`}>
          <button
            type="button"
            aria-expanded={open === i}
            onClick={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(i)}
          >
            <span className="timeline-year">{stop.year}</span>
            <span className="timeline-place">{stop.place}</span>
            <span className="timeline-detail" aria-hidden={open !== i}>
              <span className="block font-bold">{stop.dates}</span>
              <span className="mt-2 block">{stop.line}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}
