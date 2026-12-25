/**
 * Photographs each finished 3D scene for visitors who get the still version.
 * Needs the site running: `node scripts/capture-stills.mjs http://localhost:3000`
 * Run it again whenever a scene changes how it looks.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { chromium } from '@playwright/test'

const base = process.argv[2] ?? 'http://localhost:3000'
const work = mkdtempSync(path.join(tmpdir(), 'stills-'))
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL, args: ['--enable-unsafe-swiftshader'] })
async function open() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await page.goto(base)
  return page
}

async function shoot(page, name, canvas, crop) {
  const box = await canvas.boundingBox()
  // Everything but the canvas goes clear, so the still sits on any colour.
  const style = await page.addStyleTag({
    content:
      '*,*::before,*::after{background:transparent!important;box-shadow:none!important}' +
      'body *{visibility:hidden!important}canvas{visibility:visible!important}nextjs-portal{display:none}',
  })
  const file = path.join(work, `${name}.png`)
  await page.screenshot({
    path: file,
    omitBackground: true,
    clip: {
      x: box.x + box.width * crop[0],
      y: box.y + box.height * crop[1],
      width: box.width * crop[2],
      height: box.height * crop[3],
    },
  })
  await style.evaluate((node) => node.remove())
  execFileSync('cwebp', ['-quiet', '-q', '84', '-resize', '1440', '0', file, '-o', `public/scenes/${name}.webp`])
}

async function hero() {
  const page = await open()
  const canvas = page.locator('#hero canvas')
  await canvas.waitFor()
  await page.waitForTimeout(5000)
  await shoot(page, 'hero', canvas, [0.5, 0.1, 0.5, 0.86])
}

/** Puts one room into the state that best explains it, then photographs it. */
async function room(slug, name, button, done, settle = 2500) {
  const page = await open()
  await page.evaluate(
    (id) => document.getElementById(id).closest('article').scrollIntoView({ behavior: 'instant' }),
    `room-${slug}`,
  )
  const canvas = page.locator(`article:has(#room-${slug}) canvas`)
  await canvas.waitFor()
  await page.getByRole('button', { name: button }).click()
  await page.locator('[data-testid$="-result"]', { hasText: done }).waitFor()
  await page.waitForTimeout(settle)
  await shoot(page, name, canvas, [0, 0, 1, 1])
}

/** The pile, once every block has landed and stopped. */
async function skills() {
  const page = await open()
  await page.evaluate(() => document.getElementById('skills').scrollIntoView({ behavior: 'instant' }))
  const canvas = page.locator('#skills canvas')
  await canvas.waitFor()
  await page.waitForTimeout(9000)
  await shoot(page, 'skills', canvas, [0, 0, 1, 1])
}

// Two at a time: each page renders 3D in software, and more would fight.
await Promise.all([hero(), room('foundermatcha', 'voice', /Send "Loved your pitch/, 'Delivered:')])
await Promise.all([
  room('viveka-health', 'train', 'Pull the lever', 'on their own tracks', 5200),
  room('proponent', 'quote', /Feed in "bits needed/, 'Quote ready: part ZX-4410'),
])
await Promise.all([room('research', 'puzzle', 'Show me an answer', 'Solved.'), skills()])

await browser.close()
rmSync(work, { recursive: true })
