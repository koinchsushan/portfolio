'use client'

import { useRef, type PointerEvent, type ReactNode } from 'react'

const MAX_DEGREES = 9

/** Leans its contents towards a mouse, like a print held in the hand. */
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  const onMove = (event: PointerEvent) => {
    const node = ref.current
    if (!node || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    node.style.setProperty('--tilt-x', `${-y * MAX_DEGREES}deg`)
    node.style.setProperty('--tilt-y', `${x * MAX_DEGREES}deg`)
  }
  const onLeave = () => {
    ref.current?.style.removeProperty('--tilt-x')
    ref.current?.style.removeProperty('--tilt-y')
  }

  return (
    <div className={`tilt-stage ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={ref} className="tilt">
        {children}
      </div>
    </div>
  )
}
