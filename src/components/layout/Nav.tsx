'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { List, X } from '@phosphor-icons/react/dist/ssr'

/**
 * Home sections in document order, and the nav destination each belongs to.
 * A section with no item of its own lights the nearest item before it.
 */
const SECTIONS: { id: string; nav: string }[] = [
  { id: 'hero', nav: '/' },
  { id: 'work', nav: '/#work' },
  { id: 'research', nav: '/research' },
  { id: 'stack', nav: '/research' },
  { id: 'trajectory', nav: '/#trajectory' },
  { id: 'about', nav: '/#trajectory' },
  { id: 'contact', nav: '/#contact' },
]

// `newTab` marks the one destination that is a document rather than a place
// on the site: /resume is a Route Handler streaming the PDF inline, so it
// opens in its own tab and the reader keeps their place here. It renders as
// a plain <a>, since there is no client route for next/link to prefetch, and
// RouteTransition already ignores any anchor with a target, so the wipe never
// fires for it.
const DESTINATIONS: { href: string; label: string; newTab?: boolean }[] = [
  { href: '/', label: 'Home' },
  { href: '/#work', label: 'Work' },
  { href: '/research', label: 'Research' },
  { href: '/#trajectory', label: 'Journey' },
  { href: '/#contact', label: 'Contact' },
  { href: '/resume', label: 'CV', newTab: true },
]

const NEW_TAB_NOTE = <span className="sr-only"> (opens in a new tab)</span>

/**
 * Primary navigation: a paper bar floating over whichever room is behind it,
 * so it stays readable on every project colour. Link letters stretch on hover
 * inside a cell already sized for the wide form, so nothing beside them moves.
 */
export function Nav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const isHome = pathname === '/'
  const [activeIndex, setActiveIndex] = useState(0)

  // The current section is the last one whose top has crossed a line 30% down
  // the viewport, or the last section once the page can scroll no further.
  // Exactly one answer for any scroll position, so it cannot go stale.
  useEffect(() => {
    function update() {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - doc.clientHeight
      if (!isHome) return

      const line = window.innerHeight * 0.3
      let index = 0
      SECTIONS.forEach((section, i) => {
        const el = document.getElementById(section.id)
        if (el && el.getBoundingClientRect().top <= line) index = i
      })
      if (scrollable > 0 && window.scrollY >= scrollable - 2) index = SECTIONS.length - 1
      setActiveIndex(index)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pathname, isHome])

  const currentSection = isHome ? SECTIONS[activeIndex] : undefined
  // One rule per kind of page: on home, whichever item owns the section in
  // view; on /research, Research; on a case study, Work, since that is where
  // the case studies live on the home page.
  function isActive(href: string): boolean {
    if (isHome) return currentSection?.nav === href
    if (pathname === '/research') return href === '/research'
    if (pathname.startsWith('/work/')) return href === '/#work'
    return false
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
      <nav aria-label="Primary" className="on-paper nav-bar pointer-events-auto mx-auto flex h-13 max-w-[1400px] items-center justify-between gap-6 rounded-full pl-6 pr-3 md:pr-6">
        <Link
          href="/"
          className="press font-subhead shrink-0 text-16 text-bone transition-colors hover:text-signal focus-visible:outline-2 focus-visible:outline-signal focus-visible:outline-offset-4"
        >
          Sushan Sunuwar
        </Link>

        <ul className="hidden items-center gap-3 md:flex">
          {DESTINATIONS.map((link) => {
            const className =
              'stretch-link press inline-grid px-2 text-14 text-label transition-colors hover:text-bone aria-[current=true]:text-signal'
            return (
              <li key={link.href}>
                {link.newTab ? (
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className={className} data-label={link.label}>
                    <span>{link.label}</span>
                    {NEW_TAB_NOTE}
                  </a>
                ) : (
                  <Link href={link.href} aria-current={isActive(link.href) ? 'true' : undefined} className={className} data-label={link.label}>
                    <span>{link.label}</span>
                  </Link>
                )}
              </li>
            )
          })}
        </ul>

        <div className="ml-auto flex items-center gap-3 md:hidden">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-[var(--radius)] p-2 text-bone focus-visible:outline-2 focus-visible:outline-signal focus-visible:outline-offset-4"
          >
            {/* The glyph turns as it swaps, so the button reads as one
                control changing state rather than two icons trading places.
                Fixed box, so nothing around it moves. */}
            <span
              className={`inline-flex transition-transform duration-200 ease-[var(--ease-resolve)] ${open ? 'rotate-90' : ''}`}
            >
              {open ? <X size={20} aria-hidden /> : <List size={20} aria-hidden />}
            </span>
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </nav>

      {open && (
        <ul id="mobile-nav" className="on-paper nav-bar pointer-events-auto mt-2 rounded-[1.75rem] px-6 py-2 md:hidden">
          {DESTINATIONS.map((link, index) => {
            const className =
              'block py-3 text-16 text-bone transition-colors aria-[current=true]:text-signal active:text-signal focus-visible:outline-2 focus-visible:outline-signal focus-visible:outline-offset-4'
            return (
              <li
                key={link.href}
                style={{ '--index': index } as CSSProperties}
                className="disclose-item border-b border-grid last:border-b-0"
              >
                {link.newTab ? (
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className={className}
                  >
                    {link.label}
                    {NEW_TAB_NOTE}
                  </a>
                ) : (
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(link.href) ? 'true' : undefined}
                    className={className}
                  >
                    {link.label}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </header>
  )
}
