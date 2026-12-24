import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import type { RoomTone } from '@/content'

export const OG_SIZE = { width: 1200, height: 630 }

/**
 * Share images are drawn outside the browser, where `tokens.css` does not
 * exist, so the colours they need are repeated here. A test checks each one
 * still matches the stylesheet.
 */
export const OG_COLOURS = {
  studio: '#e3e6eb',
  ink: '#15171c',
  paper: '#f4f6f9',
  matcha: '#79ab48',
  teal: '#4fc4ce',
  night: '#121c0c',
  yellow: '#ffc62b',
  blue: '#2450e6',
  green: '#0f6b4b',
} as const

const INK_ON: Record<RoomTone | 'studio', string> = {
  studio: OG_COLOURS.ink,
  matcha: OG_COLOURS.ink,
  teal: OG_COLOURS.ink,
  night: '#96ea63',
  yellow: OG_COLOURS.ink,
  blue: OG_COLOURS.paper,
  green: OG_COLOURS.paper,
}

/**
 * One width of the headline face, as a file this renderer can read. It cannot
 * parse WOFF2, so the request names an old browser to be sent plain WOFF. Any
 * failure returns null: a build must never break over a share image's font.
 */
async function loadAnybody(width: number): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@${width},800`, {
      // A font server that hangs must not hang the build.
      signal: AbortSignal.timeout(8000),
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/536.5 (KHTML, like Gecko) Chrome/19.0.1084.9 Safari/536.5',
      },
    }).then((r) => (r.ok ? r.text() : ''))
    // Several alphabets come back; the last block is basic Latin.
    const url = [...css.matchAll(/url\(([^)]+)\)/g)].at(-1)?.[1]
    if (!url) return null
    const font = await fetch(url, { signal: AbortSignal.timeout(8000) })
    return font.ok ? await font.arrayBuffer() : null
  } catch {
    return null
  }
}

export interface OgLine {
  text: string
  /** Width-axis setting, 50 to 150. */
  width: number
  size: number
}

/** A room with its scene: big type on the left, the finished 3D on the right. */
export async function ogCard({
  tone,
  lines,
  caption,
  still,
}: {
  tone: RoomTone | 'studio'
  lines: OgLine[]
  caption: string
  /** File in `src/assets/og`, and where it sits on the card. */
  still: { file: string; width: number; height: number; right: number; bottom: number }
}) {
  const widths = [...new Set([...lines.map((line) => line.width), 100])]
  const [image, ...fonts] = await Promise.all([
    readFile(path.join(process.cwd(), 'src/assets/og', still.file), 'base64'),
    ...widths.map(loadAnybody),
  ])
  const loaded = widths.flatMap((width, i) => {
    const data = fonts[i]
    return data ? [{ name: `Anybody ${width}`, data, weight: 800 as const, style: 'normal' as const }] : []
  })

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: OG_COLOURS[tone],
          color: INK_ON[tone],
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img
          src={`data:image/png;base64,${image}`}
          width={still.width}
          height={still.height}
          style={{ position: 'absolute', right: still.right, bottom: still.bottom }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', padding: '56px 60px', width: '100%', justifyContent: tone === 'studio' ? 'space-between' : 'flex-start', gap: 22 }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {lines.map((line) => (
              <div
                key={line.text}
                style={{
                  display: 'flex',
                  fontFamily: `"Anybody ${line.width}"`,
                  fontWeight: 800,
                  fontSize: line.size,
                  lineHeight: 0.95,
                  letterSpacing: '-0.02em',
                }}
              >
                {line.text}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', fontFamily: '"Anybody 100"', fontWeight: 800, fontSize: 28 }}>{caption}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: loaded.length > 0 ? loaded : undefined },
  )
}
