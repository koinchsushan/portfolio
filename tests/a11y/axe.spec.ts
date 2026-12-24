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

    // No WebGL canvas anywhere: `SceneStage` and `StackCanvas` gate
    // their 3D behind `useCapability`, which resolves
    // to `static` whenever `prefers-reduced-motion: reduce` is set.
    await expect(page.locator('canvas')).toHaveCount(0)

    // The finished still pictures stand in, and the controls still answer.
    await expect(page.locator('.scene-poster').first()).toBeVisible()
    await page.getByRole('button', { name: /quote pls/i }).click()
    await expect(page.getByTestId('quote-result')).toContainText('part QR-07, quantity 40')
    await page.getByRole('button', { name: 'Show me an answer' }).click()
    await expect(page.getByTestId('puzzle-result')).toContainText('Solved')

    // Every heading in the static composition is present and carries real
    // text (the reveal-text safety net keeps this true even before any
    // client script has resolved anything, but this proves it holds once
    // the page has fully settled too).
    const headings = page.getByRole('heading')
    const count = await headings.count()
    expect(count).toBeGreaterThan(5)
    for (let i = 0; i < count; i += 1) {
      await expect(headings.nth(i)).toBeVisible()
      const text = await headings.nth(i).textContent()
      expect(text?.trim().length).toBeGreaterThan(0)
    }

    // The reveal-text safety net: nothing on the resting page should still
    // be sitting in the blurred, partially transparent pending state.
    await expect(page.locator('.reveal-pending')).toHaveCount(0)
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

  test('takes you to the section you choose', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.locator('#menu-sheet').getByRole('link', { name: 'Skills' }).click()
    await expect(page.locator('#menu-sheet')).toHaveCount(0)
    await expect(page.locator('#skills')).toBeInViewport()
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
