import { Anybody, Atkinson_Hyperlegible_Next } from 'next/font/google'

// Anybody's width axis (50 to 150) is the point: headlines squeeze and
// stretch with it. Atkinson Hyperlegible Next was drawn to keep letterforms
// distinguishable, which suits a site that opens by promising legibility.
export const display = Anybody({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-anybody',
  axes: ['wdth'],
})

export const body = Atkinson_Hyperlegible_Next({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
  // Next has no size data for this face, so name plain fallbacks ourselves.
  adjustFontFallback: false,
  fallback: ['system-ui', 'sans-serif'],
})
