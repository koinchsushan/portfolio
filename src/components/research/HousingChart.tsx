'use client'

import { useState } from 'react'
import { AFFORDABLE, HOUSING_SOURCE, housingRatios, places } from '@/content/housingRatios'
import { ExternalLink } from '@/components/primitives/ExternalLink'
import { Slider } from './Slider'

const FIRST = housingRatios[0].year
const LAST = housingRatios[housingRatios.length - 1].year
/** Whole years of pay the tallest column needs: London reached 12.88. */
const TOP = 13

/** Columns of blocks, one per year of pay, that rise and fall with the slider. */
export function HousingChart() {
  const [year, setYear] = useState(LAST)
  const { ratios } = housingRatios[year - FIRST]
  const over = places.filter((_, i) => ratios[i] > AFFORDABLE)

  return (
    <figure className="on-paper rounded-[2rem] p-6 sm:p-10">
      <figcaption className="font-subhead text-22">Years of pay a typical home costs</figcaption>
      <div
        className="relative mt-12 grid h-72 grid-cols-3 [container-type:size] gap-4 border-b-2 border-ink sm:h-80 sm:gap-10"
        role="img"
        aria-label={`${year}: ${places.map((place, i) => `${place} ${ratios[i].toFixed(1)}`).join(', ')}`}
      >
        <div
          className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-ink/70"
          style={{ bottom: `${(AFFORDABLE / TOP) * 100}%` }}
        >
          <span className="absolute right-0 top-1 rounded bg-paper/90 px-1.5 text-14">Affordable up to 5</span>
        </div>
        {places.map((place, i) => (
          <div key={place} className="relative">
            <div className="pay-column" style={{ height: `${(ratios[i] / TOP) * 100}%` }} />
            <span
              className="font-display absolute inset-x-0 text-center text-22 tabular-nums transition-[bottom] duration-500 ease-[var(--ease-resolve)] sm:text-28"
              style={{ bottom: `calc(${(ratios[i] / TOP) * 100}% + 0.3rem)` }}
            >
              {ratios[i].toFixed(1)}
            </span>
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-2 grid grid-cols-3 gap-4 text-center text-16 sm:gap-10">
        {places.map((place) => (
          <span key={place}>{place}</span>
        ))}
      </div>
      <div className="mt-8">
        <Slider label="Year" value={year} min={FIRST} max={LAST} valueText={String(year)} onChange={setYear} />
      </div>
      <p aria-live="polite" data-testid="housing-result" className="mt-4 min-h-[3em] text-16 leading-relaxed">
        {over.length === 0
          ? `In ${year}, a typical home cost less than five years of pay in all three.`
          : `In ${year}, a typical home cost more than five years of pay in ${new Intl.ListFormat('en-GB').format([...over])}.`}
      </p>
      <details className="mt-3 text-16">
        <summary className="w-fit cursor-pointer underline underline-offset-4">See every year as a table</summary>
        <div className="mt-3 max-h-72 overflow-auto" data-lenis-prevent tabIndex={0} role="region" aria-label="House price to earnings ratios by year">
          <table className="w-full text-left tabular-nums">
            <thead className="sticky top-0 bg-paper">
              <tr>
                <th className="py-1.5 pr-4">Year</th>
                {places.map((place) => (
                  <th key={place} className="py-1.5 pr-4">
                    {place}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {housingRatios.map((row) => (
                <tr key={row.year} className="border-t border-grid">
                  <td className="py-1.5 pr-4">{row.year}</td>
                  {row.ratios.map((ratio, i) => (
                    <td key={places[i]} className="py-1.5 pr-4">
                      {ratio.toFixed(2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="mt-4 text-14 text-label">
        Source: <ExternalLink href={HOUSING_SOURCE.href}>{HOUSING_SOURCE.label}</ExternalLink>, Open Government Licence.
      </p>
    </figure>
  )
}
