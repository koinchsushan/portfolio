'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import {
  Color,
  Group,
  IcosahedronGeometry,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  TorusGeometry,
} from 'three'
import { gateMessages, onboardingLines } from '@/content/roomScripts'
import type { GateState } from '@/lib/scenes/gate'
import { readScenePalette } from '@/lib/scenes/palette'
import { raycastAsBall } from '@/lib/scenes/raycastAsBall'
import { approach, fontFamily, labelTexture } from '../drawing'
import { box, bubbleShape, disc, merge, part, slab } from '../parts'
import type { SceneContext } from '../SceneStage'
import { StudioCanvas, useActiveFrame } from '../StudioCanvas'

const PHONE_X = 3.2
const START_X = -2.55
const WAIT_X = -1.95

function arrangement(portrait: boolean) {
  return portrait
    ? { span: [6.9, 9.6], orb: [0, 1.0, 1.15], caption: [0, 3.55], row: [-0.25, -2.75, 0.77] }
    : { span: [13.6, 6.9], orb: [-4.4, -0.85, 1.4], caption: [-4.3, 2.12], row: [2.05, -0.15, 1] }
}

function Stage({
  gate,
  line,
  talking,
  onTalk,
  onSend,
}: {
  gate: GateState
  line: number | null
  talking: boolean
  onTalk: () => void
  onSend: (message: number) => void
}) {
  const { viewport, invalidate, gl } = useThree()
  const portrait = viewport.width < viewport.height * 1.15
  const place = useMemo(() => arrangement(portrait), [portrait])
  const fit = Math.min(viewport.width / place.span[0], viewport.height / place.span[1])
  const c = useMemo(() => readScenePalette(), [])

  const art = useMemo(() => {
    const body = fontFamily('--font-body')
    const text = (value: string, ground: string, ink: string) =>
      labelTexture(value, { width: 640, height: 224, ground, ink, font: `600 $ ${body}`, max: 78 })
    const captions = [
      text('Tap me to talk', c.paper, c.ink),
      ...onboardingLines.map(({ who, text: t }) => (who === 'orb' ? text(t, c.paper, c.ink) : text(t, c.ink, c.paper))),
    ]
    const messages = gateMessages.map(({ text: t }) => text(t, c.paper, c.ink))
    const captionShape = slab(bubbleShape(3.9, 1.4, 0.42), 0.14, 0.04)
    const bubble = slab(bubbleShape(2.4, 0.98, 0.3), 0.2, 0.04)
    const orb = new IcosahedronGeometry(1, 24)
    const ring = new TorusGeometry(1, 0.025, 8, 72)
    const stand = merge([
      part(box(1.9, 0.34, 1.5, 0.16), c.ink, 0, -1.22, 0.8),
      part(box(1.3, 0.2, 1.1, 0.1), c.paper, 0, -0.98, 0.8),
      part(disc(0.07, 0.06), c.matcha, 0.7, -1.22, 1.56),
    ])
    const frame = merge([
      part(box(1.34, 4.3, 0.16, 0.08), c.ink, 0, 0, 0.08),
      part(box(1.6, 1.3, 1.7, 0.24), c.paper, 0, 1.62, 0.85),
      part(box(1.6, 1.0, 1.7, 0.24), c.paper, 0, -1.55, 0.85),
      part(box(1.72, 0.16, 1.8, 0.07), c.olive, 0, 1.0, 0.85),
      part(box(1.72, 0.16, 1.8, 0.07), c.olive, 0, -1.08, 0.85),
    ])
    const shutter = merge(
      [0, 1, 2, 3, 4].map((i) => part(box(0.34, 0.42, 1.2, 0.05), i % 2 ? c.olive : c.paper, 0, -0.84 + i * 0.42, 0.85)),
    )
    const phone = merge([
      part(box(2.36, 4.3, 0.34, 0.3), c.ink, 0, 0, 0.17),
      part(box(2.08, 3.7, 0.04, 0.02), c.studio, 0, 0, 0.35),
      part(box(0.7, 0.1, 0.03, 0.015), c.studio, 0, 2.0, 0.35),
      part(box(1.3, 0.34, 0.05, 0.025), c.paper, -0.28, 1.4, 0.38),
      part(box(1.1, 0.34, 0.05, 0.025), c.matcha, 0.4, 0.94, 0.38),
    ])
    const yes = merge([
      part(disc(0.36, 0.1), c.olive),
      part(box(0.11, 0.23, 0.06, 0.03).rotateZ(0.8), c.paper, -0.11, -0.04, 0.07),
      part(box(0.11, 0.41, 0.06, 0.03).rotateZ(-0.7), c.paper, 0.07, 0.02, 0.07),
    ])
    const no = merge([
      part(disc(0.36, 0.1), c.ink),
      part(box(0.11, 0.46, 0.06, 0.03).rotateZ(0.785), c.paper, 0, 0, 0.07),
      part(box(0.11, 0.46, 0.06, 0.03).rotateZ(-0.785), c.paper, 0, 0, 0.07),
    ])
    return { captions, messages, captionShape, bubble, orb, ring, stand, frame, shutter, phone, yes, no }
  }, [c])
  useEffect(
    () => () => {
      ;[...art.captions, ...art.messages].forEach((t) => t.dispose())
      ;[art.captionShape, art.bubble, art.orb, art.ring, art.stand, art.frame, art.shutter, art.phone, art.yes, art.no].forEach((g) =>
        g.dispose(),
      )
    },
    [art],
  )

  // Ripples the orb's surface along its normals. `level` is its voice.
  const wobble = useMemo(() => ({ time: { value: 0 }, level: { value: 0.03 } }), [])
  const orbMaterial = useMemo(() => {
    // Whisked matcha: their green, let down with a lot of milk.
    const milk = new Color(c.matcha).lerp(new Color(c.paper), 0.34)
    const material = new MeshStandardMaterial({ color: milk, roughness: 0.32, emissive: milk, emissiveIntensity: 0.3 })
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = wobble.time
      shader.uniforms.uLevel = wobble.level
      shader.vertexShader = `
        uniform float uTime;
        uniform float uLevel;
        float ripple(vec3 p) {
          return (sin(p.x * 5.1 + uTime * 2.3) + sin(p.y * 6.3 - uTime * 3.1) + sin(p.z * 5.7 + uTime * 1.7 + p.x * 3.0)) * uLevel;
        }
        ${shader.vertexShader}`
        .replace(
          '#include <beginnormal_vertex>',
          `vec3 sideways = normalize(cross(normal, vec3(0.31, 0.92, 0.23)));
          vec3 upwards = cross(normal, sideways);
          float here = ripple(position);
          vec3 objectNormal = normalize(normal
            - sideways * (ripple(position + sideways * 0.05) - here) / 0.05
            - upwards * (ripple(position + upwards * 0.05) - here) / 0.05);`,
        )
        .replace('#include <begin_vertex>', 'vec3 transformed = position + normal * ripple(position);')
    }
    return material
  }, [c, wobble])
  useEffect(() => () => orbMaterial.dispose(), [orbMaterial])

  const orb = useRef<Mesh>(null)
  const rings = useRef<(Mesh | null)[]>([])
  const captions = useRef<(Group | null)[]>([])
  const bubbles = useRef<(Group | null)[]>([])
  const shutter = useRef<Mesh>(null)
  const yes = useRef<Mesh>(null)
  const no = useRef<Mesh>(null)
  const lamp = useRef<MeshStandardMaterial>(null)
  const sim = useRef({ clock: 0, phase: gate.phase, since: 0, line, lineSince: 9 })

  useEffect(() => invalidate(), [gate, line, talking, place, invalidate])

  useActiveFrame((dt) => {
    const s = sim.current
    s.clock += dt
    s.since += dt
    s.lineSince += dt
    if (s.phase !== gate.phase) {
      s.phase = gate.phase
      s.since = 0
    }
    if (s.line !== line) {
      s.line = line
      s.lineSince = 0
    }

    // The orb: rolls with its own voice, listens quietly to the visitor.
    const speaking = talking && line !== null && onboardingLines[line]?.who === 'orb'
    const syllables = 0.55 + 0.45 * Math.sin(s.clock * 11) * Math.sin(s.clock * 4.7)
    wobble.time.value = s.clock
    wobble.level.value = approach(wobble.level.value, speaking ? 0.018 * syllables + 0.01 : 0.006, 9, dt)
    orb.current?.scale.setScalar(1 + (speaking ? 0.05 * syllables : 0.015 * Math.sin(s.clock * 1.6)))
    rings.current.forEach((ring, i) => {
      if (!ring) return
      const cycle = (s.clock * 0.75 + i / 3) % 1
      ring.scale.setScalar(1.05 + cycle * 0.58)
      const material = ring.material as MeshBasicMaterial
      material.opacity = approach(material.opacity, speaking ? (1 - cycle) * 0.85 : 0, 10, dt)
      ring.visible = material.opacity > 0.01
    })
    captions.current.forEach((caption, i) => {
      if (!caption) return
      const showing = i === (line === null ? 0 : line + 1)
      const next = approach(caption.scale.x, showing ? 1 : 0, showing ? 13 : 26, dt)
      caption.scale.setScalar(Math.max(0.0001, next))
      caption.visible = next > 0.03
      caption.rotation.z = showing ? Math.sin(Math.min(1, s.lineSince * 2) * Math.PI) * 0.05 : 0
    })

    // The gate.
    const { phase } = gate
    const active = gate.message ?? 0
    const t = s.since
    bubbles.current.forEach((bubble, i) => {
      if (!bubble) return
      if (i !== active) {
        bubble.visible = false
        bubble.scale.setScalar(0.0001)
        return
      }
      bubble.visible = true
      let x = START_X
      let z = 0.65
      let y = 0
      let size = 1
      let lean = 0
      if (phase === 'travelling') x = MathUtils.lerp(START_X, WAIT_X, MathUtils.smoothstep(t, 0, 0.6))
      else if (phase === 'checking') {
        x = WAIT_X
        y = Math.sin(t * 20) * 0.03
      } else if (phase === 'delivered') {
        const p = MathUtils.smoothstep(t, 0.08, 0.95)
        x = MathUtils.lerp(WAIT_X, PHONE_X - 0.08, p)
        y = Math.sin(p * Math.PI) * 0.1 - p * 0.15
        size = 1 - p * 0.28
        lean = Math.sin(p * Math.PI) * -0.06
        z = 0.65 - p * 0.1
      } else if (phase === 'stopped') {
        // Lunges, meets the shutter, and is knocked back to where it began.
        if (t < 0.16) x = MathUtils.lerp(WAIT_X, -1.42, t / 0.16)
        else {
          const back = t - 0.16
          x = START_X + (-1.42 - START_X) * Math.exp(-back * 4.2) * Math.cos(back * 5)
          lean = Math.exp(-back * 3) * Math.sin(back * 13) * 0.22
        }
      }
      bubble.position.set(x, y, z)
      bubble.rotation.z = lean
      const grown = approach(bubble.scale.x, size, 16, dt)
      const squash = phase === 'stopped' && t > 0.1 && t < 0.3 ? 0.8 : 1
      bubble.scale.set(grown * squash, grown / squash ** 0.5, grown)
    })
    if (shutter.current) {
      const shut = phase === 'stopped' && t < 2.4
      shutter.current.position.y = approach(shutter.current.position.y, shut ? 0 : 1.75, shut ? 34 : 7, dt)
      // Stays inside the housing until it is needed.
      shutter.current.visible = shutter.current.position.y < 1.6
    }
    for (const [mark, on] of [
      [yes.current, phase === 'delivered' && t > 0.25],
      [no.current, phase === 'stopped' && t > 0.12],
    ] as const) {
      if (!mark) continue
      const next = approach(mark.scale.x, on ? 1 : 0, 15, dt)
      mark.scale.setScalar(Math.max(0.0001, next))
      mark.visible = next > 0.03
    }
    if (lamp.current) {
      lamp.current.emissiveIntensity = phase === 'checking' ? 0.5 + 0.5 * Math.sin(t * 24) : approach(lamp.current.emissiveIntensity, 0, 12, dt)
    }
    // The orb is never quite still, so this scene runs whenever it is in view.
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

  return (
    <group scale={fit}>
      <group position={[place.orb[0], place.orb[1], 0]} scale={place.orb[2]} onClick={onTalk} {...pointer}>
        <mesh ref={orb} geometry={art.orb} material={orbMaterial} raycast={raycastAsBall} position={[0, 0.02, 1.05]} castShadow />
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            ref={(m) => {
              rings.current[i] = m
            }}
            geometry={art.ring}
            position={[0, 0.02, 0.3]}
            visible={false}
          >
            <meshBasicMaterial color={c.paper} transparent opacity={0} />
          </mesh>
        ))}
        <mesh geometry={art.stand} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.6} />
        </mesh>
      </group>

      {art.captions.map((texture, i) => (
        <group
          key={i}
          ref={(g) => {
            captions.current[i] = g
          }}
          position={[place.caption[0], place.caption[1], 0.5]}
          scale={0.0001}
        >
          {/* The visitor's lines are dark and lean the other way. */}
          <mesh geometry={art.captionShape} castShadow rotation-y={i > 0 && onboardingLines[i - 1].who === 'you' ? Math.PI : 0} position-z={i > 0 && onboardingLines[i - 1].who === 'you' ? 0.14 : 0}>
            <meshStandardMaterial color={i > 0 && onboardingLines[i - 1].who === 'you' ? c.ink : c.paper} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.19]}>
            <planeGeometry args={[3.45, 1.2075]} />
            <meshStandardMaterial map={texture} roughness={0.7} />
          </mesh>
        </group>
      ))}

      <group position={[place.row[0], place.row[1], 0]} scale={place.row[2]}>
        <mesh geometry={art.frame} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.62, 1.72]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.36, 0.36, 0.08, 28]} />
          <meshStandardMaterial ref={lamp} color={c.studio} emissive={c.matcha} emissiveIntensity={0} roughness={0.4} />
        </mesh>
        <mesh ref={yes} geometry={art.yes} position={[0, 1.62, 1.8]} scale={0.0001}>
          <meshStandardMaterial vertexColors roughness={0.5} />
        </mesh>
        <mesh ref={no} geometry={art.no} position={[0, 1.62, 1.8]} scale={0.0001}>
          <meshStandardMaterial vertexColors roughness={0.5} />
        </mesh>
        <mesh ref={shutter} geometry={art.shutter} position={[0, 1.75, 0]} castShadow>
          <meshStandardMaterial vertexColors roughness={0.55} />
        </mesh>
        <mesh geometry={art.phone} position={[PHONE_X, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.55} />
        </mesh>
        {art.messages.map((texture, i) => (
          <group
            key={i}
            ref={(g) => {
              bubbles.current[i] = g
            }}
            position={[START_X, 0, 0.65]}
            scale={0.0001}
            onClick={() => onSend(i)}
            {...pointer}
          >
            <mesh geometry={art.bubble} castShadow>
              <meshStandardMaterial color={c.paper} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.25]}>
              <planeGeometry args={[2.24, 0.784]} />
              <meshStandardMaterial map={texture} roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

export function VoiceScene({
  gate,
  line,
  talking,
  onTalk,
  onSend,
  ...context
}: SceneContext & Parameters<typeof Stage>[0]) {
  return (
    <StudioCanvas {...context} distance={24} shadowSpan={11} shadowOpacity={0.3}>
      <Stage gate={gate} line={line} talking={talking} onTalk={onTalk} onSend={onSend} />
    </StudioCanvas>
  )
}
