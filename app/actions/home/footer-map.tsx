import { css } from 'remix/component'

import type { ChapterId } from '../../content/content.ts'
import { en } from '../../content/en.tsx'
import { cardShadow } from '../../ui/public/card.ts'
import { raisedEdge, raisedFace, raisedPill } from '../../ui/public/raised.ts'
import type { Tone } from '../../ui/tile.tsx'
import { chapters } from './sections.tsx'

type Spot = readonly [x: number, y: number]

// Each chapter as a small board: where it lies on the map, in shares of its width and height, on a wide screen and at
// 52rem and below, and the cards on it, by row
const minis: Record<ChapterId, { wide: Spot; narrow: Spot; rows: readonly (readonly Tone[])[] }> = {
  prototype: { wide: [0, 14], narrow: [0, 0], rows: [['butter'], ['lilac', 'sky', 'butter'], ['pink', 'sky', 'mint']] },
  myra: { wide: [20.5, 44], narrow: [34.5, 8], rows: [['sky', 'butter', 'mint'], ['peach', 'lilac', 'pink'], ['butter', 'peach']] },
  board: { wide: [41, 4], narrow: [69, 0], rows: [['pink', 'peach'], ['mint', 'butter', 'sky', 'lilac'], ['sky', 'lilac', 'pink']] },
  yours: { wide: [61.5, 46], narrow: [17, 52], rows: [['sky', 'butter', 'lilac', 'mint'], ['butter', 'mint'], ['sky', 'lilac']] },
  install: { wide: [82, 12], narrow: [52, 58], rows: [['butter', 'lilac', 'pink'], ['peach', 'peach'], ['pink']] },
}

const still = '@media screen and (prefers-reduced-motion: no-preference)'
const scrolled = '@supports (animation-timeline: view()) and (animation-range: entry)'

// The zoom's reading counts down as the map shrinks. Each is driven by the footer's own scroll, on the timeline the map's
// frame names.
const zoomStyle = css({
  '@property --zoom': { syntax: "'<integer>'", inherits: 'false', initialValue: '20' },
  '@keyframes footer-zoom-count': { from: { '--zoom': '100' } },
  ...raisedPill,
  // over the map while it is still large
  position: 'relative',
  zIndex: 1,
  justifySelf: 'end',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.75rem',
  minHeight: '2.25rem',
  paddingInline: '1rem',
  color: 'var(--on-raised-soft)',
  fontSize: '0.8125rem',
  fontWeight: 600,
  '& b': {
    minWidth: '3.2em',
    counterReset: 'zoom var(--zoom)',
    color: 'var(--on-raised-link)',
    textAlign: 'end',
    fontVariantNumeric: 'tabular-nums',
  },
  '& b::after': { content: 'counter(zoom) "%"' },
  [scrolled]: {
    [still]: {
      '& b': {
        animation: 'footer-zoom-count cubic-bezier(0.2, 0.4, 0.3, 1) both',
        animationTimeline: '--footer-fit',
        animationRange: 'entry 12% entry 92%',
      },
    },
  },
  '@media (max-width: 52rem)': { justifySelf: 'start' },
})

const mapStyle = css({
  position: 'relative',
  minHeight: 'clamp(14rem, 30svh, 21rem)',
  transformOrigin: '91% 45%',
  '& svg': { position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', fill: 'none' },
  '& path': { stroke: 'var(--pink-deep)', strokeWidth: 2.5, strokeLinecap: 'round', vectorEffect: 'non-scaling-stroke' },
  '& [data-narrow]': { display: 'none' },
  '@media (max-width: 52rem)': {
    minHeight: 'clamp(19rem, 40svh, 32rem)',
    transformOrigin: '68% 72%',
    '& [data-narrow]': { display: 'inline' },
    '& [data-wide]': { display: 'none' },
  },
  '@keyframes footer-zoom': { from: { transform: 'scale(3)', opacity: 0 }, '25%': { opacity: 0 }, '70%': { opacity: 1 } },
  [scrolled]: {
    [still]: {
      animation: 'footer-zoom cubic-bezier(0.2, 0.4, 0.3, 1) both',
      animationTimeline: '--footer-fit',
      animationRange: 'entry 12% entry 92%',
    },
  },
})

const miniStyle = css({
  position: 'absolute',
  left: 'var(--wide-x)',
  top: 'var(--wide-y)',
  display: 'grid',
  gap: '0.45rem',
  width: '18%',
  padding: '0.7rem',
  borderRadius: '24px',
  cornerShape: 'var(--corner, squircle)',
  background: raisedFace,
  boxShadow: cardShadow,
  color: 'var(--on-raised)',
  textDecoration: 'none',
  ...raisedEdge,
  '& strong': { paddingInline: '0.25rem', fontSize: '0.9375rem', fontWeight: 800, letterSpacing: '-0.02em' },
  '& span': { display: 'flex', gap: '0.35rem' },
  '& i': { flex: 1, height: '1.5rem', borderRadius: '9px' },
  '& span:first-of-type i': { height: '2.1rem' },
  '@media (hover: hover)': { '&:hover strong': { color: 'var(--on-raised-link)' } },
  '@media (max-width: 52rem)': {
    left: 'var(--narrow-x)',
    top: 'var(--narrow-y)',
    width: '31%',
    gap: '0.6rem',
    padding: '0.85rem',
    '& span': { gap: '0.5rem' },
    '& i': { height: '2.2rem', borderRadius: '12px' },
    '& span:first-of-type i': { height: '3rem' },
  },
  '@media (max-width: 36rem)': {
    gap: '0.45rem',
    padding: '0.55rem',
    borderRadius: '18px',
    '& strong': { fontSize: '0.8125rem' },
    '& span': { gap: '0.35rem' },
    '& i': { height: '1.125rem', borderRadius: '9px' },
    '& span:first-of-type i': { height: '1.5625rem' },
  },
})

// a wire through every board, in shares of the map, from a point well inside each, so the boards cover its ends
function wire(which: 'wide' | 'narrow') {
  let points = chapters.map(({ id }) => {
    let [x, y] = minis[id][which]
    return [x + (which === 'wide' ? 9 : 15.5), y + 18] as const
  })
  return points
    .map(([x, y], index) => {
      let from = points[index - 1]
      if (!from) return `M${x} ${y}`
      let middle = (from[0] + x) / 2
      return `C${middle} ${from[1]} ${middle} ${y} ${x} ${y}`
    })
    .join('')
}

// The end of the home page: the whole page as a board, zoomed out until its chapters fit, as the app's zoom to fit does.
// Each small board leads back to its chapter. The scroll drives the zoom; with reduced motion, or without scroll-driven
// animation, the map is simply there.
export function FooterMap() {
  return () => (
    <div mix={css({ viewTimelineName: '--footer-fit', viewTimelineInset: '0px', display: 'grid', gridTemplateRows: 'auto 1fr', gap: 'clamp(0.75rem, 2.5svh, 1.75rem)', flex: '1 1 auto' })}>
      <div aria-hidden="true" mix={zoomStyle}>
        {en.footer.zoom} <b />
      </div>
      <nav aria-label={en.chapters.whole} mix={mapStyle}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path data-wide="" d={wire('wide')} />
          <path data-narrow="" d={wire('narrow')} />
        </svg>
        {chapters.map(({ id, sections }) => {
          let { wide, narrow, rows } = minis[id]
          return (
            <a
              key={id}
              href={`#${sections[0]?.id ?? ''}`}
              style={{ '--wide-x': `${wide[0]}%`, '--wide-y': `${wide[1]}%`, '--narrow-x': `${narrow[0]}%`, '--narrow-y': `${narrow[1]}%` }}
              mix={miniStyle}
            >
              <strong>{en.chapters.names[id]}</strong>
              {rows.map((row, index) => (
                <span key={index} aria-hidden="true">
                  {row.map((tone, at) => (
                    <i key={at} style={{ background: `var(--card-${tone})` }} />
                  ))}
                </span>
              ))}
            </a>
          )
        })}
      </nav>
    </div>
  )
}
