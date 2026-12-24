'use client'

import { useEffect, useMemo, type ReactNode } from 'react'
import { Canvas, useFrame, useThree, type RootState } from '@react-three/fiber'
import { PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/** Longest step the animation maths ever sees, so waking up never jumps. */
const MAX_STEP = 1 / 30

/**
 * Runs `step` each frame and keeps drawing for as long as it returns true.
 * Once everything has settled the GPU goes idle until something wakes it.
 */
export function useActiveFrame(step: (dt: number, state: RootState) => boolean) {
  useFrame((state, delta) => {
    if (step(Math.min(delta, MAX_STEP), state)) state.invalidate()
  })
}

function Wake({ paused, onFail }: { paused: boolean; onFail: () => void }) {
  const invalidate = useThree((s) => s.invalidate)
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    if (!paused) invalidate()
  }, [paused, invalidate])
  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', onFail)
    return () => canvas.removeEventListener('webglcontextlost', onFail)
  }, [gl, onFail])
  return null
}

/** Soft all-round studio fill, generated once per canvas. */
function StudioFill() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const invalidate = useThree((s) => s.invalidate)
  const texture = useMemo(() => {
    const generator = new PMREMGenerator(gl)
    const target = generator.fromScene(new RoomEnvironment(), 0.04)
    generator.dispose()
    return target.texture
  }, [gl])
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
  distance,
  shadowSpan,
  shadowOpacity = 0.26,
  wall = true,
  children,
}: {
  paused: boolean
  lite: boolean
  onFail: () => void
  distance: number
  /** Half the width and height the shadow-casting light has to cover. */
  shadowSpan: number
  shadowOpacity?: number
  /** False when the scene brings its own `ShadowWall`, turned with its pieces. */
  wall?: boolean
  children: ReactNode
}) {
  return (
    <Canvas
      flat
      shadows="percentage"
      frameloop={paused ? 'never' : 'demand'}
      dpr={lite ? [1, 1.5] : [1, 2]}
      camera={{ fov: 28, near: 1, far: 80, position: [0, 0, distance] }}
      gl={{ antialias: true, alpha: true }}
      resize={{ scroll: false, debounce: 0 }}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
    >
      <Wake paused={paused} onFail={onFail} />
      <StudioFill />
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
      {children}
    </Canvas>
  )
}
