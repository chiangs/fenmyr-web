import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { Content } from '../../content/content.ts'
import { raisedEdge } from '../../ui/public/raised.ts'
import type { Tone } from '../../ui/tile.tsx'

type BuiltCopy = Content['sections']['built']

// Built to last's points and the maker's note, as Fenmyr's notes on the board: pastel cards raised in a well, each with a
// label. The Lead is peach, so the cards take the other tones, each once.
const pointTones: readonly Tone[] = ['butter', 'mint', 'sky', 'lilac']
const makerTone: Tone = 'pink'

// The well the notes lie in. Its padding is twice a well's, so a first row's labels, which stand above their cards, and the
// cards' light and shade stay clear of its rim. Clear and Lantern have no wells, so it is an outlined box there.
const wellStyle = css({
  display: 'grid',
  gap: '2.25rem',
  padding: 'calc(2 * var(--well-pad, 12px))',
  paddingTop: 'calc(2 * var(--well-pad, 12px) + 0.5rem)',
  borderRadius: 'var(--well-r, 16px)',
  cornerShape: 'var(--corner, squircle)',
  boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))',
  '@media (max-width: 52rem)': {
    padding: 'var(--well-pad, 12px)',
    paddingTop: 'calc(var(--well-pad, 12px) + 1rem)',
  },
})

// The app's card on the board: a card tone, its 24px squircle in every look, and, in a raised look, the lift its Card
// style gives a note, worked out from the board. The zero shadow in --raised-fill makes --note-lift invalid where the
// raised variables are initial, as in Clear and Lantern, so the card falls back to the app's flat card, its warm shadow
// and --card-edge.
const noteStyle = css({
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

const toneFill = (tone: Tone) => css({ background: `var(--card-${tone})` })

// A note's label, as the app's: a small white chip in the hand font, tilted, over the card's top left edge. The app's
// tag is --snow with the card's ink in a light look and a dark chip with light words in a dark one, which --card-white
// and its ink give in every theme.
const labelStyle = css({
  position: 'absolute',
  top: '-12px',
  left: '14px',
  maxWidth: 'calc(100% - 28px)',
  margin: 0,
  padding: '1px 10px 3px',
  borderRadius: 'var(--pill-r)',
  cornerShape: 'squircle',
  background: 'var(--card-white)',
  color: 'var(--card-white-ink)',
  font: '700 15px/1.2 var(--hand)',
  boxShadow: '0 3px 8px rgba(var(--sh), calc(.12 * var(--sh-k)))',
  rotate: '-3deg',
})

export function BuiltNotes(handle: Handle<{ copy: BuiltCopy }>) {
  return () => {
    let { points, maker } = handle.props.copy

    return (
      <div mix={wellStyle}>
        <ul
          mix={css({
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '2.25rem 1.75rem',
            margin: 0,
            padding: 0,
            listStyle: 'none',
            '@media (max-width: 52rem)': { gridTemplateColumns: 'minmax(0, 1fr)' },
          })}
        >
          {points.map((point, index) => (
            <li key={point.label} mix={[noteStyle, toneFill(pointTones[index % pointTones.length])]}>
              <h3 mix={labelStyle}>{point.label}</h3>
              <p>{point.body}</p>
            </li>
          ))}
        </ul>
        <figure mix={[noteStyle, toneFill(makerTone)]}>
          <figcaption mix={labelStyle}>{maker.by}</figcaption>
          <blockquote mix={css({ margin: 0, fontSize: '1.0625rem' })}>
            <p>{maker.quote}</p>
          </blockquote>
        </figure>
      </div>
    )
  }
}
