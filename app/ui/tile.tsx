import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

import { cardStyle, toneWell, wellStyle } from './public/card.ts'
import { cardRise } from './public/rise.ts'
import { TileDots } from './public/tile-dots.tsx'

export type Tone = 'butter' | 'pink' | 'mint' | 'sky' | 'lilac' | 'peach'

export interface TileItem {
  key: string
  title: string
  body: RemixNode
  tone: Tone
  art: RemixNode
}

// where a set of tiles is a deck, and where its tiles are wide enough to lay the drawing beside the words
const deckMedia = '@media (max-width: 52rem) and (prefers-reduced-motion: no-preference)'
const wideDeckMedia = '@media (34rem < width <= 52rem) and (prefers-reduced-motion: no-preference)'

const tileStyle = css({
  display: 'grid',
  alignContent: 'start',
  gap: '0.75rem',
  padding: '0.875rem 0.875rem 1.25rem',
  color: 'var(--on-raised-soft)',
  '& h3': { paddingInline: '0.375rem', fontSize: '1.125rem', letterSpacing: '-0.015em', color: 'var(--on-raised)' },
  '& p': { paddingInline: '0.375rem', fontSize: '0.96875rem', lineHeight: 1.5 },
  '& strong': { color: 'var(--on-raised)', fontWeight: 800 },
  // the empty rows above and below the words centre them beside the drawing
  [wideDeckMedia]: {
    gridTemplate: '1fr auto auto 1fr / minmax(0, 2fr) minmax(0, 3fr)',
    alignContent: 'stretch',
    gap: '0.375rem 1rem',
    padding: '0.875rem',
    '& h3': { gridArea: '2 / 2' },
    '& p': { gridArea: '3 / 2' },
  },
})

const artStyle = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  // room for a drawing's motion and the well's shade, which covers about 6px inside its rim
  height: '7.5rem',
  overflow: 'hidden',
  color: 'var(--card-butter-ink)',
  '@media (max-width: 34rem)': { height: '6.25rem', '& > *': { scale: '0.8' } },
  [wideDeckMedia]: { gridArea: '1 / 1 / -1', height: 'auto', minHeight: '9rem' },
  // the narrower of those wells, down to 177px, are smaller than a drawing
  '@media (34rem < width <= 44rem) and (prefers-reduced-motion: no-preference)': { '& > *': { scale: '0.7' } },
})

const gutter = 'clamp(1rem, 4vw, 2rem)'

// Each mixin is its own cascade layer, in the order they are made, so the grid's are made before the row's, which win
const gridStyle = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 17rem), 1fr))',
  gap: '1.75rem',
  margin: 0,
  padding: 0,
  listStyle: 'none',
})
const narrowGrid = css({ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 14.5rem), 1fr))' })

// A grid of tiles, and at 52rem and below a row to swipe through, as a phone's own carousels are: each tile most of the
// screen's width, so the next one shows at the edge, and snapping into place. The row runs to the screen's edges, past the
// page's margins, with room above and below for the tiles' shadows. It is labelled, with the section's title, and takes
// focus, so the arrow keys scroll it; on a wider screen it is the same list, a stop for the keyboard that scrolls nothing.
// Under the row, the island in public/tile-dots.tsx draws a dot for each tile and fills the current one.
const rowStyle = css({
  '@media (max-width: 52rem)': {
    gridTemplateColumns: 'none',
    gridAutoFlow: 'column',
    gridAutoColumns: 'min(80%, 22rem)',
    gap: '1rem',
    marginInline: `calc(-1 * ${gutter})`,
    marginBlock: '-1.75rem -2rem',
    padding: `1.75rem ${gutter} 2rem`,
    overflowX: 'auto',
    overscrollBehaviorX: 'contain',
    scrollSnapType: 'x mandatory',
    scrollPaddingInline: gutter,
    scrollbarWidth: 'none',
    '&:focus-visible': { outlineOffset: '-3px' },
    // a tile here floats over the board as it is swiped, so it has the panels' shade and no light, as the header's island does.
    // Clear and Lantern have no --rest-shadow, so the tile keeps its flat card
    '& li': { scrollSnapAlign: 'start', '--raised-shadow': 'var(--rest-shadow)' },
  },
  '@media (max-width: 52rem) and (prefers-reduced-motion: no-preference)': { scrollBehavior: 'smooth' },
})

// With motion allowed the row is a deck. Every tile waits at the row's start, the first on top, and a swipe carries the top one
// off to show the next. It is the row's own scroll: a tile sticks by its end edge until the scroll reaches its place, then
// leaves with it. Two waiting tiles show their edges behind the top one, --peek apart. Each tile's place is
// its --i, less --gone, the tiles before it that the page hides, as the work section's pick does. The list is a flex box as wide as all its tiles,
// since a sticky tile stays inside its grid cell, and inside the box it scrolls in. With reduced motion it stays the plain row.
// The tiles lay out in the box around the list, which scrolls. As a deck the list is a track of its own, with room after
// the last tile, so it can reach the row's start.
const listStyle = css({
  display: 'contents',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  [deckMedia]: {
    display: 'flex',
    gap: 'var(--deck-gap)',
    width: 'max-content',
    paddingInlineStart: gutter,
    paddingInlineEnd: 'var(--deck-end)',
  },
})

const deckStyle = css({
  [deckMedia]: {
    // cqi is the row's own width, which a visible scrollbar makes narrower than the screen
    containerType: 'inline-size',
    '--peek': '0.5rem',
    '--deck-end': `calc(${gutter} + 2 * var(--peek))`,
    '--tile-w': `calc(100cqi - ${gutter} - var(--deck-end))`,
    // wide enough that a tile that left, tilted, is off the screen with its shade
    '--deck-gap': `calc(${gutter} + 1.75rem)`,
    '--step': 'calc(var(--tile-w) + var(--deck-gap))',
    display: 'block',
    position: 'relative',
    isolation: 'isolate',
    overflowY: 'hidden',
    // the track has the room at both ends, since browsers count a sticky tile's place from inside this padding
    paddingInline: 0,
    scrollPaddingInline: 0,
  },
})

// Mixed into each tile after cardRise, whose position: relative it replaces. A waiting tile comes forward over the three
// swipes before its own: out of sight, then the back edge, the near edge and the top. The top one tilts as it leaves.
// Without scroll-driven animation the edges are fixed.
const deckTile = css({
  '@keyframes tile-forward': {
    '0%': { translate: 'calc(2 * var(--peek)) 0', scale: 0.88, opacity: 0 },
    '33.3%': { translate: 'calc(2 * var(--peek)) 0', scale: 0.92, opacity: 1 },
    '100%': { translate: '0 0', scale: 1, opacity: 1 },
  },
  '@keyframes tile-leave': { to: { rotate: 'var(--tilt)' } },
  [deckMedia]: {
    '&, :root[data-card-rise] &': { position: 'sticky', transformOrigin: '100% 50%' },
    '--tilt': '-4deg',
    '--at': 'calc(var(--i) - var(--gone, 0))',
    zIndex: 'calc(var(--n) - var(--at))',
    flex: 'none',
    boxSizing: 'border-box',
    width: 'var(--tile-w)',
    insetInlineEnd: 'calc(var(--deck-end) - min(var(--at), 2) * var(--peek))',
    scrollSnapAlign: 'none',
    '@supports (animation-timeline: scroll())': {
      insetInlineEnd: 'var(--deck-end)',
      animation: 'tile-forward linear both, tile-leave linear forwards',
      animationTimeline: 'scroll(nearest inline)',
      animationRange:
        'calc((var(--at) - 3) * var(--step)) calc(var(--at) * var(--step)), calc(var(--at) * var(--step)) calc((var(--at) + 1) * var(--step))',
      // the top tile starts in place, and its scale is left to the card's rise
      '&:first-child': { animationName: 'none, tile-leave' },
    },
  },
})

// a wide tile tilts less, so its far corner stays inside the room under the row
const deckTileWide = css({ [wideDeckMedia]: { '--tilt': '-2deg' } })

// Where the deck snaps: a point for each tile that stays put, since a browser counts a stuck tile as a snap point where it
// is stuck, and a swipe back would spring forward again
const stopStyle = css({
  display: 'none',
  [deckMedia]: {
    display: 'block',
    position: 'absolute',
    top: 0,
    insetInlineStart: 'calc(var(--i) * var(--step))',
    width: '1px',
    height: '1px',
    pointerEvents: 'none',
    scrollSnapAlign: 'start',
    scrollSnapStop: 'always',
  },
})

// `itemStyle` is mixed into each tile last, so its rules win over the tile's own, as the work section's pick does. A set that
// hides some of its tiles passes how many it shows, and sets --gone on the ones after a hidden one.
export function Tiles(
  handle: Handle<{ items: readonly TileItem[]; label: string; narrow?: boolean; shown?: number; itemStyle?: ReturnType<typeof css> }>,
) {
  return () => (
    <>
      <div
        role="group"
        aria-label={handle.props.label}
        tabIndex={0}
        mix={[
          gridStyle,
          handle.props.narrow ? narrowGrid : undefined,
          rowStyle,
          deckStyle,
        ]}
        style={{ '--n': handle.props.shown ?? handle.props.items.length }}
      >
        {/* the role keeps it a list in Safari, which drops one with no markers or box of its own */}
        <ul role="list" mix={listStyle}>
        {handle.props.items.map((item, index) => (
          <li key={item.key} style={{ '--i': index }} data-tile={item.key} data-card data-rmx-preserve-attrs="data-seen data-sunk data-covered style" mix={handle.props.itemStyle ? [cardStyle, cardRise, tileStyle, deckTile, deckTileWide, handle.props.itemStyle] : [cardStyle, cardRise, tileStyle, deckTile, deckTileWide]}>
            <div aria-hidden="true" mix={[wellStyle, toneWell(item.tone), artStyle]}>
              {item.art}
            </div>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>
        ))}
        </ul>
        {Array.from({ length: handle.props.shown ?? handle.props.items.length }, (_, index) => (
          <span key={index} data-stop aria-hidden="true" style={{ '--i': index }} mix={stopStyle} />
        ))}
      </div>
      <TileDots count={handle.props.items.length} />
    </>
  )
}

export interface TextTileItem {
  key: string
  title: string
  body: RemixNode
}

// Tiles without a drawing, under a section's large drawing, which shows them. Above 52rem they are cards in a row of
// three. At 52rem and below they are rows in one well, since a swipe row of words alone would hide most of them: the
// app's well, in the board's colour with --inset-shadow, the well's corner and padding, and its rows flat, with the row's
// corner and no shade, so the cards they are above 52rem lose their look. Clear and Lantern draw the well as the white
// card with its edge, holding the rows.
const textTilesStyle = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 17rem), 1fr))',
  gap: '1.75rem',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  '@media (max-width: 52rem)': {
    gap: '0.25rem',
    padding: 'var(--well-pad, 0.5rem)',
    borderRadius: 'var(--well-r, 24px)',
    cornerShape: 'var(--corner, squircle)',
    background: 'var(--raised-fill, var(--card-white))',
    boxShadow:
      'var(--inset-shadow, var(--card-edge, 0 0 0 0 transparent), 0 10px 30px rgba(var(--sh), calc(.10 * var(--sh-k))), 0 1px 3px rgba(var(--sh), calc(.06 * var(--sh-k))))',
  },
  '@media (max-width: 52rem) and (prefers-contrast: more), (max-width: 52rem) and (prefers-reduced-transparency: reduce), (max-width: 52rem) and (forced-colors: active)':
    { outline: '1px solid var(--border)', outlineOffset: '-1px' },
})

const textTileStyle = css({
  display: 'grid',
  alignContent: 'start',
  gap: '0.375rem',
  padding: '1.375rem 1.5rem',
  color: 'var(--on-raised-soft)',
  '& h3': { fontSize: '1.125rem', letterSpacing: '-0.015em', color: 'var(--on-raised)' },
  '& p': { fontSize: '0.96875rem', lineHeight: 1.5 },
  '@media (max-width: 52rem)': {
    gap: '0.25rem',
    padding: '0.875rem 1rem',
    borderRadius: 'var(--row-r, 16px)',
    position: 'relative',
    background: 'none',
    boxShadow: 'none',
    outline: 'none',
    // rows don't rise as cards do
    scale: 'none',
    ':root &::before, :root &::after': { opacity: 1, boxShadow: 'none' },
    // a hairline between rows, in line with their words, so three rows of words read as rows and not as one text
    '& + &::before': {
      content: '""',
      position: 'absolute',
      top: '-0.125rem',
      insetInline: '1rem',
      height: '1px',
      background: 'color-mix(in oklab, var(--on-raised) 14%, transparent)',
    },
  },
})

export function TextTiles(handle: Handle<{ items: readonly TextTileItem[]; label: string }>) {
  return () => (
    <ul aria-label={handle.props.label} mix={textTilesStyle}>
      {handle.props.items.map((item) => (
        <li key={item.key} data-card data-rmx-preserve-attrs="data-sunk style" mix={[cardStyle, cardRise, textTileStyle]}>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </li>
      ))}
    </ul>
  )
}
