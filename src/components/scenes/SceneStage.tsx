'use client'

import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { takeTurn } from '@/lib/scenes/turns'
import { useCapability } from '@/lib/useCapability'

export interface SceneContext {
  lite: boolean
  /** Off screen or in a hidden tab: stop drawing, keep everything in place. */
  paused: boolean
  onFail: () => void
  /** The scene has done its heavy first work and can be shown. */
  onReady: () => void
}

/** Start building a scene roughly a screen before it is needed. */
const MOUNT_MARGIN = '900px 0px'
/** Phones take a scene down again this far away. Well beyond the distance it is
 *  built at, so scrolling back and forth does not rebuild it each time. */
const RELEASE_MARGIN = '2600px 0px'
/** No scene may hold up the others for longer than this, whatever goes wrong. */
const LONGEST_TURN_MS = 6000

class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * The box every 3D scene lives in. Decides whether this device gets the scene
 * or its still picture, when to load it, and when to pause it. If the scene
 * fails for any reason, the still picture takes over. Purely visual: the page
 * text and buttons beside it carry everything a scene says.
 */
export function SceneStage({
  poster,
  className = '',
  posterClassName = 'inset-0 h-full w-full',
  settleMs = 0,
  children,
}: {
  poster: { src: string; width: number; height: number }
  className?: string
  posterClassName?: string
  /** How long the opening animation needs the processor to itself. */
  settleMs?: number
  children: (context: SceneContext) => ReactNode
}) {
  const { tier, ready } = useCapability()
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [failed, setFailed] = useState(false)
  const [building, setBuilding] = useState(false)
  const [shown, setShown] = useState(false)
  const endTurn = useRef(() => {})

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    // Phones allow few live graphics contexts, so there a scene is taken down
    // once it is well out of view and rebuilt on return. Its state lives in
    // the component around it, so nothing the visitor did is lost.
    const preload = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      rootMargin: MOUNT_MARGIN,
    })
    const release = new IntersectionObserver(
      ([entry]) => !entry.isIntersecting && tier === 'lite' && setNear(false),
      { rootMargin: RELEASE_MARGIN },
    )
    const visibility = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    preload.observe(node)
    release.observe(node)
    visibility.observe(node)
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      preload.disconnect()
      release.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [tier])

  const still = failed || (ready && tier === 'static')
  const onFail = () => setFailed(true)

  // Wait for a turn before building, so two scenes never build at once.
  const wanted = ready && !still && near
  useEffect(() => {
    if (!wanted) return
    let longest = 0
    const end = takeTurn(() => {
      setBuilding(true)
      longest = window.setTimeout(() => end(), LONGEST_TURN_MS)
    })
    endTurn.current = end
    return () => {
      window.clearTimeout(longest)
      end()
      setBuilding(false)
      setShown(false)
    }
  }, [wanted])
  const onReady = () => setShown(true)
  useEffect(() => {
    if (!shown) return
    const settled = window.setTimeout(() => endTurn.current(), settleMs)
    return () => window.clearTimeout(settled)
  }, [shown, settleMs])

  return (
    <div ref={ref} aria-hidden className={className} data-scene={still ? 'still' : 'live'}>
      <Image
        src={poster.src}
        width={poster.width}
        height={poster.height}
        alt=""
        data-show={still}
        className={`scene-poster absolute max-w-none object-contain ${posterClassName}`}
      />
      <noscript>
        <style>{'.scene-poster{display:block}'}</style>
      </noscript>
      {wanted && building && (
        <SceneBoundary onFail={onFail}>
          <div className="scene-curtain" data-open={shown}>
            {children({ lite: tier === 'lite', paused: !visible || hidden, onFail, onReady })}
          </div>
        </SceneBoundary>
      )}
    </div>
  )
}
