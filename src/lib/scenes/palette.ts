export interface ScenePalette {
  studio: string
  ink: string
  paper: string
  coral: string
  yellow: string
  blue: string
  green: string
}

const VARIABLES: Record<keyof ScenePalette, string> = {
  studio: '--studio',
  ink: '--ink',
  paper: '--paper',
  coral: '--coral',
  yellow: '--rail-yellow',
  blue: '--airmail-blue',
  green: '--table-green',
}

/** The 3D scenes take their colours from tokens.css, never a second copy. */
export function readScenePalette(): ScenePalette {
  const style = getComputedStyle(document.documentElement)
  return Object.fromEntries(
    Object.entries(VARIABLES).map(([key, name]) => [key, style.getPropertyValue(name).trim()]),
  ) as unknown as ScenePalette
}
