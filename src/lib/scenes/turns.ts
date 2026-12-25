/**
 * Building a 3D scene keeps the processor busy for a moment. Several at once
 * make each other, and whatever is already moving, stutter. So scenes take
 * turns: the next one starts only when the last has said it is finished.
 */
interface Turn {
  start: () => void
  state: 'waiting' | 'building' | 'over'
}

const waiting: Turn[] = []
let building: Turn | null = null

/** Lets the page breathe between two builds, without waiting for ever. */
function whenIdle(run: () => void) {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 250 })
  else setTimeout(run, 60)
}

function startNext() {
  const turn = waiting.shift()
  if (!turn) return
  building = turn
  turn.state = 'building'
  turn.start()
}

/**
 * Calls `start` when it is this scene's turn, at once if nobody else is
 * building. Returns a function that ends the turn, or gives up the place in
 * the queue. Calling it twice is harmless.
 */
export function takeTurn(start: () => void): () => void {
  const turn: Turn = { start, state: 'waiting' }
  waiting.push(turn)
  if (!building) startNext()
  return () => {
    if (turn.state === 'waiting') waiting.splice(waiting.indexOf(turn), 1)
    if (turn.state === 'building') {
      building = null
      whenIdle(() => {
        if (!building) startNext()
      })
    }
    turn.state = 'over'
  }
}
