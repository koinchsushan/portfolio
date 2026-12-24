export type QuotePhase = 'idle' | 'feeding' | 'reading' | 'filling' | 'done'

export interface QuoteState {
  phase: QuotePhase
  /** The email being processed, or last processed. Null until the first. */
  email: number | null
}

export type QuoteEvent = { type: 'feed'; email: number } | { type: 'advance' } | { type: 'finish' }

export const initialQuoteState: QuoteState = { phase: 'idle', email: null }

/** How long each working phase lasts. Idle and done wait for the visitor. */
export const PHASE_MS = { feeding: 750, reading: 1100, filling: 1150 } as const

const NEXT: Record<QuotePhase, QuotePhase> = {
  idle: 'idle',
  feeding: 'reading',
  reading: 'filling',
  filling: 'done',
  done: 'done',
}

export function isBusy(phase: QuotePhase): phase is keyof typeof PHASE_MS {
  return phase in PHASE_MS
}

export function quoteReducer(state: QuoteState, event: QuoteEvent): QuoteState {
  switch (event.type) {
    case 'feed':
      // One email at a time: the machine ignores a second until it is done.
      return isBusy(state.phase) ? state : { phase: 'feeding', email: event.email }
    case 'advance':
      return { ...state, phase: NEXT[state.phase] }
    case 'finish':
      return state.email === null ? state : { ...state, phase: 'done' }
  }
}

export interface Release {
  x: number
  y: number
  vx: number
  vy: number
}

/** Seconds of flight used to guess where a thrown sheet is heading. */
const THROW_LOOKAHEAD = 0.25

/** True when a released sheet is over the hopper, or was thrown towards it. */
export function isThrownIn(release: Release, hopper: { x: number; y: number }, radius: number): boolean {
  // The nearest point of the predicted flight, so a hard throw that would
  // overshoot still counts for passing over the hopper.
  const fx = release.vx * THROW_LOOKAHEAD
  const fy = release.vy * THROW_LOOKAHEAD
  const dx = hopper.x - release.x
  const dy = hopper.y - release.y
  const length = fx * fx + fy * fy
  const t = length === 0 ? 0 : Math.min(1, Math.max(0, (dx * fx + dy * fy) / length))
  return Math.hypot(dx - fx * t, dy - fy * t) <= radius
}
