import { css } from 'remix/component'

import { systemThemes, themes } from './themes.ts'

// Shows the element whose data-variant matches the page's mode: data-mode on <html>, or the system's without one.
export const modeVariant = css({
  display: 'block',
  '&[data-variant="dark"]': { display: 'none' },
  ':root[data-mode="dark"] &[data-variant="light"]': { display: 'none' },
  ':root[data-mode="dark"] &[data-variant="dark"]': { display: 'block' },
  '@media (prefers-color-scheme: dark)': {
    ':root:not([data-mode]) &[data-variant="light"]': { display: 'none' },
    ':root:not([data-mode]) &[data-variant="dark"]': { display: 'block' },
  },
})

// Shows the element whose data-variant is the page's theme: data-theme on <html>, or without one the theme that follows
// the system's mode. The head script and the picker set data-theme and data-mode together, so data-theme alone decides.
let unthemed = (theme: string) => `:root:not([data-theme]) &[data-variant="${theme}"]`
let systemDark: Parameters<typeof css>[0] = {}
systemDark[unthemed(systemThemes.light)] = { display: 'none' }
systemDark[unthemed(systemThemes.dark)] = { display: 'block' }
let themeRules: Parameters<typeof css>[0] = { display: 'none', '@media (prefers-color-scheme: dark)': systemDark }
themeRules[unthemed(systemThemes.light)] = { display: 'block' }
for (let theme of themes) themeRules[`:root[data-theme="${theme.id}"] &[data-variant="${theme.id}"]`] = { display: 'block' }
export const themeVariant = css(themeRules)

// On a card surface, shows the variant that matches the theme's cards instead, where they are the other mode from the page.
// Mix it in after modeVariant. cardScheme gives a card surface, and what it holds, its cards' colour scheme, so native
// controls on it, such as the theme panel's radio buttons, are drawn for the cards' mode.
let cardRules: Parameters<typeof css>[0] = {}
let schemeRules: Parameters<typeof css>[0] = {}
for (let theme of themes) {
  if (theme.cards === theme.mode) continue
  cardRules[`:root[data-theme="${theme.id}"] &[data-variant="${theme.mode}"]`] = { display: 'none' }
  cardRules[`:root[data-theme="${theme.id}"] &[data-variant="${theme.cards}"]`] = { display: 'block' }
  schemeRules[`:root[data-theme="${theme.id}"] &`] = { colorScheme: theme.cards }
}
export const cardVariant = css(cardRules)
export const cardScheme = css(schemeRules)
