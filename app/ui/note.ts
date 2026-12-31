import { css } from 'remix/component'

import { raisedEdge } from './public/raised.ts'

// The app's card on the board: a card tone, its 24px squircle in every look, and, in a raised look, the panels' shade alone,
// as the app gives every card: a light at its top left would wash over a card under it. It takes no grain, so it lies on
// the matte board as paper. Clear and Lantern set --rest-shadow to initial, so the card falls back to the app's flat card,
// its warm shadow and --card-edge.
export const noteStyle = css({
  position: 'relative',
  margin: 0,
  padding: '1.625rem 1.375rem 1.25rem',
  borderRadius: '24px',
  cornerShape: 'squircle',
  color: 'var(--card-butter-ink)',
  fontSize: '0.96875rem',
  lineHeight: 1.5,
  boxShadow:
    'var(--rest-shadow, var(--card-edge, 0 0 0 0 transparent), 0 10px 30px rgba(var(--sh), calc(.10 * var(--sh-k))), 0 1px 3px rgba(var(--sh), calc(.06 * var(--sh-k))))',
  ...raisedEdge,
})
