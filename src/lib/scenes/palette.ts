export interface ScenePalette {
  studio: string
  ink: string
  paper: string
  coral: string
  yellow: string
  blue: string
  green: string
  matcha: string
  olive: string
  teal: string
  navy: string
  night: string
  lime: string
  claims: string
  eligibility: string
  payments: string
  remittance: string
  mobile: string
}

const VARIABLES: Record<keyof ScenePalette, string> = {
  studio: '--studio',
  ink: '--ink',
  paper: '--paper',
  coral: '--coral',
  yellow: '--rail-yellow',
  blue: '--airmail-blue',
  green: '--table-green',
  matcha: '--matcha',
  olive: '--olive',
  teal: '--teal',
  navy: '--navy',
  night: '--night',
  lime: '--lime',
  claims: '--area-claims',
  eligibility: '--area-eligibility',
  payments: '--area-payments',
  remittance: '--area-remittance',
  mobile: '--area-mobile',
}

/** The 3D scenes take their colours from tokens.css, never a second copy. */
export function readScenePalette(): ScenePalette {
  const style = getComputedStyle(document.documentElement)
  return Object.fromEntries(
    Object.entries(VARIABLES).map(([key, name]) => [key, style.getPropertyValue(name).trim()]),
  ) as unknown as ScenePalette
}
