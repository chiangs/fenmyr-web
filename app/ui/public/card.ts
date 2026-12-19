import { css } from 'remix/component'

import { raisedEdge } from './raised.ts'

// A card is a panel raised off the board, in the board's colour, with the app's panel corner. A solid theme keeps the white
// squircle card with its warm shadows and its --card-edge.
export const cardStyle = css({
  borderRadius: 'var(--panel-r, 24px)',
  cornerShape: 'var(--corner, squircle)',
  background: 'var(--raised-fill, var(--card-white))',
  color: 'var(--on-raised)',
  boxShadow:
    'var(--raised-shadow, var(--card-edge, 0 0 0 0 transparent), 0 10px 30px rgba(var(--sh), calc(.10 * var(--sh-k))), 0 1px 3px rgba(var(--sh), calc(.06 * var(--sh-k))))',
  ...raisedEdge,
})

// A well sunk into a card, holding a card tone: a tile's drawing box, a Lead's icon. It is the app's --inset-shadow without
// the wash a dark look lays over a well's inside, so the tone stays the tone it is. The zero shadow in --raised-fill makes
// the value invalid where the raised variables are initial, so the box falls back to no shadow there.
export const toneWell =
  'inset 3px 3px 3px var(--sink-lo), inset 5px 5px 7px var(--sink-lo), inset -3px -3px 6px var(--sink-hi), inset 0 0 0 0 var(--raised-fill)'

export const wellStyle = css({
  borderRadius: 'var(--well-r, 16px)',
  cornerShape: 'var(--corner, squircle)',
  boxShadow: toneWell,
})
