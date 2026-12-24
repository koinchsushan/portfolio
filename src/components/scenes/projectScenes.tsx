import type { ReactNode } from 'react'
import { QuoteMachine } from './quote/QuoteMachine'
import { TrainYard } from './train/TrainYard'
import { VoiceGate } from './voice/VoiceGate'

/** Each project's scene, used in its room on the home page and at the top of
 *  its case study. */
export const projectScenes: Record<string, ReactNode> = {
  foundermatcha: <VoiceGate />,
  'viveka-health': <TrainYard />,
  proponent: <QuoteMachine />,
}
