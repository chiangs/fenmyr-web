// cards is the mode of the theme's card surface, --card-white, which is the other mode from the page in Lantern. surface is
// the app's: raised themes lift their surfaces off the board, and solid ones, Clear and Lantern, which hold AAA contrast,
// set the raised variables to initial and keep the white card, outlined with --card-edge
export const themes = [
  { id: 'default-light', mode: 'light', cards: 'light', surface: 'raised' },
  { id: 'fog-light', mode: 'light', cards: 'light', surface: 'raised' },
  { id: 'midsummer', mode: 'light', cards: 'light', surface: 'raised' },
  { id: 'cranberry-cream', mode: 'light', cards: 'light', surface: 'raised' },
  { id: 'cranberry-jam-light', mode: 'light', cards: 'light', surface: 'raised' },
  { id: 'pool-light', mode: 'light', cards: 'light', surface: 'raised' },
  { id: 'clear', mode: 'light', cards: 'light', surface: 'solid' },
  { id: 'default-dark', mode: 'dark', cards: 'dark', surface: 'raised' },
  { id: 'fog-dark', mode: 'dark', cards: 'dark', surface: 'raised' },
  { id: 'polar-night', mode: 'dark', cards: 'dark', surface: 'raised' },
  { id: 'cranberry-jam-dark', mode: 'dark', cards: 'dark', surface: 'raised' },
  { id: 'moss', mode: 'dark', cards: 'dark', surface: 'raised' },
  { id: 'pool', mode: 'dark', cards: 'dark', surface: 'raised' },
  { id: 'lantern', mode: 'dark', cards: 'light', surface: 'solid' },
] as const

export type Theme = (typeof themes)[number]
export type ThemeId = Theme['id']
export type Mode = Theme['mode']

export const modes = ['light', 'dark'] as const satisfies readonly Mode[]

// the theme a page without data-theme draws in each mode, as it follows the system
export const systemThemes = { light: 'default-light', dark: 'default-dark' } as const satisfies Record<Mode, ThemeId>

export const themeStorageKey = 'fenmyr-theme'
