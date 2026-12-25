'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { CapabilityTier } from '@/lib/useCapability'

const DELAY_MS = 1400

/**
 * Plays a scene's short demonstration once, when it is properly in view and
 * the visitor has not used it. Returns a ref for the box to watch, a function to
 * call on any real use, which cancels the demonstration for good, and whether
 * that has happened yet.
 */
export function useDemo(tier: CapabilityTier, demo: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  const used = useRef(false)
  const [touched, setTouched] = useState(false)
  const latest = useRef(demo)
  useEffect(() => {
    latest.current = demo
  })
  const markUsed = useCallback(() => {
    used.current = true
    setTouched(true)
  }, [])

  useEffect(() => {
    const node = ref.current
    if (!node || tier === 'static' || typeof IntersectionObserver === 'undefined') return
    let timer = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer)
        if (!entry.isIntersecting || used.current) return
        timer = window.setTimeout(() => {
          if (used.current) return
          used.current = true
          latest.current()
        }, DELAY_MS)
      },
      { threshold: 0.6 },
    )
    observer.observe(node)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [tier])

  return [ref, markUsed, touched] as const
}
