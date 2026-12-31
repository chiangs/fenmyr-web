import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { Release, ReleasePart } from '../../content/content.ts'
import { en } from '../../content/en.tsx'
import { releases, source } from '../../content/releases.ts'
import { routes } from '../../routes.ts'
import { ButtonLink } from '../../ui/button-link.tsx'
import { cardStyle } from '../../ui/public/card.ts'
import { cardRise } from '../../ui/public/rise.ts'
import { islandInset } from '../../ui/public/popup.ts'
import { raisedEdge, raisedFace, raisedHover, raisedPill } from '../../ui/public/raised.ts'
import { ReleaseNav } from './public/release-nav.tsx'

const copy = en.whatsNew
const wide = '@media (width > 52rem)'
const narrow = '@media (max-width: 52rem)'
const gutter = 'clamp(1rem, 4vw, 2rem)'
// the row of chips on a phone, whose place is held while it floats
const barHeight = '3.5rem'

// the two looks of the row on a phone, each on a layer that fades: a well, and the raised bar it becomes
const layer = { content: '""', position: 'absolute', inset: 0, zIndex: -1, borderRadius: 'inherit', cornerShape: 'inherit', pointerEvents: 'none' }

// The list of releases. Above 52rem it is a column of rows in a well beside the releases, filled with the board's colour so
// the dots don't show through its words, except in Clear and Lantern, which outline it. It is held in view as the page scrolls, with the release in view a raised row with its version in the accent. At 52rem and below it is a row of chips
// in a well above them, scrolled sideways, which stays at the top of the screen as the page scrolls and rises there into a
// floating bar, as the header's island is at the bottom. release-nav.tsx marks it data-stuck then. It is fixed, not sticky,
// for the header's reason: Firefox on Android leaves a sticky one partly under its address bar. The words keep one weight, so a row doesn't change its width when it rises.
const placeStyle = css({ display: 'contents', [narrow]: { display: 'block', minHeight: barHeight } })

const navStyle = css({
  [wide]: { position: 'sticky', top: 'calc(var(--header-h) + 1.25rem)' },
  '& ul': {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    margin: 0,
    padding: 'var(--well-pad, 0.5rem)',
    listStyle: 'none',
    borderRadius: 'var(--well-r, 16px)',
    cornerShape: 'var(--corner, squircle)',
    background: 'var(--raised-fill, transparent)',
    boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))',
  },
  '& a': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '0.75rem',
    minHeight: '2.75rem',
    paddingInline: '1rem',
    borderRadius: 'var(--row-r, var(--pill-r))',
    cornerShape: 'var(--corner, squircle)',
    color: 'var(--ink-soft)',
    fontSize: '0.9375rem',
    fontWeight: 600,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
  },
  '& a span': { fontWeight: 500 },
  '@media (hover: hover)': { '& a:hover': { background: raisedHover, color: 'var(--ink)' } },
  '& a[aria-current]': {
    background: 'var(--raised-fill, var(--card-white))',
    boxShadow: 'var(--raised-shadow-sm, inset 0 0 0 1.5px var(--border))',
    color: 'var(--on-raised-link)',
  },
  '& a[aria-current] span': { color: 'var(--on-raised-soft)' },
  [narrow]: {
    position: 'relative',
    zIndex: 1,
    isolation: 'isolate',
    // as wide as the island at the bottom
    marginInline: `calc(${islandInset} - ${gutter})`,
    borderRadius: 'var(--r-full, var(--pill-r))',
    cornerShape: 'var(--corner, squircle)',
    ...raisedEdge,
    // a release, or a control the keyboard reaches, stops under the bar and not behind it
    ':root:has(&)': { scrollPaddingTop: '5.25rem' },
    '&::before': { ...layer, background: 'var(--raised-fill, var(--card-white))', boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))' },
    '&::after': {
      ...layer,
      background: raisedFace,
      boxShadow: 'var(--rest-shadow, var(--card-edge, 0 0 0 0 transparent), 0 8px 28px rgba(var(--sh), calc(.12 * var(--sh-k))))',
      opacity: 0,
    },
    '&[data-stuck]::after': { opacity: 1 },
    '&[data-stuck]': { position: 'fixed', top: '0.5rem', insetInline: islandInset, marginInline: 0 },
    '& ul': {
      flexDirection: 'row',
      padding: '0.375rem',
      overflowX: 'auto',
      overscrollBehaviorX: 'contain',
      borderRadius: 'inherit',
      cornerShape: 'inherit',
      background: 'none',
      boxShadow: 'none',
      scrollbarWidth: 'none',
    },
    '& a': { borderRadius: 'var(--r-full, var(--pill-r))', color: 'var(--on-raised-soft)' },
    '& a[aria-current]': { color: 'var(--on-raised-link)' },
    '& a span': { display: 'none' },
  },
  // on paper it prints once, in its place
  '@media print': {
    '&, &[data-stuck]': { position: 'relative', top: 'auto', insetInline: 'auto' },
    '&::before, &::after': { display: 'none' },
  },
  '@media (max-width: 52rem) and (prefers-reduced-motion: no-preference)': { '&::after': { transition: 'opacity 240ms ease-out' } },
})

const partStyle = css({
  '& strong': { color: 'var(--on-raised)', fontWeight: 700 },
  '& code': { color: 'var(--on-raised)' },
})

function Part(handle: Handle<{ part: ReleasePart }>) {
  return () => {
    let { part } = handle.props
    if ('bold' in part) return <strong>{part.bold}</strong>
    if ('code' in part) return <code>{part.code}</code>
    return <>{part.text}</>
  }
}

// a release's lines, quoted from the app, so the site's Words rules leave them as the app wrote them
function Lines(handle: Handle<{ release: Release }>) {
  return () => (
    <blockquote cite={source} data-quoted mix={css({ margin: 0 })}>
      <ul
        mix={[
          partStyle,
          css({
            display: 'grid',
            gap: '0.75rem',
            margin: 0,
            paddingLeft: '1.25rem',
            color: 'var(--on-raised-soft)',
            fontSize: '1rem',
            lineHeight: 1.55,
            '& li::marker': { color: 'color-mix(in oklab, var(--on-raised-soft) 60%, transparent)' },
          }),
        ]}
      >
        {handle.props.release.lines.map((line, index) => (
          <li key={index}>
            {line.map((part, at) => (
              <Part key={at} part={part} />
            ))}
          </li>
        ))}
      </ul>
    </blockquote>
  )
}

const monthStyle = css({ color: 'var(--on-raised-soft)', fontSize: '0.9375rem' })

// The newest release, large and open: its version, a Latest pill and its month, with Download on a computer
function Latest(handle: Handle<{ release: Release }>) {
  return () => {
    let { release } = handle.props
    return (
      <article
        id={release.id}
        data-card
        data-rmx-preserve-attrs="data-sunk style"
        mix={[
          cardStyle,
          cardRise,
          css({ display: 'grid', gap: '1.25rem', padding: 'clamp(1.5rem, 4vw, 2.25rem) clamp(1.25rem, 4vw, 2.5rem)' }),
        ]}
      >
        <header mix={css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem 0.875rem' })}>
          <h2 mix={css({ fontSize: 'clamp(1.5rem, 3vw, 1.875rem)' })}>{release.version}</h2>
          <span
            mix={css({
              ...raisedPill,
              padding: '0.125rem 0.75rem',
              color: 'var(--on-raised-link)',
              fontSize: '0.8125rem',
              fontWeight: 800,
            })}
          >
            {copy.latest}
          </span>
          <span mix={monthStyle}>{release.month}</span>
          <span mix={css({ marginLeft: 'auto', [narrow]: { display: 'none' } })}>
            <ButtonLink href={`${routes.home.href()}#install`}>{copy.download}</ButtonLink>
          </span>
        </header>
        <Lines release={release} />
      </article>
    )
  }
}

// An older release, closed until opened: its version and month, then its lines
function Earlier(handle: Handle<{ release: Release }>) {
  return () => {
    let { release } = handle.props
    return (
      <article id={release.id} data-card data-rmx-preserve-attrs="data-sunk style" mix={[cardStyle, cardRise]}>
        <details
          mix={css({
            '&[open] summary svg': { rotate: '180deg' },
            '@media (prefers-reduced-motion: no-preference)': { '& summary svg': { transition: 'rotate 200ms ease-out' } },
          })}
        >
          <summary
            mix={css({
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.25rem 0.875rem',
              minHeight: '2.75rem',
              padding: '1.25rem clamp(1.25rem, 4vw, 2.5rem)',
              borderRadius: 'var(--panel-r, 24px)',
              cornerShape: 'var(--corner, squircle)',
              listStyle: 'none',
              cursor: 'pointer',
              '&::-webkit-details-marker': { display: 'none' },
              ...raisedEdge,
            })}
          >
            <h2 mix={css({ fontSize: '1.375rem', letterSpacing: '-0.02em' })}>{release.version}</h2>
            <span mix={monthStyle}>{release.month}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 256 256"
              width="20"
              height="20"
              mix={css({ marginLeft: 'auto', color: 'var(--on-raised-soft)' })}
            >
              <path
                fill="currentColor"
                d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"
              />
            </svg>
          </summary>
          <div mix={css({ padding: '0 clamp(1.25rem, 4vw, 2.5rem) clamp(1.5rem, 4vw, 2rem)' })}>
            <Lines release={release} />
          </div>
        </details>
      </article>
    )
  }
}

// What's new's releases: the list of them, then the newest, large, and the older ones, closed
export function Releases() {
  return () => {
    let [latest, ...earlier] = releases
    return (
      <div
        mix={css({
          display: 'grid',
          gridTemplateColumns: '14.5rem minmax(0, 1fr)',
          alignItems: 'start',
          gap: '1.75rem 2.5rem',
          [narrow]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: '1rem' },
        })}
      >
        <div mix={placeStyle}>
          <nav aria-label={copy.releases} data-releases data-rmx-preserve-attrs="data-stuck" mix={navStyle}>
            <ul>
              {releases.map((release) => (
                <li key={release.id}>
                  <a href={`#${release.id}`}>
                    {release.version}
                    <span>{release.month.split(' ')[0]}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div mix={css({ display: 'grid', gap: '1.75rem' })}>
          <Latest release={latest} />
          {earlier.map((release) => (
            <Earlier key={release.id} release={release} />
          ))}
        </div>
        <ReleaseNav />
      </div>
    )
  }
}
