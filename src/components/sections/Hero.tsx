'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useState } from 'react'
import { identity } from '@/content'
import { Headline } from '@/components/scenes/hero/Headline'
import { SceneStage } from '@/components/scenes/SceneStage'

const HeroScene = dynamic(() => import('@/components/scenes/hero/HeroScene').then((m) => m.HeroScene), { ssr: false })

/**
 * The claim beside its proof: loose pieces of the four projects below, which
 * tidy themselves into order as the page opens. svh, not dvh, so a phone's
 * collapsing toolbar never resizes the scene mid-scroll.
 */
export function Hero() {
  const [scatterSignal, setScatterSignal] = useState(0)

  return (
    <section id="hero" aria-labelledby="hero-heading" className="relative isolate -mt-16 min-h-svh overflow-hidden">
      <div aria-hidden className="studio-light absolute -right-[8%] top-[8%] -z-20 h-[78%] w-[46%]" />
      <SceneStage
        poster={{ src: '/scenes/hero.webp', width: 1440, height: 1280 }}
        className="absolute inset-0 -z-10"
        settleMs={2200}
        posterClassName="inset-x-[7vw] bottom-[6.5rem] h-[54vw] w-[86vw] lg:inset-x-auto lg:bottom-auto lg:right-[4%] lg:top-[12%] lg:h-[80%] lg:w-[44%]"
      >
        {(context) => <HeroScene {...context} scatterSignal={scatterSignal} />}
      </SceneStage>

      <div className="mx-auto flex min-h-svh max-w-[1400px] flex-col px-6 pb-8 pt-28 lg:justify-center lg:pt-20">
        <div className="lg:w-[46%]">
          <Headline id="hero-heading" text={identity.tagline} />
          <p className="mt-6 max-w-[40ch] text-18 leading-relaxed text-bone sm:text-22 sm:leading-snug">{identity.intro}</p>
          <div className="mt-8 hidden flex-wrap gap-3 lg:flex">
            <HeroActions onScatter={() => setScatterSignal((n) => n + 1)} />
          </div>
        </div>
        <div className="mt-auto flex flex-wrap gap-2 pt-[calc(60vw+1.25rem)] lg:hidden">
          <HeroActions onScatter={() => setScatterSignal((n) => n + 1)} />
        </div>
      </div>
    </section>
  )
}

function HeroActions({ onScatter }: { onScatter: () => void }) {
  return (
    <>
      <Link href="#work" className="stretch-link stretch-button press inline-grid text-14 sm:text-16" data-label="See the work">
        <span>See the work</span>
      </Link>
      <button
        type="button"
        onClick={onScatter}
        className="stretch-link stretch-button is-quiet press inline-grid cursor-pointer text-14 sm:text-16 motion-reduce:hidden"
        data-label="Scatter pieces"
      >
        <span>Scatter pieces</span>
      </button>
    </>
  )
}
