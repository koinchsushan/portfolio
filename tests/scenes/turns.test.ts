import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** A fresh queue each time: it is shared by the whole page. */
async function freshQueue() {
  vi.resetModules()
  return (await import('@/lib/scenes/turns')).takeTurn
}

describe('scenes taking turns to build', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('requestIdleCallback', undefined)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('starts the first at once and holds the second until the first has finished', async () => {
    const takeTurn = await freshQueue()
    const second = vi.fn()
    const first = vi.fn()
    const end = takeTurn(first)
    takeTurn(second)
    expect(first).toHaveBeenCalledOnce()
    vi.runAllTimers()
    expect(second).not.toHaveBeenCalled()
    end()
    vi.runAllTimers()
    expect(second).toHaveBeenCalledOnce()
  })

  it('skips a scene that left the page while it was waiting', async () => {
    const takeTurn = await freshQueue()
    const left = vi.fn()
    const third = vi.fn()
    const end = takeTurn(() => {})
    const leave = takeTurn(left)
    takeTurn(third)
    leave()
    end()
    vi.runAllTimers()
    expect(left).not.toHaveBeenCalled()
    expect(third).toHaveBeenCalledOnce()
  })

  it('never lets two build at once when a turn is ended twice', async () => {
    const takeTurn = await freshQueue()
    const third = vi.fn()
    const end = takeTurn(() => {})
    takeTurn(() => {})
    takeTurn(third)
    end()
    vi.runAllTimers()
    end()
    vi.runAllTimers()
    expect(third).not.toHaveBeenCalled()
  })
})
