import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { WorkLabels } from '../../content/content.ts'
import { faint, playOnSeen, soft, surface } from './base.ts'

// The large drawings of Ideas and the work around them, one of which the page picks to show beside its paragraphs, and
// the docs tile. The timer's large drawing is in timer-card.tsx, and the wires' drawings in wires.tsx.

export const text = css({ fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.3, whiteSpace: 'nowrap' })
export const bar = (width: string, colour = faint) => (
  <span style={{ width, background: colour }} mix={css({ display: 'block', height: '6px', borderRadius: '3px' })} />
)
const myraStill = (
  <img
    src="/images/myra-hello-still.png"
    alt=""
    width={136}
    height={160}
    loading="lazy"
    decoding="async"
    mix={css({ width: '34px', height: '40px', imageRendering: 'pixelated' })}
  />
)

// /due's list: each note with when it's due, the overdue one in the accent, and Myra beside it with a reminder
export function DueArt(handle: Handle<{ labels: WorkLabels['due'] }>) {
  return () => {
    let { when, notes } = handle.props.labels

    return (
      <span mix={css({ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', maxWidth: '100%' })}>
        <span
          mix={css({
            ...surface,
            display: 'grid',
            gap: '0.625rem',
            minWidth: 0,
            padding: '0.875rem 1rem',
            borderRadius: '14px',
          })}
        >
          {when.map((label, index) => (
            <span key={label} mix={[text, css({ display: 'flex', alignItems: 'center', gap: '0.625rem' })]}>
              <span
                style={{
                  background: index === 0 ? 'var(--pink-deep)' : faint,
                  color: index === 0 ? 'var(--on-accent)' : 'inherit',
                }}
                mix={css({
                  flex: 'none',
                  width: '4.25rem',
                  padding: '0.125rem 0',
                  borderRadius: '999px',
                  textAlign: 'center',
                })}
              >
                {label}
              </span>
              <span mix={css({ overflow: 'hidden', textOverflow: 'ellipsis' })}>{notes[index]}</span>
            </span>
          ))}
        </span>
        <span
          mix={css({
            ...surface,
            position: 'relative',
            flex: 'none',
            display: 'grid',
            placeItems: 'center',
            width: '3.5rem',
            height: '3rem',
            borderRadius: 'var(--pill-r)',
            cornerShape: 'squircle',
            '&::after': {
              content: '""',
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: 'var(--pink-deep)',
              boxShadow: '0 0 0 2px var(--card-white)',
            },
          })}
        >
          {myraStill}
        </span>
      </span>
    )
  }
}

const noteTones = ['var(--card-butter)', 'var(--card-pink)', 'var(--card-sky)']

// a collection named Ripe with its count and three notes stacked in it, and a kanban whose columns count their cards,
// the middle one against its limit
export function CollectionsArt(handle: Handle<{ labels: WorkLabels['collections'] }>) {
  return () => {
    let { name, columns } = handle.props.labels
    let cards = [1, 2, 1]
    let counts = ['1', '2/3', '1']

    return (
      <span
        mix={css({
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'flex-start',
          gap: '0.75rem',
        })}
      >
        <span
          mix={css({
            display: 'grid',
            gap: '0.375rem',
            width: '5.5rem',
            padding: '0.375rem',
            borderRadius: '12px',
            background: 'color-mix(in oklab, var(--card-white) 55%, transparent)',
            boxShadow: `inset 0 0 0 1.5px ${faint}`,
          })}
        >
          <span
            mix={[
              text,
              css({
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.125rem 0.25rem',
                color: 'var(--card-white-ink)',
              }),
            ]}
          >
            {name}
            <span mix={css({ padding: '0 0.375rem', borderRadius: '999px', background: faint, fontSize: '0.6875rem' })}>
              3
            </span>
          </span>
          {noteTones.map((tone) => (
            <span
              key={tone}
              style={{ background: tone }}
              mix={css({
                display: 'grid',
                gap: '4px',
                padding: '0.5rem',
                borderRadius: '6px',
                boxShadow: surface.boxShadow,
              })}
            >
              {bar('80%', soft)}
              {bar('55%', soft)}
            </span>
          ))}
        </span>
        <span
          mix={css({
            ...surface,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 2.75rem)',
            gap: '0.375rem',
            padding: '0.5rem',
            borderRadius: '12px',
          })}
        >
          {columns.map((column, index) => (
            <span key={column} mix={css({ display: 'grid', alignContent: 'start', gap: '0.3125rem' })}>
              <span mix={[text, css({ fontSize: '0.625rem', color: 'var(--card-white-soft)' })]}>{column}</span>
              <span
                mix={[
                  text,
                  css({
                    justifySelf: 'start',
                    padding: '0 0.3125rem',
                    borderRadius: '999px',
                    background: faint,
                    fontSize: '0.5625rem',
                  }),
                ]}
              >
                {counts[index]}
              </span>
              {Array.from({ length: cards[index] ?? 0 }, (_, card) => (
                <span
                  key={card}
                  style={{ background: index === 2 ? 'var(--card-mint)' : 'var(--card-butter)' }}
                  mix={css({ height: '1.375rem', borderRadius: '5px', boxShadow: surface.boxShadow })}
                />
              ))}
            </span>
          ))}
        </span>
      </span>
    )
  }
}

export const docPage = css({ ...surface, display: 'grid', gap: '0.5rem', borderRadius: '10px' })

// a doc called Brief with words selected, Myra's rewrites open over them, and the two ways to download it
export function DocsArt(handle: Handle<{ labels: WorkLabels['docs'] }>) {
  return () => {
    let { title, ask, rewrites, exports } = handle.props.labels

    return (
      <span mix={css({ display: 'grid', justifyItems: 'center', gap: '0.875rem' })}>
        <span mix={css({ position: 'relative', paddingRight: '4.5rem', paddingBottom: '1.5rem' })}>
          <span mix={[docPage, css({ width: '10rem', padding: '0.875rem 1rem 1.125rem' })]}>
            <span mix={css({ fontSize: '1rem', fontWeight: 800, letterSpacing: '-0.01em' })}>{title}</span>
            {bar('92%')}
            {bar('70%', 'color-mix(in oklab, var(--pink-deep) 45%, transparent)')}
            {bar('84%')}
            {bar('60%')}
            {bar('76%')}
          </span>
          <span
            mix={[
              text,
              css({
                ...surface,
                position: 'absolute',
                top: '2.5rem',
                right: 0,
                display: 'grid',
                gap: '0.125rem',
                padding: '0.5rem',
                borderRadius: '10px',
                boxShadow: '0 8px 22px rgba(var(--sh), calc(.2 * var(--sh-k)))',
              }),
            ]}
          >
            <span mix={css({ padding: '0 0.375rem 0.25rem', color: 'var(--card-white-soft)', fontSize: '0.6875rem' })}>
              {ask}
            </span>
            {rewrites.map((rewrite, index) => (
              <span
                key={rewrite}
                style={{
                  background:
                    index === 0 ? 'color-mix(in oklab, var(--card-white-ink) 8%, transparent)' : 'transparent',
                }}
                mix={css({ padding: '0.25rem 0.375rem', borderRadius: '6px' })}
              >
                {rewrite}
              </span>
            ))}
          </span>
        </span>
        <span mix={css({ display: 'flex', gap: '0.5rem' })}>
          {exports.map((format) => (
            <span
              key={format}
              mix={[
                text,
                css({
                  ...surface,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3125rem',
                  padding: '0.25rem 0.625rem',
                  borderRadius: '999px',
                }),
              ]}
            >
              <svg
                viewBox="0 0 16 16"
                width={12}
                height={12}
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" />
              </svg>
              {format}
            </span>
          ))}
        </span>
      </span>
    )
  }
}

// The words selected on the docs tile's page: when the tile plays, the selection sweeps across them from the left. It
// is uncovered by a clip with round corners rather than scaled, so its ends stay round as it grows.
const selecting = css({
  display: 'block',
  width: '65%',
  height: '6px',
  borderRadius: '3px',
  background: 'color-mix(in oklab, var(--pink-deep) 45%, transparent)',
  '@keyframes tile-docs-select': {
    '0%': { clipPath: 'inset(0 100% 0 0 round 3px)' },
    '100%': { clipPath: 'inset(0 0 0 0 round 3px)' },
  },
  ...playOnSeen({ clipPath: 'inset(0 100% 0 0 round 3px)' }, 'tile-docs-select 1.2s ease-in-out 0.4s both'),
})

// the docs tile: a page with a title and some words selected
export function DocTile() {
  return () => (
    <span mix={[docPage, css({ width: '8.5rem', padding: '0.75rem 0.875rem', gap: '0.4375rem' })]}>
      {bar('45%', soft)}
      {bar('90%')}
      <span mix={selecting} />
      {bar('80%')}
    </span>
  )
}
