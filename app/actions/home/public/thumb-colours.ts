import { css } from 'remix/component'

import { raisedOr } from '../../../ui/public/raised.ts'

// The colours of a template's thumbnail. In a raised look the card tones are all about as light as each other, so a shape
// in one would blur into a well in another. There the well is the board's colour, no lighter than wellLightness, and
// every shape is at least shapeLightness, in oklab, which keeps 3:1 between them: thumb-colours.test.ts checks it in
// every raised theme. Clear and Lantern, whose tones are stronger, keep the peach well and the plain colours, which are
// the fallbacks, since each raised colour is invalid there.
export const wellLightness = 0.5
export const shapeLightness = 0.82

// what each shape is lifted from in a raised look. The accent is the cloudberry's orange there, since some themes'
// accents are nearly black and would lift to a grey that looks like the other shapes
export const shapeTokens = {
  pink: '--card-pink',
  mint: '--card-mint',
  sky: '--card-sky',
  butter: '--card-butter',
  lilac: '--card-lilac',
  white: '--card-white',
  cloudberry: '--myra-body',
}

const lifted = (token: string) => raisedOr(`oklab(from var(${token}) max(l, ${shapeLightness}) a b)`)

export const thumbColours = css({
  '--thumb-well': `oklab(from var(--raised-fill) min(l, ${wellLightness}) a b)`,
  '--thumb-pink': lifted(shapeTokens.pink),
  '--thumb-mint': lifted(shapeTokens.mint),
  '--thumb-sky': lifted(shapeTokens.sky),
  '--thumb-butter': lifted(shapeTokens.butter),
  '--thumb-lilac': lifted(shapeTokens.lilac),
  '--thumb-white': lifted(shapeTokens.white),
  '--thumb-cloudberry': lifted(shapeTokens.cloudberry),
})

export const thumbWell = 'var(--thumb-well, var(--card-peach))'

export const shape = {
  pink: 'var(--thumb-pink, var(--card-pink))',
  mint: 'var(--thumb-mint, var(--card-mint))',
  sky: 'var(--thumb-sky, var(--card-sky))',
  butter: 'var(--thumb-butter, var(--card-butter))',
  lilac: 'var(--thumb-lilac, var(--card-lilac))',
  white: 'var(--thumb-white, var(--card-white))',
  cloudberry: 'var(--thumb-cloudberry, var(--myra-body))',
  accent: 'var(--thumb-cloudberry, var(--pink-deep))',
  // a list's quiet lines and a window's bar
  line: 'var(--thumb-white, color-mix(in oklab, var(--card-white-ink) 22%, transparent))',
  bar: 'var(--thumb-butter, color-mix(in oklab, var(--card-white-ink) 28%, transparent))',
}
