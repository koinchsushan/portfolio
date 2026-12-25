import { describe, it, expect } from 'vitest'
import { initialQuoteState, isThrownIn, quoteReducer, type QuoteState } from '@/lib/scenes/quoteMachine'
import { FOOTPRINT, heroRows, knollLayout } from '@/lib/scenes/knoll'
import { sampleEmails } from '@/content/sampleEmails'

describe('quote machine', () => {
  const advance = (state: QuoteState) => quoteReducer(state, { type: 'advance' })

  it('runs one email through to done', () => {
    let state = quoteReducer(initialQuoteState, { type: 'feed', email: 1 })
    const seen = [state.phase]
    for (let i = 0; i < 4; i += 1) {
      state = advance(state)
      seen.push(state.phase)
    }
    expect(seen).toEqual(['feeding', 'reading', 'filling', 'done', 'done'])
    expect(state.email).toBe(1)
  })

  it('ignores a second email while busy, and accepts one once done', () => {
    const busy = quoteReducer(initialQuoteState, { type: 'feed', email: 0 })
    expect(quoteReducer(busy, { type: 'feed', email: 2 })).toBe(busy)
    const done = quoteReducer(busy, { type: 'finish' })
    expect(quoteReducer(done, { type: 'feed', email: 2 })).toEqual({ phase: 'feeding', email: 2 })
  })

  it('does not move before the first email', () => {
    expect(advance(initialQuoteState).phase).toBe('idle')
    expect(quoteReducer(initialQuoteState, { type: 'finish' })).toBe(initialQuoteState)
  })
})

describe('throwing', () => {
  const hopper = { x: 0, y: 2 }
  it('accepts a drop on the hopper and a throw towards it, even a hard one', () => {
    expect(isThrownIn({ x: 0.2, y: 2, vx: 0, vy: 0 }, hopper, 1.2)).toBe(true)
    expect(isThrownIn({ x: -4, y: 0, vx: 16, vy: 8 }, hopper, 1.2)).toBe(true)
    expect(isThrownIn({ x: -4, y: 0, vx: 60, vy: 30 }, hopper, 1.2)).toBe(true)
  })
  it('rejects a throw away from it, or a sheet simply let go', () => {
    expect(isThrownIn({ x: -4, y: 0, vx: -16, vy: 0 }, hopper, 1.2)).toBe(false)
    expect(isThrownIn({ x: -4, y: 0, vx: 0, vy: 0 }, hopper, 1.2)).toBe(false)
  })
})

describe('knolled layout', () => {
  it.each([{ rows: heroRows(1440, false) }, { rows: heroRows(800, false) }])('never overlaps two pieces', ({ rows }) => {
    const slots = knollLayout(rows, 8.6)
    slots.forEach((a, i) =>
      slots.slice(i + 1).forEach((b) => {
        const clearX = Math.abs(a.x - b.x) - (FOOTPRINT[a.kind][0] + FOOTPRINT[b.kind][0]) / 2
        const clearY = Math.abs(a.y - b.y) - (FOOTPRINT[a.kind][1] + FOOTPRINT[b.kind][1]) / 2
        expect(Math.max(clearX, clearY)).toBeGreaterThan(0.05)
      }),
    )
  })
})

describe('sample emails', () => {
  it('only lifts out details the email actually contains', () => {
    for (const { body, fields } of sampleEmails) {
      for (const value of Object.values(fields)) expect(body).toContain(value)
    }
  })
})
