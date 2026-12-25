'use client'

import { useSyncExternalStore } from 'react'

export type CapabilityTier = 'full' | 'lite' | 'static'

/** Below this, `navigator.deviceMemory` (GB) rules the device out of `full`. */
const MIN_DEVICE_MEMORY_GB = 4
/** Below this, `navigator.hardwareConcurrency` rules the device out of `full`. */
const MIN_HARDWARE_CONCURRENCY = 4
/** Below this viewport width, coarse-capable hardware still downgrades to `lite`. */
const LITE_VIEWPORT_WIDTH = 768

/** The answer cannot change during a visit, so it is asked for once. */
let webGL: boolean | null = null

/**
 * Whether this browser can draw 3D. A page may only hold a limited number of
 * graphics contexts, and the browser drops the oldest to make room, so the
 * test context is handed straight back. Asking again for every scene on every
 * resize once used them all up and shut the real scenes down.
 */
function hasWebGL(): boolean {
  if (webGL !== null) return webGL
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    webGL = Boolean(gl)
    gl?.getExtension?.('WEBGL_lose_context')?.loseContext()
  } catch {
    webGL = false
  }
  return webGL
}

/** For tests, where each case is a different device. */
export function forgetWebGL() {
  webGL = null
}

/** What this device should get right now. Cheap, so it can be asked freely. */
function detectTier(): CapabilityTier {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  if (reducedMotion) return 'static'

  if (!hasWebGL()) return 'static'

  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  if (typeof deviceMemory === 'number' && deviceMemory < MIN_DEVICE_MEMORY_GB) return 'static'

  const hardwareConcurrency = navigator.hardwareConcurrency
  if (typeof hardwareConcurrency === 'number' && hardwareConcurrency < MIN_HARDWARE_CONCURRENCY) return 'static'

  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false
  const narrowViewport = window.innerWidth < LITE_VIEWPORT_WIDTH
  if (coarsePointer || narrowViewport) return 'lite'

  return 'full'
}

/**
 * The site's three-tier motion budget.
 *
 *   full   , complete 3D scenes
 *   lite   , the same scenes with fewer pieces and pixels, tap not throw
 *   static , a still picture of each finished scene, and working buttons
 *
 * Follows the visitor's settings live: turning on reduced motion, rotating a
 * tablet or resizing a window takes effect at once, in every scene together.
 *
 * On the server and during hydration there is no device to inspect, so `ready`
 * is false and the tier reads `static`. That lets a caller tell "not known
 * yet" from "known to be static" and avoid flashing a still picture.
 */
export function useCapability(): { tier: CapabilityTier; ready: boolean } {
  const tier = useSyncExternalStore<CapabilityTier | null>(subscribe, detectTier, () => null)
  return { tier: tier ?? 'static', ready: tier !== null }
}

function subscribe(onChange: () => void) {
  const queries = ['(prefers-reduced-motion: reduce)', '(pointer: coarse)'].map((q) => window.matchMedia?.(q))
  window.addEventListener('resize', onChange)
  queries.forEach((query) => query?.addEventListener('change', onChange))
  return () => {
    window.removeEventListener('resize', onChange)
    queries.forEach((query) => query?.removeEventListener('change', onChange))
  }
}
