import { css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { followDrag } from './drag.ts'
import { closePopup, islandInset, popupStyle } from './popup.ts'

export interface ChapterList {
  id: string
  name: string
  sections: { id: string; title: string }[]
}

export const sheetId = 'chapter-menu'

// The sheet of chapters, above the island across the screen: each chapter a row that opens to its sections, one at a time
const sheetStyle = css({
  inset: `auto ${islandInset} calc(var(--header-h) + 0.5rem)`,
  // a popover is as wide as its content unless told otherwise, so set its width from the insets
  width: 'auto',
  padding: '0 0.5rem 0.5rem',
  overscrollBehavior: 'contain',
  '& ul': { display: 'grid', gap: '0.125rem', margin: 0, padding: '0.125rem 0 0.375rem', listStyle: 'none' },
  '& a': { minHeight: '2.75rem', paddingInline: '2.5rem 1rem', fontSize: '0.9375rem' },
  '& summary': {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    minHeight: '3rem',
    paddingInline: '1rem',
    borderRadius: 'var(--row-r, var(--pill-r))',
    cornerShape: 'var(--corner, squircle)',
    fontWeight: 700,
    listStyle: 'none',
    cursor: 'pointer',
  },
  '& summary::-webkit-details-marker': { display: 'none' },
  // a berry that is riper the further on the chapter is
  '& summary::before': {
    content: '""',
    width: '0.75rem',
    height: '0.75rem',
    borderRadius: '50%',
    background: 'color-mix(in oklab, var(--myra-body) var(--ripe), var(--myra-heart))',
  },
  '& summary svg': { marginLeft: 'auto', color: 'var(--on-raised-soft)' },
  '& details[open] summary svg': { rotate: '180deg' },
  '@media (prefers-reduced-motion: no-preference)': {
    '&:popover-open': {
      translate: '0 var(--pulled, 0)',
      transition: 'opacity 200ms ease-out, translate 380ms var(--seg-ease-size)',
      '@starting-style': { opacity: 0, translate: '0 60%' },
    },
    '&:popover-open[data-dragged]': { transition: 'none' },
    '& summary svg': { transition: 'rotate 200ms ease-out' },
  },
})

const grabStyle = css({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '2rem',
  padding: 0,
  border: 0,
  background: 'none',
  touchAction: 'none',
  cursor: 'grab',
  '&::before': {
    content: '""',
    width: '2.75rem',
    height: '0.375rem',
    borderRadius: '9px',
    boxShadow: 'var(--inset-shadow, inset 0 0 0 9px var(--border))',
  },
})

// Opens above the island from the section field. The chapter in view is open; its handle pulls the sheet down to close it,
// and a press on the handle closes it too.
export function ChapterSheet(handle: Handle<{ label: string; close: string; chapters: ChapterList[]; current: string | undefined }>) {
  let sheet: HTMLElement | undefined

  let showCurrent = () => {
    let { chapters, current } = handle.props
    let at = Math.max(0, chapters.findIndex((chapter) => chapter.sections.some((section) => section.id === current)))
    sheet?.querySelectorAll('details').forEach((chapter, index) => (chapter.open = index === at))
  }

  return () => {
    let { label, close, chapters, current } = handle.props
    return (
      <div
        id={sheetId}
        popover
        mix={[
          popupStyle,
          sheetStyle,
          on('click', (event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            if (event.target instanceof Element && event.target.closest('a')) closePopup(event.currentTarget)
          }),
          on('beforetoggle', (event) => {
            if (event instanceof ToggleEvent && event.newState === 'open') showCurrent()
          }),
          on('toggle', (event) => {
            // on a short screen the current row can be below the sheet's fold
            if (event instanceof ToggleEvent && event.newState === 'open') event.currentTarget.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
          }),
          ref((menu, signal) => {
            sheet = menu
            let wide = matchMedia('(width > 52rem)')
            wide.addEventListener('change', () => wide.matches && closePopup(menu), { signal })
          }),
        ]}
      >
        <button
          type="button"
          popovertarget={sheetId}
          popovertargetaction="hide"
          aria-label={close}
          mix={[
            grabStyle,
            ref((grab, signal) => {
              followDrag(grab, signal, {
                move(_dx, dy) {
                  sheet?.setAttribute('data-dragged', '')
                  sheet?.style.setProperty('--pulled', `${Math.max(-6, dy)}px`)
                },
                end(_dx, dy, speed, dragged) {
                  sheet?.removeAttribute('data-dragged')
                  sheet?.style.removeProperty('--pulled')
                  if (sheet && dragged && (dy > 70 || speed > 0.5)) closePopup(sheet)
                },
              })
            }),
          ]}
        />
        <nav aria-label={label}>
          {chapters.map((chapter, index) => (
            <details
              key={chapter.id}
              name="chapter"
              style={{ '--ripe': `${Math.round((index / Math.max(1, chapters.length - 1)) * 100)}%` }}
            >
              <summary>
                {chapter.name}
                <svg
                  viewBox="0 0 24 24"
                  width={16}
                  height={16}
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <ul>
                {chapter.sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} aria-current={section.id === current ? 'location' : undefined}>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
      </div>
    )
  }
}
