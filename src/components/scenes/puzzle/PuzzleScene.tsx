'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import { Color, Group, InstancedMesh, MathUtils, Matrix4, Plane, Quaternion, Ray, Vector3 } from 'three'
import { cardPlacements } from '@/content/cardPlacements'
import { BOARD, CARDS, isAvailable, judge, type Card, type PuzzleState } from '@/lib/scenes/cardPuzzle'
import { readScenePalette, type ScenePalette } from '@/lib/scenes/palette'
import { approach, draw, fontFamily } from '../drawing'
import { box, merge, part } from '../parts'
import type { SceneContext } from '../SceneStage'
import { ShadowWall, StudioCanvas, useActiveFrame } from '../StudioCanvas'

const CELL = 1.22
const SIZE = BOARD * CELL
const FACE: [number, number] = [0.9, 1.1]
const TILT = -0.62
const LIFT = 1.1
const HEAT_CELLS = cardPlacements.length
const PEAK = Math.max(...cardPlacements.flat())

function arrangement(portrait: boolean) {
  return portrait
    ? {
        span: [6.2, 8.2],
        board: [0, 1.75],
        hand: (i: number) => (i < 6 ? [(i - 2.5) * 0.98, -1.75] : [(i - 7) * 0.98, -3.05]),
      }
    : {
        span: [11.7, 5.3],
        board: [-2.2, -0.1],
        hand: (i: number) => [2.0 + (i % 3) * 1.2, 1.42 - Math.floor(i / 3) * 1.42],
      }
}

const SUIT_PATHS = {
  hearts: 'M0 38C-20 18-42 2-40-18C-38-38-12-42 0-20C12-42 38-38 40-18C42 2 20 18 0 38Z',
  diamonds: 'M0-44L32 0L0 44L-32 0Z',
  spades: 'M0-42C20-20 42-6 40 12C38 30 14 32 5 18C6 30 10 38 16 42H-16C-10 38-6 30-5 18C-14 32-38 30-40 12C-42-6-20-20 0-42Z',
  clubs: 'M-5 14C-14 28-42 26-42 4C-42-12-26-20-14-13C-26-30-14-44 0-44C14-44 26-30 14-13C26-20 42-12 42 4C42 26 14 28 5 14C6 28 10 36 16 42H-16C-10 36-6 28-5 14Z',
}

function faceTexture(card: Card, c: ScenePalette) {
  return draw(360, 440, (ctx) => {
    ctx.fillStyle = card.rank === 'blank' ? c.studio : c.paper
    ctx.fillRect(0, 0, 360, 440)
    if (!card.suit) {
      ctx.strokeStyle = c.ink
      ctx.globalAlpha = 0.45
      ctx.lineWidth = 8
      ctx.setLineDash([24, 18])
      ctx.strokeRect(44, 44, 272, 352)
      return
    }
    ctx.fillStyle = card.suit === 'hearts' || card.suit === 'diamonds' ? c.coral : c.ink
    ctx.save()
    ctx.translate(180, 322)
    ctx.scale(1.55, 1.55)
    ctx.fill(new Path2D(SUIT_PATHS[card.suit]))
    ctx.restore()
    ctx.fillStyle = c.ink
    ctx.font = `800 220px ${fontFamily('--font-anybody')}`
    ctx.textAlign = 'center'
    ctx.fillText(card.rank === 'king' ? 'K' : 'Q', 180, 216)
  })
}

const cellCentre = (cell: number): [number, number] => [
  ((cell % BOARD) + 0.5) * CELL - SIZE / 2,
  SIZE / 2 - (Math.floor(cell / BOARD) + 0.5) * CELL,
]

function Table({
  state,
  heat,
  onPlace,
  onCycle,
}: {
  state: PuzzleState
  heat: boolean
  onPlace: (card: number, cell: number | null) => void
  onCycle: (cell: number) => void
}) {
  const { viewport, invalidate, gl } = useThree()
  const portrait = viewport.width < viewport.height * 1.15
  const place = useMemo(() => arrangement(portrait), [portrait])
  const fit = Math.min(viewport.width / place.span[0], viewport.height / place.span[1])
  const c = useMemo(() => readScenePalette(), [])
  const [selected, setSelected] = useState<number | null>(null)
  const { solved } = judge(state)

  const art = useMemo(() => {
    const dark = `#${new Color(c.green).multiplyScalar(0.42).getHexString()}`
    const light = `#${new Color(c.green).lerp(new Color(c.paper), 0.05).getHexString()}`
    return {
      faces: CARDS.map((card) => faceTexture(card, c)),
      card: box(FACE[0], FACE[1], 0.08, 0.04),
      tray: merge([part(box(SIZE + 0.4, SIZE + 0.4, 0.22, 0.1), dark, 0, 0, 0.11)]),
      cell: box(CELL - 0.1, CELL - 0.1, 0.06, 0.03),
      light,
      bar: box(1, 1, 1, 0.06).translate(0, 0, 0.5),
    }
  }, [c])
  useEffect(
    () => () => {
      art.faces.forEach((t) => t.dispose())
      ;[art.card, art.tray, art.cell, art.bar].forEach((g) => g.dispose())
    },
    [art],
  )

  const table = useRef<Group>(null)
  const board = useRef<Group>(null)
  const cells = useRef<Group>(null)
  const bars = useRef<InstancedMesh>(null)
  const cards = useRef<(Group | null)[]>([])
  const sim = useRef({
    clock: 0,
    solvedAt: null as number | null,
    heat: heat ? 1 : 0,
    ready: false,
    drag: null as null | { card: number; at: Vector3; from: [number, number]; moved: boolean },
  })

  useEffect(() => {
    const mesh = bars.current
    if (!mesh) return
    const [low, mid, high] = [new Color(c.paper), new Color(c.yellow), new Color(c.coral)]
    cardPlacements.flat().forEach((n, i) => {
      const t = n / PEAK
      mesh.setColorAt(i, t < 0.4 ? low.clone().lerp(mid, t / 0.4) : mid.clone().lerp(high, (t - 0.4) / 0.6))
    })
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [c])
  useEffect(() => invalidate(), [state, heat, selected, place, invalidate])

  const t = useMemo(
    () => ({
      goal: new Vector3(),
      held: new Plane(new Vector3(0, 0, 1), -LIFT),
      surface: new Plane(new Vector3(0, 0, 1), -0.25),
      drop: new Vector3(),
      inverse: new Matrix4(),
      ray: new Ray(),
      matrix: new Matrix4(),
      turn: new Quaternion(),
      size: new Vector3(),
    }),
    [],
  )

  /** Where the pointer meets a level of the table, in table units. */
  const locate = (event: ThreeEvent<PointerEvent>, into: Vector3, level: Plane) => {
    if (!table.current) return
    t.inverse.copy(table.current.matrixWorld).invert()
    t.ray.copy(event.ray).applyMatrix4(t.inverse)
    t.ray.intersectPlane(level, into)
  }
  const cellUnder = (point: Vector3) => {
    const col = Math.floor((point.x - place.board[0] + SIZE / 2) / CELL)
    const row = Math.floor((SIZE / 2 - (point.y - place.board[1])) / CELL)
    return col >= 0 && col < BOARD && row >= 0 && row < BOARD ? row * BOARD + col : null
  }

  const onDown = (card: number) => (event: ThreeEvent<PointerEvent>) => {
    if (event.pointerType !== 'mouse' || heat) return
    event.stopPropagation()
    ;(event.target as Element).setPointerCapture(event.pointerId)
    const at = new Vector3()
    locate(event, at, t.held)
    sim.current.drag = { card, at, from: [event.clientX, event.clientY], moved: false }
    gl.domElement.style.cursor = 'grabbing'
  }
  const onMove = (event: ThreeEvent<PointerEvent>) => {
    const { drag } = sim.current
    if (!drag) return
    // `event.delta` is only filled in for clicks, so measure the drag here.
    if (Math.hypot(event.clientX - drag.from[0], event.clientY - drag.from[1]) > 6) drag.moved = true
    locate(event, drag.at, t.held)
    invalidate()
  }
  const onUp = (event: ThreeEvent<PointerEvent>) => {
    const { drag } = sim.current
    if (!drag) return
    sim.current.drag = null
    ;(event.target as Element).releasePointerCapture(event.pointerId)
    gl.domElement.style.cursor = 'grab'
    if (drag.moved) {
      setSelected(null)
      // The card floats, so ask which square is under the pointer itself.
      locate(event, t.drop, t.surface)
      onPlace(drag.card, cellUnder(t.drop))
    }
    invalidate()
  }
  // Press a card in the hand to pick it up, then a square to put it down.
  // Press a card already on the board to change it.
  const onCardClick = (card: number) => (event: ThreeEvent<MouseEvent>) => {
    if (heat) return
    event.stopPropagation()
    if (event.delta > 6) return
    const cell = state.cells[card]
    if (cell === null) setSelected(selected === card ? null : card)
    else if (selected !== null) {
      onPlace(selected, cell)
      setSelected(null)
    } else onCycle(cell)
  }
  const onCellClick = (cell: number) => (event: ThreeEvent<MouseEvent>) => {
    if (heat || event.delta > 6) return
    event.stopPropagation()
    if (selected === null) onCycle(cell)
    else onPlace(selected, cell)
    setSelected(null)
  }

  useActiveFrame((dt) => {
    const s = sim.current
    s.clock += dt
    let busy = !s.ready || s.drag !== null
    if (solved && s.solvedAt === null) s.solvedAt = s.clock
    if (!solved) s.solvedAt = null
    const cheer = s.solvedAt === null ? 9 : s.clock - s.solvedAt
    if (cheer < 1.6) busy = true

    const before = s.heat
    s.heat = MathUtils.clamp(s.heat + (heat ? dt : -dt) / 1.5, 0, 1)
    if (s.heat !== before) busy = true

    // The board slides to the middle while it has the table to itself.
    if (board.current) {
      const x = heat ? 0 : place.board[0]
      const y = heat ? -0.75 : place.board[1]
      const p = board.current.position
      if (!s.ready) p.set(x, y, 0)
      if (Math.abs(p.x - x) + Math.abs(p.y - y) > 0.004) busy = true
      p.set(approach(p.x, x, 6, dt), approach(p.y, y, 6, dt), 0)
    }
    if (cells.current) cells.current.visible = s.heat < 0.12

    if (bars.current) {
      const unit = SIZE / HEAT_CELLS
      cardPlacements.forEach((row, r) =>
        row.forEach((n, col) => {
          const wave = MathUtils.smoothstep(s.heat * 1.9 - (r + col) * 0.06, 0, 1)
          t.goal.set((col + 0.5) * unit - SIZE / 2, SIZE / 2 - (r + 0.5) * unit, 0.2)
          t.size.set(unit * 0.84 * Math.min(1, wave * 5), unit * 0.84 * Math.min(1, wave * 5), 0.06 + (n / PEAK) * 1.6 * wave)
          if (wave === 0) t.size.setScalar(0.0001)
          bars.current?.setMatrixAt(r * HEAT_CELLS + col, t.matrix.compose(t.goal, t.turn, t.size))
        }),
      )
      bars.current.instanceMatrix.needsUpdate = true
      bars.current.visible = s.heat > 0
    }

    cards.current.forEach((card, i) => {
      if (!card) return
      const cell = state.cells[i]
      const dragging = s.drag?.card === i && s.drag.moved
      let rate = 11
      let lean = 0
      if (dragging && s.drag) {
        t.goal.copy(s.drag.at)
        rate = 28
      } else if (cell !== null) {
        const [x, y] = cellCentre(cell)
        t.goal.set(place.board[0] + x, place.board[1] + y, 0.3)
        const hop = MathUtils.clamp((cheer - ((cell % BOARD) + Math.floor(cell / BOARD)) * 0.09) / 0.5, 0, 1)
        t.goal.z += Math.sin(hop * Math.PI) * 0.9
      } else {
        const [x, y] = place.hand(i)
        t.goal.set(x, y, selected === i ? 0.6 : 0.05)
        lean = [0.05, -0.04, 0.02][i % 3]
        if (selected === i) lean = 0
      }
      // Cards travel over the table, not through it.
      const away = Math.hypot(card.position.x - t.goal.x, card.position.y - t.goal.y)
      if (!dragging) t.goal.z += Math.min(0.9, away * 0.5)
      const size = !isAvailable(state, i) || heat ? 0 : 1
      if (!s.ready) {
        card.position.copy(t.goal)
        card.scale.setScalar(size || 0.0001)
      }
      if (card.position.distanceTo(t.goal) > 0.004 || Math.abs(card.scale.x - size) > 0.004) busy = true
      card.position.set(
        approach(card.position.x, t.goal.x, rate, dt),
        approach(card.position.y, t.goal.y, rate, dt),
        approach(card.position.z, t.goal.z, rate, dt),
      )
      card.rotation.z = approach(card.rotation.z, lean, 9, dt)
      card.scale.setScalar(Math.max(0.0001, approach(card.scale.x, size, 12, dt)))
      card.visible = card.scale.x > 0.02
    })
    s.ready = true
    return busy
  })

  const grab = {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation()
      if (!sim.current.drag && !heat) gl.domElement.style.cursor = 'grab'
    },
    onPointerOut: () => {
      if (!sim.current.drag) gl.domElement.style.cursor = ''
    },
  }

  return (
    <group scale={fit}>
      <group ref={table} rotation-x={TILT}>
        <ShadowWall opacity={0.3} />
        <group ref={board}>
          <mesh geometry={art.tray} castShadow receiveShadow>
            <meshStandardMaterial vertexColors roughness={0.85} />
          </mesh>
          <group ref={cells}>
            {Array.from({ length: BOARD * BOARD }, (_, cell) => {
              const [x, y] = cellCentre(cell)
              return (
                <mesh key={cell} geometry={art.cell} position={[x, y, 0.22]} receiveShadow onClick={onCellClick(cell)} {...grab}>
                  <meshStandardMaterial color={art.light} roughness={0.9} />
                </mesh>
              )
            })}
          </group>
          <instancedMesh
            ref={bars}
            args={[art.bar, undefined, HEAT_CELLS * HEAT_CELLS]}
            castShadow
            receiveShadow
            frustumCulled={false}
            visible={false}
          >
            <meshStandardMaterial roughness={0.6} />
          </instancedMesh>
        </group>
        {CARDS.map((_, i) => (
          <group
            key={i}
            ref={(g) => {
              cards.current[i] = g
            }}
            onPointerDown={onDown(i)}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onClick={onCardClick(i)}
            {...grab}
          >
            <mesh geometry={art.card} castShadow>
              <meshStandardMaterial color={c.paper} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.042]} receiveShadow>
              <planeGeometry args={[FACE[0] - 0.06, FACE[1] - 0.06]} />
              <meshStandardMaterial map={art.faces[i]} roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

export function PuzzleScene({ state, heat, onPlace, onCycle, ...context }: SceneContext & Parameters<typeof Table>[0]) {
  return (
    <StudioCanvas {...context} distance={24} shadowSpan={9} wall={false}>
      <Table state={state} heat={heat} onPlace={onPlace} onCycle={onCycle} />
    </StudioCanvas>
  )
}
