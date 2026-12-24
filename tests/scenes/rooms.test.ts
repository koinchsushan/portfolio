import { describe, expect, it } from 'vitest'
import { gateReducer, initialGateState } from '@/lib/scenes/gate'
import { describeTrain, initialTrainState, trainReducer } from '@/lib/scenes/train'
import {
  BOARD, CARDS, cardAt, initialPuzzleState, judge, puzzleReducer, SOLUTION, type PuzzleState,
} from '@/lib/scenes/cardPuzzle'
import { cardPlacements, placementTotal, topLeftShare } from '@/content/cardPlacements'
import { gateMessages } from '@/content/roomScripts'
import { trainModules } from '@/content/trainModules'

describe('message gate', () => {
  it('delivers an allowed message, stops the other, and takes one at a time', () => {
    for (const allowed of [true, false]) {
      let s = gateReducer(initialGateState, { type: 'send', message: 2 })
      expect(gateReducer(s, { type: 'send', message: 0 })).toBe(s)
      s = gateReducer(s, { type: 'advance', allowed })
      expect(s.phase).toBe('checking')
      expect(gateReducer(s, { type: 'advance', allowed }).phase).toBe(allowed ? 'delivered' : 'stopped')
    }
  })
  it('offers two messages that pass and one that does not', () => {
    expect(gateMessages.map((m) => m.allowed)).toEqual([true, true, false])
  })
})

describe('train', () => {
  const free = trainReducer(initialTrainState, { type: 'lever' })
  it('cannot hold one part while coupled, and can once free', () => {
    expect(trainReducer(initialTrainState, { type: 'toggle', module: 2 })).toBe(initialTrainState)
    const held = trainReducer(free, { type: 'toggle', module: 2 })
    expect(held.held).toEqual([2])
    expect(describeTrain(held, trainModules)).toBe('Claims on hold. The other 4 keep running.')
    expect(trainReducer(held, { type: 'toggle', module: 2 }).held).toEqual([])
  })
  it('releases every hold when coupled again, and reads well at the extremes', () => {
    const all = trainModules.reduce((s, _, module) => trainReducer(s, { type: 'toggle', module }), free)
    expect(describeTrain(all, trainModules)).toMatch(/you held every one/)
    const four = trainReducer(all, { type: 'toggle', module: 0 })
    expect(describeTrain(four, trainModules)).toMatch(/The other 1 keeps running/)
    expect(trainReducer(all, { type: 'lever' })).toEqual({ coupled: true, held: [] })
  })
})

describe('card puzzle', () => {
  const layout = (cells: (number | null)[]): PuzzleState => ({ hints: false, cells: [...cells, null, null, null] })

  it('accepts its own solution, with and without hints', () => {
    for (const hints of [false, true]) {
      const solved = puzzleReducer({ ...initialPuzzleState, hints }, { type: 'solve', upTo: SOLUTION.length })
      expect(judge(solved)).toEqual({ solved: true, left: 0, problem: null })
    }
  })

  it('accepts a solution spread out with empty lines between', () => {
    // Kings on 0, 5, 15 and Queens on 1, 7, 12: rows 1, 2, 4 and columns 1, 2, 4.
    expect(judge(layout([0, 5, 15, 1, 7, 12])).solved).toBe(true)
  })

  it('names the first line that breaks the rule', () => {
    expect(judge(layout([0, 1, null, null, null, null])).problem).toBe('Row 1 has 2 Kings')
    expect(judge(layout([null, null, null, 0, 4, null])).problem).toBe('Column 1 has 2 Queens')
    expect(judge(layout([0, 5, 10, 15, 1, 4])).problem).toBe('Row 3 has no Queen')
  })

  it('does not complain about an unfinished line while cards remain', () => {
    expect(judge(layout([0, null, null, null, null, null]))).toEqual({ solved: false, left: 5, problem: null })
  })

  it('never lets two cards share a square', () => {
    const one = puzzleReducer(initialPuzzleState, { type: 'place', card: 0, cell: 3 })
    const two = puzzleReducer(one, { type: 'place', card: 4, cell: 3 })
    expect(two.cells[0]).toBeNull()
    expect(cardAt(two, 3)).toBe(4)
  })

  it('cycles a square through King, Queen and empty, and blank only with hints', () => {
    const walk = (hints: boolean) => {
      let s: PuzzleState = { ...initialPuzzleState, hints }
      return Array.from({ length: hints ? 4 : 3 }, () => {
        s = puzzleReducer(s, { type: 'cycle', cell: 5 })
        const card = cardAt(s, 5)
        return card === -1 ? null : CARDS[card].rank
      })
    }
    expect(walk(false)).toEqual(['king', 'queen', null])
    expect(walk(true)).toEqual(['king', 'queen', 'blank', null])
  })

  it('skips a kind once the hand has run out of it', () => {
    let s = initialPuzzleState
    for (const cell of [0, 1, 2, 3]) s = puzzleReducer(s, { type: 'cycle', cell })
    expect(CARDS[cardAt(s, 3)].rank).toBe('queen')
  })

  it('takes blanks back off the board when hints are switched off', () => {
    let s = puzzleReducer(initialPuzzleState, { type: 'hints' })
    s = puzzleReducer(s, { type: 'place', card: 6, cell: 9 })
    s = puzzleReducer(s, { type: 'hints' })
    expect(cardAt(s, 9)).toBe(-1)
    expect(puzzleReducer(s, { type: 'place', card: 6, cell: 9 })).toBe(s)
  })

  it('has a board big enough to go wrong on', () => {
    expect(BOARD).toBeGreaterThan(3)
  })
})

describe('placement data', () => {
  it('is a full 8 by 8 board that supports the sentence on the page', () => {
    expect(cardPlacements).toHaveLength(8)
    expect(cardPlacements.every((row) => row.length === 8)).toBe(true)
    expect(placementTotal).toBe(5260)
    expect(topLeftShare).toBe(58)
  })
})
