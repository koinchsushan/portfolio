import type { Metadata } from 'next'
import './globals.css'
import { display, body } from './fonts'
import { SkipLink } from '@/components/layout/SkipLink'
import { Nav } from '@/components/layout/Nav'
import { Footer } from '@/components/layout/Footer'
import { SmoothScroll } from '@/components/motion/SmoothScroll'
import { RouteTransition } from '@/components/motion/RouteTransition'
import { InPageNavigation } from '@/components/motion/InPageNavigation'
import { JsonLd } from '@/components/seo/JsonLd'
import { identity } from '@/content'
import { SITE_URL } from '@/lib/site'
import { personJsonLd } from '@/lib/jsonLd'

const title = `${identity.name}, ${identity.title}`

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s - ${identity.name}` },
  description: identity.strapline,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: identity.name,
    title,
    description: identity.strapline,
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: identity.strapline,
  },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <JsonLd data={personJsonLd()} />
        <SmoothScroll />
        <RouteTransition />
        <InPageNavigation />
        <SkipLink />
        <Nav />
        <main id="main" className="pt-16">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
