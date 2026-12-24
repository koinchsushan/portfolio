'use client'

import { useState } from 'react'
import { cheapestAt, costOf, MAX_COST_RATIO, spikeModels } from '@/content/flightCosts'
import { Slider } from './Slider'

const share = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`

/** Which model to use, decided by what a mistake costs. */
export function CostChart() {
  const [ratio, setRatio] = useState(10)
  const best = cheapestAt(ratio)
  const costs = spikeModels.map((model) => costOf(model, ratio))
  const lowest = costOf(best, ratio)
  const highest = Math.max(...costs)

  return (
    <figure className="on-paper rounded-[2rem] p-6 sm:p-10">
      <figcaption className="font-subhead text-22">What each model&apos;s mistakes add up to</figcaption>
      <ul className="mt-8 flex flex-col gap-6">
        {spikeModels.map((model, i) => {
          const wins = model === best
          return (
            <li key={model.name}>
              <p className="flex justify-between gap-4 text-16">
                <span className={wins ? 'font-bold' : undefined}>{model.name}</span>
                <span className={`tabular-nums ${wins ? 'font-bold' : ''}`}>
                  {wins ? 'Cheapest' : `${(costs[i] / lowest).toFixed(1)} times the cost`}
                </span>
              </p>
              <div className="mt-2 h-7">
                <div
                  className={`h-full rounded-r-[6px] transition-[width,background-color] duration-500 ease-[var(--ease-resolve)] ${wins ? 'bg-signal' : 'bg-ink/45'}`}
                  style={{ width: `${(costs[i] / highest) * 100}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>
      <div className="mt-9">
        <Slider
          label="Missing a price rise is worse than a false alarm by"
          value={ratio}
          min={1}
          max={MAX_COST_RATIO}
          valueText={`${ratio}×`}
          onChange={setRatio}
        />
      </div>
      <p aria-live="polite" data-testid="cost-result" className="mt-4 min-h-[4.5em] text-16 leading-relaxed">
        {best.name} is cheapest here. It misses {share(best.missed, best.missed + best.caught)} of price rises, and raises{' '}
        {(best.falseAlarms / best.caught).toFixed(1)} false alarms for each one it catches.
      </p>
      <details className="mt-3 text-16">
        <summary className="w-fit cursor-pointer underline underline-offset-4">See the counts as a table</summary>
        <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Mistakes made by each model">
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr>
                {['Model', 'Caught', 'Missed', 'False alarms'].map((h) => (
                  <th key={h} className="py-1.5 pr-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {spikeModels.map((m) => (
                <tr key={m.name} className="border-t border-grid">
                  <td className="py-1.5 pr-4">{m.name}</td>
                  {[m.caught, m.missed, m.falseAlarms].map((n, i) => (
                    <td key={i} className="py-1.5 pr-4">
                      {n.toLocaleString('en-GB')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
