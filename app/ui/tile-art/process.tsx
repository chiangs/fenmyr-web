import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { ProcessLabels } from '../../content/content.ts'
import { cardStyle } from '../public/card.ts'
import { cardRise } from '../public/rise.ts'
import type { Style } from './base.ts'
import { playOnSeen } from './base.ts'

// Prototype a process's large drawing: a board with two people's sections, Customer above Support, and four notes joined
// by arrowed wires in a staircase, as a process is drawn on the board. It shows the idea, not the app's Walk through
// panel, which the tiles under it describe in words, so nothing in it looks like a control. When it is seen, a case walks
// through: each note it reaches is outlined, and the wire to the next lights in the accent as the case moves along it. At
// the third note the rule it is checked against holds, and a check pops in. The still drawing is that moment, the one the
// line under the board speaks of. It is a card of its own, as wide as the page, so it is drawn at its own size.

const narrow = '@media (max-width: 34rem)'

// The walk, in parts of one run: each note is current for its window, and each walked wire lights between two windows
const walk = '3s ease-in-out 0.2s both'
const current = [
  [0, 22],
  [34, 56],
  [68, 100],
] as const
const lit = [
  [22, 34],
  [56, 68],
] as const

const motion = css({
  ...Object.fromEntries(
    current.map(([from, to], step) => [
      `@keyframes tile-process-note-${step}`,
      to === 100
        ? { [`0%, ${from - 2}%`]: { opacity: 0 }, [`${from}%, 100%`]: { opacity: 1 } }
        : { [`0%, ${from}%`]: { opacity: from === 0 ? 1 : 0 }, [`${from + 2}%, ${to}%`]: { opacity: 1 }, [`${to + 4}%, 100%`]: { opacity: 0 } },
    ]),
  ),
  ...Object.fromEntries(
    lit.map(([from, to], index) => [
      `@keyframes tile-process-wire-${index}`,
      { [`0%, ${from}%`]: { transform: 'scale(0)' }, [`${to}%, 100%`]: { transform: 'none' } },
    ]),
  ),
  '@keyframes tile-process-check': {
    '0%, 78%': { opacity: 0, transform: 'scale(0.4)' },
    '84%': { opacity: 1, transform: 'scale(1.15)' },
    '90%, 100%': { opacity: 1, transform: 'none' },
  },
})

// the outline on a walked note: shown in the still drawing only on the last, and while it is current as the case walks
function outlined(step: number): Style {
  return {
    opacity: step === current.length - 1 ? 1 : 0,
    ...playOnSeen({ opacity: step === 0 ? 1 : 0 }, `tile-process-note-${step} ${walk}`),
  }
}

const tones = ['butter', 'butter', 'sky', 'mint'] as const
const wireInk = 'var(--on-raised-soft)'
const walkedInk = 'var(--pink-deep)'

function Note(handle: Handle<{ label: string; step: number; at: Style }>) {
  return () => {
    let { label, step, at } = handle.props
    return (
      <span
        style={{ background: `var(--card-${tones[step] ?? 'butter'})` }}
        mix={css({
          ...at,
          position: 'relative',
          alignSelf: 'center',
          padding: '0.75rem 1rem',
          borderRadius: '12px',
          cornerShape: 'squircle',
          color: 'var(--card-butter-ink)',
          fontSize: '1rem',
          fontWeight: 600,
          lineHeight: 1.3,
          textWrap: 'balance',
          boxShadow: '2px 3px 6px var(--lift-lo, rgba(var(--sh), calc(.18 * var(--sh-k))))',
          [narrow]: { maxWidth: '6.5rem', padding: '0.5rem 0.5625rem', fontSize: '0.8125rem' },
        })}
      >
        {label}
        {step < current.length ? (
          <span
            mix={css({
              ...outlined(step),
              position: 'absolute',
              inset: '-6px',
              border: `3px solid ${walkedInk}`,
              borderRadius: '16px',
              cornerShape: 'squircle',
            })}
          />
        ) : null}
        {step === current.length - 1 ? <Check /> : null}
      </span>
    )
  }
}

// the rule the case is checked against holds: a small mint disc with a tick at the note's top right corner
function Check() {
  return () => (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      mix={css({
        position: 'absolute',
        top: '-14px',
        right: '-14px',
        borderRadius: '50%',
        background: 'var(--card-mint)',
        boxShadow: '1px 2px 4px var(--lift-lo, rgba(var(--sh), calc(.2 * var(--sh-k))))',
        ...playOnSeen({ opacity: 0 }, `tile-process-check ${walk}`),
      })}
    >
      <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="var(--card-butter-ink)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// An arrowed wire from one note to the next, across a lane or down from one lane to the other. A walked wire has the
// accent laid over it, which grows from the wire's start as the case moves along it.
function Wire(handle: Handle<{ down?: boolean; walked?: number; at: Style }>) {
  return () => {
    let { down, walked, at } = handle.props
    let stroke = (ink: string) => ({ [down ? 'borderLeft' : 'borderTop']: `2px solid ${ink}` })
    let head = (ink: string) => (
      <svg viewBox="0 0 12 8" width="12" height="8" mix={css({ flex: 'none', rotate: down ? '90deg' : 'none', margin: down ? '-2px 0 0' : '0 0 0 -3px' })}>
        <path d="M2 1.5l6 2.5-6 2.5" fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
    let line = (ink: string) => (
      <span mix={css({ display: 'flex', flexDirection: down ? 'column' : 'row', alignItems: 'center', width: '100%', height: '100%' })}>
        <span mix={css({ flex: 1, alignSelf: 'center', ...stroke(ink), ...(down ? { width: 0 } : { width: 'auto' }) })} />
        {head(ink)}
      </span>
    )
    return (
      <span mix={css({ ...at, position: 'relative', display: 'grid', alignSelf: 'stretch', minWidth: down ? 0 : '1.25rem', minHeight: down ? '2rem' : 0 })}>
        <span mix={css({ gridArea: '1 / 1', display: 'grid' })}>{line(wireInk)}</span>
        {walked === undefined ? null : (
          <span
            mix={css({
              gridArea: '1 / 1',
              display: 'grid',
              transformOrigin: down ? 'top' : 'left',
              ...playOnSeen({ transform: 'scale(0)' }, `tile-process-wire-${walked} ${walk}`),
            })}
          >
            {line(walkedInk)}
          </span>
        )}
      </span>
    )
  }
}

const laneName = css({
  alignSelf: 'end',
  color: 'var(--on-raised-soft)',
  fontSize: '0.75rem',
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
})

export function ProcessDrawing(handle: Handle<{ labels: ProcessLabels }>) {
  return () => {
    let { lanes, note } = handle.props.labels
    let [customer, support] = lanes
    // a lane's dashed section, behind its name and its notes, reaching a little past them on every side
    let section = (rows: string): Style => ({
      gridRow: rows,
      gridColumn: '1 / -1',
      margin: '-0.75rem',
      border: '1.5px dashed color-mix(in oklab, var(--on-raised) 25%, transparent)',
      borderRadius: 'var(--row-r, 16px)',
      cornerShape: 'var(--corner, squircle)',
    })

    return (
      <div
        aria-hidden="true"
        data-tile="process"
        data-card
        data-rmx-preserve-attrs="data-seen data-sunk style"
        mix={[motion, cardStyle, cardRise, css({ display: 'grid', gap: '0.875rem', padding: '0.875rem' })]}
      >
        <div
          mix={css({
            display: 'grid',
            justifyContent: 'center',
            padding: 'clamp(1.75rem, 4vw, 2.5rem) clamp(1.25rem, 4vw, 3rem)',
            borderRadius: 'var(--well-r, 16px)',
            cornerShape: 'var(--corner, squircle)',
            background: 'var(--raised-fill, color-mix(in oklab, var(--card-white-ink) 5%, var(--card-white)))',
            boxShadow: 'var(--inset-shadow, 0 0 0 0 transparent)',
          })}
        >
          <div
            mix={css({
              display: 'grid',
              // a note, a wire, a note, a wire, a note: Customer's notes in the first three, Support's in the last three
              gridTemplateColumns: 'auto minmax(1.25rem, 7rem) auto minmax(1.25rem, 7rem) auto',
              gridTemplateRows: 'auto auto 1rem auto auto',
              rowGap: '0.625rem',
              [narrow]: { gridTemplateColumns: 'auto minmax(1rem, 1fr) auto minmax(1rem, 1fr) auto', gridTemplateRows: 'auto auto 0.75rem auto auto', rowGap: '0.5rem' },
            })}
          >
            <span mix={css(section('1 / 3'))} />
            <span mix={css(section('4 / 6'))} />
            <span mix={[laneName, css({ gridArea: '1 / 1 / 2 / 3' })]}>{customer.name}</span>
            <Note label={customer.steps[0]} step={0} at={{ gridArea: '2 / 1' }} />
            <Wire walked={0} at={{ gridArea: '2 / 2' }} />
            <Note label={customer.steps[1]} step={1} at={{ gridArea: '2 / 3', justifySelf: 'center' }} />
            <Wire down walked={1} at={{ gridArea: '3 / 3 / 5 / 4', justifySelf: 'center', marginBlock: '-0.625rem' }} />
            <span mix={[laneName, css({ gridArea: '4 / 1 / 5 / 3' })]}>{support.name}</span>
            <Note label={support.steps[0]} step={2} at={{ gridArea: '5 / 3', justifySelf: 'center' }} />
            <Wire at={{ gridArea: '5 / 4' }} />
            <Note label={support.steps[1]} step={3} at={{ gridArea: '5 / 5' }} />
          </div>
        </div>
        <p mix={css({ paddingInline: '0.5rem', color: 'var(--on-raised-soft)', fontSize: '0.875rem', lineHeight: 1.5 })}>{note}</p>
      </div>
    )
  }
}
