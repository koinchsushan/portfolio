import {
  BufferAttribute,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Shape,
  type BufferGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { PieceKind } from '@/lib/scenes/knoll'
import type { ScenePalette } from '@/lib/scenes/palette'

/** Paints one part a flat colour and strips what merging cannot share. */
export function part(geometry: BufferGeometry, color: string, x = 0, y = 0, z = 0): BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry
  flat.deleteAttribute('uv')
  flat.translate(x, y, z)
  const { r, g, b } = new Color(color)
  const count = flat.attributes.position.count
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) colors.set([r, g, b], i * 3)
  flat.setAttribute('color', new BufferAttribute(colors, 3))
  return flat
}

export const box = (w: number, h: number, d: number, radius = 0.05) =>
  new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 2.01, h / 2.01, d / 2.01))

export const disc = (radius: number, depth: number) => new CylinderGeometry(radius, radius, depth, 28).rotateX(Math.PI / 2)

export const slab = (shape: Shape, depth: number, bevel = 0.03) =>
  new ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 16 })

export function merge(parts: BufferGeometry[]): BufferGeometry {
  const merged = mergeGeometries(parts)
  if (!merged) throw new Error('Scene parts could not be merged')
  parts.forEach((p) => p.dispose())
  return merged
}

export function heartShape(s: number) {
  return new Shape()
    .moveTo(0, -s)
    .bezierCurveTo(-s * 0.5, -s * 0.45, -s * 1.05, -s * 0.05, -s * 0.95, s * 0.45)
    .bezierCurveTo(-s * 0.8, s * 1.0, -s * 0.15, s * 0.95, 0, s * 0.42)
    .bezierCurveTo(s * 0.15, s * 0.95, s * 0.8, s * 1.0, s * 0.95, s * 0.45)
    .bezierCurveTo(s * 1.05, -s * 0.05, s * 0.5, -s * 0.45, 0, -s)
}

function spadeParts(s: number, color: string, z: number) {
  const leaf = slab(heartShape(s), 0.02, 0.01).rotateZ(Math.PI)
  const stem = new Shape().moveTo(0, 0.02).lineTo(-s * 0.4, -s * 1.05).lineTo(s * 0.4, -s * 1.05)
  return [part(leaf, color, 0, s * 0.1, z), part(slab(stem, 0.02, 0.01), color, 0, 0, z)]
}

export function bubbleShape(w: number, h: number, r: number) {
  const [l, t] = [-w / 2, h / 2]
  return new Shape()
    .moveTo(l + r, t)
    .lineTo(-l - r, t)
    .quadraticCurveTo(-l, t, -l, t - r)
    .lineTo(-l, -t + r)
    .quadraticCurveTo(-l, -t, -l - r, -t)
    .lineTo(l + r * 1.9, -t)
    .lineTo(l + r * 0.55, -t - 0.2)
    .lineTo(l + r * 0.8, -t + 0.02)
    .quadraticCurveTo(l, -t + 0.06, l, -t + r)
    .lineTo(l, t - r)
    .quadraticCurveTo(l, t, l + r, t)
}

/** Every piece is built facing the viewer with its back on z = 0. */
export function buildPiece(kind: PieceKind, c: ScenePalette): BufferGeometry {
  switch (kind) {
    case 'envelope': {
      const flap = new Shape().moveTo(-0.7, 0.46).lineTo(0.7, 0.46).lineTo(0.06, -0.1).quadraticCurveTo(0, -0.15, -0.06, -0.1)
      return merge([
        part(box(1.5, 1.05, 0.14), c.paper, 0, 0, 0.07),
        part(slab(flap, 0.015, 0.012), c.studio, 0, 0, 0.145),
        part(disc(0.13, 0.06), c.night, 0, -0.08, 0.2),
      ])
    }
    case 'heart':
      return merge([
        part(box(0.8, 1.12, 0.07, 0.035), c.paper, 0, 0, 0.035),
        part(slab(heartShape(0.22), 0.02, 0.01), c.coral, 0, 0, 0.07),
      ])
    case 'spade':
      return merge([part(box(0.8, 1.12, 0.07, 0.035), c.paper, 0, 0, 0.035), ...spadeParts(0.21, c.ink, 0.07)])
    case 'bubble':
      return merge([
        part(slab(bubbleShape(1.18, 0.74, 0.26), 0.16, 0.04), c.matcha, 0, 0.1, 0.04),
        ...[-0.27, 0, 0.27].map((x) => part(disc(0.075, 0.04), c.paper, x, 0.1, 0.25)),
      ])
    case 'car':
      return merge([
        part(box(1.86, 0.62, 0.5, 0.13), c.teal, 0, 0.1, 0.25),
        part(box(1.6, 0.1, 0.4, 0.05), c.navy, 0, 0.44, 0.25),
        ...[-0.55, 0, 0.55].map((x) => part(box(0.36, 0.26, 0.06, 0.03), c.ink, x, 0.16, 0.5)),
        ...[-0.55, 0.55].flatMap((x) => [
          part(disc(0.17, 0.46), c.ink, x, -0.28, 0.27),
          part(disc(0.07, 0.04), c.paper, x, -0.28, 0.51),
        ]),
      ])
    case 'block':
      // White, so each copy can take its own colour.
      return merge([part(box(0.82, 0.82, 0.82, 0.12), 'white', 0, 0, 0.41)])
    case 'quote':
      return merge([
        part(box(0.95, 1.25, 0.08, 0.04), c.paper, 0, 0, 0.04),
        part(box(0.71, 0.2, 0.03, 0.015), c.night, 0, 0.4, 0.09),
        ...[0.13, -0.05, -0.23].map((y) => part(box(0.71, 0.06, 0.02, 0.01), c.studio, 0, y, 0.085)),
        part(disc(0.12, 0.04), c.lime, 0.24, -0.42, 0.095),
      ])
  }
}
