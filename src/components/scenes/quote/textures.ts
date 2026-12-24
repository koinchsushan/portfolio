import { CanvasTexture, SRGBColorSpace } from 'three'
import type { SampleEmail } from '@/content/sampleEmails'
import type { ScenePalette } from '@/lib/scenes/palette'

function fontFamily(variable: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || 'sans-serif'
}

function draw(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No 2D canvas for scene textures')
  paint(ctx)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** The email as it arrives, with the useful details marked by highlighter. */
export function emailTexture(email: SampleEmail, c: ScenePalette) {
  const body = fontFamily('--font-body')
  const words = email.body.split(' ')
  const plain = words.map((word) => word.replace(/[.,?!]+$/, ''))
  // Mark whole details in place, so the "of" in "end of March" is highlighted
  // and any other "of" is not.
  const marked = new Set<number>()
  for (const value of Object.values(email.fields)) {
    const parts = value.split(' ')
    const start = plain.findIndex((_, i) => parts.every((p, k) => plain[i + k] === p))
    parts.forEach((_, k) => start >= 0 && marked.add(start + k))
  }
  return draw(640, 768, (ctx) => {
    ctx.fillStyle = c.paper
    ctx.fillRect(0, 0, 640, 768)
    ctx.fillStyle = c.studio
    ctx.fillRect(0, 0, 640, 190)
    ctx.fillStyle = c.ink
    ctx.textBaseline = 'alphabetic'
    ctx.font = `700 50px ${body}`
    ctx.fillText(email.subject, 48, 88, 544)
    ctx.font = `400 38px ${body}`
    ctx.fillText(`from ${email.from}`, 48, 144)

    ctx.font = `400 54px ${body}`
    const space = ctx.measureText(' ').width
    let x = 48
    let y = 278
    words.forEach((word, i) => {
      const w = ctx.measureText(word).width
      if (x + w > 600) {
        x = 48
        y += 76
      }
      if (marked.has(i)) {
        ctx.fillStyle = c.yellow
        ctx.fillRect(x - 6, y - 46, w + 12, 60)
        ctx.fillStyle = c.ink
      }
      ctx.fillText(word, x, y)
      x += w + space
    })
  })
}

export const FIELD_LABELS = { part: 'Part', quantity: 'Quantity', needed: 'Needed by' } as const

/** The blank quote card: three empty fields waiting. */
export function cardTexture(c: ScenePalette) {
  const body = fontFamily('--font-body')
  const display = fontFamily('--font-anybody')
  return draw(640, 768, (ctx) => {
    ctx.fillStyle = c.paper
    ctx.fillRect(0, 0, 640, 768)
    ctx.fillStyle = c.ink
    ctx.font = `800 72px ${display}`
    ctx.fillText('Quote', 48, 112)
    ctx.font = `400 36px ${body}`
    Object.values(FIELD_LABELS).forEach((label, i) => {
      const y = 200 + i * 184
      ctx.fillStyle = c.ink
      ctx.fillText(label, 48, y)
      ctx.fillStyle = c.studio
      ctx.beginPath()
      ctx.roundRect(48, y + 18, 544, 104, 18)
      ctx.fill()
    })
  })
}

/** One detail, lifted out of the email and on its way to the card. */
export function chipTexture(value: string, c: ScenePalette) {
  const body = fontFamily('--font-body')
  return draw(512, 98, (ctx) => {
    ctx.fillStyle = c.yellow
    ctx.fillRect(0, 0, 512, 98)
    ctx.fillStyle = c.ink
    ctx.font = `700 60px ${body}`
    ctx.fillText(value, 28, 70, 456)
  })
}
