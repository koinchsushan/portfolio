/**
 * Median house price divided by median full-time earnings, by year.
 * Source: Office for National Statistics, "Housing affordability in England
 * and Wales: 2024", figure 1, read on 2026-12-24. Open Government Licence v3.0.
 */
export const HOUSING_SOURCE = {
  label: 'Office for National Statistics',
  href: 'https://www.ons.gov.uk/peoplepopulationandcommunity/housing/bulletins/housingaffordabilityinenglandandwales/2024',
}

/** ONS counts a home as affordable at up to five times earnings. */
export const AFFORDABLE = 5

export const places = ['England', 'Wales', 'London'] as const

export const housingRatios: { year: number; ratios: [england: number, wales: number, london: number] }[] = [
  { year: 1997, ratios: [3.54, 3.0, 4.0] },
  { year: 1998, ratios: [3.67, 3.04, 4.34] },
  { year: 1999, ratios: [3.96, 3.16, 4.94] },
  { year: 2000, ratios: [4.19, 3.26, 5.54] },
  { year: 2001, ratios: [4.5, 3.33, 5.95] },
  { year: 2002, ratios: [5.12, 3.71, 6.57] },
  { year: 2003, ratios: [5.93, 4.31, 7.1] },
  { year: 2004, ratios: [6.6, 5.43, 7.55] },
  { year: 2005, ratios: [6.79, 6.01, 7.66] },
  { year: 2006, ratios: [6.95, 6.25, 7.91] },
  { year: 2007, ratios: [7.15, 6.59, 7.94] },
  { year: 2008, ratios: [6.97, 6.32, 8.08] },
  { year: 2009, ratios: [6.4, 5.7, 7.42] },
  { year: 2010, ratios: [6.85, 5.82, 8.24] },
  { year: 2011, ratios: [6.8, 5.6, 8.52] },
  { year: 2012, ratios: [6.77, 5.63, 8.53] },
  { year: 2013, ratios: [6.76, 5.54, 8.96] },
  { year: 2014, ratios: [7.09, 5.64, 10.08] },
  { year: 2015, ratios: [7.52, 5.73, 11.05] },
  { year: 2016, ratios: [7.72, 5.82, 12.03] },
  { year: 2017, ratios: [7.91, 5.76, 12.38] },
  { year: 2018, ratios: [8.04, 5.92, 12.26] },
  { year: 2019, ratios: [7.88, 5.83, 12.05] },
  { year: 2020, ratios: [7.86, 5.88, 11.83] },
  { year: 2021, ratios: [9.06, 6.56, 12.88] },
  { year: 2022, ratios: [8.56, 6.43, 12.38] },
  { year: 2023, ratios: [8.4, 6.21, 11.81] },
  { year: 2024, ratios: [7.71, 5.86, 11.06] },
]
