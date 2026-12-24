import Image from 'next/image'
import { Tilt } from '@/components/primitives/Tilt'

/**
 * The owner's own photo, resized to 1100 pixels and otherwise untouched: no
 * tint, no filter. It is his face, not a graphic. Shown at 4:5 and at most
 * 480 pixels wide, so the file still covers a 2x display.
 */
export function Portrait() {
  return (
    <Tilt className="max-w-[480px]">
      <Image
        src="/sushan-portrait.jpg"
        alt="Sushan Sunuwar, head and shoulders, in a dark blazer and white shirt against a pale wall in window light"
        width={480}
        height={600}
        sizes="(min-width: 1024px) 40vw, 90vw"
        className="aspect-[4/5] h-auto w-full rounded-[2rem] object-cover"
      />
    </Tilt>
  )
}
