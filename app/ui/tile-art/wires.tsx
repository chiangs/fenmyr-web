import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { WorkLabels } from '../../content/content.ts'
import { line, playOnSeen, soft, surface } from './base.ts'
import { bar, docPage, text } from './work-large.tsx'

// The drawings of wires in Ideas and the work around them: the large one, and the tile's

// An arrowhead at the point x, y for a wire arriving along dx, dy: two strokes 7 units long, 32° either side of the wire.
// Drawn as a path rather than an SVG marker, since a marker's id would repeat in the hidden copy of each drawing.
function head([x, y, dx, dy]: Head) {
  let length = Math.hypot(dx, dy)
  let [ux, uy] = [-dx / length, -dy / length]
  let tip = (turn: number) => {
    let [c, s] = [Math.cos(turn), Math.sin(turn)]
    return `${(x + 7 * (ux * c - uy * s)).toFixed(1)} ${(y + 7 * (ux * s + uy * c)).toFixed(1)}`
  }
  return `M${tip(0.56)} L${x} ${y} L${tip(-0.56)}`
}

type Head = readonly [x: number, y: number, dx: number, dy: number]

// a wire, as the app draws one: a curve in the line colour, with an arrowhead where it points. A wire someone has
// formatted is thicker and in the accent, to show a wire can have its own colour and thickness
// With `draws`, as on the tile, the wire draws itself from its start when the tile plays, and its arrowheads arrive
// as it ends. pathLength="1" lets the dash run the wire's length whatever its shape.
// `dashed` draws the wire as an optional path, spaced as the app's dashed wires are: about 5 units on and 8 off on this
// 45-unit wire, so a gap still shows past the round ends. The dash is in the path's own length, which pathLength sets
// to 1. It isn't for a wire that `draws`, whose dash, set while it draws, would replace it.
function Wire(handle: Handle<{ d: string; heads: readonly Head[]; formatted?: boolean; dashed?: boolean; draws?: boolean }>) {
  return () => (
    <g
      fill="none"
      stroke={handle.props.formatted ? 'var(--pink-deep)' : 'currentColor'}
      strokeWidth={handle.props.formatted ? 3.5 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d={handle.props.d}
        pathLength={1}
        strokeDasharray={handle.props.dashed ? '0.11 0.18' : undefined}
        mix={handle.props.draws ? drawing : undefined}
      />
      {handle.props.heads.map((at) => (
        <path key={at.join()} d={head(at)} mix={handle.props.draws ? arriving : undefined} />
      ))}
    </g>
  )
}

// The dash is set only while the wire draws, as the paper drawing's pen does: one on and two off, so the wire's end
// falls inside the gap and no dot shows at its tip, then none on the last frame, so the still wire is a plain line.
const wireStart = { strokeDasharray: '1 2', strokeDashoffset: '1' }
const drawing = css({
  '@keyframes tile-wire-draw': {
    '0%': wireStart,
    '99%': { strokeDasharray: '1 2', strokeDashoffset: '0' },
    '100%': { strokeDasharray: 'none', strokeDashoffset: '0' },
  },
  ...playOnSeen(wireStart, 'tile-wire-draw 1.2s ease-in-out 0.2s both'),
})

const arriving = css({
  '@keyframes tile-wire-arrive': {
    '0%': { opacity: 0 },
    '100%': { opacity: 1 },
  },
  ...playOnSeen({ opacity: 0 }, 'tile-wire-arrive 0.3s ease-out 1.3s both'),
})

// the tile's label pops in once its wire is drawn
const labelArrives = css({
  '@keyframes tile-wire-label': {
    '0%': { opacity: 0, scale: '0.6' },
    '70%': { opacity: 1, scale: '1.08' },
    '100%': { opacity: 1, scale: '1' },
  },
  ...playOnSeen({ opacity: 0, scale: '0.6' }, 'tile-wire-label 0.5s ease-out 1.4s both'),
})

const wireLabel = css({
  ...surface,
  position: 'absolute',
  translate: '-50% -50%',
  padding: '0.0625rem 0.5rem',
  borderRadius: '8px',
  fontFamily: 'var(--hand)',
  fontSize: '0.8125rem',
  whiteSpace: 'nowrap',
})

const placed = css({ position: 'absolute' })

// a note that becomes a doc, and the doc wired both ways to the picture it shows, each wire with its label, the second
// formatted; and a dashed wire from the note to the picture, an optional path. The stage is 15rem by 10rem, and the
// wires are drawn in its own units, 16 to the rem
export function WiresArt(handle: Handle<{ labels: WorkLabels['wires'] }>) {
  return () => {
    let { idea, brief, becomes, shows } = handle.props.labels

    return (
      <span mix={css({ position: 'relative', display: 'block', width: '15rem', height: '10rem', color: line })}>
        <svg
          viewBox="0 0 240 160"
          width="100%"
          height="100%"
          aria-hidden="true"
          mix={css({ position: 'absolute', inset: 0 })}
        >
          <Wire d="M76 28 C112 14 132 14 154 24" heads={[[154, 24, 22, 10]]} />
          <Wire dashed d="M30 66 C30 84 40 94 56 97" heads={[[56, 97, 16, 3]]} />
          <Wire
            formatted
            d="M190 74 C192 104 168 122 128 124"
            heads={[
              [190, 74, -2, -30],
              [128, 124, -40, 2],
            ]}
          />
        </svg>
        <span
          style={{ left: 0, top: '0.5rem', background: 'var(--card-butter)' }}
          mix={[
            placed,
            text,
            css({
              width: '4.75rem',
              padding: '0.5rem 0.625rem',
              borderRadius: '8px',
              color: 'var(--card-butter-ink)',
              boxShadow: surface.boxShadow,
            }),
          ]}
        >
          {idea}
          <span mix={css({ display: 'grid', gap: '4px', marginTop: '0.375rem' })}>
            {bar('90%', soft)}
            {bar('60%', soft)}
          </span>
        </span>
        <span
          style={{ right: 0, top: 0 }}
          mix={[placed, docPage, text, css({ width: '5.25rem', padding: '0.5rem 0.625rem' })]}
        >
          {brief}
          {bar('90%')}
          {bar('75%')}
          {bar('85%')}
        </span>
        <span
          style={{ left: '3.25rem', top: '6rem' }}
          mix={[
            placed,
            css({ ...surface, width: '4.75rem', height: '3.5rem', padding: '0.3125rem', borderRadius: '8px' }),
          ]}
        >
          <svg viewBox="0 0 64 40" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
            <rect width="64" height="40" rx="4" fill="var(--card-sky)" />
            <circle cx="47" cy="11" r="5" fill="var(--card-butter)" />
            <path d="M0 40 22 16 36 30 44 22 64 40Z" fill="var(--card-mint)" />
          </svg>
        </span>
        <span style={{ left: '7.25rem', top: '0.875rem' }} mix={wireLabel}>
          {becomes}
        </span>
        <span style={{ left: '11.5rem', top: '7rem' }} mix={wireLabel}>
          {shows}
        </span>
      </span>
    )
  }
}

// the wires tile: a note wired to a doc, the wire labelled
export function WireTile(handle: Handle<{ label: string }>) {
  return () => (
    <span mix={css({ position: 'relative', display: 'block', width: '12rem', height: '4.5rem', color: line })}>
      <svg
        viewBox="0 0 192 72"
        width="100%"
        height="100%"
        aria-hidden="true"
        mix={css({ position: 'absolute', inset: 0 })}
      >
        <Wire d="M58 40 C86 20 108 20 134 36" heads={[[134, 36, 26, 16]]} draws />
      </svg>
      <span
        style={{ left: 0, top: '1.25rem', background: 'var(--card-butter)' }}
        mix={[
          placed,
          css({
            display: 'grid',
            gap: '4px',
            width: '3.5rem',
            padding: '0.5rem',
            borderRadius: '6px',
            boxShadow: surface.boxShadow,
          }),
        ]}
      >
        {bar('90%', soft)}
        {bar('60%', soft)}
      </span>
      <span
        style={{ right: 0, top: '1rem' }}
        mix={[placed, docPage, css({ width: '3.75rem', padding: '0.5rem', gap: '4px' })]}
      >
        {bar('50%', soft)}
        {bar('90%')}
        {bar('75%')}
      </span>
      <span style={{ left: '6rem', top: '0.75rem' }} mix={[wireLabel, labelArrives]}>
        {handle.props.label}
      </span>
    </span>
  )
}
