'use client'

import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { useCapability } from '@/lib/useCapability'

export interface SceneContext {
  lite: boolean
  /** Off screen or in a hidden tab: stop drawing, keep everything in place. */
  paused: boolean
  onFail: () => void
}

/** Start building a scene roughly a screen before it is needed. */
const MOUNT_MARGIN = '900px 0px'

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
  children,
}: {
  poster: { src: string; width: number; height: number }
  className?: string
  posterClassName?: string
  children: (context: SceneContext) => ReactNode
}) {
  const { tier, ready } = useCapability()
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    // Phones allow few live graphics contexts, so there a scene is taken down
    // once it is well out of view and rebuilt on return. Its state lives in
    // the component around it, so nothing the visitor did is lost.
    const preload = new IntersectionObserver(
      ([entry]) => setNear((was) => entry.isIntersecting || (was && tier !== 'lite')),
      { rootMargin: MOUNT_MARGIN },
    )
    const visibility = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    preload.observe(node)
    visibility.observe(node)
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      preload.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [tier])

  const still = failed || (ready && tier === 'static')
  const onFail = () => setFailed(true)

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
      {ready && !still && near && (
        <SceneBoundary onFail={onFail}>
          {children({ lite: tier === 'lite', paused: !visible || hidden, onFail })}
        </SceneBoundary>
      )}
    </div>
  )
}
