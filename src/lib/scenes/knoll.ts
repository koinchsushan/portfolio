/** The loose pieces in the hero, previews of the rooms further down. */
export type PieceKind = 'envelope' | 'heart' | 'spade' | 'bubble' | 'car' | 'block' | 'quote'

/** Width and height each piece takes up when laid out, in scene units. */
export const FOOTPRINT: Record<PieceKind, [number, number]> = {
  envelope: [1.5, 1.05],
  heart: [0.8, 1.12],
  spade: [0.8, 1.12],
  bubble: [1.25, 1.0],
  car: [1.9, 0.95],
  block: [0.85, 0.85],
  quote: [0.95, 1.25],
}

const HERO_ROWS: PieceKind[][] = [
  ['car', 'car', 'car', 'block', 'block'],
  ['envelope', 'heart', 'envelope', 'spade', 'envelope', 'quote'],
  ['bubble', 'spade', 'heart', 'bubble', 'spade', 'heart', 'bubble'],
  ['block', 'quote', 'envelope', 'block', 'quote', 'envelope', 'block'],
  ['heart', 'bubble', 'spade', 'car', 'heart', 'bubble'],
  ['quote', 'block', 'quote', 'envelope', 'block', 'quote', 'spade'],
]

const FEWER_HERO_ROWS = HERO_ROWS.slice(0, 4)

/** Whether the pieces sit beside the headline, or below it on narrow screens. */
export const isBesideHeadline = (width: number) => width >= 1024

/**
 * All the rows beside the headline. Below it, where the page keeps a fixed
 * space, only as many as fit without running up into the text. Lighter devices
 * get those few everywhere. Always one of the same two lists, so a scene can
 * tell that nothing has changed when a tablet is turned.
 */
export function heroRows(width: number, lite: boolean): PieceKind[][] {
  return isBesideHeadline(width) && !lite ? HERO_ROWS : FEWER_HERO_ROWS
}

export interface Slot {
  kind: PieceKind
  x: number
  y: number
}

/**
 * Lays rows out flush on both edges, centred on the origin: every piece
 * square to the next with even gaps, the way a workshop lays out its tools.
 */
export function knollLayout(rows: PieceKind[][], width: number, rowGap = 0.26): Slot[] {
  const heights = rows.map((row) => Math.max(...row.map((kind) => FOOTPRINT[kind][1])))
  const total = heights.reduce((sum, h) => sum + h, 0) + rowGap * (rows.length - 1)
  const slots: Slot[] = []
  let top = total / 2
  rows.forEach((row, r) => {
    const used = row.reduce((sum, kind) => sum + FOOTPRINT[kind][0], 0)
    const gap = row.length > 1 ? (width - used) / (row.length - 1) : 0
    let left = -width / 2
    for (const kind of row) {
      const w = FOOTPRINT[kind][0]
      slots.push({ kind, x: left + w / 2, y: top - heights[r] / 2 })
      left += w + gap
    }
    top -= heights[r] + rowGap
  })
  return slots
}
