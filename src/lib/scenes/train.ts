export interface TrainState {
  /** One train sharing one track, or modules running on their own. */
  coupled: boolean
  held: number[]
}

export type TrainEvent = { type: 'lever' } | { type: 'toggle'; module: number }

export const initialTrainState: TrainState = { coupled: true, held: [] }

export function trainReducer(state: TrainState, event: TrainEvent): TrainState {
  switch (event.type) {
    case 'lever':
      return { coupled: !state.coupled, held: [] }
    case 'toggle':
      // Coupled, there is nothing to hold: the whole train is already waiting.
      if (state.coupled) return state
      return {
        ...state,
        held: state.held.includes(event.module)
          ? state.held.filter((m) => m !== event.module)
          : [...state.held, event.module].sort(),
      }
  }
}

export function describeTrain({ coupled, held }: TrainState, names: readonly string[]): string {
  if (coupled) return 'One shared train: if one part is not ready, all five wait.'
  const running = names.length - held.length
  if (held.length === 0) return `All ${names.length} modules are running on their own tracks.`
  const list = new Intl.ListFormat('en-GB').format(held.map((i) => names[i]))
  if (running === 0) return 'Everything is on hold, because you held every one.'
  return `${list} on hold. The other ${running} ${running === 1 ? 'keeps' : 'keep'} running.`
}
