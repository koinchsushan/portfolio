'use client'

import { createContext, useContext, useEffect, useMemo, useRef, useState, Suspense, type ReactNode } from 'react'
import { Canvas, useFrame, useThree, type RootState } from '@react-three/fiber'
import { PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/** Longest step the animation maths ever sees, so waking up never jumps. */
const MAX_STEP = 1 / 30

/**
 * False while a scene is still getting ready behind the curtain. Nothing may
 * move until it is true, or the first seconds of every animation would play
 * out while the graphics chip is still preparing, and be seen as a stutter.
 */
const Started = createContext(false)
export const useStarted = () => useContext(Started)

/**
 * Runs `step` each frame and keeps drawing for as long as it returns true.
 * Once everything has settled the GPU goes idle until something wakes it.
 * Before the scene has started, `step` runs once with no time passing, which
 * puts everything in its opening position.
 */
export function useActiveFrame(step: (dt: number, state: RootState) => boolean) {
  const started = useStarted()
  useFrame((state, delta) => {
    const moving = step(started ? Math.min(delta, MAX_STEP) : 0, state)
    if (started && moving) state.invalidate()
  })
}

function Wake({ paused, onFail }: { paused: boolean; onFail: () => void }) {
  const started = useStarted()
  const invalidate = useThree((s) => s.invalidate)
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    if (started && !paused) invalidate()
  }, [started, paused, invalidate])
  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', onFail)
    return () => canvas.removeEventListener('webglcontextlost', onFail)
  }, [gl, onFail])
  return null
}

/**
 * Does the heavy first-time work out of sight: prepares every material without
 * blocking the page, then draws one unseen frame, which readies the shadows
 * and uploads the pictures. Must come last, so the scene it readies is whole.
 */
function Prepare({ onPrepared }: { onPrepared: () => void }) {
  const get = useThree((s) => s.get)
  const latest = useRef(onPrepared)
  useEffect(() => {
    latest.current = onPrepared
  })
  useEffect(() => {
    let live = true
    void (async () => {
      const { gl, scene, camera, advance } = get()
      await gl.compileAsync(scene, camera).catch(() => {})
      if (!live) return
      advance(0)
      // Two frames on, that work has really reached the screen.
      requestAnimationFrame(() => requestAnimationFrame(() => live && latest.current()))
    })()
    return () => {
      live = false
    }
  }, [get])
  return null
}

/** Soft all-round studio fill, generated once per canvas. */
function StudioFill({ lite }: { lite: boolean }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const invalidate = useThree((s) => s.invalidate)
  const texture = useMemo(() => {
    // Asking whether each shader compiled forces the browser to stop and wait
    // for the answer. Useful while developing, a stutter for visitors.
    gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'
    const generator = new PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const target = generator.fromScene(room, 0.04, 0.1, 100, { size: lite ? 64 : 256 })
    generator.dispose()
    room.dispose()
    return target.texture
  }, [gl, lite])
  useEffect(() => {
    // Low on purpose: a strong fill bleaches the palette out of matte colours.
    scene.environment = texture
    scene.environmentIntensity = 0.42
    invalidate()
    return () => {
      scene.environment = null
      texture.dispose()
    }
  }, [scene, texture, invalidate])
  return null
}

/** Shows only the shadows that fall on it. */
export function ShadowWall({ opacity }: { opacity: number }) {
  return (
    <mesh receiveShadow position={[0, 0, -0.02]}>
      <planeGeometry args={[90, 90]} />
      <shadowMaterial transparent opacity={opacity} />
    </mesh>
  )
}

/** The shared set: one window to the upper left, a soft fill, and a wall that
 *  only shows shadow, so the page colour behind it is the wall's colour. */
export function StudioCanvas({
  paused,
  lite,
  onFail,
  onReady,
  distance,
  shadowSpan,
  shadowOpacity = 0.26,
  wall = true,
  children,
}: {
  paused: boolean
  lite: boolean
  onFail: () => void
  onReady: () => void
  distance: number
  /** Half the width and height the shadow-casting light has to cover. */
  shadowSpan: number
  shadowOpacity?: number
  /** False when the scene brings its own `ShadowWall`, turned with its pieces. */
  wall?: boolean
  children: ReactNode
}) {
  const [started, setStarted] = useState(false)
  return (
    <Canvas
      flat
      shadows="percentage"
      frameloop={paused || !started ? 'never' : 'demand'}
      dpr={lite ? [1, 1.5] : [1, 2]}
      camera={{ fov: 28, near: 1, far: 80, position: [0, 0, distance] }}
      gl={{ antialias: true, alpha: true }}
      resize={{ scroll: false, debounce: 0 }}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
    >
      <Started.Provider value={started}>
      <Wake paused={paused} onFail={onFail} />
      <StudioFill lite={lite} />
      <directionalLight
        castShadow
        position={[-7, 9, 12]}
        intensity={2.1}
        shadow-mapSize={lite ? [1024, 1024] : [2048, 2048]}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-shadowSpan, shadowSpan, shadowSpan, -shadowSpan, 0.5, 50]}
        />
      </directionalLight>
      {wall && <ShadowWall opacity={shadowOpacity} />}
      {/* A scene that is still loading something holds `Prepare` back too. */}
      <Suspense fallback={null}>
        {children}
        <Prepare
          onPrepared={() => {
            setStarted(true)
            onReady()
          }}
        />
      </Suspense>
      </Started.Provider>
    </Canvas>
  )
}
