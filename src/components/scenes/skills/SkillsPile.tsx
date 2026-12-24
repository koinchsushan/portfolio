'use client'

import dynamic from 'next/dynamic'
import { Fragment, useMemo, useState } from 'react'
import { skillGroups } from '@/content'
import { skillBlocks } from '@/content/skillBlocks'
import { GROUP_COLOURS } from '@/lib/scenes/skillColours'
import { useCapability } from '@/lib/useCapability'
import { SceneButton } from '../SceneButton'
import { SceneStage } from '../SceneStage'
import type { Nudge } from './SkillsScene'

const SkillsScene = dynamic(() => import('./SkillsScene').then((m) => m.SkillsScene), { ssr: false })

/** Phones drop the blocks that have no story behind them. */
const LITE = skillBlocks.flatMap((block, i) => (block.context ? [i] : [])).slice(0, 18)
const ALL = skillBlocks.map((_, i) => i)

/**
 * Every skill as readable text, and the main ones as blocks to throw about.
 * Colours match between the two, and choosing a skill in either place says
 * where it was used.
 */
export function SkillsPile() {
  const { tier } = useCapability()
  const [selected, setSelected] = useState<number | null>(null)
  const [nudge, setNudge] = useState<Nudge>({ block: null, id: 0 })
  const shown = useMemo(() => (tier === 'lite' ? LITE : ALL), [tier])

  const select = (block: number) => {
    setSelected(block)
    setNudge((n) => ({ block, id: n.id + 1 }))
  }
  const chosen = selected === null ? null : skillBlocks[selected]
  const hint = {
    full: 'Throw the blocks about, or choose a skill to see where I used it.',
    lite: 'Tap a block or a skill to see where I used it.',
    static: 'Choose a skill to see where I used it.',
  }[tier]

  return (
    <div className="grid grid-cols-1 gap-x-14 gap-y-10 lg:grid-cols-12">
      {/* Rises behind the heading, which gives the blocks somewhere to fly. */}
      <div className="min-w-0 lg:col-span-7 lg:-mt-36">
        <SceneStage
          poster={{ src: '/scenes/skills.webp', width: 1440, height: 1080 }}
          className="relative aspect-square w-full overflow-hidden sm:aspect-[4/3]"
        >
          {(context) => (
            <SkillsScene {...context} shown={shown} selected={selected} nudge={nudge} onSelect={select} />
          )}
        </SceneStage>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <span className="motion-reduce:hidden">
            <SceneButton label="Shake the pile" onClick={() => setNudge((n) => ({ block: null, id: n.id + 1 }))} />
          </span>
          <p aria-live="polite" data-testid="skill-result" className="min-h-[3.2em] max-w-[46ch] flex-1 basis-64 content-center text-16 leading-relaxed">
            {chosen ? `${chosen.label ?? chosen.skill}. ${chosen.context ?? ''}` : hint}
          </p>
        </div>
      </div>

      <dl className="flex flex-col gap-5 lg:col-span-5">
        {skillGroups.map((group, g) => (
          <div key={group.label}>
            <dt className="font-subhead flex items-center gap-2.5 text-18">
              <span
                aria-hidden
                className="size-4 rounded-[5px]"
                style={{ background: `var(${GROUP_COLOURS[g].block})` }}
              />
              {group.label}
            </dt>
            <dd className="mt-1.5 text-16 leading-relaxed text-label">
              {group.skills.map((skill, i) => {
                const block = skillBlocks.findIndex((b) => b.skill === skill && b.context)
                return (
                  <Fragment key={skill}>
                    {i > 0 && ' '}
                    {/* The comma travels with its skill, never starts a line. */}
                    <span className={block === -1 ? undefined : 'whitespace-nowrap'}>
                    {block === -1 ? (
                      skill
                    ) : (
                      <button
                        type="button"
                        aria-pressed={selected === block}
                        onClick={() => select(block)}
                        className="cursor-pointer underline decoration-grid decoration-2 underline-offset-4 transition-colors hover:text-bone hover:decoration-bone aria-pressed:text-bone aria-pressed:decoration-signal"
                      >
                        {skill}
                      </button>
                    )}
                    {i < group.skills.length - 1 && ','}
                    </span>
                  </Fragment>
                )
              })}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
