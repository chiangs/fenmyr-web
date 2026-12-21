import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { closePopup, islandInset, popupStyle } from './popup.ts'

export interface ChapterNavProps {
  label: string
  onThisPage: string
  jump: string
  chapters: { id: string; name: string; sections: { id: string; title: string }[] }[]
}

const narrow = '@media (max-width: 52rem)'
// the width at which the chapters fit beside the page switcher, GitHub, the theme button and Download on one row
const roomy = '@media (width > 70rem)'
const menuId = 'chapter-menu'

// The chapters beside the page switcher: plain text, smaller than the pages and with no track or pill, after a hairline,
// so they read as a step below them. The chapter in view is in full ink, with a dot in the accent under it.
const chaptersStyle = css({
  display: 'none',
  [roomy]: { display: 'flex', alignItems: 'center' },
  '&::before': {
    content: '""',
    width: '1px',
    height: '1.625rem',
    marginInlineEnd: '0.375rem',
    background: 'color-mix(in oklab, var(--on-raised-soft) 35%, transparent)',
  },
  '& ul': { display: 'flex', margin: 0, padding: 0, listStyle: 'none' },
  '& a': {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    minHeight: '2.75rem',
    paddingInline: '0.625rem',
    color: 'var(--on-raised-soft)',
    fontSize: '0.875rem',
    fontWeight: 600,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
  },
  '& a::after': {
    content: '""',
    position: 'absolute',
    insetInline: 0,
    bottom: '0.375rem',
    width: '0.3125rem',
    height: '0.3125rem',
    margin: '0 auto',
    borderRadius: '50%',
    background: 'var(--on-raised-link)',
    opacity: 0,
    scale: 0.4,
  },
  '& a[aria-current]': { color: 'var(--on-raised)' },
  '& a[aria-current]::after': { opacity: 1, scale: 1 },
  '@media (hover: hover)': { '& a:hover': { color: 'var(--on-raised)' } },
  '@media (prefers-reduced-motion: no-preference)': {
    '& a, & a::after': { transition: 'color 200ms, opacity 200ms, scale 200ms' },
  },
})

// On a phone, a sunk field in the island like a select's: the chapter in view above the section in view, which opens the
// list of sections
const fieldStyle = css({
  display: 'none',
  [narrow]: { display: 'flex' },
  '@supports not selector(:popover-open)': { display: 'none' },
  // it takes only the room the island has left, so it never pushes the island onto a second row
  flex: '1 1 0',
  minWidth: 0,
  alignItems: 'center',
  gap: '0.5rem',
  height: '2.875rem',
  padding: '0 0.75rem',
  border: 0,
  borderRadius: 'var(--r-full, var(--pill-r))',
  cornerShape: 'var(--corner, squircle)',
  background: 'transparent',
  boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))',
  color: 'var(--on-raised)',
  font: 'inherit',
  textAlign: 'start',
  cursor: 'pointer',
  '& > span': { flex: 1, minWidth: 0, display: 'grid', lineHeight: 1.25 },
  '& small': { color: 'var(--on-raised-soft)', fontSize: '0.6875rem', fontWeight: 600 },
  '& strong': {
    overflow: 'hidden',
    fontSize: '0.8125rem',
    fontWeight: 600,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  '& svg': { flex: 'none', color: 'var(--on-raised-soft)' },
})

// The list of sections, above the island across the screen, each chapter's name over its sections
const menuStyle = css({
  inset: `auto ${islandInset} calc(var(--header-h) + 0.5rem)`,
  // a popover is as wide as its content unless told otherwise, so set its width from the insets
  width: 'auto',
  padding: '0.25rem 0.5rem 0.5rem',
  '& ol': { display: 'grid', gap: '0.125rem', margin: 0, padding: 0, listStyle: 'none' },
  '& li > span': {
    display: 'block',
    padding: '0.625rem 1rem 0.25rem',
    color: 'var(--on-raised-soft)',
    fontSize: '0.75rem',
    fontWeight: 700,
  },
  '& a': { minHeight: '2.5rem', paddingInline: '1rem', fontSize: '0.9375rem' },
})

// The home page's chapters in the header, and on a phone the list of its sections. Both follow the page: the section in
// view is the last one whose top has passed a line a third of the way down the screen, or, at the end of the page, the
// last one on screen, as the list of releases on What's new does. Above the first section, in the hero, none is. Without
// JavaScript the links still lead to each chapter and section, and the field reads On this page.
export const ChapterNav = clientEntry(import.meta.url, function ChapterNav(handle: Handle<ChapterNavProps>) {
  let current: string | undefined

  handle.queueTask(() => {
    let signal = handle.signal
    if (signal.aborted) return
    let targets = handle.props.chapters.flatMap((chapter) =>
      chapter.sections.flatMap((section) => {
        let element = document.getElementById(section.id)
        return element ? [{ id: section.id, element }] : []
      }),
    )
    let mark = () => {
      let line = innerHeight / 3
      let atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      let pick: string | undefined
      for (let each of targets) {
        let top = each.element.getBoundingClientRect().top
        if (top <= line || (atEnd && top < innerHeight)) pick = each.id
      }
      if (pick === current) return
      current = pick
      handle.update()
    }
    let queued = false
    let onScroll = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(() => {
        queued = false
        mark()
      })
    }
    addEventListener('scroll', onScroll, { passive: true, signal })
    addEventListener('resize', onScroll, { passive: true, signal })
    mark()
  })

  return () => {
    let { label, onThisPage, jump, chapters } = handle.props
    let chapter = chapters.find((each) => each.sections.some((section) => section.id === current))
    let section = chapter?.sections.find((each) => each.id === current)

    return (
      <div mix={css({ display: 'contents' })}>
        <nav aria-label={label} mix={chaptersStyle}>
          <ul>
            {chapters.map((each) => (
              <li key={each.id}>
                <a href={`#${each.sections[0]?.id ?? ''}`} aria-current={each === chapter ? 'location' : undefined}>
                  {each.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          popovertarget={menuId}
          mix={fieldStyle}
        >
          <span>
            <small>{chapter?.name ?? onThisPage}</small>
            <strong>{section?.title ?? jump}</strong>
          </span>
          <svg
            viewBox="0 0 12 16"
            width={12}
            height={16}
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 6l3-3 3 3M3 10l3 3 3-3" />
          </svg>
        </button>
        <div
          id={menuId}
          popover
          mix={[
            popupStyle,
            menuStyle,
            on('click', (event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
              if (event.target instanceof Element && event.target.closest('a')) closePopup(event.currentTarget)
            }),
            on('toggle', (event) => {
              if (!(event instanceof ToggleEvent) || event.newState !== 'open') return
              let row = event.currentTarget.querySelector('a[aria-current]')
              if (row instanceof HTMLElement) row.scrollIntoView({ block: 'nearest' })
            }),
            ref((menu, signal) => {
              let wide = matchMedia('(width > 52rem)')
              wide.addEventListener('change', () => wide.matches && closePopup(menu), { signal })
            }),
          ]}
        >
          <nav aria-label={onThisPage}>
            <ol>
              {chapters.map((each) => (
                <li key={each.id}>
                  <span>{each.name}</span>
                  <ol>
                    {each.sections.map((item) => (
                      <li key={item.id}>
                        <a href={`#${item.id}`} aria-current={item.id === current ? 'location' : undefined}>
                          {item.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>
    )
  }
})
