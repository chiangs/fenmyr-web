import { css } from 'remix/component'

import { raisedFace } from '../../../ui/public/raised.ts'

// The look of the scene in ripe-scene.tsx. The script moves the pieces by setting their place and these shares, from 0 to
// 1: --note, --wire and --part on a note, --sketched on the phone and --berry on the track.

// the board's dots, pressed in as the page's are; the grain is the card's own, under them. Without the matte finish the
// first layer is empty
const dots = 'var(--dot-press, linear-gradient(transparent, transparent)), var(--board-dots)'
const well = 'var(--inset-shadow, inset 0 0 0 1px var(--border))'

export const stageStyle = css({
  position: 'relative',
  height: 'clamp(19rem, 50svh, 29rem)',
  overflow: 'hidden',
  contain: 'strict',
  borderRadius: 'var(--well-r, 16px)',
  cornerShape: 'var(--corner, squircle)',
  backgroundImage: dots,
  backgroundSize: '26px 26px',
  boxShadow: well,
})

export const phoneStyle = css({
  position: 'absolute',
  borderRadius: '30px',
  background: raisedFace,
  boxShadow: 'var(--raised-shadow-sm, 0 8px 24px rgba(var(--sh), calc(.14 * var(--sh-k))))',
  opacity: 0,
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    border: '2px dashed color-mix(in oklab, var(--on-raised-soft) 55%, transparent)',
    borderRadius: 'inherit',
    opacity: 'var(--sketched, 1)',
  },
})

// a note, the dashed box it becomes in the wireframe, and the finished part, over each other in one box
export const noteLook = css({
  position: 'absolute',
  top: 0,
  left: 0,
  opacity: 0,
  '& > span': { position: 'absolute', inset: 0, display: 'grid' },
  '& > [data-look="note"]': {
    placeContent: 'center start',
    padding: '0.75rem',
    borderRadius: '16px',
    color: 'var(--card-butter-ink)',
    fontSize: 'clamp(0.75rem, 2.7vw, 0.9375rem)',
    fontWeight: 600,
    lineHeight: 1.25,
    boxShadow: 'var(--rest-shadow, 0 6px 16px rgba(var(--sh), calc(.12 * var(--sh-k))))',
    opacity: 'var(--note, 1)',
  },
  '& > [data-look="wire"]': {
    border: '1.5px dashed color-mix(in oklab, var(--on-raised-soft) 70%, transparent)',
    borderRadius: '10px',
    opacity: 'var(--wire, 0)',
  },
  '& > [data-look="part"]': { opacity: 'var(--part, 0)' },
})

export const finishedStyle = css({
  '& > *': {
    position: 'relative',
    display: 'grid',
    placeContent: 'center start',
    borderRadius: '14px',
    color: 'var(--on-raised)',
    fontSize: '0.875rem',
    fontWeight: 600,
    lineHeight: 1.2,
    whiteSpace: 'nowrap',
  },
  '& > [data-part="title"]': { fontSize: '1.125rem', fontWeight: 800, letterSpacing: '-0.02em' },
  '& > [data-part="field"]': { paddingInline: '0.875rem', borderRadius: '12px', boxShadow: well },
  '& > [data-part="small"]': { placeContent: 'center', color: 'var(--on-raised-soft)', fontSize: '0.8125rem' },
  // a hill with three cloudberries over it
  '& > [data-part="picture"]': { placeContent: 'end center', overflow: 'hidden', background: 'var(--card-mint)' },
  '& i': {
    width: '9rem',
    height: '2.4rem',
    borderRadius: '50% 50% 0 0',
    background: 'color-mix(in oklab, var(--card-mint) 70%, var(--myra-leaf-dark))',
  },
  '& b': { position: 'absolute', top: '42%', left: '30%', width: '0.7rem', height: '0.7rem', borderRadius: '50%', background: 'var(--myra-body)' },
  '& b:nth-of-type(2)': { top: '28%', left: '48%' },
  '& b:nth-of-type(3)': { top: '46%', left: '64%' },
  '& > button': {
    placeContent: 'center',
    width: '100%',
    padding: 0,
    border: 0,
    borderRadius: '99px',
    background: 'var(--action-fill, var(--pink-deep))',
    color: 'var(--on-accent)',
    font: '600 0.9375rem var(--font)',
    boxShadow: 'var(--action-lift, 0 0 0 0 transparent)',
    cursor: 'pointer',
    '&:active': { scale: 0.96 },
  },
})

// the steps' names under a sunk track, with a berry that ripens from red to gold as it moves along it
export const trackStyle = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'repeat(4, 1fr)',
  margin: '0.9rem 0.4rem 0',
  paddingTop: '1.6rem',
  '&::after': { content: '""', position: 'absolute', inset: '0.35rem 0 auto', height: '0.8rem', borderRadius: '99px', boxShadow: well },
  '&::before': {
    content: '""',
    position: 'absolute',
    zIndex: 1,
    top: 0,
    left: 'calc((100% - 1.5rem) * var(--berry, 0))',
    width: '1.5rem',
    height: '1.5rem',
    borderRadius: '50%',
    background: 'color-mix(in oklab, var(--myra-body) calc(var(--berry, 0) * 100%), var(--myra-heart))',
    boxShadow: 'var(--knob-shadow, 0 2px 5px rgba(var(--sh), .3)), inset 2px 2px 3px color-mix(in oklab, var(--myra-shine) 60%, transparent)',
  },
  '& span': { padding: '0.1rem 0', color: 'var(--on-raised-soft)', font: '500 1rem var(--hand)', textAlign: 'center' },
  '& [data-now]': { color: 'var(--on-raised)' },
})

// All four steps' words lie in one spot, so the board is as tall as the longest and never moves. A screen reader reads all
// of them, each after its step's name.
export const wordsStyle = css({
  display: 'grid',
  margin: '0.8rem 0.75rem 0.5rem',
  padding: 0,
  listStyle: 'none',
  color: 'var(--on-raised-soft)',
  fontSize: '0.96875rem',
  lineHeight: 1.5,
  '& li': { gridArea: '1 / 1', maxWidth: '44rem', opacity: 0 },
  '& li[data-now]': { opacity: 1 },
  '@media (prefers-reduced-motion: no-preference)': { '& li': { transition: 'opacity 220ms' } },
  '& li > span': { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' },
  '& strong, & code': { color: 'var(--on-raised)' },
  '& strong': { fontWeight: 800 },
})
