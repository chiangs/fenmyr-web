import { css } from 'remix/component'

type Rules = Parameters<typeof css>[0]

// The app's raised look, shared by the server's components and the islands. Every rule reads a raised variable with the
// look it had as its fallback, as in var(--raised-shadow, <the old shadow>), since Clear and Lantern set them to initial.
// A colour that must differ in a raised look, such as the words on a raised surface, is a custom property that mixes in
// --raised-fill at 0%: that leaves the colour as it is, but makes the property invalid where --raised-fill is initial, so
// the fallback that reads it applies. public/styles.css writes the inks that way.
export function raisedOr(colour: string) {
  return `color-mix(in srgb, ${colour} 100%, var(--raised-fill))`
}

// The face of a raised panel: the matte finish's grain over the board's colour. A pill, a chip and a well are too small or lie
// too deep to show one, so they take the plain --raised-fill, as the app's do.
export const raisedFace = 'var(--raised-face, var(--raised-fill, var(--card-white)))'

// With more contrast, less transparency or forced colours, a soft shadow no longer tells a raised surface from the board,
// so it gets a 1px edge in --border, as the app's do. The edge is an inset outline, which takes no room and survives forced
// colours; a focused control swaps it for its focus ring. Spread it into a raised surface's css().
export const raisedEdge: Rules = {
  '@media (prefers-contrast: more), (prefers-reduced-transparency: reduce), (forced-colors: active)': {
    outline: '1px solid var(--border)',
    outlineOffset: '-1px',
    '&:focus-visible': { outline: '2px solid var(--select)', outlineOffset: '3px' },
  },
}

// A raised pill: a quiet button or a control on the header, lifted off what it sits on. It falls back to the white button
// with its soft outline.
export const raisedPill: Rules = {
  borderRadius: 'var(--r-full, var(--pill-r))',
  cornerShape: 'var(--corner, squircle)',
  background: 'var(--raised-fill, var(--card-white))',
  color: 'var(--on-raised)',
  boxShadow:
    'var(--raised-shadow-sm, inset 0 0 0 1.5px color-mix(in oklab, var(--card-white-soft) 35%, transparent), 0 8px 26px rgba(var(--sh), calc(.08 * var(--sh-k))))',
  ...raisedEdge,
}

// What a quiet raised control shows when pointed at: its fill a step toward its ink
export const raisedHover = 'color-mix(in oklab, var(--raised-fill, var(--card-white)) 92%, var(--on-raised))'
