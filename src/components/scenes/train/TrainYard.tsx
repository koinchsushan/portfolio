'use client'

import dynamic from 'next/dynamic'
import { useReducer, useState } from 'react'
import { trainModules } from '@/content/trainModules'
import { describeTrain, initialTrainState, trainReducer } from '@/lib/scenes/train'
import { useCapability } from '@/lib/useCapability'
import { SceneButton } from '../SceneButton'
import { SceneStage } from '../SceneStage'
import { SceneStatus } from '../SceneStatus'
import { useDemo } from '../useDemo'

const TrainScene = dynamic(() => import('./TrainScene').then((m) => m.TrainScene), { ssr: false })

/** Viveka Health: one release train, and what changes when it comes apart. */
export function TrainYard() {
  const { tier } = useCapability()
  const [state, dispatch] = useReducer(trainReducer, initialTrainState)
  const [stageRef, markUsed, touched] = useDemo(tier, () => dispatch({ type: 'lever' }))
  // These trains never stop by themselves, so there is a button that stops
  // them. Using any other control sets things moving again.
  const [resting, setResting] = useState(false)
  const lever = () => {
    markUsed()
    setResting(false)
    dispatch({ type: 'lever' })
  }
  const toggle = (module: number) => {
    markUsed()
    setResting(false)
    dispatch({ type: 'toggle', module })
  }

  return (
    <div>
      <div ref={stageRef}>
        <SceneStage
          poster={{ src: '/scenes/train.webp', width: 1440, height: 810 }}
          className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] sm:aspect-[2/1]"
        >
          {(context) => <TrainScene {...context} paused={context.paused || resting} state={state} onLever={lever} onToggle={toggle} />}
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
        {tier !== 'static' && (
          <SceneButton label={resting ? 'Play the motion' : 'Pause the motion'} onClick={() => setResting(!resting)} />
        )}
      </div>
      <SceneStatus testId="train-result" used={touched}>
        {describeTrain(state, trainModules)}
      </SceneStatus>
    </div>
  )
}
