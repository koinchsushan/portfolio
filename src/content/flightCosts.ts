/**
 * How often each spike model was wrong, and in which way, over five folds of
 * long-haul flights. Counts are copied from the results table in
 * notebooks/07_comparison.ipynb of
 * github.com/koinchsushan/flight-price-dissertation, read on 2026-12-24.
 *
 * The study compared a fourth setting, which is never the cheapest at any cost
 * ratio, so it is left out here.
 */
export interface SpikeModel {
  name: string
  caught: number
  falseAlarms: number
  missed: number
}

export const spikeModels: SpikeModel[] = [
  { name: 'Cautious XGBoost', caught: 7056, falseAlarms: 2860, missed: 20363 },
  { name: 'Weighted XGBoost', caught: 19164, falseAlarms: 62344, missed: 8255 },
  { name: 'LSTM', caught: 20822, falseAlarms: 108536, missed: 6597 },
]

export const MAX_COST_RATIO = 50

/** Total cost, counted in false alarms, when a missed rise costs `ratio` of them. */
export function costOf(model: SpikeModel, ratio: number) {
  return model.missed * ratio + model.falseAlarms
}

export function cheapestAt(ratio: number) {
  return spikeModels.reduce((best, model) => (costOf(model, ratio) < costOf(best, ratio) ? model : best))
}
