'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { Color, Euler, Group, InstancedMesh, Matrix4, Plane, Quaternion, Raycaster, Vector2, Vector3 } from 'three'
import { HERO_ROWS, knollLayout, type PieceKind } from '@/lib/scenes/knoll'
import { readScenePalette } from '@/lib/scenes/palette'
import { buildPiece } from '../parts'
import { ShadowWall, StudioCanvas, useActiveFrame } from '../StudioCanvas'
import type { SceneContext } from '../SceneStage'

const LAYOUT_WIDTH = 8.6
const DISTANCE = 22
/** Height of the button row under the pieces on narrow screens, in pixels. */
const BUTTON_ROW = 104
const FIRST_TIDY = 0.7
const STAGGER = 0.028
const REST = 0.003

interface Body {
  kind: PieceKind
  index: number
  home: Vector3
  loose: Vector3
  looseTurn: Quaternion
  position: Vector3
  velocity: Vector3
  turn: Quaternion
  spin: Vector3
  /** Clock time at which this piece starts heading home. */
  freeUntil: number
}

/** Repeatable, so the opening scatter is the same composition every visit. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function createBodies(rows: PieceKind[][]): Body[] {
  const random = seeded(20)
  const counts: Partial<Record<PieceKind, number>> = {}
  return knollLayout(rows, LAYOUT_WIDTH).map((slot, i) => {
    const index = counts[slot.kind] ?? 0
    counts[slot.kind] = index + 1
    const loose = new Vector3((random() - 0.5) * 12, (random() - 0.5) * 10.5, 0.8 + random() * 3.6)
    const looseTurn = new Quaternion().setFromEuler(
      new Euler((random() - 0.5) * 2.2, (random() - 0.5) * 2.2, (random() - 0.5) * 3),
    )
    return {
      kind: slot.kind,
      index,
      home: new Vector3(slot.x, slot.y, 0),
      loose,
      looseTurn,
      position: loose.clone(),
      velocity: new Vector3(),
      turn: looseTurn.clone(),
      spin: new Vector3(random() - 0.5, random() - 0.5, random() - 0.5),
      freeUntil: FIRST_TIDY + i * STAGGER,
    }
  })
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function Pieces({ lite, scatterSignal }: { lite: boolean; scatterSignal: number }) {
  const group = useRef<Group>(null)
  const meshes = useRef<Partial<Record<PieceKind, InstancedMesh | null>>>({})
  const { invalidate, gl, camera, size, viewport } = useThree()

  const palette = useMemo(() => readScenePalette(), [])
  const bodies = useMemo(() => createBodies(lite ? HERO_ROWS.slice(0, 4) : HERO_ROWS), [lite])
  const kinds = useMemo(() => {
    const found = [...new Set(bodies.map((b) => b.kind))]
    return found.map((kind) => ({
      kind,
      count: bodies.filter((b) => b.kind === kind).length,
      geometry: buildPiece(kind, palette),
    }))
  }, [bodies, palette])
  useEffect(() => () => kinds.forEach((k) => k.geometry.dispose()), [kinds])

  // Mutable simulation state. Lives outside React on purpose: it changes every
  // frame and nothing renders from it.
  const sim = useRef({
    clock: 0,
    pointer: new Vector2(),
    pointerActive: false,
    stirring: false,
    hand: new Vector3(),
    lastHand: new Vector3(),
    pendingBurst: null as null | 'pointer' | 'all',
    scroll: 0,
    tilt: new Vector2(),
  })

  const wide = size.width >= 1024
  // Beside the headline on wide screens, below it on narrow ones.
  const scale = wide
    ? Math.min((viewport.width * 0.43) / LAYOUT_WIDTH, (viewport.height * 0.7) / 8)
    : (viewport.width * 0.86) / LAYOUT_WIDTH
  // On narrow screens the layout reserves this space above the buttons.
  const unitsPerPixel = viewport.height / size.height
  const trayHeight = scale * 5.2
  const origin: [number, number, number] = wide
    ? [viewport.width * 0.235, -viewport.height * 0.02, 0]
    : [0, -viewport.height / 2 + BUTTON_ROW * unitsPerPixel + trayHeight / 2, 0]

  useEffect(() => {
    bodies
      .filter((b) => b.kind === 'block')
      .forEach((b, i) => {
        const tint = [palette.green, palette.blue, palette.coral, palette.yellow][i % 4]
        meshes.current.block?.setColorAt(b.index, new Color(tint))
      })
    if (meshes.current.block?.instanceColor) meshes.current.block.instanceColor.needsUpdate = true
    invalidate()
  }, [bodies, palette, invalidate])

  useEffect(() => {
    if (scatterSignal === 0) return
    sim.current.pendingBurst = 'all'
    invalidate()
  }, [scatterSignal, invalidate])

  useEffect(() => {
    const s = sim.current
    const section = gl.domElement.closest('section')
    if (!section) return
    const locate = (event: MouseEvent) => {
      const rect = gl.domElement.getBoundingClientRect()
      s.pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      )
      invalidate()
    }
    const isControl = (target: EventTarget | null) => target instanceof Element && target.closest('a, button')
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      s.pointerActive = true
      locate(event)
    }
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && !isControl(event.target)) s.stirring = true
    }
    const onUp = () => {
      s.stirring = false
    }
    // A tap or click knocks nearby pieces loose. A swipe never becomes a click,
    // so scrolling a phone past the hero leaves it alone.
    const onClick = (event: MouseEvent) => {
      if (isControl(event.target)) return
      locate(event)
      s.pendingBurst = 'pointer'
    }
    const onLeave = () => {
      s.pointerActive = false
      invalidate()
    }
    const onScroll = () => {
      s.scroll = smoothstep(0.25, 0.95, window.scrollY / window.innerHeight)
      invalidate()
    }
    onScroll()
    section.addEventListener('pointermove', onMove)
    section.addEventListener('pointerdown', onDown)
    section.addEventListener('pointerleave', onLeave)
    section.addEventListener('click', onClick)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      section.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerdown', onDown)
      section.removeEventListener('pointerleave', onLeave)
      section.removeEventListener('click', onClick)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('scroll', onScroll)
    }
  }, [gl, invalidate])

  const scratch = useMemo(
    () => ({
      ray: new Raycaster(),
      plane: new Plane(new Vector3(0, 0, 1), 0),
      target: new Vector3(),
      away: new Vector3(),
      matrix: new Matrix4(),
      one: new Vector3(1, 1, 1),
      flat: new Quaternion(),
      goal: new Quaternion(),
      step: new Quaternion(),
      euler: new Euler(),
    }),
    [],
  )

  useActiveFrame((dt) => {
    const s = sim.current
    const t = scratch
    const root = group.current
    if (!root) return false
    s.clock += dt
    let busy = s.clock < FIRST_TIDY + bodies.length * STAGGER

    // Turn the whole table a little towards the pointer.
    const wantX = s.pointerActive ? s.pointer.x : 0
    const wantY = s.pointerActive ? s.pointer.y : 0
    s.tilt.x += (wantX - s.tilt.x) * Math.min(1, dt * 4)
    s.tilt.y += (wantY - s.tilt.y) * Math.min(1, dt * 4)
    if (Math.abs(wantX - s.tilt.x) + Math.abs(wantY - s.tilt.y) > REST) busy = true
    root.rotation.set(-0.1 - s.tilt.y * 0.07, -0.2 + s.tilt.x * 0.1, 0.02)
    root.updateMatrixWorld()

    t.ray.setFromCamera(s.pointer, camera)
    if (t.ray.ray.intersectPlane(t.plane, t.target)) {
      s.lastHand.copy(s.hand)
      root.worldToLocal(s.hand.copy(t.target))
    }

    const burst = s.pendingBurst
    s.pendingBurst = null

    for (let i = 0; i < bodies.length; i += 1) {
      const b = bodies[i]
      const dx = b.position.x - s.hand.x
      const dy = b.position.y - s.hand.y
      const near = Math.hypot(dx, dy)

      if (burst === 'all' || (burst === 'pointer' && near < 3.2)) {
        const power = burst === 'all' ? 7 : 9 * (1 - near / 3.2) + 2
        t.away.set(dx, dy, 0)
        if (burst === 'all') t.away.copy(b.loose).sub(b.position).setZ(0)
        t.away.normalize().multiplyScalar(power)
        b.velocity.add(t.away)
        b.velocity.z += power * 0.9
        b.freeUntil = s.clock + 0.95 + i * STAGGER * 0.6
      } else if (s.stirring && near < 1.7) {
        b.velocity.addScaledVector(t.away.copy(s.hand).sub(s.lastHand), 5)
        b.velocity.z += dt * 26
        b.freeUntil = s.clock + 1.1 + (i % 9) * STAGGER
      }

      const free = s.clock < b.freeUntil
      if (free) {
        // Drifting: light drag, kept in frame, never through the wall.
        b.velocity.multiplyScalar(Math.exp(-dt * 1.6))
        b.velocity.x -= Math.max(0, Math.abs(b.position.x) - 5.6) * Math.sign(b.position.x) * dt * 30
        b.velocity.y -= Math.max(0, Math.abs(b.position.y) - 5) * Math.sign(b.position.y) * dt * 30
        b.velocity.z += (2 - b.position.z) * dt * 3
        const speed = 0.5 + b.velocity.length() * 0.45
        t.euler.set(b.spin.x * dt * speed * 3, b.spin.y * dt * speed * 3, b.spin.z * dt * speed * 3)
        b.turn.multiply(t.step.setFromEuler(t.euler)).normalize()
        busy = true
      } else {
        // Heading home, or part way back to loose as the hero scrolls away.
        t.target.copy(b.home).lerp(b.loose, s.scroll)
        if (s.pointerActive && near < 1.7 && s.scroll < 0.5) {
          const lift = (1 - near / 1.7) ** 2
          t.target.z += lift * 1.1
          t.target.x += (dx / (near || 1)) * lift * 0.35
          t.target.y += (dy / (near || 1)) * lift * 0.35
          t.euler.set(-dy * lift * 0.5, dx * lift * 0.5, 0)
          t.goal.setFromEuler(t.euler)
        } else {
          t.goal.copy(t.flat)
        }
        t.goal.slerp(b.looseTurn, s.scroll)
        t.away.copy(t.target).sub(b.position)
        if (t.away.lengthSq() > REST * REST || b.velocity.lengthSq() > REST * REST || b.turn.angleTo(t.goal) > REST) {
          busy = true
        }
        b.velocity.addScaledVector(t.away, dt * 85).multiplyScalar(Math.exp(-dt * 12.5))
        b.turn.slerp(t.goal, 1 - Math.exp(-dt * 9))
      }
      b.position.addScaledVector(b.velocity, dt)
      if (b.position.z < 0) {
        b.position.z = 0
        b.velocity.z *= -0.25
      }
      t.matrix.compose(b.position, b.turn, t.one)
      meshes.current[b.kind]?.setMatrixAt(b.index, t.matrix)
    }
    for (const { kind } of kinds) {
      const mesh = meshes.current[kind]
      if (mesh) mesh.instanceMatrix.needsUpdate = true
    }
    return busy
  })

  return (
    <group ref={group} position={origin} scale={scale}>
      <ShadowWall opacity={0.24} />
      {kinds.map(({ kind, count, geometry }) => (
        <instancedMesh
          key={`${kind}-${count}`}
          ref={(mesh) => {
            meshes.current[kind] = mesh
          }}
          args={[geometry, undefined, count]}
          castShadow
          receiveShadow
          frustumCulled={false}
        >
          <meshStandardMaterial vertexColors roughness={0.62} />
        </instancedMesh>
      ))}
    </group>
  )
}

export function HeroScene({ scatterSignal, ...context }: SceneContext & { scatterSignal: number }) {
  return (
    <StudioCanvas {...context} distance={DISTANCE} shadowSpan={13} wall={false}>
      <Pieces lite={context.lite} scatterSignal={scatterSignal} />
    </StudioCanvas>
  )
}
