/**
 * Where cards ended up in the card puzzle study: final positions of every
 * King, Queen and Jack across all 845 trials and four conditions, added
 * together by square. Rows A to H, columns 1 to 8. Counted on 2026-12-24 from
 * data/CardsDataset.csv in github.com/koinchsushan/CardsProblemAnalysis.
 * Totals only: no single participant's trial is shown anywhere on the site.
 */
export const cardPlacements: number[][] = [
  [331, 193, 169, 89, 50, 35, 30, 33],
  [231, 267, 200, 135, 73, 49, 39, 28],
  [206, 202, 279, 178, 86, 68, 44, 22],
  [106, 116, 158, 217, 114, 74, 46, 22],
  [64, 73, 93, 113, 114, 44, 33, 17],
  [43, 38, 52, 62, 63, 75, 14, 22],
  [38, 36, 23, 29, 29, 30, 34, 22],
  [57, 18, 14, 13, 13, 23, 25, 46],
]

const total = cardPlacements.flat().reduce((sum, n) => sum + n, 0)
const corner = cardPlacements.slice(0, 4).flatMap((row) => row.slice(0, 4)).reduce((sum, n) => sum + n, 0)

/** Share of all placements in the top-left quarter, as a whole percentage. */
export const topLeftShare = Math.round((corner / total) * 100)
export const placementTotal = total
