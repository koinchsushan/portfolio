'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { destinations, type Destination, type NavTone } from '@/content/navigation'

/** Home sections in document order, and the destination each belongs to. */
const SECTIONS = [
  { id: 'hero', nav: '/' },
  { id: 'work', nav: '/#work' },
  { id: 'research', nav: '/research' },
  { id: 'skills', nav: '/#skills' },
  { id: 'journey', nav: '/#journey' },
  { id: 'contact', nav: '/#contact' },
]

/** The phone menu gives way to the full bar at this width (Tailwind's `lg`). */
const DESKTOP = '(min-width: 1024px)'

const places = destinations.filter((d) => !d.newTab)
const cv = destinations.find((d) => d.newTab)

/** Which destination a route belongs to when it is not the home page. */
function routeDestination(pathname: string) {
  if (pathname.startsWith('/work/')) return '/#work'
  return pathname
}

function Piece({ piece, size }: { piece: Destination['piece']; size: number }) {
  return (
    <span aria-hidden className="nav-piece">
      <Image
        src={piece.src}
        alt=""
        width={piece.width}
        height={piece.height}
        style={{ height: size, width: 'auto' }}
        className={piece.src.includes('journey') ? 'rounded-2xl' : undefined}
      />
    </span>
  )
}

function NavAnchor({
  destination,
  children,
  ...rest
}: { destination: Destination; children: ReactNode } & Omit<React.ComponentProps<'a'>, 'href'>) {
  // The CV is a file, not a page, so it is a plain link the router leaves alone.
  if (destination.newTab) {
    return (
      <a href={destination.href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  }
  return (
    <Link href={destination.href} {...rest}>
      {children}
    </Link>
  )
}

/**
 * Two dark islands with the room showing between them. A pill marks where you
 * are in the colour of the room you are in, and slides to whatever you point
 * at. Each destination keeps a piece from the hero tucked behind the bar.
 *
 * On phones the links become a full-screen stack of coloured bands.
 */
export function Nav() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  /** The page the menu was opened on. Leaving that page, by a link or by the
   *  browser's Back button, closes it. */
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const [section, setSection] = useState('/')
  const [roomTone, setRoomTone] = useState<NavTone | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [pointed, setPointed] = useState<string | null>(null)
  /** False until the pill has been measured, so the first paint is readable. */
  const [placed, setPlaced] = useState(false)

  const pill = useRef<HTMLSpanElement>(null)
  const anchors = useRef<Record<string, HTMLAnchorElement | null>>({})
  const toggle = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)

  const current = isHome ? section : routeDestination(pathname)
  const marked = pointed ?? current
  const markedTone =
    (pointed === null || pointed === current ? roomTone : null) ??
    places.find((d) => d.href === marked)?.tone ??
    'paper'

  // Where the reader is: the last section, and the room, whose top has crossed
  // a line 30% down the screen. One answer for any scroll position.
  useEffect(() => {
    function update() {
      const line = window.innerHeight * 0.3
      setScrolled(window.scrollY > 40)
      const room = [...document.querySelectorAll<HTMLElement>('[data-tone]')].findLast((el) => {
        const box = el.getBoundingClientRect()
        return box.top <= line && box.bottom > line
      })
      setRoomTone((room?.dataset.tone as NavTone | undefined) ?? null)
      if (!isHome) return
      const reached = SECTIONS.filter(({ id }) => {
        const el = document.getElementById(id)
        return el && el.getBoundingClientRect().top <= line
      })
      const { scrollHeight, clientHeight } = document.documentElement
      const atEnd = scrollHeight > clientHeight && window.scrollY >= scrollHeight - clientHeight - 2
      setSection((atEnd ? SECTIONS.at(-1) : (reached.at(-1) ?? SECTIONS[0]))?.nav ?? '/')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pathname, isHome])

  const place = useCallback(() => {
    const anchor = anchors.current[marked]
    if (!pill.current || !anchor || anchor.offsetWidth === 0) return
    pill.current.style.width = `${anchor.offsetWidth}px`
    pill.current.style.transform = `translateX(${anchor.offsetLeft}px)`
    setPlaced(true)
  }, [marked])
  useEffect(() => {
    place()
    // Again once the headline font arrives and whenever the bar is resized.
    void document.fonts?.ready.then(place)
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [place])

  // While the menu covers the page, the page behind it is out of reach.
  useEffect(() => {
    if (!open) return
    const behind = document.querySelectorAll<HTMLElement>('main, footer')
    const root = document.documentElement
    const desktop = window.matchMedia?.(DESKTOP)
    const close = () => setOpenOn(null)
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      close()
      toggle.current?.focus()
    }
    behind.forEach((el) => (el.inert = true))
    root.style.overflow = 'hidden'
    sheet.current?.querySelector('a')?.focus({ preventScroll: true })
    document.addEventListener('keydown', onKey)
    desktop?.addEventListener('change', close)
    window.addEventListener('popstate', close)
    return () => {
      behind.forEach((el) => (el.inert = false))
      root.style.overflow = ''
      document.removeEventListener('keydown', onKey)
      desktop?.removeEventListener('change', close)
      window.removeEventListener('popstate', close)
    }
  }, [open])

  return (
    <header
      // Smooth scrolling is done by script, which `overflow: hidden` cannot stop.
      data-lenis-prevent={open || undefined}
      className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <nav aria-label="Primary">
        <div className="relative z-10 mx-auto flex max-w-[1448px] items-start justify-between px-3 pt-3 sm:px-6">
          <Link href="/" onClick={() => setOpenOn(null)} data-compact={scrolled} className="nav-island nav-name press">
            Sushan Sunuwar
          </Link>

          <div className="hidden items-start gap-2 lg:flex">
            <div className="nav-island nav-links" onPointerLeave={() => setPointed(null)}>
              <span ref={pill} aria-hidden className={`nav-pill pill-${markedTone}`} />
              <ul className="flex">
              {places.map((destination) => (
                <li key={destination.href}>
                  <NavAnchor
                    destination={destination}
                    ref={(node) => {
                      anchors.current[destination.href] = node
                    }}
                    aria-current={destination.href === current ? 'true' : undefined}
                    onPointerEnter={(event) => event.pointerType === 'mouse' && setPointed(destination.href)}
                    onFocus={() => setPointed(destination.href)}
                    onBlur={() => setPointed(null)}
                    className={`nav-link ${destination.href === marked && placed ? `on-pill-${markedTone}` : ''}`}
                  >
                    <span>{destination.label}</span>
                    <Piece piece={destination.piece} size={58} />
                  </NavAnchor>
                </li>
              ))}
              </ul>
            </div>
            {cv && (
              <NavAnchor destination={cv} className="nav-island nav-link nav-cv press">
                <span>{cv.label}</span>
                <Piece piece={cv.piece} size={66} />
              </NavAnchor>
            )}
          </div>

          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="menu-sheet"
            onClick={() => setOpenOn(open ? null : pathname)}
            className="nav-island nav-toggle press lg:hidden"
          >
            <span aria-hidden className="nav-toggle-icon" />
            {open ? 'Close' : 'Menu'}
          </button>
        </div>

        {open && (
          <div id="menu-sheet" ref={sheet} className="menu-sheet lg:hidden">
            <ul>
              {destinations.map((destination, i) => (
                <li key={destination.href} className={`menu-band band-${destination.tone}`} style={{ '--i': i } as CSSProperties}>
                  <NavAnchor
                    destination={destination}
                    aria-current={destination.href === current ? 'true' : undefined}
                    onClick={() => setOpenOn(null)}
                  >
                    <span className="menu-label">{destination.label}</span>
                    <Piece piece={destination.piece} size={200} />
                  </NavAnchor>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>
    </header>
  )
}
