import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { ProcessLabels } from '../../content/content.ts'
import { cardStyle } from '../public/card.ts'
import { playOnSeen } from './base.ts'

// Prototype a process's large drawing, after the app: a board with two people's sections of notes joined by arrowed
// wires, beside the process's Walk through panel, its tabs over the steps in a well with the current one raised. It is a
// card of its own, as wide as the page, so it is drawn at its own size and not zoomed. When it is seen, a case walks
// through: the current step moves down the list, from the first to the third, as each step's note is outlined in turn.
// The still drawing is the third step, the one the line under the list speaks of.

const narrow = '@media (max-width: 52rem)'
// a step's row and the gap under it, which the raised row moves by
const rowHeight = '2.5rem'
const pitch = '2.75rem'
// the steps the case walks through: the last of them is the still drawing's current step
const walked = 3

// The walk: the first step is current until 30%, the second from 36% to 63% and the third from 69%, with a short
// cross-fade between them. Each walked step's outline and accent words show while it is current, `on`, and its quiet
// words while it isn't, `off`, so only opacity and the raised row's transform move
const walk = '2.6s ease-in-out 0.2s both'
const motion = css({
  '@keyframes tile-process-row': {
    '0%, 30%': { transform: 'none' },
    '36%, 63%': { transform: `translateY(${pitch})` },
    '69%, 100%': { transform: `translateY(calc(2 * ${pitch}))` },
  },
  '@keyframes tile-process-on-0': { '0%, 30%': { opacity: 1 }, '36%, 100%': { opacity: 0 } },
  '@keyframes tile-process-off-0': { '0%, 30%': { opacity: 0 }, '36%, 100%': { opacity: 1 } },
  '@keyframes tile-process-on-1': { '0%, 30%, 69%, 100%': { opacity: 0 }, '36%, 63%': { opacity: 1 } },
  '@keyframes tile-process-off-1': { '0%, 30%, 69%, 100%': { opacity: 1 }, '36%, 63%': { opacity: 0 } },
  '@keyframes tile-process-on-2': { '0%, 63%': { opacity: 0 }, '69%, 100%': { opacity: 1 } },
  '@keyframes tile-process-off-2': { '0%, 63%': { opacity: 1 }, '69%, 100%': { opacity: 0 } },
})

// a walked step's part that shows while it is current, or, with `on` 0, while it isn't
function whileCurrent(step: number, on: 0 | 1) {
  let still = step === walked - 1 ? on : 1 - on
  let first = step === 0 ? on : 1 - on
  return css({
    opacity: still,
    ...playOnSeen({ opacity: first }, `tile-process-${on ? 'on' : 'off'}-${step} ${walk}`),
  })
}

const well = {
  borderRadius: 'var(--well-r, 16px)',
  cornerShape: 'var(--corner, squircle)',
  background: 'var(--raised-fill, color-mix(in oklab, var(--card-white-ink) 5%, var(--card-white)))',
  boxShadow: 'var(--inset-shadow, 0 0 0 0 transparent)',
}

const tones = ['butter', 'butter', 'sky', 'mint'] as const

function Note(handle: Handle<{ label: string; step: number }>) {
  return () => {
    let { label, step } = handle.props
    return (
      <span
        style={{ background: `var(--card-${tones[step] ?? 'butter'})` }}
        mix={css({
          position: 'relative',
          flex: 'none',
          padding: '0.625rem 0.75rem',
          borderRadius: '12px',
          cornerShape: 'squircle',
          color: 'var(--card-butter-ink)',
          fontSize: '0.875rem',
          fontWeight: 600,
          lineHeight: 1.3,
          whiteSpace: 'nowrap',
          boxShadow: '2px 3px 6px var(--lift-lo, rgba(var(--sh), calc(.18 * var(--sh-k))))',
        })}
      >
        {label}
        {step < walked ? (
          <span
            mix={[
              css({
                position: 'absolute',
                inset: '-6px',
                border: '3px solid var(--pink-deep)',
                borderRadius: '16px',
                cornerShape: 'squircle',
              }),
              whileCurrent(step, 1),
            ]}
          />
        ) : null}
      </span>
    )
  }
}

// an arrowed wire from one note to the next: across where the section has room, and down where it doesn't
function Wire() {
  return () => (
    <>
      <svg viewBox="0 0 56 14" width="56" height="14" mix={css({ flex: 'none', '@container (width < 24rem)': { display: 'none' } })}>
        <path d="M2 7h48M44 2l7 5-7 5" fill="none" stroke="var(--on-raised-soft)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg
        viewBox="0 0 14 30"
        width="14"
        height="30"
        mix={css({ display: 'none', marginLeft: '1.5rem', '@container (width < 24rem)': { display: 'block' } })}
      >
        <path d="M7 2v22M2 18l5 7 5-7" fill="none" stroke="var(--on-raised-soft)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  )
}

export function ProcessDrawing(handle: Handle<{ labels: ProcessLabels }>) {
  return () => {
    let { lanes, tabs, note } = handle.props.labels
    let steps = lanes.flatMap((lane) => lane.steps)

    return (
      <div
        aria-hidden="true"
        data-tile="process"
        data-rmx-preserve-attrs="data-seen"
        mix={[
          motion,
          cardStyle,
          css({
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)',
            gap: '0.875rem',
            padding: '0.875rem',
            [narrow]: { gridTemplateColumns: 'minmax(0, 1fr)' },
          }),
        ]}
      >
        <div mix={css({ ...well, display: 'grid', alignContent: 'center', gap: '0.875rem', padding: 'clamp(0.875rem, 3vw, 1.375rem)', containerType: 'inline-size' })}>
          {lanes.map((lane, index) => (
            <div
              key={lane.name}
              mix={css({
                display: 'grid',
                gap: '0.5rem',
                padding: '0.75rem',
                border: '1.5px dashed color-mix(in oklab, var(--on-raised) 25%, transparent)',
                borderRadius: 'var(--row-r, 16px)',
                cornerShape: 'var(--corner, squircle)',
              })}
            >
              <p
                mix={css({
                  color: 'var(--on-raised-soft)',
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                })}
              >
                {lane.name}
              </p>
              <div
                mix={css({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  padding: '0.375rem',
                  '@container (width < 24rem)': { flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' },
                })}
              >
                <Note label={lane.steps[0]} step={index * 2} />
                <Wire />
                <Note label={lane.steps[1]} step={index * 2 + 1} />
              </div>
            </div>
          ))}
        </div>
        <div mix={css({ display: 'grid', alignContent: 'start', gap: '0.875rem', padding: '0.5rem 0.5rem 0.5rem 0.25rem', [narrow]: { padding: '0.25rem' } })}>
          <div
            mix={css({
              display: 'flex',
              padding: '3px',
              borderRadius: 'var(--r-full, var(--pill-r))',
              cornerShape: 'var(--corner, squircle)',
              boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))',
              fontSize: '0.9375rem',
              '& span': {
                flex: 1,
                padding: '0.5rem 0.25rem',
                borderRadius: 'var(--r-full, calc(var(--pill-r) - 3px))',
                cornerShape: 'var(--corner, squircle)',
                color: 'var(--on-raised-soft)',
                fontWeight: 600,
                textAlign: 'center',
                whiteSpace: 'nowrap',
              },
              '& span:first-child': {
                background: 'var(--raised-fill, var(--card-white))',
                boxShadow: 'var(--raised-shadow-sm, inset 0 0 0 1.5px var(--border))',
                color: 'var(--on-raised-link)',
                fontWeight: 700,
              },
            })}
          >
            {tabs.map((tab) => (
              <span key={tab}>{tab}</span>
            ))}
          </div>
          <div mix={css({ ...well, position: 'relative', display: 'grid', gap: `calc(${pitch} - ${rowHeight})`, padding: '0.625rem' })}>
            <span
              mix={css({
                position: 'absolute',
                top: '0.625rem',
                insetInline: '0.625rem',
                height: rowHeight,
                borderRadius: 'var(--row-r, 12px)',
                cornerShape: 'var(--corner, squircle)',
                background: 'var(--raised-fill, var(--card-white))',
                boxShadow: 'var(--raised-shadow-sm, inset 0 0 0 1.5px var(--border))',
                transform: `translateY(calc(${walked - 1} * ${pitch}))`,
                ...playOnSeen({ transform: 'none' }, `tile-process-row ${walk}`),
              })}
            />
            {steps.map((step, index) => {
              let label = `${index + 1} · ${step}`
              return (
                <span
                  key={step}
                  mix={css({
                    position: 'relative',
                    display: 'grid',
                    alignItems: 'center',
                    height: rowHeight,
                    paddingInline: '0.875rem',
                    fontSize: '0.9375rem',
                    whiteSpace: 'nowrap',
                    '& > span': { gridArea: '1 / 1', overflow: 'hidden', textOverflow: 'ellipsis' },
                  })}
                >
                  <span mix={[css({ color: 'var(--on-raised-soft)', fontWeight: 600 }), index < walked ? whileCurrent(index, 0) : []]}>
                    {label}
                  </span>
                  {index < walked ? (
                    <span mix={[css({ color: 'var(--on-raised-link)', fontWeight: 700 }), whileCurrent(index, 1)]}>{label}</span>
                  ) : null}
                </span>
              )
            })}
          </div>
          <p mix={css({ paddingInline: '0.5rem', color: 'var(--on-raised-soft)', fontSize: '0.875rem', lineHeight: 1.5 })}>{note}</p>
        </div>
      </div>
    )
  }
}
