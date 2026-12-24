'use client'

import dynamic from 'next/dynamic'
import { useReducer } from 'react'
import { trainModules } from '@/content/trainModules'
import { describeTrain, initialTrainState, trainReducer } from '@/lib/scenes/train'
import { useCapability } from '@/lib/useCapability'
import { SceneButton } from '../SceneButton'
import { SceneStage } from '../SceneStage'
import { useDemo } from '../useDemo'

const TrainScene = dynamic(() => import('./TrainScene').then((m) => m.TrainScene), { ssr: false })

/** Viveka Health: one release train, and what changes when it comes apart. */
export function TrainYard() {
  const { tier } = useCapability()
  const [state, dispatch] = useReducer(trainReducer, initialTrainState)
  const [stageRef, markUsed] = useDemo(tier, () => dispatch({ type: 'lever' }))
  const lever = () => {
    markUsed()
    dispatch({ type: 'lever' })
  }
  const toggle = (module: number) => {
    markUsed()
    dispatch({ type: 'toggle', module })
  }

  return (
    <div>
      <div ref={stageRef}>
        <SceneStage
          poster={{ src: '/scenes/train.webp', width: 1440, height: 810 }}
          className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] sm:aspect-[2/1]"
        >
          {(context) => <TrainScene {...context} state={state} onLever={lever} onToggle={toggle} />}
        </SceneStage>
      </div>
      <div role="group" aria-label="Run the train" className="mt-5 flex flex-wrap gap-2 sm:gap-3">
        <SceneButton solid label={state.coupled ? 'Pull the lever' : 'Couple them again'} onClick={lever} />
        {trainModules.map((name, i) => (
          <SceneButton
            key={name}
            label={state.held.includes(i) ? `Release ${name}` : `Hold ${name}`}
            waiting={state.coupled}
            onClick={() => toggle(i)}
          />
        ))}
      </div>
      <p aria-live="polite" data-testid="train-result" className="mt-4 min-h-[3.2em] max-w-[60ch] text-16 leading-relaxed">
        {describeTrain(state, trainModules)}
      </p>
    </div>
  )
}
