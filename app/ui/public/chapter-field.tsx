import { css, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { sheetId } from './chapter-sheet.tsx'
import { followDrag } from './drag.ts'
import { clamp } from './scroll.ts'

// On a phone, a sunk field in the island: the chapter in view above the section in view, on a fill that grows across it as
// the page scrolls. It opens the sheet of chapters, and swiping it sideways goes to the next section or the one before.
const fieldStyle = css({
  display: 'none',
  '@media (max-width: 52rem)': { display: 'flex' },
  '@supports not selector(:popover-open)': { display: 'none' },
  position: 'relative',
  // it takes only the room the island has left, so it never pushes the island onto a second row
  flex: '1 1 0',
  minWidth: 0,
  alignItems: 'center',
  gap: '0.25rem',
  height: '3rem',
  padding: '0 0.75rem',
  overflow: 'hidden',
  border: 0,
  borderRadius: 'var(--r-full, var(--pill-r))',
  cornerShape: 'var(--corner, squircle)',
  background: 'transparent',
  color: 'var(--on-raised)',
  font: 'inherit',
  textAlign: 'center',
  cursor: 'pointer',
  touchAction: 'none',
  userSelect: 'none',
  '-webkit-user-select': 'none',
  '&::before, &::after': { content: '""', position: 'absolute', inset: 0 },
  '&::before': { background: 'color-mix(in oklab, var(--pink-deep) 24%, transparent)', transform: 'scaleX(0)', transformOrigin: '0 0' },
  // over the fill, so the well's shade falls on it
  '&::after': { borderRadius: 'inherit', boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))' },
  '& > span': { position: 'relative', flex: 1, minWidth: 0, display: 'grid', lineHeight: 1.2, translate: 'var(--pulled, 0) 0' },
  '& small': { color: 'var(--on-raised-soft)', fontSize: '0.625rem', fontWeight: 600 },
  // a long title takes two lines rather than lose its end
  '& strong': {
    display: '-webkit-box',
    '-webkit-box-orient': 'vertical',
    '-webkit-line-clamp': '2',
    overflow: 'hidden',
    fontSize: '0.75rem',
    fontWeight: 700,
    lineHeight: 1.15,
    textWrap: 'balance',
  },
  '& svg': { position: 'relative', flex: 'none', color: 'var(--on-raised-soft)' },
  '@media (prefers-reduced-motion: no-preference)': { '&:not([data-dragged]) > span': { transition: 'translate 260ms var(--seg-ease)' } },
  // how far down the page the visitor is is theirs to move, not motion of the page's own, so it shows with reduced motion
  '@keyframes page-progress': { to: { transform: 'scaleX(1)' } },
  '@supports (animation-timeline: scroll())': {
    '&::before': { animation: 'page-progress linear both', animationTimeline: 'scroll(root)' },
  },
})

function Chevron(handle: Handle<{ d: string }>) {
  return () => (
    <svg
      viewBox="0 0 8 14"
      width={7}
      height={12}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={handle.props.d} />
    </svg>
  )
}

export interface ChapterFieldProps {
  chapter: string
  section: string
  // goes on to the next section, or back to the one before
  go: (way: 1 | -1) => void
}

export function ChapterField(handle: Handle<ChapterFieldProps>) {
  return () => {
    let { chapter, section } = handle.props
    return (
      <button
        type="button"
        popovertarget={sheetId}
        mix={[
          fieldStyle,
          ref((field, signal) => {
            followDrag(field, signal, {
              move(dx, dy) {
                field.setAttribute('data-dragged', '')
                field.style.setProperty('--pulled', Math.abs(dx) > Math.abs(dy) ? `${clamp(dx, -70, 70)}px` : '0px')
              },
              end(dx, dy, _speed, dragged) {
                field.removeAttribute('data-dragged')
                field.style.removeProperty('--pulled')
                if (!dragged) return
                let sheet = document.getElementById(sheetId)
                let sideways = Math.abs(dx) > Math.abs(dy)
                if (!sideways && dy < -26 && sheet && !sheet.matches(':popover-open')) sheet.showPopover()
                if (sideways && Math.abs(dx) > 36) handle.props.go(dx < 0 ? 1 : -1)
              },
            })
          }),
        ]}
      >
        <Chevron d="M6 1L1 7l5 6" />
        <span>
          <small>{chapter}</small>
          <strong>{section}</strong>
        </span>
        <Chevron d="M2 1l5 6-5 6" />
      </button>
    )
  }
}
