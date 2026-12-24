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
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })

async function shoot(name, canvas, crop) {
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

await page.goto(base)
const hero = page.locator('#hero canvas')
await hero.waitFor()
await page.waitForTimeout(5000)
await shoot('hero', hero, [0.5, 0.1, 0.5, 0.86])

await page.locator('[data-testid="quote-result"]').scrollIntoViewIfNeeded()
await page.locator('article:has(#room-proponent) canvas').waitFor()
await page.getByText('Quote ready: part ZX-4410').waitFor({ timeout: 30000 })
await page.waitForTimeout(2500)
await shoot('quote', page.locator('article:has(#room-proponent) canvas'), [0, 0, 1, 1])

await browser.close()
rmSync(work, { recursive: true })
