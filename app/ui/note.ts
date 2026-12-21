import { css } from 'remix/component'

import { raisedEdge } from './public/raised.ts'

// The app's card on the board: a card tone, its 24px squircle in every look, and, in a raised look, the lift its Card
// style gives a note, worked out from the board. The zero shadow in --raised-fill makes --note-lift invalid where the
// raised variables are initial, as in Clear and Lantern, so the card falls back to the app's flat card, its warm shadow
// and --card-edge.
export const noteStyle = css({
  '--note-lift':
    '-7px -7px 11px var(--lift-hi), -1px -1px 2px var(--lift-hi), 1px 1px 4px var(--lift-lo), 5px 6px 15px var(--lift-lo-soft), inset 1px 1px 1px var(--lift-rim), inset 0 0 0 0 var(--raised-fill)',
  position: 'relative',
  margin: 0,
  padding: '1.625rem 1.375rem 1.25rem',
  borderRadius: '24px',
  cornerShape: 'squircle',
  color: 'var(--card-butter-ink)',
  fontSize: '0.96875rem',
  lineHeight: 1.5,
  boxShadow:
    'var(--note-lift, var(--card-edge, 0 0 0 0 transparent), 0 10px 30px rgba(var(--sh), calc(.10 * var(--sh-k))), 0 1px 3px rgba(var(--sh), calc(.06 * var(--sh-k))))',
  ...raisedEdge,
})
