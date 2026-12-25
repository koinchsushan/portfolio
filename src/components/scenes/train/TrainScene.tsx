'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { Group, Mesh, MeshStandardMaterial } from 'three'
import { trainModules } from '@/content/trainModules'
import { readScenePalette } from '@/lib/scenes/palette'
import type { TrainState } from '@/lib/scenes/train'
import { approach, fontFamily, labelTexture } from '../drawing'
import { box, disc, merge, part } from '../parts'
import type { SceneContext } from '../SceneStage'
import { StudioCanvas, useActiveFrame } from '../StudioCanvas'

const CAR = 2.05
/** Each module keeps its own pace once it has its own track. */
const SPEED = [1.5, 1.05, 1.85, 1.25, 1.65]

function arrangement(portrait: boolean) {
  return portrait
    ? { span: [6.9, 8.6], lane: 1.5, inner: 2.45, coupled: 0.44, control: 0.37, small: 0.8 }
    : { span: [13.4, 6.9], lane: 1.22, inner: 5.0, coupled: 0.91, control: 0.56, small: 0.93 }
}

function Yard({
  state,
  onLever,
  onToggle,
}: {
  state: TrainState
  onLever: () => void
  onToggle: (module: number) => void
}) {
  const { viewport, invalidate, gl } = useThree()
  const portrait = viewport.width < viewport.height * 1.15
  const place = useMemo(() => arrangement(portrait), [portrait])
  const fit = Math.min(viewport.width / place.span[0], viewport.height / place.span[1])
  const c = useMemo(() => readScenePalette(), [])

  const art = useMemo(() => {
    const body = fontFamily('--font-body')
    const paints: [ground: string, ink: string][] = [
      // Mobile app, Eligibility, Claims and Remittance as vivekahealth.com
      // colours them. Fraud has none there, so it takes the one left over.
      [c.mobile, c.ink],
      [c.eligibility, c.ink],
      [c.claims, c.paper],
      [c.remittance, c.ink],
      [c.payments, c.ink],
    ]
    const cars = trainModules.map((name, i) => {
      const [paint, ink] = paints[i]
      const windows = c.navy
      return {
        geometry: merge([
          part(box(CAR, 0.84, 0.9, 0.16), paint, 0, 0.08, 0.5),
          part(box(CAR - 0.3, 0.09, 0.7, 0.04), windows, 0, 0.53, 0.5),
          ...[-0.66, -0.22, 0.22, 0.66].map((x) => part(box(0.32, 0.2, 0.05, 0.025), windows, x, 0.31, 0.95)),
          part(box(0.24, 0.1, 0.2, 0.04), c.ink, CAR / 2 + 0.04, -0.22, 0.5),
          ...[-0.62, 0.62].flatMap((x) => [
            part(disc(0.17, 0.86), c.ink, x, -0.37, 0.5),
            part(disc(0.07, 0.04), c.studio, x, -0.37, 0.95),
          ]),
        ]),
        label: labelTexture(name, { width: 512, height: 112, ground: paint, ink, font: `700 $ ${body}`, max: 84 }),
      }
    })
    const rail = merge([part(box(18, 0.07, 0.14, 0.03), c.navy, 0, 0, 0.5), part(box(18, 0.07, 0.14, 0.03), c.navy, 0, 0, 0.14)])
    const portal = part(box(4, 12, 1.7, 0.36), c.navy, 0, 0, 0.85)
    const plate = part(box(0.76, 1.9, 0.08, 0.04), c.studio, 0, 0, 0.04)
    const handle = merge([part(box(0.15, 1.05, 0.15, 0.07), c.paper, 0, 0.5, 0), part(disc(0.27, 0.36), c.claims, 0, 1.05, 0.02)])
    const lamp = disc(0.28, 0.12)
    return { cars, rail, portal, plate, handle, lamp }
  }, [c])
  useEffect(
    () => () => {
      art.cars.forEach(({ geometry, label }) => {
        geometry.dispose()
        label.dispose()
      })
      ;[art.rail, art.portal, art.plate, art.handle, art.lamp].forEach((g) => g.dispose())
    },
    [art],
  )

  const cars = useRef<(Group | null)[]>([])
  const rails = useRef<(Mesh | null)[]>([])
  const lever = useRef<Group>(null)
  const stop = useRef<MeshStandardMaterial>(null)
  const go = useRef<MeshStandardMaterial>(null)
  const sim = useRef({ clock: 0, ready: false, speed: SPEED.map(() => 0) })
  useEffect(() => invalidate(), [state, place, invalidate])

  useActiveFrame((dt) => {
    const s = sim.current
    s.clock += dt
    const { coupled, held } = state
    const wrap = place.inner + CAR * 0.75
    const laneY = (i: number) => (2 - i) * place.lane

    // Every couple of seconds the stuck train strains against the signal.
    const beat = s.clock % 2.2
    const strain = coupled && beat < 0.5 ? Math.sin((beat / 0.5) * Math.PI) * 0.09 : 0

    cars.current.forEach((car, i) => {
      if (!car) return
      const isHeld = held.includes(i)
      const y = coupled ? 0 : laneY(i)
      const size = coupled ? place.coupled : place.small
      if (coupled) {
        const goal = (i - 2) * (CAR + 0.09) * place.coupled + strain * (1 + i * 0.12)
        car.position.x = s.ready ? approach(car.position.x, goal, 6, dt) : goal
        s.speed[i] = 0
      } else {
        // Held inside a tunnel, a module first comes out where it can be seen.
        const inView = Math.abs(car.position.x) < place.inner - CAR * 0.55 * size
        s.speed[i] = approach(s.speed[i], isHeld && inView ? 0 : SPEED[i], isHeld ? 7 : 2.5, dt)
        car.position.x += s.speed[i] * dt * (portrait ? 0.8 : 1)
        if (car.position.x > wrap) car.position.x = -wrap
      }
      car.position.y = s.ready ? approach(car.position.y, y, 7, dt) : y
      car.position.z = 0
      car.scale.setScalar(s.ready ? approach(car.scale.x, size, 7, dt) : size)
      const rolling = !coupled && !isHeld
      car.rotation.z = rolling ? Math.sin(s.clock * 9 + i * 2) * 0.006 : approach(car.rotation.z, isHeld ? 0.035 : 0, 9, dt)
    })
    rails.current.forEach((rail, i) => {
      if (!rail) return
      const middle = i === 2
      const size = coupled ? place.coupled : place.small
      rail.position.y = laneY(i) - 0.55 * size
      const wanted = middle || !coupled ? 1 : 0
      rail.scale.x = s.ready ? approach(rail.scale.x, Math.max(0.0001, wanted), 6, dt) : Math.max(0.0001, wanted)
      rail.visible = rail.scale.x > 0.01
    })
    if (lever.current) {
      const angle = coupled ? 0.42 : -0.42
      lever.current.rotation.z = s.ready ? approach(lever.current.rotation.z, angle, 13, dt) : angle
    }
    if (stop.current && go.current) {
      stop.current.emissiveIntensity = coupled ? 0.55 : 0
      stop.current.color.set(coupled ? c.claims : c.studio)
      go.current.color.set(coupled ? c.studio : c.remittance)
      go.current.emissiveIntensity = coupled ? 0 : 0.45
    }
    s.ready = true
    // Something is always moving here: a straining train or running modules.
    return true
  })

  const pointer = {
    onPointerOver: () => {
      gl.domElement.style.cursor = 'pointer'
    },
    onPointerOut: () => {
      gl.domElement.style.cursor = ''
    },
  }
  const side = place.inner + 2

  return (
    <group scale={fit}>
      {trainModules.map((name, i) => (
        <mesh
          key={name}
          ref={(m) => {
            rails.current[i] = m
          }}
          geometry={art.rail}
          receiveShadow
        >
          <meshStandardMaterial vertexColors roughness={0.6} />
        </mesh>
      ))}
      {art.cars.map(({ geometry, label }, i) => (
        <group
          key={trainModules[i]}
          ref={(g) => {
            cars.current[i] = g
          }}
          onClick={(event) => {
            event.stopPropagation()
            if (state.coupled) onLever()
            else onToggle(i)
          }}
          {...pointer}
        >
          <mesh geometry={geometry} castShadow receiveShadow>
            <meshStandardMaterial vertexColors roughness={0.58} />
          </mesh>
          <mesh position={[0, -0.05, 0.956]}>
            <planeGeometry args={[1.62, 0.354]} />
            <meshStandardMaterial map={label} roughness={1} />
          </mesh>
        </group>
      ))}
      {[-side, side].map((x) => (
        <mesh key={x} geometry={art.portal} position={[x, 0, 0]} castShadow>
          <meshStandardMaterial vertexColors roughness={0.7} />
        </mesh>
      ))}
      <group position={[-place.inner - place.control, 0, 1.7]} scale={place.control / 0.62} onClick={onLever} {...pointer}>
        <mesh geometry={art.plate}>
          <meshStandardMaterial vertexColors roughness={0.6} />
        </mesh>
        <group ref={lever} position={[0, -0.35, 0.18]}>
          <mesh geometry={art.handle} castShadow>
            <meshStandardMaterial vertexColors roughness={0.45} />
          </mesh>
        </group>
      </group>
      <group position={[place.inner + place.control, 0, 1.7]} scale={place.control / 0.62}>
        <mesh geometry={art.plate}>
          <meshStandardMaterial vertexColors roughness={0.6} />
        </mesh>
        <mesh geometry={art.lamp} position={[0, 0.42, 0.12]}>
          <meshStandardMaterial ref={stop} color={c.studio} emissive={c.claims} emissiveIntensity={0} roughness={0.4} />
        </mesh>
        <mesh geometry={art.lamp} position={[0, -0.42, 0.12]}>
          <meshStandardMaterial ref={go} color={c.studio} emissive={c.remittance} emissiveIntensity={0} roughness={0.4} />
        </mesh>
      </group>
    </group>
  )
}

export function TrainScene({ state, onLever, onToggle, ...context }: SceneContext & Parameters<typeof Yard>[0]) {
  return (
    <StudioCanvas {...context} distance={24} shadowSpan={11} shadowOpacity={0.24}>
      <Yard state={state} onLever={onLever} onToggle={onToggle} />
    </StudioCanvas>
  )
}
