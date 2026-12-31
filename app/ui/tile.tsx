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

const tileStyle = css({
  display: 'grid',
  alignContent: 'start',
  gap: '0.75rem',
  padding: '0.875rem 0.875rem 1.25rem',
  color: 'var(--on-raised-soft)',
  '& h3': { paddingInline: '0.375rem', fontSize: '1.125rem', letterSpacing: '-0.015em', color: 'var(--on-raised)' },
  '& p': { paddingInline: '0.375rem', fontSize: '0.96875rem', lineHeight: 1.5 },
  '& strong': { color: 'var(--on-raised)', fontWeight: 800 },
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
    '& > li': { scrollSnapAlign: 'start', '--raised-shadow': 'var(--rest-shadow)' },
  },
  '@media (max-width: 52rem) and (prefers-reduced-motion: no-preference)': { scrollBehavior: 'smooth' },
})

// `itemStyle` is mixed into each tile last, so its rules win over the tile's own, as the work section's pick does
export function Tiles(
  handle: Handle<{ items: readonly TileItem[]; label: string; narrow?: boolean; itemStyle?: ReturnType<typeof css> }>,
) {
  return () => (
    <>
      <ul
        aria-label={handle.props.label}
        tabIndex={0}
        mix={[
          gridStyle,
          handle.props.narrow ? narrowGrid : undefined,
          rowStyle,
        ]}
      >
        {handle.props.items.map((item) => (
          <li key={item.key} data-tile={item.key} data-card data-rmx-preserve-attrs="data-seen data-sunk style" mix={handle.props.itemStyle ? [cardStyle, cardRise, tileStyle, handle.props.itemStyle] : [cardStyle, cardRise, tileStyle]}>
            <div aria-hidden="true" mix={[wellStyle, toneWell(item.tone), artStyle]}>
              {item.art}
            </div>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>
        ))}
      </ul>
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
