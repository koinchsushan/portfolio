export type Rank = 'king' | 'queen' | 'blank'
export type Suit = 'clubs' | 'diamonds' | 'hearts' | 'spades'

export interface Card {
  rank: Rank
  suit?: Suit
}

/** The six cards of the study's simplest condition, then three blank hints. */
export const CARDS: Card[] = [
  { rank: 'king', suit: 'clubs' },
  { rank: 'king', suit: 'diamonds' },
  { rank: 'king', suit: 'hearts' },
  { rank: 'queen', suit: 'clubs' },
  { rank: 'queen', suit: 'diamonds' },
  { rank: 'queen', suit: 'spades' },
  { rank: 'blank' },
  { rank: 'blank' },
  { rank: 'blank' },
]
const FACE_CARDS = 6

/** Squares per side. Smaller than the study's eight, so it fits a phone. */
export const BOARD = 4

export interface PuzzleState {
  /** Square each card sits on, or null while it is still in the hand. */
  cells: (number | null)[]
  hints: boolean
}

export type PuzzleEvent =
  | { type: 'place'; card: number; cell: number | null }
  | { type: 'cycle'; cell: number }
  | { type: 'hints' }
  | { type: 'clear' }
  | { type: 'solve'; upTo: number }

export const initialPuzzleState: PuzzleState = { cells: CARDS.map(() => null), hints: false }

/** One answer: each row and column gets a King, a Queen and a gap. */
export const SOLUTION: [card: number, cell: number][] = [
  [0, 0], [3, 1], [6, 2],
  [7, 4], [1, 5], [4, 6],
  [5, 8], [8, 9], [2, 10],
]

export function isAvailable(state: PuzzleState, card: number) {
  return state.hints || CARDS[card].rank !== 'blank'
}

export function cardAt(state: PuzzleState, cell: number) {
  return state.cells.indexOf(cell)
}

function put(state: PuzzleState, card: number, cell: number | null): PuzzleState {
  const cells = state.cells.map((c, i) => (i === card ? cell : cell !== null && c === cell ? null : c))
  return { ...state, cells }
}

export function puzzleReducer(state: PuzzleState, event: PuzzleEvent): PuzzleState {
  switch (event.type) {
    case 'place':
      return isAvailable(state, event.card) ? put(state, event.card, event.cell) : state
    case 'cycle': {
      // One button per square: empty, King, Queen, blank (if hints are on),
      // then empty again, skipping any kind with none left in the hand.
      const order: Rank[] = ['king', 'queen', 'blank']
      const current = cardAt(state, event.cell)
      const from = current === -1 ? 0 : order.indexOf(CARDS[current].rank) + 1
      for (const rank of order.slice(from)) {
        const next = CARDS.findIndex((c, i) => c.rank === rank && state.cells[i] === null && isAvailable(state, i))
        if (next !== -1) return put(state, next, event.cell)
      }
      return current === -1 ? state : put(state, current, null)
    }
    case 'hints': {
      const hints = !state.hints
      return { hints, cells: state.cells.map((c, i) => (!hints && CARDS[i].rank === 'blank' ? null : c)) }
    }
    case 'clear':
      return { ...state, cells: CARDS.map(() => null) }
    case 'solve': {
      const steps = SOLUTION.filter(([card]) => isAvailable(state, card)).slice(0, event.upTo)
      const cells: (number | null)[] = CARDS.map(() => null)
      for (const [card, cell] of steps) cells[card] = cell
      return { ...state, cells }
    }
  }
}

export interface Verdict {
  solved: boolean
  left: number
  /** The first row or column that breaks the rule, in the visitor's words. */
  problem: string | null
}

/**
 * The study's rule: every row and column in use holds exactly one King and
 * one Queen. Blank cards mark gaps and are not counted.
 */
export function judge(state: PuzzleState): Verdict {
  const faces = CARDS.slice(0, FACE_CARDS).map((card, i) => ({ ...card, cell: state.cells[i] }))
  const placed = faces.filter((c): c is typeof c & { cell: number } => c.cell !== null)
  const left = FACE_CARDS - placed.length
  let problem: string | null = null
  const lines = [
    { name: 'Row', of: (cell: number) => Math.floor(cell / BOARD) },
    { name: 'Column', of: (cell: number) => cell % BOARD },
  ]
  for (const { name, of } of lines) {
    for (let n = 0; n < BOARD && !problem; n += 1) {
      const line = placed.filter((c) => of(c.cell) === n)
      if (line.length === 0) continue
      const kings = line.filter((c) => c.rank === 'king').length
      const queens = line.length - kings
      if (kings > 1) problem = `${name} ${n + 1} has ${kings} Kings`
      else if (queens > 1) problem = `${name} ${n + 1} has ${queens} Queens`
      // A line missing a card is only wrong once there are none left to add.
      else if (left === 0 && kings !== queens) problem = `${name} ${n + 1} has no ${kings ? 'Queen' : 'King'}`
    }
  }
  return { solved: left === 0 && problem === null, left, problem }
}
