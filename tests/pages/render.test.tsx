import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Home from '@/app/page'
import Work from '@/app/work/[slug]/page'
import ResearchPage from '@/app/research/page'
import { caseStudies, research } from '@/content'

describe('site renders', () => {
  it('home has one h1 and six labelled sections', () => {
    const { container } = render(<Home />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(container.querySelectorAll('section[aria-labelledby]')).toHaveLength(6)
  })

  it('states each project figure and sentence as page text, not only in 3D', () => {
    render(<Home />)
    const work = screen.getByRole('region', { name: /selected work/i })
    for (const cs of caseStudies) {
      expect(within(work).getByText(cs.room.sentence)).toBeInTheDocument()
      expect(within(work).getAllByText(cs.room.figure.value).length).toBeGreaterThan(0)
    }
  })

  it('work section links each case study to its route', () => {
    render(<Home />)
    const work = screen.getByRole('region', { name: /selected work/i })
    for (const cs of caseStudies) {
      expect(within(work).getByRole('link', { name: new RegExp(cs.client, 'i') }))
        .toHaveAttribute('href', `/work/${cs.slug}`)
    }
  })

  // Tests the mechanism, not the content. This used to assert that some real
  // copy on the home page was still a draft, which fails the moment the owner
  // approves the last one. What has to hold is that any item flagged `draft`
  // renders the marker, so one is flagged here through a mocked content module.
  it('draft copy is visibly marked', async () => {
    vi.resetModules()
    vi.doMock('@/content', async (importOriginal) => {
      const actual = await importOriginal<typeof import('@/content')>()
      return { ...actual, research: actual.research.map((item, i) => (i === 2 ? { ...item, draft: true } : item)) }
    })
    try {
      const { Research } = await import('@/components/sections/Research')
      render(<Research />)
      expect(screen.getAllByText(/DRAFT: owner to rewrite/).length).toBeGreaterThan(0)
    } finally {
      vi.doUnmock('@/content')
      vi.resetModules()
    }
  })

  it.each(caseStudies.map((c) => c.slug))('%s renders the full template', async (slug) => {
    render(await Work({ params: Promise.resolve({ slug }) }))
    expect(screen.getByRole('article')).toBeInTheDocument()
    expect(screen.getByTestId('constraint')).toBeInTheDocument()
    expect(screen.getAllByTestId('outcome-metric').length).toBeGreaterThanOrEqual(2)
  })

  it('never renders a phone number', () => {
    render(<Home />)
    expect(document.body.textContent).not.toMatch(/\+?\d{10,}/)
  })

  // The em-dash is the strongest single tell of machine-written copy, and this
  // repo had 32 of them. En-dash separators in ranges are banned with it.
  it('ships no em-dash or en-dash in any source file', async () => {
    const { globby } = await import('globby')
    const { readFile } = await import('node:fs/promises')
    const offenders: string[] = []
    for (const f of await globby(['src/**/*.{ts,tsx,css}'])) {
      if (/[\u2013\u2014]/.test(await readFile(f, 'utf8'))) offenders.push(f)
    }
    expect(offenders).toEqual([])
  })

  // All colour comes from the tokens in src/styles/tokens.css, mapped into
  // Tailwind utilities via @theme. No component should hardcode a hex value.
  it('ships no raw 6-digit hex colour in any component', async () => {
    const { globby } = await import('globby')
    const { readFile } = await import('node:fs/promises')
    const offenders: string[] = []
    for (const f of await globby(['src/components/**/*.{ts,tsx}', 'src/app/**/*.{ts,tsx}'])) {
      if (/#[0-9a-f]{6}\b/i.test(await readFile(f, 'utf8'))) offenders.push(f)
    }
    expect(offenders).toEqual([])
  })
})

describe('research page', () => {
  it('has a heading and an exhibit for every study', () => {
    render(<ResearchPage />)
    for (const item of research) expect(screen.getByRole('heading', { level: 2, name: item.title })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(research.length)
  })

  it('moves both charts with their sliders', () => {
    render(<ResearchPage />)
    fireEvent.change(screen.getByRole('slider', { name: /year/i }), { target: { value: '1997' } })
    expect(screen.getByTestId('housing-result')).toHaveTextContent('less than five years of pay in all three')
    fireEvent.change(screen.getByRole('slider', { name: /false alarm/i }), { target: { value: '28' } })
    expect(screen.getByTestId('cost-result')).toHaveTextContent('LSTM is cheapest here')
  })
})
