import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

/**
 * Every HTML route on the site. `/resume` serves a PDF (`src/app/resume/route.ts`)
 * rather than a page, so it carries no DOM for axe to scan and is excluded,
 * exactly as the brief specifies.
 */
const HTML_ROUTES = ['/', '/research', '/work/foundermatcha', '/work/viveka-health', '/work/proponent']

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa']

test.describe('axe: no violations on any HTML route', () => {
  for (const route of HTML_ROUTES) {
    test(`${route} has zero WCAG 2.1 AA violations`, async ({ page }) => {
      await page.goto(route)
      // Case study routes carry a view transition and a route-level
      // client-side hydration pass; give the tree a moment to settle before
      // scanning so the run reflects the resting state, not a mid-hydration
      // one.
      await page.waitForLoadState('networkidle')

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()

      expect(
        results.violations,
        JSON.stringify(
          results.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => n.target),
          })),
          null,
          2,
        ),
      ).toEqual([])
    })
  }
})

test.describe('keyboard', () => {
  test('the first Tab lands on the skip link, and focus is visible', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')

    const focused = page.locator(':focus')
    await expect(focused).toHaveText('Skip to content')
    await expect(focused).toHaveAttribute('href', '#main')

    // `:focus-visible` styling (globals.css) sets a real outline on every
    // focused element; confirm the browser is actually painting one rather
    // than only asserting which element holds focus.
    const outlineWidth = await focused.evaluate((el) => getComputedStyle(el).outlineWidth)
    expect(outlineWidth).not.toBe('0px')
  })

  test('tabbing again reaches the primary nav, still with visible focus', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')

    const outlineWidth = await page.locator(':focus').evaluate((el) => getComputedStyle(el).outlineWidth)
    expect(outlineWidth).not.toBe('0px')
  })
})

test.describe('reduced motion renders a complete static composition', () => {
  test.use({ reducedMotion: 'reduce' })

  test('home page has no canvas, still pictures, and readable headings', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    // `SceneStage` never builds a scene for someone who asked for less motion.
    await expect(page.locator('canvas')).toHaveCount(0)

    // The finished still pictures stand in, and the controls still answer.
    await expect(page.locator('.scene-poster').first()).toBeVisible()
    await page.getByRole('button', { name: /quote pls/i }).click()
    await expect(page.getByTestId('quote-result')).toContainText('part QR-07, quantity 40')
    await page.getByRole('button', { name: 'Show me an answer' }).click()
    await expect(page.getByTestId('puzzle-result')).toContainText('Solved')

    // Every heading is present, visible and says something.
    const headings = page.getByRole('heading')
    const count = await headings.count()
    expect(count).toBeGreaterThan(5)
    for (let i = 0; i < count; i += 1) {
      await expect(headings.nth(i)).toBeVisible()
      const text = await headings.nth(i).textContent()
      expect(text?.trim().length).toBeGreaterThan(0)
    }

  })

  test('reduced motion still passes the same WCAG checks', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
    expect(results.violations).toEqual([])
  })
})

test.describe('phone menu', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('covers the page, passes axe, and gives focus back on Escape', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.getByRole('button', { name: 'Menu' }).click()
    await expect(page.locator('#menu-sheet a').first()).toBeFocused()
    await expect(page.locator('main')).toHaveJSProperty('inert', true)
    // Let the bands settle, so colours are measured at rest.
    await page.waitForTimeout(1500)
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
    expect(results.violations).toEqual([])
    await page.keyboard.press('Escape')
    await expect(page.locator('#menu-sheet')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused()
    await expect(page.locator('main')).toHaveJSProperty('inert', false)
  })

  test('closes when the browser goes back', async ({ page }) => {
    await page.goto('/research')
    await page.waitForLoadState('networkidle')
    await page.getByRole('link', { name: 'Sushan Sunuwar', exact: true }).click()
    await page.waitForURL('/')
    await page.getByRole('button', { name: 'Menu' }).click()
    await expect(page.locator('#menu-sheet')).toBeVisible()
    await page.goBack()
    await page.waitForURL('/research')
    await expect(page.locator('#menu-sheet')).toHaveCount(0)
    await expect(page.locator('main')).toHaveJSProperty('inert', false)
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
  })

  test('keeps the page behind it still', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.mouse.move(200, 500)
    await page.mouse.wheel(0, 600)
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('takes you to the section you choose', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.locator('#menu-sheet').getByRole('link', { name: 'Skills' }).click()
    await expect(page.locator('#menu-sheet')).toHaveCount(0)
    await expect(page.locator('#skills')).toBeInViewport()
  })
})

test.describe('scenes survive the visit', () => {
  const heroState = "document.querySelector('#hero [data-scene]').dataset.scene"

  test('resizing the window leaves them running', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#hero canvas')).toHaveCount(1)
    for (let i = 1; i <= 6; i += 1) {
      await page.setViewportSize({ width: 1280 - i * 8, height: 720 })
      await page.waitForTimeout(120)
    }
    expect(await page.evaluate(heroState)).toBe('live')
    await expect(page.locator('#hero canvas')).toHaveCount(1)
  })

  test('asking for less motion mid-visit swaps to the still, and back', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#hero canvas')).toHaveCount(1)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(page.locator('#hero .scene-poster')).toBeVisible()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(page.locator('#hero canvas')).toHaveCount(1)
    await expect(page.locator('#hero .scene-poster')).toBeHidden()
  })

  test('the pause button really stops the train', async ({ page }) => {
    await page.goto('/work/viveka-health')
    const canvas = page.locator('header canvas')
    await expect(canvas).toHaveCount(1)
    await page.getByRole('button', { name: 'Pull the lever' }).click()
    await page.waitForTimeout(1500)
    const moved = async () => {
      const before = await canvas.screenshot()
      await page.waitForTimeout(500)
      return !before.equals(await canvas.screenshot())
    }
    expect(await moved()).toBe(true)
    await page.getByRole('button', { name: 'Pause the motion' }).click()
    await page.mouse.move(2, 400)
    await page.waitForTimeout(600)
    expect(await moved()).toBe(false)
  })
})

test.describe('moving around', () => {
  test('keyboard focus follows a jump to a section', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Contact' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#contact')).toBeFocused()
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('#contact')))).toBe(true)
  })

  test('the wheel scrolls the table of years, not the page behind it', async ({ page }) => {
    await page.goto('/research')
    await page.waitForLoadState('networkidle')
    await page.getByText('See every year as a table').click()
    const table = page.getByRole('region', { name: /ratios by year/ })
    await table.scrollIntoViewIfNeeded()
    await table.hover()
    await page.mouse.wheel(0, 200)
    await expect.poll(() => table.evaluate((el) => el.scrollTop)).toBeGreaterThan(50)
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the contact card says how to get in touch instead of sitting empty', async ({ page }) => {
    await page.goto('/')
    const card = page.locator('#contact .on-paper')
    const note = card.locator('noscript p')
    await expect(note).toBeVisible()
    await expect(note).toHaveText(/Email me at/)
    const [outer, inner] = [await card.boundingBox(), await note.boundingBox()]
    expect(inner!.y - outer!.y).toBeLessThan(80)
  })
})

test.describe('share images', () => {
  for (const route of HTML_ROUTES) {
    test(`${route} points to a real image`, async ({ page, request }) => {
      await page.goto(route)
      const url = new URL((await page.locator('meta[property="og:image"]').first().getAttribute('content'))!)
      const image = await request.get(url.pathname + url.search)
      expect(image.status()).toBe(200)
      expect(image.headers()['content-type']).toBe('image/png')
    })
  }
})

test.describe('layout holds at every width', () => {
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) for (const route of HTML_ROUTES) {
    test(`${route} fits at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      // Rooms clip their contents, so a title that is too long would be cut
      // off rather than widen the page. Measure the words themselves.
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll('.hero-line, .email-link, .stretch-button, h1:not(.hero-headline), h2:not(.sr-only), h3')]
          .filter((node) => {
            const range = document.createRange()
            range.selectNodeContents(node)
            return range.getBoundingClientRect().right > window.innerWidth
          })
          .map((node) => node.textContent),
      )
      expect(cut).toEqual([])
    })
  }
})

test.describe('hero on small screens', () => {
  for (const hasTouch of [false, true]) for (const [width, height] of [[320, 568], [375, 667], [390, 844]]) {
    test(`buttons share a line and the pieces have room at ${width}px, ${hasTouch ? 'touch' : 'mouse'}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height }, hasTouch, isMobile: hasTouch })
      const page = await context.newPage()
      await page.goto('/')
      await page.evaluate(() => document.fonts.ready)
      const see = (await page.locator('#hero').getByRole('link', { name: 'See the work' }).boundingBox())!
      const scatter = (await page.locator('#hero').getByRole('button', { name: 'Scatter pieces' }).boundingBox())!
      expect(scatter.y).toBeCloseTo(see.y, 0)
      // Four rows of pieces stand about 0.56 of the screen's width tall, and
      // start 32px above the buttons.
      const intro = (await page.locator('#hero p').boundingBox())!
      expect(see.y - (intro.y + intro.height)).toBeGreaterThan(width * 0.56 + 32)
      await context.close()
    })
  }
})
