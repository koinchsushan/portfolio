'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useReducer, useRef } from 'react'
import { sampleEmails } from '@/content/sampleEmails'
import { useCapability, type CapabilityTier } from '@/lib/useCapability'
import { initialQuoteState, isBusy, PHASE_MS, quoteReducer } from '@/lib/scenes/quoteMachine'
import { SceneStage } from '../SceneStage'

const QuoteScene = dynamic(() => import('./QuoteScene').then((m) => m.QuoteScene), { ssr: false })

/** What a visitor can do here depends on the device. */
const HINT: Record<CapabilityTier, string> = {
  full: 'Throw an email into the machine, or press a button.',
  lite: 'Tap an email, or press a button.',
  static: 'Press a button to turn an email into a quote.',
}

/** How long the scene waits, in view and untouched, before showing itself. */
const DEMO_DELAY_MS = 1400

/**
 * The Proponent scene and its ordinary controls. The buttons and the result
 * line work on their own; the 3D machine is the same state, acted out.
 */
export function QuoteMachine() {
  const { tier } = useCapability()
  const [state, dispatch] = useReducer(quoteReducer, initialQuoteState)
  const touched = useRef(false)
  const wrapper = useRef<HTMLDivElement>(null)
  const { phase } = state

  const feed = useCallback((email: number) => {
    touched.current = true
    dispatch({ type: 'feed', email })
  }, [])

  // Timers, not frames, move the phases on, so a visitor who scrolls away
  // mid-quote comes back to a finished one.
  useEffect(() => {
    if (!isBusy(phase)) return
    if (tier === 'static') {
      dispatch({ type: 'finish' })
      return
    }
    const timer = window.setTimeout(() => dispatch({ type: 'advance' }), PHASE_MS[phase])
    return () => window.clearTimeout(timer)
  }, [phase, tier])

  useEffect(() => {
    const node = wrapper.current
    if (!node || tier === 'static' || typeof IntersectionObserver === 'undefined') return
    let timer = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer)
        if (!entry.isIntersecting || touched.current) return
        timer = window.setTimeout(() => !touched.current && feed(0), DEMO_DELAY_MS)
      },
      { threshold: 0.6 },
    )
    observer.observe(node)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [tier, feed])

  const busy = isBusy(phase)
  const email = state.email === null ? null : sampleEmails[state.email]

  return (
    <div>
      {/* The scene has headroom above its props, so on wide screens it can
          rise beside the end of the room title. */}
      <div ref={wrapper} className="lg:-mt-16">
        <SceneStage
          poster={{ src: '/scenes/quote.webp', width: 1600, height: 900 }}
          className="relative aspect-[4/5] w-full sm:aspect-[16/9]"
        >
          {(context) => <QuoteScene {...context} state={state} onFeed={feed} />}
        </SceneStage>
      </div>

      <div role="group" aria-label="Turn an email into a quote" className="mt-2 flex flex-wrap gap-3">
        {sampleEmails.map((item, i) => (
          <button
            key={item.subject}
            type="button"
            // Not `disabled`: that would drop keyboard focus mid-quote.
            aria-disabled={busy}
            onClick={() => feed(i)}
            className="stretch-link stretch-button is-quiet press inline-grid cursor-pointer text-16"
            data-label={`Feed in "${item.subject}"`}
          >
            <span>{`Feed in "${item.subject}"`}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" data-testid="quote-result" className="mt-4 min-h-[3.2em] max-w-[60ch] text-16 leading-relaxed">
        {phase === 'done' && email
          ? `Quote ready: part ${email.fields.part}, quantity ${email.fields.quantity}, needed by ${email.fields.needed}.`
          : busy
            ? 'Reading the email.'
            : `${HINT[tier]} The emails are made up.`}
      </p>
    </div>
  )
}
