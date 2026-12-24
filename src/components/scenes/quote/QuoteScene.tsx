'use client'

import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import { Group, MathUtils, Mesh, MeshStandardMaterial, Plane, Vector3 } from 'three'
import { sampleEmails } from '@/content/sampleEmails'
import { readScenePalette } from '@/lib/scenes/palette'
import { isThrownIn, type QuoteState } from '@/lib/scenes/quoteMachine'
import { box, disc, merge, part } from '../parts'
import { StudioCanvas, useActiveFrame } from '../StudioCanvas'
import type { SceneContext } from '../SceneStage'
import { cardTexture, chipTexture, emailTexture } from './textures'

const SHEET: [number, number] = [2.9, 3.48]
const CHIP: [number, number] = [2.42, 0.463]
const DRAG_PLANE = new Plane(new Vector3(0, 0, 1), -1.2)

/** Machine in the middle, emails before it and the quote after it. */
function arrangement(portrait: boolean) {
  return portrait
    ? {
        span: [6.9, 11.6] as const,
        desk: new Vector3(-1.75, 3.7, 0.3),
        machine: new Vector3(1.55, 0.7, 0),
        card: new Vector3(-1.35, -3.6, 0.3),
        size: 0.92,
      }
    : {
        span: [13.4, 6.9] as const,
        desk: new Vector3(-4.7, -0.45, 0.3),
        machine: new Vector3(0, -0.75, 0),
        card: new Vector3(4.7, -0.35, 0.3),
        size: 1,
      }
}

/** Frame-rate independent ease towards a value. */
const approach = (from: number, to: number, rate: number, dt: number) => MathUtils.lerp(from, to, 1 - Math.exp(-rate * dt))

function Workshop({
  state,
  lite,
  onFeed,
}: {
  state: QuoteState
  lite: boolean
  onFeed: (email: number) => void
}) {
  const { viewport, invalidate, gl } = useThree()
  const portrait = viewport.width < viewport.height * 1.15
  const place = useMemo(() => arrangement(portrait), [portrait])
  const fit = Math.min(viewport.width / place.span[0], viewport.height / place.span[1])
  const hopper = useMemo(
    () => new Vector3(place.machine.x, place.machine.y + 1.75 * place.size, 0.95),
    [place],
  )

  const palette = useMemo(() => readScenePalette(), [])
  const art = useMemo(() => {
    const textures = {
      emails: sampleEmails.map((email) => emailTexture(email, palette)),
      chips: sampleEmails.map((email) => Object.values(email.fields).map((value) => chipTexture(value, palette))),
      card: cardTexture(palette),
    }
    const sheet = box(SHEET[0], SHEET[1], 0.07, 0.035)
    const chip = box(CHIP[0], CHIP[1], 0.09, 0.045)
    const c = palette
    const body = merge([
      part(box(3.5, 2.7, 1.7, 0.3), c.paper, 0, 0, 0.85),
      part(box(3.72, 0.34, 1.86, 0.16), c.coral, 0, -1.28, 0.85),
      // Hopper: a flared mouth around a dark slot.
      part(box(3.3, 0.5, 1.5, 0.2), c.coral, 0, 1.5, 0.85),
      part(box(2.7, 0.06, 0.9, 0.03), c.ink, 0, 1.75, 0.85),
      // Window onto the rollers.
      part(box(2.3, 1.15, 0.08, 0.04), c.ink, -0.3, 0.25, 1.7),
      // Two dials, a lamp holder and an outlet.
      part(disc(0.31, 0.08), c.ink, 1.28, -0.46, 1.7),
      part(disc(0.17, 0.12), c.yellow, 1.28, 0.7, 1.74),
      part(disc(0.17, 0.12), c.coral, 1.28, 0.24, 1.74),
      part(box(2.3, 0.24, 0.1, 0.05), c.ink, -0.3, -0.75, 1.68),
    ])
    const spokes = [0, 1, 2, 3].map((i) => part(box(0.2, 1.0, 0.16, 0.06).rotateZ((i * Math.PI) / 4), c.yellow))
    const gear = merge([...spokes, part(disc(0.38, 0.2), c.yellow), part(disc(0.13, 0.26), c.ink)])
    const lamp = disc(0.26, 0.26)
    const tick = merge([
      part(disc(0.42, 0.12), c.green),
      part(box(0.13, 0.27, 0.06, 0.03).rotateZ(0.8), c.paper, -0.13, -0.05, 0.08),
      part(box(0.13, 0.48, 0.06, 0.03).rotateZ(-0.7), c.paper, 0.08, 0.02, 0.08),
    ])
    return { textures, sheet, chip, body, gear, lamp, tick }
  }, [palette])

  useEffect(
    () => () => {
      art.textures.emails.forEach((t) => t.dispose())
      art.textures.chips.flat().forEach((t) => t.dispose())
      art.textures.card.dispose()
      ;[art.sheet, art.chip, art.body, art.gear, art.lamp, art.tick].forEach((g) => g.dispose())
    },
    [art],
  )

  const sheets = useRef<(Group | null)[]>([])
  const chips = useRef<(Group | null)[]>([])
  const machine = useRef<Group>(null)
  const gears = useRef<(Mesh | null)[]>([])
  const lampMaterial = useRef<MeshStandardMaterial>(null)
  const card = useRef<Group>(null)
  const tick = useRef<Mesh>(null)
  const root = useRef<Group>(null)

  const sim = useRef({
    clock: 0,
    phase: state.phase,
    phaseStart: 0,
    drag: null as null | { email: number; offset: Vector3; velocity: Vector3; last: Vector3; at: number; moved: boolean },
    gearSpeed: 0,
    ready: false,
  })

  useEffect(() => {
    invalidate()
  }, [state, invalidate, place])

  // Dragging. Mouse only: on touch, a tap feeds the sheet and a swipe scrolls.
  const point = useMemo(() => new Vector3(), [])
  const toLocal = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      event.ray.intersectPlane(DRAG_PLANE, point)
      return root.current ? root.current.worldToLocal(point) : point
    },
    [point],
  )
  const onDown = (email: number) => (event: ThreeEvent<PointerEvent>) => {
    if (event.pointerType !== 'mouse') return
    const sheet = sheets.current[email]
    if (!sheet || (state.email === email && state.phase !== 'done' && state.phase !== 'idle')) return
    event.stopPropagation()
    ;(event.target as Element).setPointerCapture(event.pointerId)
    const at = toLocal(event)
    sim.current.drag = {
      email,
      offset: sheet.position.clone().sub(at).setZ(0),
      velocity: new Vector3(),
      last: at.clone(),
      at: performance.now(),
      moved: false,
    }
    gl.domElement.style.cursor = 'grabbing'
    invalidate()
  }
  const onMove = (event: ThreeEvent<PointerEvent>) => {
    const drag = sim.current.drag
    if (!drag) return
    const at = toLocal(event)
    const now = performance.now()
    const dt = Math.max(0.008, (now - drag.at) / 1000)
    if (at.distanceTo(drag.last) > 0.01) drag.moved = true
    drag.velocity.lerp(at.clone().sub(drag.last).divideScalar(dt), 0.5)
    drag.last.copy(at)
    drag.at = now
    invalidate()
  }
  const onUp = (event: ThreeEvent<PointerEvent>) => {
    const drag = sim.current.drag
    if (!drag) return
    sim.current.drag = null
    ;(event.target as Element).releasePointerCapture(event.pointerId)
    gl.domElement.style.cursor = 'grab'
    const { x, y } = drag.last
    const stale = performance.now() - drag.at > 90
    const release = { x, y, vx: stale ? 0 : drag.velocity.x, vy: stale ? 0 : drag.velocity.y }
    if (drag.moved && isThrownIn(release, hopper, 1.7)) onFeed(drag.email)
    invalidate()
  }
  const onClick = (email: number) => (event: ThreeEvent<MouseEvent>) => {
    // A plain press works too. `delta` is how far the pointer travelled.
    if (event.delta > 6) return
    event.stopPropagation()
    onFeed(email)
  }

  const t = useMemo(() => ({ goal: new Vector3(), slot: new Vector3(), mid: new Vector3(), from: new Vector3() }), [])

  useActiveFrame((dt) => {
    const s = sim.current
    s.clock += dt
    if (s.phase !== state.phase) {
      s.phase = state.phase
      s.phaseStart = s.clock
    }
    const since = s.clock - s.phaseStart
    const { phase, email } = state
    const working = phase === 'feeding' || phase === 'reading' || phase === 'filling'
    let busy = working || since < 1.6 || !s.ready || s.drag !== null

    // Emails: the one in use goes in, the rest wait on the desk.
    const waiting = sampleEmails.map((_, i) => i).filter((i) => !(i === email && working))
    if (email !== null && !working) waiting.push(waiting.splice(waiting.indexOf(email), 1)[0])
    sheets.current.forEach((sheet, i) => {
      if (!sheet) return
      const drag = s.drag?.email === i ? s.drag : null
      let turn = 0
      let size = place.size
      let rate = 9
      if (drag) {
        t.goal.copy(drag.last).add(drag.offset).setZ(1.9)
        turn = MathUtils.clamp(-drag.velocity.x * 0.02, -0.35, 0.35)
        rate = 26
      } else if (i === email && working) {
        const over = phase === 'feeding' && since < 0.32
        t.goal.copy(hopper)
        if (over) t.goal.y += 1.7
        else t.goal.y -= 1.9
        size = 0.72 * place.size
        rate = over ? 12 : 9
      } else {
        const depth = waiting.indexOf(i)
        t.goal.copy(place.desk)
        t.goal.x += depth * 0.22
        t.goal.y += depth * 0.3
        t.goal.z += (2 - depth) * 0.34
        turn = [0.045, -0.09, 0.13][depth] ?? 0
        // Coming back from inside the machine: reappear on the desk.
        if (i === email && sheet.position.distanceTo(hopper) < 2.2 && phase === 'done') {
          sheet.position.copy(t.goal)
          sheet.scale.setScalar(0.01)
        }
      }
      if (!s.ready) sheet.position.copy(t.goal)
      if (sheet.position.distanceTo(t.goal) > 0.004) busy = true
      sheet.position.set(
        approach(sheet.position.x, t.goal.x, rate, dt),
        approach(sheet.position.y, t.goal.y, rate, dt),
        approach(sheet.position.z, t.goal.z, rate, dt),
      )
      sheet.rotation.z = approach(sheet.rotation.z, turn, 10, dt)
      sheet.scale.setScalar(approach(s.ready ? sheet.scale.x : size, size, 10, dt))
      // Once below the rim the sheet is inside the body; stop drawing it.
      sheet.visible = !(i === email && working && sheet.position.y < hopper.y - 1.35)
    })

    // Machine: breathes while it reads, hops when it swallows and delivers.
    if (machine.current) {
      const shake = phase === 'reading' ? Math.sin(s.clock * 38) * 0.035 : 0
      const gulp = phase === 'reading' ? Math.max(0, 1 - since * 4) * 0.12 : 0
      const squash = (phase === 'reading' ? Math.sin(s.clock * 13) * 0.022 : 0) + gulp
      machine.current.position.set(place.machine.x + shake, place.machine.y, 0.25)
      // Tipped towards the viewer, so the slot on top can be seen.
      machine.current.rotation.x = 0.17
      machine.current.scale.set((1 + squash * 0.7) * place.size, (1 - squash) * place.size, place.size)
    }
    s.gearSpeed = approach(s.gearSpeed, working ? 5.5 : 0, 5, dt)
    if (s.gearSpeed > 0.02) busy = true
    gears.current.forEach((gear, i) => gear && gear.rotateZ((i ? 1 : -1) * s.gearSpeed * dt))
    if (lampMaterial.current) {
      const on = phase === 'reading' ? 0.5 + 0.5 * Math.sin(s.clock * 16) : phase === 'filling' ? 1 : 0
      lampMaterial.current.emissiveIntensity = approach(lampMaterial.current.emissiveIntensity, on * 0.9, 14, dt)
    }

    // Details: out of the outlet, over in an arc, into their fields.
    const landed = phase === 'done'
    chips.current.forEach((chip, i) => {
      if (!chip) return
      if (phase !== 'filling' && !landed) {
        chip.scale.setScalar(approach(chip.scale.x, 0.0001, 16, dt))
        chip.visible = chip.scale.x > 0.02
        if (phase !== 'feeding') chip.visible = false
        return
      }
      const p = landed ? 1 : MathUtils.clamp((since - i * 0.17) / 0.72, 0, 1)
      const e = 1 - (1 - p) ** 3
      t.slot.set(0, SHEET[1] * (0.5 - (270 + i * 184) / 768), 0.09).multiplyScalar(place.size)
      if (card.current) t.slot.applyEuler(card.current.rotation).add(card.current.position)
      t.from.set(place.machine.x - 0.3 * place.size, place.machine.y - 0.75 * place.size, 1.8)
      t.mid.copy(t.from).lerp(t.slot, 0.5)
      t.mid.y += portrait ? 0.2 : 2.1
      t.mid.z += 2
      const q = 1 - e
      chip.position
        .copy(t.from)
        .multiplyScalar(q * q)
        .addScaledVector(t.mid, 2 * q * e)
        .addScaledVector(t.slot, e * e)
      chip.rotation.z = Math.sin(e * Math.PI) * (i % 2 ? 0.5 : -0.5)
      chip.scale.setScalar(MathUtils.lerp(0.35, 1, Math.min(1, p * 2.2)) * place.size)
      chip.visible = p > 0
    })

    if (card.current) {
      const cheer = landed ? Math.sin(Math.min(1, since / 0.5) * Math.PI) : 0
      card.current.position.copy(place.card)
      card.current.position.z += cheer * 0.7
      card.current.rotation.set(0, 0, -0.03 + cheer * 0.05)
      card.current.scale.setScalar(place.size)
    }
    if (tick.current) {
      const wanted = landed ? 1 : 0
      const next = approach(tick.current.scale.x, wanted, landed ? 11 : 18, dt)
      tick.current.scale.setScalar(Math.max(0.0001, next))
      tick.current.visible = next > 0.02
      if (Math.abs(next - wanted) > 0.01) busy = true
    }
    s.ready = true
    return busy
  })

  const chipSet = art.textures.chips[state.email ?? 0]

  return (
    <group ref={root} scale={fit}>
      <group ref={machine}>
        <mesh geometry={art.body} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.6} />
        </mesh>
        {[-0.78, 0.18].map((x, i) => (
          <mesh
            key={x}
            ref={(m) => {
              gears.current[i] = m
            }}
            geometry={art.gear}
            position={[x, 0.25, 1.82]}
            rotation={[0, 0, i * 0.4]}
            castShadow={!lite}
          >
            <meshStandardMaterial vertexColors roughness={0.55} />
          </mesh>
        ))}
        <mesh geometry={art.lamp} position={[1.28, -0.46, 1.74]}>
          <meshStandardMaterial
            ref={lampMaterial}
            color={palette.studio}
            emissive={palette.yellow}
            emissiveIntensity={0}
            roughness={0.35}
          />
        </mesh>
      </group>

      {sampleEmails.map((email, i) => (
        <group
          key={email.subject}
          ref={(g) => {
            sheets.current[i] = g
          }}
          onPointerDown={onDown(i)}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClick={onClick(i)}
          onPointerOver={(event) => {
            event.stopPropagation()
            if (!sim.current.drag) gl.domElement.style.cursor = 'grab'
          }}
          onPointerOut={() => {
            if (!sim.current.drag) gl.domElement.style.cursor = ''
          }}
        >
          <mesh geometry={art.sheet} castShadow receiveShadow>
            <meshStandardMaterial color={palette.paper} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.037]} receiveShadow>
            <planeGeometry args={[SHEET[0] - 0.08, SHEET[1] - 0.08]} />
            <meshStandardMaterial map={art.textures.emails[i]} roughness={0.8} />
          </mesh>
        </group>
      ))}

      <group ref={card}>
        <mesh geometry={art.sheet} castShadow receiveShadow>
          <meshStandardMaterial color={palette.paper} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0.037]} receiveShadow>
          <planeGeometry args={[SHEET[0] - 0.08, SHEET[1] - 0.08]} />
          <meshStandardMaterial map={art.textures.card} roughness={0.7} />
        </mesh>
        <mesh ref={tick} geometry={art.tick} position={[1.12, 1.4, 0.14]} scale={0.0001} castShadow>
          <meshStandardMaterial vertexColors roughness={0.5} />
        </mesh>
      </group>

      {chipSet.map((texture, i) => (
        <group
          key={i}
          ref={(g) => {
            chips.current[i] = g
          }}
          visible={false}
        >
          <mesh geometry={art.chip} castShadow>
            <meshStandardMaterial color={palette.yellow} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.047]}>
            <planeGeometry args={[CHIP[0] - 0.1, CHIP[1] - 0.06]} />
            <meshStandardMaterial map={texture} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function QuoteScene({
  state,
  onFeed,
  ...context
}: SceneContext & { state: QuoteState; onFeed: (email: number) => void }) {
  return (
    <StudioCanvas {...context} distance={24} shadowSpan={11} shadowOpacity={0.34}>
      <Workshop state={state} lite={context.lite} onFeed={onFeed} />
    </StudioCanvas>
  )
}
