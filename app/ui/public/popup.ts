import { css } from 'remix/component'

import { raisedEdge, raisedHover } from './raised.ts'

// The popups that open above the island on a phone, the page menu and the list of sections: a floating card, its links
// as rows, the current one a raised row with its name in the accent. Clear and Lantern draw it as the white card it falls
// back to. Each popup places itself and lays out its own rows.
export const popupStyle = css({
  display: 'none',
  '&:popover-open': { display: 'grid' },
  position: 'fixed',
  maxHeight: 'calc(100dvh - var(--header-h) - 1rem)',
  overflow: 'auto',
  margin: 0,
  border: 0,
  borderRadius: 'var(--panel-r, 24px)',
  cornerShape: 'var(--corner, squircle)',
  background: 'var(--float-face, var(--float-fill, var(--card-white)))',
  color: 'var(--on-raised)',
  boxShadow:
    'var(--float-shadow, var(--card-edge, 0 0 0 0 transparent), 0 18px 40px rgba(var(--sh), calc(.16 * var(--sh-k))), 0 0 0 1px rgba(var(--sh), calc(.05 * var(--sh-k))))',
  ...raisedEdge,
  '& a': {
    display: 'flex',
    alignItems: 'center',
    borderRadius: 'var(--row-r, var(--pill-r))',
    cornerShape: 'var(--corner, squircle)',
    color: 'var(--on-raised-soft)',
    fontWeight: 600,
    textDecoration: 'none',
  },
  '@media (hover: hover)': { '& a:hover': { background: raisedHover, color: 'var(--on-raised)' } },
  '& a[aria-current]': {
    background: 'var(--float-fill, color-mix(in oklab, var(--card-white-ink) 7%, transparent))',
    boxShadow: 'var(--raised-shadow-sm, 0 0 0 0 transparent)',
    color: 'var(--on-raised-link)',
    fontWeight: 700,
  },
  '@media (prefers-reduced-motion: no-preference)': {
    '&:popover-open': {
      transition: 'opacity 180ms ease-out, translate 180ms ease-out',
      '@starting-style': { opacity: 0, translate: '0 0.5rem' },
    },
  },
})

// The inset from the screen's edges that the island keeps
export const islandInset = 'clamp(0.5rem, 3vw, 2rem)'

// Closes a popup, as following a link in it or the screen growing past a phone's does
export function closePopup(popup: HTMLElement) {
  if (typeof popup.hidePopover === 'function' && popup.matches(':popover-open')) popup.hidePopover()
}
