import { css } from 'remix/component'

import type { Tone } from '../tile.tsx'
import { raisedEdge, raisedFace } from './raised.ts'

// a card's shadow, which rise.ts fades in as the card presses out of the board
export const cardShadow =
  'var(--raised-shadow, var(--card-edge, 0 0 0 0 transparent), 0 10px 30px rgba(var(--sh), calc(.10 * var(--sh-k))), 0 1px 3px rgba(var(--sh), calc(.06 * var(--sh-k))))'

// A card is a panel raised off the board, in the board's colour and the matte finish's grain, with the app's panel corner. A
// solid theme keeps the white squircle card with its warm shadows and its --card-edge.
export const cardStyle = css({
  borderRadius: 'var(--panel-r, 24px)',
  cornerShape: 'var(--corner, squircle)',
  background: raisedFace,
  color: 'var(--on-raised)',
  boxShadow: cardShadow,
  ...raisedEdge,
})

// A well sunk into a card or the board and filled with a card tone, as a tile's drawing box and a Lead's icon are. It is the app's --inset-shadow, with
// its shade and light worked out from the tone, not the board: a shadow takes the colour of the surface it falls on, so
// the rim's shade is the tone darker and the light at the far rim the tone lighter. From the board, the light was darker
// than a pastel tone in a dark look and blurred into it. In a light look the shade is the matte finish's: deeper, in the
// tone's own strength of colour. The zero shadow in --raised-fill makes the value invalid where
// the raised variables are initial, so the box falls back to no shadow there, as it does where a browser can't read
// relative colours.
export const toneWell = (tone: Tone) => filledWell(`var(--card-${tone})`)

// The same well in any other fill, such as a template's thumbnail
const filledWells = new Map<string, ReturnType<typeof css>>()
export function filledWell(fill: string) {
  let well = filledWells.get(fill)
  if (!well) {
    let shade = `oklab(from ${fill} calc(l - .16) calc(a * 1.3) calc(b * 1.3))`
    let matteShade = `light-dark(oklab(from ${fill} calc(l - .19) calc(a * 1.05) calc(b * 1.05)), ${shade})`
    let light = `oklab(from ${fill} calc(l + .08) calc(a * .7) calc(b * .7))`
    let sunk = (by: string) =>
      `inset 3px 3px 3px ${by}, inset 5px 5px 7px ${by}, inset -3px -3px 6px ${light}, inset 0 0 0 0 var(--raised-fill)`
    well = css({
      background: fill,
      boxShadow: sunk(shade),
      // some browsers read relative colours but not light-dark(), and one they can't read would leave the well flat
      '@supports (color: light-dark(red, red))': { boxShadow: sunk(matteShade) },
    })
    filledWells.set(fill, well)
  }
  return well
}

export const wellStyle = css({
  borderRadius: 'var(--well-r, 16px)',
  cornerShape: 'var(--corner, squircle)',
})
