import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { OG_COLOURS } from '@/lib/ogCard'
const css = readFileSync('src/styles/tokens.css', 'utf8')

const PALETTE = {
  studio: '#E3E6EB', ink: '#15171C', paper: '#F4F6F9', coral: '#FF6B5E',
  'rail-yellow': '#FFC62B', 'airmail-blue': '#2450E6', 'table-green': '#0F6B4B',
  matcha: '#79AB48', teal: '#4FC4CE', night: '#121C0C', lime: '#96EA63',
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('design tokens', () => {
  it('defines the palette tokens with the exact spec values', () => {
    for (const [n, hex] of Object.entries(PALETTE)) expect(css).toMatch(new RegExp(`--${n}:\\s*${hex}`, 'i'))
  })
  it('keeps every text and background pair at WCAG AA', () => {
    const { ink, paper, studio, coral } = PALETTE
    for (const [text, ground] of [
      [ink, studio], [ink, coral], [ink, PALETTE['rail-yellow']],
      [paper, PALETTE['airmail-blue']], [paper, PALETTE['table-green']],
      [PALETTE['airmail-blue'], studio],
      [ink, PALETTE.matcha], [ink, PALETTE.teal], [paper, PALETTE.night],
      [PALETTE.lime, PALETTE.night],
    ]) expect(contrast(text, ground)).toBeGreaterThanOrEqual(4.5)
  })
  it('draws share images in the same colours', () => {
    const names = { yellow: 'rail-yellow', blue: 'airmail-blue', green: 'table-green' } as Record<string, string>
    for (const [name, hex] of Object.entries(OG_COLOURS)) {
      expect(hex.toUpperCase()).toBe(PALETTE[(names[name] ?? name) as keyof typeof PALETTE])
    }
  })
  it('defines the full fluid type scale', () => {
    for (const s of [12,14,16,18,22,28,40,64,104,160]) expect(css).toContain(`--fs-${s}:`)
  })
})
