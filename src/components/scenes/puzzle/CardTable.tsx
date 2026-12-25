'use client'

import dynamic from 'next/dynamic'
import { useEffect, useReducer, useState } from 'react'
import { cardPlacements, placementTotal, topLeftShare } from '@/content/cardPlacements'
import { BOARD, cardAt, CARDS, initialPuzzleState, judge, puzzleReducer, SOLUTION } from '@/lib/scenes/cardPuzzle'
import { useCapability } from '@/lib/useCapability'
import { SceneButton } from '../SceneButton'
import { SceneStage } from '../SceneStage'

const PuzzleScene = dynamic(() => import('./PuzzleScene').then((m) => m.PuzzleScene), { ssr: false })

const STEP_MS = 330
const NAMES = { king: 'King', queen: 'Queen', blank: 'Blank hint card' }
const PEAK = Math.max(...cardPlacements.flat())

/**
 * The research room: the study's own puzzle, on a smaller board, and then
 * where its participants really put their cards.
 */
export function CardTable() {
  const { tier, ready } = useCapability()
  const [state, dispatch] = useReducer(puzzleReducer, initialPuzzleState)
  const [heat, setHeat] = useState(false)
  /** How many cards of the worked answer are down, or null when not showing. */
  const [step, setStep] = useState<number | null>(null)
  const { solved, left, problem } = judge(state)
  const steps = state.hints ? SOLUTION.length : SOLUTION.length - 3
  const still = ready && tier === 'static'

  useEffect(() => {
    if (step === null) return
    const timer = window.setTimeout(() => {
      dispatch({ type: 'solve', upTo: step })
      setStep(step < steps ? step + 1 : null)
    }, STEP_MS)
    return () => window.clearTimeout(timer)
  }, [step, steps])

  const play = (action: () => void) => () => {
    setStep(null)
    setHeat(false)
    action()
  }
  const show = play(() => {
    if (tier === 'static') dispatch({ type: 'solve', upTo: steps })
    else {
      dispatch({ type: 'clear' })
      setStep(1)
    }
  })

  let status = `${left} ${left === 1 ? 'card' : 'cards'} to place.`
  if (heat) {
    status = `Taller means more cards ended up there. ${topLeftShare}% of ${placementTotal.toLocaleString('en-GB')} final placements sit in the top-left quarter of the study's board.`
  } else if (step !== null) status = 'Here is one answer.'
  else if (solved) status = 'Solved. The trick is leaving gaps, which is what the blank hint cards point to.'
  else if (problem) status = `${problem}.`
  else if (left === 6) status = tier === 'full' ? 'Drag the cards onto the board.' : 'Tap a card, then a square.'
  if (left === 6 && still && !heat) status = 'Press a square to place a King, press again for a Queen.'

  const grid = (
    <div role="group" aria-label="Card board, four rows of four" className="grid w-full max-w-[20rem] grid-cols-4 gap-2">
      {Array.from({ length: BOARD * BOARD }, (_, cell) => {
        const card = cardAt(state, cell)
        const rank = card === -1 ? null : CARDS[card].rank
        return (
          <button
            key={cell}
            type="button"
            onClick={play(() => dispatch({ type: 'cycle', cell }))}
            aria-label={`Row ${Math.floor(cell / BOARD) + 1}, column ${(cell % BOARD) + 1}: ${rank ? NAMES[rank] : 'empty'}`}
            className={`press font-display aspect-square cursor-pointer rounded-[var(--radius)] text-28 ${
              rank ? 'on-paper' : 'border-2 border-paper/60'
            } ${rank === 'blank' ? 'border-2 border-dashed border-ink/50' : ''}`}
          >
            <span aria-hidden>{rank === 'king' ? 'K' : rank === 'queen' ? 'Q' : ''}</span>
          </button>
        )
      })}
    </div>
  )

  return (
    <div>
      <p className="max-w-[52ch] text-18 leading-relaxed">
        Place all six cards so that every row and column you use has exactly one King and one Queen.
      </p>
      {still ? (
        <div className="mt-6">
          {heat ? (
            <div aria-hidden className="grid w-full max-w-[20rem] grid-cols-8 gap-1">
              {cardPlacements.flat().map((n, i) => (
                <span
                  key={i}
                  className="aspect-square rounded-[4px]"
                  style={{ background: `color-mix(in srgb, var(--rail-yellow) ${Math.round((n / PEAK) * 100)}%, var(--airmail-blue))` }}
                />
              ))}
            </div>
          ) : (
            grid
          )}
        </div>
      ) : (
        <SceneStage
          poster={{ src: '/scenes/puzzle.webp', width: 1440, height: 810 }}
          className="relative aspect-[4/5] w-full sm:aspect-[2/1] lg:-mt-6"
        >
          {(context) => (
            <PuzzleScene
              {...context}
              state={state}
              heat={heat}
              onPlace={(card, cell) => play(() => dispatch({ type: 'place', card, cell }))()}
              onCycle={(cell) => play(() => dispatch({ type: 'cycle', cell }))()}
            />
          )}
        </SceneStage>
      )}
      <p aria-live="polite" data-testid="puzzle-result" className="mt-4 min-h-[3.2em] max-w-[60ch] text-16 leading-relaxed">
        {status}
      </p>
      <div role="group" aria-label="Card puzzle" className="mt-3 flex flex-wrap items-center gap-2 sm:gap-3">
        <SceneButton solid label={heat ? 'Back to the puzzle' : 'See where people put cards'} onClick={() => { setStep(null); setHeat(!heat) }} />
        <SceneButton label="Show me an answer" waiting={step !== null} onClick={() => step === null && show()} />
        <SceneButton label="Start again" onClick={play(() => dispatch({ type: 'clear' }))} />
        <button
          type="button"
          role="switch"
          aria-checked={state.hints}
          onClick={play(() => dispatch({ type: 'hints' }))}
          className="press group inline-flex cursor-pointer items-center gap-3 px-2 py-2 text-16"
        >
          <span aria-hidden className="relative h-7 w-12 rounded-full border-2 border-paper transition-colors group-aria-checked:bg-rail">
            <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-paper transition-transform group-aria-checked:translate-x-5 group-aria-checked:bg-ink" />
          </span>
          Blank hint cards
        </button>
      </div>
      {!still && (
        <details className="mt-5 text-16">
          <summary className="w-fit cursor-pointer underline underline-offset-4">Play with buttons instead</summary>
          <p className="mb-4 mt-3 max-w-[52ch]">Press a square to place a King, press again for a Queen, and again to clear it.</p>
          {grid}
        </details>
      )}
    </div>
  )
}
