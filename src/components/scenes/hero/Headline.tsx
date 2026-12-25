'use client'

import { useEffect, useRef, type CSSProperties } from 'react'

/** Width-axis value that brings each line flush at the shared type size. */
const LINES: { text: string; fit: number }[] = [
  { text: 'I make complex', fit: 70.5 },
  { text: 'systems', fit: 119 },
  { text: 'legible.', fit: 150 },
]

const REACH = 170

/**
 * The claim, set so the letterforms act it out: the complex line is squeezed
 * into the same width that "legible." fills on its own. Letters near a mouse
 * open up while the rest of their line gives way, so lines stay flush.
 */
export function Headline({ id, text }: { id: string; text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const node = ref.current
    const section = node?.closest('section')
    if (!node || !section) return
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return

    const lines = [...node.querySelectorAll<HTMLElement>('.hero-line')].map((line, i) => ({
      letters: [...line.children] as HTMLElement[],
      fit: LINES[i].fit,
    }))
    let frame = 0
    let point: { x: number; y: number } | null = null
    const paint = () => {
      frame = 0
      for (const { letters, fit } of lines) {
        const pulls = letters.map((letter) => {
          if (!point) return 0
          const r = letter.getBoundingClientRect()
          const d = Math.hypot(point.x - (r.left + r.width / 2), point.y - (r.top + r.height / 2))
          return Math.max(0, 1 - d / REACH) ** 2
        })
        const mean = pulls.reduce((sum, p) => sum + p, 0) / pulls.length
        letters.forEach((letter, i) => {
          if (mean === 0) letter.style.removeProperty('--letter')
          else letter.style.setProperty('--letter', String(Math.min(150, Math.max(50, fit + (pulls[i] - mean) * 90))))
        })
      }
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const onMove = (event: PointerEvent) => {
      point = { x: event.clientX, y: event.clientY }
      queue()
    }
    const onLeave = () => {
      point = null
      queue()
    }
    section.addEventListener('pointermove', onMove)
    section.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      section.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <h1 ref={ref} id={id} className="hero-headline font-display text-bone">
      <span className="sr-only">{text}</span>
      {LINES.map(({ text: line, fit }) => (
        <span key={line} aria-hidden className="hero-line" style={{ '--fit': fit } as CSSProperties}>
          {[...line].map((letter, i) => (
            <span key={i}>{letter}</span>
          ))}
        </span>
      ))}
    </h1>
  )
}
