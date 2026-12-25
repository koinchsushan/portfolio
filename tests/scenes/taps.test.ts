import { describe, expect, it } from 'vitest'
import { IcosahedronGeometry, Mesh, PerspectiveCamera, Raycaster, Vector2 } from 'three'
import { FOOTPRINT, heroRows, knollLayout } from '@/lib/scenes/knoll'
import { raycastAsBall } from '@/lib/scenes/raycastAsBall'

describe('tapping the orb', () => {
  const camera = new PerspectiveCamera(28, 0.75, 1, 80)
  camera.position.z = 24
  camera.updateMatrixWorld()
  const orb = new Mesh(new IcosahedronGeometry(1, 24))
  orb.raycast = raycastAsBall
  const tap = (x: number, y: number) => {
    const ray = new Raycaster()
    ray.setFromCamera(new Vector2(x, y), camera)
    return ray.intersectObject(orb)
  }

  // Two rows of triangles meet exactly down the middle, and a tap on the join
  // used to fall between them.
  it('never misses down the exact middle, whatever size the orb has breathed to', () => {
    for (let i = 0; i < 150; i += 1) {
      orb.position.set(0, 1, 1)
      orb.scale.setScalar(1.15 * (1 + 0.015 * Math.sin(i * 0.31)))
      orb.updateMatrixWorld()
      for (const y of [0.05, 0.12, 0.18, 0.25, 0.32]) expect(tap(0, y).length).toBeGreaterThan(0)
    }
  })
  it('still misses beside the orb', () => {
    expect(tap(0.6, 0.18)).toHaveLength(0)
    expect(tap(0, -0.4)).toHaveLength(0)
  })
})

describe('hero rows', () => {
  const height = (rows: ReturnType<typeof heroRows>) => {
    const slots = knollLayout(rows, 8.6)
    return Math.max(...slots.map((s) => s.y + FOOTPRINT[s.kind][1] / 2)) - Math.min(...slots.map((s) => s.y - FOOTPRINT[s.kind][1] / 2))
  }
  it('lays out only what fits under the text when the pieces sit below it', () => {
    for (const width of [320, 768, 800, 1023]) {
      expect(heroRows(width, false)).toHaveLength(4)
      expect(height(heroRows(width, false))).toBeLessThan(5.5)
    }
    for (const width of [1024, 1440]) expect(heroRows(width, false)).toHaveLength(6)
  })
  // The scene starts again from its opening scatter whenever it is handed a
  // different list, so the same rows have to be the very same list.
  it('hands back the same list when a tablet is turned', () => {
    expect(heroRows(1180, true)).toHaveLength(4)
    expect(heroRows(820, true)).toBe(heroRows(1180, true))
    expect(heroRows(700, true)).toBe(heroRows(800, false))
  })
})
