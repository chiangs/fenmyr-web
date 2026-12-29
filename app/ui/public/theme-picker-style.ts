import { css } from 'remix/component'

import { glideStyle } from './glide.ts'
import { raisedEdge, raisedHover, raisedPill } from './raised.ts'

// The theme picker's look. Its popup is a raised popup above the page: a segmented Light, Dark and System, then the themes
// of that mode as swatches. Every rule reads the raised variables with the white card's look as the fallback, which Clear
// and Lantern draw.

export const rootStyle = css({
  display: 'contents',
  ':root:not([data-js]) &': { display: 'none' },
})

export const buttonStyle = css({
  ...raisedPill,
  display: 'grid',
  placeItems: 'center',
  width: '2.75rem',
  height: '2.75rem',
  padding: 0,
  border: 0,
  cursor: 'pointer',
  '@media (hover: hover)': { '&:hover': { background: raisedHover } },
  '@media (max-width: 52rem)': { width: '3rem', height: '3rem' },
  '@supports not selector(:popover-open)': { display: 'none' },
})

// read by screen readers, unseen on screen, and still focusable
export const hidden = css({
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
})

export const panelStyle = css({
  display: 'none',
  '&:popover-open': { display: 'block' },
  position: 'fixed',
  inset: 'auto',
  top: 'calc(var(--header-h) + 0.5rem)',
  right: 'max(clamp(0.5rem, 3vw, 2rem), (100% - 72rem) / 2)',
  width: 'min(19rem, calc(100% - 2 * clamp(0.5rem, 3vw, 2rem)))',
  maxHeight: 'calc(100dvh - var(--header-h) - 1rem)',
  '@media (max-width: 52rem)': { top: 'auto', bottom: 'calc(var(--header-h) + 0.5rem)' },
  overflow: 'auto',
  margin: 0,
  padding: '1.125rem',
  border: 0,
  borderRadius: 'var(--panel-r, 24px)',
  cornerShape: 'var(--corner, squircle)',
  background: 'var(--float-fill, var(--card-white))',
  color: 'var(--on-raised)',
  boxShadow:
    'var(--float-shadow, var(--card-edge, 0 0 0 0 transparent), 0 18px 40px rgba(var(--sh), calc(.16 * var(--sh-k))), 0 0 0 1px rgba(var(--sh), calc(.05 * var(--sh-k))))',
  ...raisedEdge,
  '& fieldset': { display: 'grid', gap: '1rem', minWidth: 0, margin: 0, padding: 0, border: 0 },
  '& fieldset[hidden]': { display: 'none' },
  '& label': { cursor: 'pointer' },
  '& label:has(:focus-visible)': { outline: '2px solid var(--select)', outlineOffset: '3px' },
  '@media (prefers-reduced-motion: no-preference)': {
    '&:popover-open': {
      transition: 'opacity 160ms ease-out, translate 160ms ease-out',
      '@starting-style': { opacity: 0, translate: '0 -0.375rem' },
    },
  },
  // above the island at the bottom, it rises instead of dropping
  '@media (max-width: 52rem) and (prefers-reduced-motion: no-preference)': {
    '&:popover-open': { '@starting-style': { translate: '0 0.375rem' } },
  },
})

// The app's segmented control: a sunk pill track, the chosen option marked by a raised pill, which glides to it as
// glide.ts says, with its words in the accent
export const segStyle = css({
  display: 'flex',
  padding: '3px',
  borderRadius: 'var(--r-full, var(--pill-r))',
  cornerShape: 'var(--corner, squircle)',
  boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))',
  '& label': {
    flex: 1,
    display: 'grid',
    placeItems: 'center',
    minHeight: '2.75rem',
    borderRadius: 'var(--r-full, calc(var(--pill-r) - 3px))',
    cornerShape: 'var(--corner, squircle)',
    color: 'var(--on-raised-soft)',
    fontSize: '0.875rem',
    fontWeight: 600,
  },
  '@media (hover: hover)': {
    '& label:not(:has(:checked)):hover': { background: raisedHover, color: 'var(--on-raised)' },
  },
  '@media (prefers-reduced-motion: no-preference)': { '& label': { transition: 'color 200ms' } },
  '& label:has(:checked)': {
    background: 'var(--float-fill, var(--card-white))',
    boxShadow: 'var(--raised-shadow-sm, inset 0 0 0 1.5px var(--border))',
    color: 'var(--on-raised-link)',
    fontWeight: 700,
  },
  '&[data-glide] label:has(:checked)': { background: 'none', boxShadow: 'none' },
})

export const segGlide = glideStyle('& label', 'var(--float-fill, var(--card-white))')

// The app's swatch: a raised disc with the theme as a dot in it, its board with a pip of its accent, and the chosen one
// pressed in, its dot ringed in the accent, so it is told by shape and by colour and nothing moves. The dot carries the
// theme's data-theme, so its --board and --pink-deep are that theme's.
export const swatchesStyle = css({
  display: 'grid',
  // three across, so the longest names, Midsummer and Cranberry Cream, stay apart on the narrowest phone
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '0.75rem 0.25rem',
  '& label': {
    display: 'grid',
    justifyItems: 'center',
    alignContent: 'start',
    gap: '0.375rem',
    color: 'var(--on-raised-soft)',
    fontSize: '0.8125rem',
    lineHeight: 1.3,
    textAlign: 'center',
  },
  '& label:has(:focus-visible)': { outlineOffset: '1px', borderRadius: '0.75rem' },
  '& label > span:first-of-type': {
    display: 'grid',
    placeItems: 'center',
    width: '3rem',
    height: '3rem',
    borderRadius: '50%',
    background: 'var(--float-fill, var(--card-white))',
    boxShadow: 'var(--raised-shadow-sm, inset 0 0 0 1.5px color-mix(in oklab, var(--on-raised) 25%, transparent))',
  },
  '& label > span:first-of-type > span': {
    width: '1.5rem',
    height: '1.5rem',
    borderRadius: '50%',
    background: 'radial-gradient(circle at 70% 70%, var(--pink-deep) 0 26%, var(--board) 30%)',
    boxShadow: '0 0 0 1px color-mix(in oklab, var(--ink) 30%, transparent)',
  },
  '& label:has(:checked)': { color: 'var(--on-raised)', fontWeight: 700 },
  '& label:has(:checked) > span:first-of-type': {
    boxShadow: 'var(--inset-shadow, inset 0 0 0 2px var(--on-raised-link))',
  },
  '& label:has(:checked) > span:first-of-type > span': {
    outline: '2px solid var(--on-raised-link)',
    outlineOffset: '2px',
  },
  '@media (hover: hover)': { '& label:hover': { color: 'var(--on-raised)' } },
})
