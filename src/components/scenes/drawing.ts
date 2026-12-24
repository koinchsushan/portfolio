import { CanvasTexture, MathUtils, SRGBColorSpace } from 'three'

/** Helpers for the lettering on scene props. */
export function fontFamily(variable: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || 'sans-serif'
}

export function draw(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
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

/** Centred text on a flat ground, wrapped, at the largest size that fits. */
export function labelTexture(
  text: string,
  { width, height, ground, ink, font, max }: { width: number; height: number; ground: string; ink: string; font: string; max: number },
) {
  return draw(width, height, (ctx) => {
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (let size = max; size >= 16; size -= 2) {
      ctx.font = `${font.replace('$', `${size}px`)}`
      const lines: string[] = ['']
      for (const word of text.split(' ')) {
        const trial = `${lines[lines.length - 1]} ${word}`.trim()
        if (ctx.measureText(trial).width <= width * 0.92 || lines[lines.length - 1] === '') lines[lines.length - 1] = trial
        else lines.push(word)
      }
      const leading = size * 1.14
      const widest = Math.max(...lines.map((line) => ctx.measureText(line).width))
      if (lines.length * leading > height * 0.96 || widest > width * 0.96) continue
      lines.forEach((line, i) => ctx.fillText(line, width / 2, height / 2 + (i - (lines.length - 1) / 2) * leading))
      return
    }
  })
}

/** Frame-rate independent ease towards a value. */
export const approach = (from: number, to: number, rate: number, dt: number) =>
  MathUtils.lerp(from, to, 1 - Math.exp(-rate * dt))
