/**
 * Cuts the little pieces the navigation uses out of the hero's still picture,
 * dropping their soft shadows. Run it after `capture-stills.mjs` if the hero's
 * pieces change. The crops are for the tidy layout in `knoll.ts`.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const PIECES = {
  home: [574, 550, 196, 166],
  work: [630, 968, 292, 154],
  research: [962, 955, 142, 178],
  skills: [610, 768, 138, 138],
  contact: [590, 1180, 238, 168],
  cv: [1030, 1160, 166, 200],
}
const work = mkdtempSync(path.join(tmpdir(), 'nav-'))

function cut(name, source, filter) {
  const png = path.join(work, `${name}.png`)
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', source, '-vf', filter, '-frames:v', '1', png])
  execFileSync('cwebp', ['-quiet', '-q', '88', png, '-o', `public/nav/${name}.webp`])
}

for (const [name, [x, y, w, h]] of Object.entries(PIECES)) {
  cut(name, 'public/scenes/hero.webp', `format=rgba,crop=${w}:${h}:${x}:${y},lutrgb=a='clip((val-205)*6,0,255)'`)
}
// Journey's piece is the owner's own photo, cropped square and otherwise as is.
cut('journey', 'public/sushan-portrait.jpg', 'crop=620:620:240:40,scale=200:200')
rmSync(work, { recursive: true })
