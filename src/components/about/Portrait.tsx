import { existsSync } from 'node:fs'
import path from 'node:path'
import Image from 'next/image'

const PORTRAIT_PATH = '/sushan-portrait.jpg'
// A conservative headshot ratio (4:5). Nothing here is a design flourish,
// it is the box next/image needs reserved before the real file exists, so
// swapping the photo in later causes no layout shift.
//
// WIDTH/HEIGHT express the ratio, not the render size. The rendered cap is
// 240px below lg, 380px at lg, 400px at xl, where About gives the portrait
// its own column. `sizes` states all three so next/image picks a source that
// still covers the largest. 400px is the ceiling on purpose: the source file
// is 800px square, so anything wider drops below 2x on a retina screen.
const WIDTH = 240
const HEIGHT = 300
const SIZES = '(min-width: 1280px) 400px, (min-width: 1024px) 380px, 240px'

function portraitFileExists(): boolean {
  try {
    return existsSync(path.join(process.cwd(), 'public', 'sushan-portrait.jpg'))
  } catch {
    return false
  }
}

/**
 * The About portrait. The source is an 1100x1100 JPEG at `public/sushan-portrait.jpg`,
 * resized from the photo the owner supplied and otherwise untouched. It
 * renders at 400px at most, so 1100 covers 2x displays.
 *
 * The filesystem check stays. It costs nothing at build time, and it means a
 * missing or renamed file degrades to a sized placeholder rather than
 * shipping a broken image on a live page.
 *
 * The photograph renders plain. A duotone treatment was tried and the owner
 * asked for it removed: it is his face, and mapping it into the palette read
 * as a filter rather than as a portrait.
 */
export function Portrait({ className = '' }: { className?: string }) {
  const hasPhoto = portraitFileExists()

  return (
    <div
      className={`relative isolate w-full max-w-[240px] overflow-hidden rounded-[1.75rem] bg-panel lg:max-w-[380px] xl:max-w-[400px] ${className}`.trim()}
      style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
    >
      {hasPhoto ? (
        <>
          <Image
            src={PORTRAIT_PATH}
            alt="Sushan Sunuwar, head and shoulders, in a dark blazer and white shirt against a pale wall in window light"
            width={WIDTH}
            height={HEIGHT}
            sizes={SIZES}
            className="h-full w-full object-cover"
          />
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center">
          <span className="font-mono text-12 text-label">Portrait pending</span>
        </div>
      )}
    </div>
  )
}
