// cards is the mode of the theme's card surface, --card-white, which is the other mode from the page in Lantern. contrast
// is high for the themes that hold AAA contrast and outline every card with --card-edge. surface is the app's: raised
// themes lift their surfaces off the board, and solid ones set the raised variables to initial and keep the white card
export const themes = [
  { id: 'default-light', mode: 'light', cards: 'light', contrast: 'standard', surface: 'raised' },
  { id: 'fog-light', mode: 'light', cards: 'light', contrast: 'standard', surface: 'raised' },
  { id: 'midsummer', mode: 'light', cards: 'light', contrast: 'standard', surface: 'raised' },
  { id: 'clear', mode: 'light', cards: 'light', contrast: 'high', surface: 'solid' },
  { id: 'default-dark', mode: 'dark', cards: 'dark', contrast: 'standard', surface: 'raised' },
  { id: 'fog-dark', mode: 'dark', cards: 'dark', contrast: 'standard', surface: 'raised' },
  { id: 'polar-night', mode: 'dark', cards: 'dark', contrast: 'standard', surface: 'raised' },
  { id: 'lantern', mode: 'dark', cards: 'light', contrast: 'high', surface: 'solid' },
] as const

export type Theme = (typeof themes)[number]
export type ThemeId = Theme['id']
export type Mode = Theme['mode']

export const modes = ['light', 'dark'] as const satisfies readonly Mode[]

export const themeStorageKey = 'fenmyr-theme'
