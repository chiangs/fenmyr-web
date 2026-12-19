// cards is the mode of the theme's card surface, --card-white, which is the other mode from the page in Lantern. contrast
// is high for the themes that hold AAA contrast and outline every card with --card-edge
export const themes = [
  { id: 'default-light', mode: 'light', cards: 'light', contrast: 'standard' },
  { id: 'fog-light', mode: 'light', cards: 'light', contrast: 'standard' },
  { id: 'midsummer', mode: 'light', cards: 'light', contrast: 'standard' },
  { id: 'clear', mode: 'light', cards: 'light', contrast: 'high' },
  { id: 'default-dark', mode: 'dark', cards: 'dark', contrast: 'standard' },
  { id: 'fog-dark', mode: 'dark', cards: 'dark', contrast: 'standard' },
  { id: 'polar-night', mode: 'dark', cards: 'dark', contrast: 'standard' },
  { id: 'lantern', mode: 'dark', cards: 'light', contrast: 'high' },
] as const

export type Theme = (typeof themes)[number]
export type ThemeId = Theme['id']
export type Mode = Theme['mode']

export const modes = ['light', 'dark'] as const satisfies readonly Mode[]

export const themeStorageKey = 'fenmyr-theme'
