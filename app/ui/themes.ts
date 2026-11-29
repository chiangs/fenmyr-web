// cards is the mode of the theme's card surface, --card-white, which is the other mode from the page in Lantern
export const themes = [
  { id: 'default-light', mode: 'light', cards: 'light' },
  { id: 'midsummer', mode: 'light', cards: 'light' },
  { id: 'clear', mode: 'light', cards: 'light' },
  { id: 'default-dark', mode: 'dark', cards: 'dark' },
  { id: 'polar-night', mode: 'dark', cards: 'dark' },
  { id: 'lantern', mode: 'dark', cards: 'light' },
] as const

export type Theme = (typeof themes)[number]
export type ThemeId = Theme['id']
export type Mode = Theme['mode']

export const modes = ['light', 'dark'] as const satisfies readonly Mode[]

export const themeStorageKey = 'fenmyr-theme'
