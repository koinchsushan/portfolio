'use client'

import dynamic from 'next/dynamic'
import { useEffect, useReducer, useState } from 'react'
import { gateMessages, onboardingLines } from '@/content/roomScripts'
import { GATE_MS, gateBusy, gateReducer, initialGateState } from '@/lib/scenes/gate'
import { useCapability } from '@/lib/useCapability'
import { SceneButton } from '../SceneButton'
import { SceneStage } from '../SceneStage'
import { SceneStatus } from '../SceneStatus'
import { useDemo } from '../useDemo'

const VoiceScene = dynamic(() => import('./VoiceScene').then((m) => m.VoiceScene), { ssr: false })

/** Long enough to read a line, short enough to stay a conversation. */
const LINE_MS = 1900

/**
 * Foundermatcha: a voice that welcomes you in, and a gate that keeps the
 * conversation on the platform. Both are scripted, and the page says so.
 */
export function VoiceGate() {
  const { tier } = useCapability()
  const [gate, dispatch] = useReducer(gateReducer, initialGateState)
  const [line, setLine] = useState<number | null>(null)
  const [talking, setTalking] = useState(false)
  /** Whichever half was used last owns the text line below. */
  const [latest, setLatest] = useState<'voice' | 'gate' | null>(null)
  const { phase } = gate
  const allowed = gate.message !== null && gateMessages[gate.message].allowed

  const startSend = (message: number) => {
    if (gateBusy(phase)) return
    setLatest('gate')
    dispatch({ type: 'send', message })
  }
  const [stageRef, markUsed, touched] = useDemo(tier, () => startSend(2))
  // The orb never quite holds still, so there is a button that stops it.
  // Using any other control sets it moving again.
  const [resting, setResting] = useState(false)
  const send = (message: number) => {
    markUsed()
    setResting(false)
    startSend(message)
  }
  const talk = () => {
    markUsed()
    setResting(false)
    if (talking) return
    setLatest('voice')
    if (tier === 'static') {
      setLine(onboardingLines.length - 1)
      return
    }
    setLine(0)
    setTalking(true)
  }

  useEffect(() => {
    if (!gateBusy(phase)) return
    const wait = tier === 'static' ? 0 : GATE_MS[phase]
    const timer = window.setTimeout(() => dispatch({ type: tier === 'static' ? 'finish' : 'advance', allowed }), wait)
    return () => window.clearTimeout(timer)
  }, [phase, tier, allowed])

  useEffect(() => {
    if (!talking || line === null) return
    const timer = window.setTimeout(() => {
      if (line < onboardingLines.length - 1) setLine(line + 1)
      else setTalking(false)
    }, LINE_MS)
    return () => window.clearTimeout(timer)
  }, [talking, line])

  const speaker = { orb: 'Orb', you: 'You' }
  const said = (i: number) => `${speaker[onboardingLines[i].who]}: ${onboardingLines[i].text}`
  let status = 'Tap the orb, or send a message through the gate. Both are scripted for this page.'
  if (latest === 'voice' && line !== null) {
    status = tier === 'static' ? onboardingLines.map((_, i) => said(i)).join(' ') : said(line)
  } else if (latest === 'gate' && gate.message !== null) {
    const { text } = gateMessages[gate.message]
    if (phase === 'delivered') status = `Delivered: "${text}"`
    else if (phase === 'stopped') status = `Stopped at the gate: "${text}" The conversation stays on the platform.`
    else status = 'Checking the message.'
  }

  return (
    <div>
      <div ref={stageRef}>
        <SceneStage
          poster={{ src: '/scenes/voice.webp', width: 1440, height: 810 }}
          className="relative aspect-[3/4] w-full sm:aspect-[2/1] lg:-mt-8"
        >
          {(context) => (
            <VoiceScene {...context} paused={context.paused || resting} gate={gate} line={line} talking={talking} onTalk={talk} onSend={send} />
          )}
        </SceneStage>
      </div>
      <div role="group" aria-label="Talk to the orb, or send a message" className="mt-2 flex flex-wrap gap-2 sm:gap-3">
        <SceneButton solid label="Talk to the orb" waiting={talking} onClick={talk} />
        {gateMessages.map(({ text }, i) => (
          <SceneButton key={text} label={`Send "${text}"`} waiting={gateBusy(phase)} onClick={() => send(i)} />
        ))}
        {tier !== 'static' && (
          <SceneButton label={resting ? 'Play the motion' : 'Pause the motion'} onClick={() => setResting(!resting)} />
        )}
      </div>
      <SceneStatus testId="voice-result" used={touched}>
        {status}
      </SceneStatus>
    </div>
  )
}
