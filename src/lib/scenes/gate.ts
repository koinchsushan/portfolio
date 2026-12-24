export type GatePhase = 'idle' | 'travelling' | 'checking' | 'delivered' | 'stopped'

export interface GateState {
  phase: GatePhase
  message: number | null
}

export type GateEvent =
  | { type: 'send'; message: number }
  | { type: 'advance'; allowed: boolean }
  | { type: 'finish'; allowed: boolean }

export const initialGateState: GateState = { phase: 'idle', message: null }
export const GATE_MS = { travelling: 700, checking: 650 } as const

export function gateBusy(phase: GatePhase): phase is keyof typeof GATE_MS {
  return phase in GATE_MS
}

export function gateReducer(state: GateState, event: GateEvent): GateState {
  switch (event.type) {
    case 'send':
      return gateBusy(state.phase) ? state : { phase: 'travelling', message: event.message }
    case 'advance':
      if (state.phase === 'travelling') return { ...state, phase: 'checking' }
      if (state.phase === 'checking') return { ...state, phase: event.allowed ? 'delivered' : 'stopped' }
      return state
    case 'finish':
      return state.message === null ? state : { ...state, phase: event.allowed ? 'delivered' : 'stopped' }
  }
}
