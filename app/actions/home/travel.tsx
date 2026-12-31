import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { ChapterId } from '../../content/content.ts'
import { en } from '../../content/en.tsx'
import { raisedFace } from '../../ui/public/raised.ts'
import type { Tone } from '../../ui/tile.tsx'
import type { Chapter } from './sections.tsx'
import { chapters } from './sections.tsx'

// Going from one chapter to the next pans the board sideways, as dragging the app's canvas does: the last section of a
// chapter slides out one way and the next chapter's first slides in from the other, and between them is a trip, a stretch
// of board with a few notes drifting past and a pill that moves to the next chapter's name. It is all scroll-driven CSS, so
// it follows the finger both ways. With reduced motion, or without scroll-driven animation, the trip lies still.

const still = '@media screen and (prefers-reduced-motion: no-preference)'
const scrolled = '@supports (animation-timeline: view()) and (animation-range: entry)'

// the board pans by eight of its 26px dot spacings on each trip, so between trips its dots lie where a still board's do
const pan = 208

const trips: readonly Chapter[] = chapters.slice(1)
const timeline = (id: ChapterId) => `--trip-${id}`

const boardStyle = css({
  // the page's own dots and grain give way to this layer's, which are the same and can move without repainting the page
  'body:has(> &)': { position: 'relative', overflowX: 'clip', backgroundImage: 'none', timelineScope: trips.map(({ id }) => timeline(id)).join(', ') },
  // the notes drift past the page's sides
  ':root:has(> body > &)': { overflowX: 'clip' },
  position: 'absolute',
  inset: 0,
  zIndex: -1,
  overflow: 'clip',
  pointerEvents: 'none',
  '@media print': { display: 'none' },
})

const dotsStyle = css({
  position: 'absolute',
  inset: `0 ${-pan * trips.length}px 0 0`,
  backgroundImage: 'var(--board-matte, var(--board-dots))',
  backgroundSize: 'var(--board-size)',
  '@keyframes trip-pan': { to: { transform: `translateX(${-pan}px)` } },
  [scrolled]: {
    [still]: {
      willChange: 'transform',
      animation: trips.map(() => 'trip-pan cubic-bezier(0.4, 0, 0.6, 1) both').join(', '),
      animationTimeline: trips.map(({ id }) => timeline(id)).join(', '),
      animationComposition: 'add',
    },
  },
})

export function Board() {
  return () => (
    <div aria-hidden="true" mix={boardStyle}>
      <div mix={dotsStyle} />
    </div>
  )
}

// Mixed into a chapter's last section and the next one's first. A chapter needs two sections or more, since one section
// can't take both. Section puts these on what is inside it and names its own timeline --section, so the section itself, which
// links lead to, never moves.
export const leaveStyle = css({
  '@keyframes chapter-leave': { to: { transform: 'translateX(-14vw) scale(0.9)', opacity: 0.15 } },
  [scrolled]: {
    [still]: {
      transformOrigin: '50% 100%',
      animation: 'chapter-leave linear both',
      animationTimeline: '--section',
      animationRange: 'cover calc(100% - min(48vh, 26rem)) cover calc(100% - 4vh)',
    },
  },
})

export const arriveStyle = css({
  '@keyframes chapter-arrive': { from: { transform: 'translateX(14vw) scale(0.9)', opacity: 0.15 } },
  [scrolled]: {
    [still]: {
      transformOrigin: '50% 0',
      animation: 'chapter-arrive linear both',
      animationTimeline: '--section',
      animationRange: 'cover 0% cover 50vh',
    },
  },
})

// The page's last section shrinks into the footer's map as the map zooms out. It is short, so it starts late: a visitor a
// link brings to it finds it whole
export const shrinkStyle = css({
  '@keyframes chapter-shrink': { to: { transform: 'scale(0.55)', opacity: 0 } },
  [scrolled]: {
    [still]: {
      transformOrigin: '60% 100%',
      animation: 'chapter-shrink linear both',
      animationTimeline: '--section',
      animationRange: 'cover calc(100% - min(30vh, 16rem)) cover 100%',
    },
  },
})

const tripStyle = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  height: 'min(62svh, 34rem)',
  viewTimelineName: 'var(--trip)',
  viewTimelineInset: '0px',
  '@media (max-width: 52rem)': { height: '48svh' },
  '@media print': { display: 'none' },
})

const switcherStyle = css({
  position: 'relative',
  zIndex: 1,
  display: 'grid',
  gridTemplateColumns: `repeat(${chapters.length}, 1fr)`,
  width: 'min(100%, 38rem)',
  padding: '5px',
  borderRadius: 'var(--r-full, 24px)',
  // sunk into the board, so its floor has the board's grain
  background: raisedFace,
  boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))',
  '&::before': {
    content: '""',
    position: 'absolute',
    insetBlock: '5px',
    left: '5px',
    width: `calc((100% - 10px) / ${chapters.length})`,
    borderRadius: 'var(--r-full, 20px)',
    background: 'var(--raised-fill, var(--card-white))',
    boxShadow: 'var(--raised-shadow-sm, inset 0 0 0 1.5px var(--border))',
    translate: 'calc(var(--to) * 100%) 0',
  },
  '& a': {
    position: 'relative',
    display: 'grid',
    placeItems: 'center',
    minHeight: '2.75rem',
    borderRadius: 'var(--r-full, 20px)',
    color: 'var(--on-raised-soft)',
    fontSize: 'clamp(0.75rem, 2.6vw, 0.9375rem)',
    fontWeight: 600,
    textDecoration: 'none',
  },
  '& a[aria-current]': { color: 'var(--on-raised-link)', fontWeight: 700 },
  '@media (hover: hover)': { '& a:hover': { color: 'var(--on-raised)' } },
  '@keyframes trip-hop': { from: { translate: 'calc((var(--to) - 1) * 100%) 0' } },
  '@keyframes trip-ink': { from: { color: 'var(--on-raised-soft)' } },
  [scrolled]: {
    [still]: {
      '&::before': {
        animation: 'trip-hop cubic-bezier(0.5, 0, 0.2, 1) both',
        animationTimeline: 'var(--trip)',
        animationRange: 'cover 34% cover 60%',
      },
      '& a[aria-current]': {
        animation: 'trip-ink linear both',
        animationTimeline: 'var(--trip)',
        animationRange: 'cover 46% cover 56%',
      },
    },
  },
})

const noteStyle = css({
  position: 'absolute',
  left: 'var(--x)',
  top: 'var(--y)',
  width: '9rem',
  aspectRatio: '1.5',
  padding: '1rem',
  borderRadius: '20px',
  cornerShape: 'squircle',
  boxShadow: 'var(--rest-shadow, 0 6px 18px rgba(var(--sh), calc(.12 * var(--sh-k))))',
  '& i': {
    display: 'block',
    height: '0.4rem',
    marginBottom: '0.5rem',
    borderRadius: '9px',
    background: 'color-mix(in oklab, var(--card-butter-ink) 22%, transparent)',
  },
  '& i:last-child': { width: '60%' },
  '@media (max-width: 52rem)': { width: '6.5rem' },
  '@keyframes trip-drift': {
    from: { transform: 'translateX(calc(var(--drift) * 1vw))' },
    to: { transform: 'translateX(calc(var(--drift) * -1vw))' },
  },
  [scrolled]: {
    [still]: { animation: 'trip-drift linear both', animationTimeline: 'var(--trip)' },
  },
})

const tones: readonly Tone[] = ['butter', 'mint', 'sky', 'lilac', 'pink']
// where each note lies when the trip is half way, and how far it drifts to each side: nearer ones go further
const notes = [
  { x: '4%', y: '4%', drift: 34 },
  { x: '72%', y: '10%', drift: 52 },
  { x: '26%', y: '70%', drift: 62 },
  { x: '84%', y: '66%', drift: 26 },
]

export function Trip(handle: Handle<{ to: ChapterId }>) {
  return () => {
    let { to } = handle.props
    let index = chapters.findIndex((chapter) => chapter.id === to)
    return (
      <div data-trip={to} style={{ '--trip': timeline(to), '--to': String(index) }} mix={tripStyle}>
        {notes.map(({ x, y, drift }, at) => (
          <div
            key={at}
            aria-hidden="true"
            style={{ '--x': x, '--y': y, '--drift': String(drift), background: `var(--card-${tones[(index + at) % tones.length]})` }}
            mix={noteStyle}
          >
            <i />
            <i />
          </div>
        ))}
        <nav aria-label={en.chapters.next.replace('{chapter}', en.chapters.names[to])} mix={switcherStyle}>
          {chapters.map((chapter) => (
            <a key={chapter.id} href={`#${chapter.sections[0]?.id ?? ''}`} aria-current={chapter.id === to ? 'location' : undefined}>
              {en.chapters.names[chapter.id]}
            </a>
          ))}
        </nav>
      </div>
    )
  }
}
