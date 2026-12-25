import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { forgetWebGL } from '@/lib/useCapability'
import { SceneStage, type SceneContext } from '@/components/scenes/SceneStage'
import { CardTable } from '@/components/scenes/puzzle/CardTable'
import { SkillsPile } from '@/components/scenes/skills/SkillsPile'
import { Timeline } from '@/components/sections/Timeline'
import { TrainYard } from '@/components/scenes/train/TrainYard'
import { VoiceGate } from '@/components/scenes/voice/VoiceGate'
import { QuoteMachine } from '@/components/scenes/quote/QuoteMachine'

const poster = { src: '/scenes/quote.webp', width: 16, height: 9 }

function device({ reducedMotion }: { reducedMotion: boolean }) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes('reduced-motion') ? reducedMotion : false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as never)
  Object.defineProperty(navigator, 'hardwareConcurrency', { value: 8, configurable: true })
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private report: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() {
        this.report([{ isIntersecting: true }])
      }
      disconnect() {}
    },
  )
}

beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => {
  cleanup()
  forgetWebGL()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const still = () => document.querySelector('.scene-poster')?.getAttribute('data-show')

describe('SceneStage', () => {
  it('shows the still picture and never builds the scene under reduced motion', () => {
    device({ reducedMotion: true })
    const scene = vi.fn(() => null)
    render(<SceneStage poster={poster}>{scene}</SceneStage>)
    expect(scene).not.toHaveBeenCalled()
    expect(still()).toBe('true')
  })

  it('swaps to the still picture if the graphics context is lost', () => {
    device({ reducedMotion: false })
    let context: SceneContext | undefined
    render(
      <SceneStage poster={poster}>
        {(c) => {
          context = c
          return <i data-testid="scene" />
        }}
      </SceneStage>,
    )
    expect(screen.getByTestId('scene')).toBeInTheDocument()
    expect(still()).toBe('false')
    act(() => context?.onFail())
    expect(screen.queryByTestId('scene')).not.toBeInTheDocument()
    expect(still()).toBe('true')
  })

  it('swaps to the still picture if the scene throws', () => {
    device({ reducedMotion: false })
    const Broken = () => {
      throw new Error('no GPU')
    }
    render(<SceneStage poster={poster}>{() => <Broken />}</SceneStage>)
    expect(still()).toBe('true')
  })
})

describe('quote machine controls', () => {
  it('answers a button press in text at once when motion is off', () => {
    device({ reducedMotion: true })
    render(<QuoteMachine />)
    fireEvent.click(screen.getByRole('button', { name: /plane stuck/i }))
    expect(screen.getByTestId('quote-result')).toHaveTextContent(
      'Quote ready: part TT-918, quantity 2, needed by tomorrow.',
    )
  })
})

describe('room controls with motion off', () => {
  const press = (name: RegExp | string) => fireEvent.click(screen.getByRole('button', { name }))
  beforeEach(() => device({ reducedMotion: true }))

  it('shows the whole orb conversation, and the gate verdict', async () => {
    render(<VoiceGate />)
    press('Talk to the orb')
    expect(screen.getByTestId('voice-result')).toHaveTextContent(/Orb: Hi!.*You: An app.*Orb: Great/)
    press(/another app/)
    await waitFor(() => expect(screen.getByTestId('voice-result')).toHaveTextContent(/Stopped at the gate/))
    press(/Loved your pitch/)
    await waitFor(() => expect(screen.getByTestId('voice-result')).toHaveTextContent(/^Delivered/))
  })

  it('only lets a module be held once the train is apart', () => {
    render(<TrainYard />)
    const hold = screen.getByRole('button', { name: 'Hold Claims' })
    expect(hold).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(hold)
    expect(screen.getByTestId('train-result')).toHaveTextContent(/all five wait/)
    press('Pull the lever')
    press('Hold Claims')
    expect(screen.getByTestId('train-result')).toHaveTextContent('Claims on hold. The other 4 keep running.')
    expect(screen.getByRole('button', { name: 'Release Claims' })).toBeInTheDocument()
  })

  it('says where a skill was used when it is chosen from the list', () => {
    render(<SkillsPile />)
    press('LangGraph')
    expect(screen.getByTestId('skill-result')).toHaveTextContent('LangGraph. Voice and text onboarding at Foundermatcha.')
    expect(screen.getByRole('button', { name: 'LangGraph' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens one timeline strip at a time, starting with now', () => {
    render(<Timeline />)
    const opened = () => screen.getAllByRole('button').filter((b) => b.getAttribute('aria-expanded') === 'true')
    expect(opened()).toHaveLength(1)
    expect(opened()[0]).toHaveTextContent('Foundermatcha')
    press(/Javra/)
    expect(opened()).toHaveLength(1)
    expect(opened()[0]).toHaveTextContent('Joined as an intern')
  })

  it('plays the whole puzzle from plain buttons, then shows the placements', () => {
    render(<CardTable />)
    const square = (row: number, col: number) => screen.getByRole('button', { name: new RegExp(`^Row ${row}, column ${col}:`) })
    const [king, queen] = [1, 2]
    for (const [row, col, times] of [
      [1, 1, king], [1, 2, queen], [2, 2, king], [2, 3, queen], [3, 3, king],
    ]) for (let i = 0; i < times; i += 1) fireEvent.click(square(row, col))
    expect(screen.getByTestId('puzzle-result')).toHaveTextContent('1 card to place.')
    // All three Kings are down, so a single press now gives the last Queen.
    fireEvent.click(square(3, 1))
    expect(screen.getByTestId('puzzle-result')).toHaveTextContent(/^Solved/)
    press('See where people put cards')
    expect(screen.getByTestId('puzzle-result')).toHaveTextContent('58% of 5,260 final placements')
  })
})

describe('announcements', () => {
  const announced = () => document.querySelector('[aria-live="polite"]')?.textContent

  it('stays quiet while a scene shows itself off, and speaks once it is used', () => {
    vi.useFakeTimers()
    try {
      device({ reducedMotion: false })
      render(<TrainYard />)
      act(() => void vi.advanceTimersByTime(2000))
      expect(screen.getByTestId('train-result')).toHaveTextContent(/running on their own tracks/)
      expect(announced()).toBe('')
      fireEvent.click(screen.getByRole('button', { name: 'Hold Claims' }))
      expect(announced()).toContain('Claims on hold')
    } finally {
      vi.useRealTimers()
    }
  })
})
