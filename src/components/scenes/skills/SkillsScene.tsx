'use client'

import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import { CuboidCollider, Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { Color, Plane, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { skillGroups } from '@/content'
import { skillBlocks } from '@/content/skillBlocks'
import { GROUP_COLOURS } from '@/lib/scenes/skillColours'
import { draw, fontFamily } from '../drawing'
import type { SceneContext } from '../SceneStage'
import { ShadowWall, StudioCanvas, useActiveFrame, useStarted } from '../StudioCanvas'
import { icons } from './icons'

const SIZE = 1.34
const DEPTH = 1.5
/** Fastest a block can leave the hand, so a hard fling stays in the box. */
const MAX_THROW = 22

/** Repeatable, so the pile lands much the same way each visit. */
const scatter = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x) - 0.5
}

function faceTexture(index: number) {
  const { skill, label, icon } = skillBlocks[index]
  const group = skillGroups.findIndex((g) => g.skills.includes(skill))
  const style = getComputedStyle(document.documentElement)
  const { block, text } = GROUP_COLOURS[group]
  const name = label ?? skill.replace(/ \(.*\)$/, '')
  return draw(320, 320, (ctx) => {
    ctx.fillStyle = style.getPropertyValue(block).trim()
    ctx.fillRect(0, 0, 320, 320)
    ctx.fillStyle = style.getPropertyValue(text).trim()
    ctx.save()
    ctx.translate(160 - 72, 46)
    ctx.scale(6, 6)
    ctx.fill(new Path2D(icons[icon].path))
    ctx.restore()
    ctx.textAlign = 'center'
    let size = 50
    do {
      ctx.font = `700 ${size}px ${fontFamily('--font-body')}`
      size -= 2
    } while (ctx.measureText(name).width > 264 && size > 20)
    ctx.fillText(name, 160, 262)
  })
}

export interface Nudge {
  /** Which block to hop, or null to shake the whole pile. */
  block: number | null
  id: number
}

function Pile({
  shown,
  selected,
  nudge,
  onSelect,
}: {
  shown: number[]
  selected: number | null
  nudge: Nudge
  onSelect: (block: number) => void
}) {
  const { viewport, invalidate, gl } = useThree()
  const bodies = useRef<(RapierRigidBody | null)[]>([])
  const drag = useRef<null | { block: number; target: Vector3; from: [number, number]; moved: boolean }>(null)
  const clock = useRef(0)

  // The room is the size of the canvas, whatever that is, so the pile spreads
  // out on a desk and stacks up on a phone.
  const halfW = viewport.width / 2 - 0.25
  const floor = -viewport.height / 2 + 0.55

  const art = useMemo(
    () => ({
      box: new RoundedBoxGeometry(SIZE, SIZE, SIZE, 4, 0.16),
      faces: shown.map((i) => faceTexture(i)),
    }),
    [shown],
  )
  useEffect(
    () => () => {
      art.box.dispose()
      art.faces.forEach((t) => t.dispose())
    },
    [art],
  )
  useEffect(() => invalidate(), [shown, invalidate])

  useEffect(() => {
    if (nudge.id === 0) return
    bodies.current.forEach((body, i) => {
      if (!body || (nudge.block !== null && shown[i] !== nudge.block)) return
      const mass = body.mass()
      const all = nudge.block === null
      body.applyImpulse(
        {
          x: (all ? scatter(i, nudge.id) * 11 : 0) * mass,
          y: (all ? 9 + scatter(i, nudge.id + 7) * 7 : 7.5) * mass,
          z: (all ? scatter(i, nudge.id + 3) * 3 : 0) * mass,
        },
        true,
      )
      body.applyTorqueImpulse({ x: scatter(i, nudge.id + 1) * mass, y: scatter(i, nudge.id + 2) * mass, z: scatter(i, nudge.id + 4) * mass }, true)
    })
    invalidate()
  }, [nudge, shown, invalidate])

  const plane = useMemo(() => new Plane(new Vector3(0, 0, 1), -(DEPTH + 0.6)), [])
  const point = useMemo(() => new Vector3(), [])

  useActiveFrame((dt) => {
    clock.current += dt
    const held = drag.current
    if (held?.moved) {
      const body = bodies.current[held.block]
      if (body) {
        // Pulled by its speed, not teleported, so letting go is a throw.
        const at = body.translation()
        point.set(held.target.x - at.x, held.target.y - at.y, held.target.z - at.z).multiplyScalar(14)
        point.clampLength(0, MAX_THROW)
        body.setLinvel(point, true)
        const spin = body.angvel()
        body.setAngvel({ x: spin.x * 0.9, y: spin.y * 0.9, z: spin.z * 0.9 }, true)
      }
    }
    // The physics starts asleep to us until its first steps have run.
    return clock.current < 1 || held !== null || bodies.current.some((body) => body?.isValid() && !body.isSleeping())
  })

  const locate = (event: ThreeEvent<PointerEvent>, into: Vector3) => {
    event.ray.intersectPlane(plane, into)
    into.x = Math.min(halfW - SIZE / 2, Math.max(-halfW + SIZE / 2, into.x))
    into.y = Math.max(floor + SIZE / 2, into.y)
  }
  const onDown = (block: number) => (event: ThreeEvent<PointerEvent>) => {
    if (event.pointerType !== 'mouse') return
    event.stopPropagation()
    ;(event.target as Element).setPointerCapture(event.pointerId)
    const target = new Vector3()
    locate(event, target)
    drag.current = { block, target, from: [event.clientX, event.clientY], moved: false }
    gl.domElement.style.cursor = 'grabbing'
    invalidate()
  }
  const onMove = (event: ThreeEvent<PointerEvent>) => {
    const held = drag.current
    if (!held) return
    if (Math.hypot(event.clientX - held.from[0], event.clientY - held.from[1]) > 6) held.moved = true
    locate(event, held.target)
    invalidate()
  }
  const onUp = (event: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return
    drag.current = null
    ;(event.target as Element).releasePointerCapture(event.pointerId)
    gl.domElement.style.cursor = 'grab'
    invalidate()
  }

  return (
    <>
      {/* Floor, two sides, a back wall just behind, and glass in front. */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[40, 1, 10]} position={[0, floor - 1, 0]} />
        <CuboidCollider args={[1, 60, 10]} position={[-halfW - 1, 40, 0]} />
        <CuboidCollider args={[1, 60, 10]} position={[halfW + 1, 40, 0]} />
        <CuboidCollider args={[40, 60, 1]} position={[0, 40, -1]} />
        <CuboidCollider args={[40, 60, 1]} position={[0, 40, DEPTH * 2 + 1.1]} />
      </RigidBody>
      {shown.map((block, i) => {
        const perRow = Math.max(2, Math.floor((halfW * 2) / (SIZE * 1.25)))
        return (
          <RigidBody
            key={skillBlocks[block].skill}
            ref={(body) => {
              bodies.current[i] = body
            }}
            colliders="cuboid"
            restitution={0.32}
            friction={0.75}
            linearDamping={0.12}
            angularDamping={0.5}
            ccd
            position={[
              ((i % perRow) - (perRow - 1) / 2) * SIZE * 1.22,
              viewport.height / 2 + 1.5 + Math.floor(i / perRow) * SIZE * 1.5,
              SIZE / 2 + 0.2 + (scatter(i, 5) + 0.5) * 1.4,
            ]}
            rotation={[scatter(i, 1) * 0.7, scatter(i, 2) * 0.7, scatter(i, 3) * 0.9]}
          >
            <mesh
              geometry={art.box}
              castShadow
              receiveShadow
              onPointerDown={onDown(i)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onClick={(event) => {
                event.stopPropagation()
                if (event.delta <= 6) onSelect(block)
              }}
              onPointerOver={(event) => {
                event.stopPropagation()
                if (!drag.current) gl.domElement.style.cursor = 'grab'
              }}
              onPointerOut={() => {
                if (!drag.current) gl.domElement.style.cursor = ''
              }}
            >
              <meshStandardMaterial
                map={art.faces[i]}
                roughness={0.62}
                emissive={GLOW}
                emissiveIntensity={selected === block ? 0.16 : 0}
              />
            </mesh>
          </RigidBody>
        )
      })}
    </>
  )
}

const GLOW = new Color('white')

/** Nothing falls until the scene can be seen. */
function Gravity({ paused, children }: { paused: boolean; children: ReactNode }) {
  const started = useStarted()
  return (
    <Physics gravity={[0, -24, 0]} paused={paused || !started}>
      {children}
    </Physics>
  )
}

export function SkillsScene({
  shown,
  selected,
  nudge,
  onSelect,
  ...context
}: SceneContext & Parameters<typeof Pile>[0]) {
  return (
    <StudioCanvas {...context} distance={24} shadowSpan={10} wall={false}>
      <ShadowWall opacity={0.2} />
        <Gravity paused={context.paused}>
          <Pile shown={shown} selected={selected} nudge={nudge} onSelect={onSelect} />
        </Gravity>
    </StudioCanvas>
  )
}
