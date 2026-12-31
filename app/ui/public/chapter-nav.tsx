import { clientEntry, css } from 'remix/component'
import type { Handle } from 'remix/component'

import { ChapterField } from './chapter-field.tsx'
import { ChapterSheet } from './chapter-sheet.tsx'
import type { ChapterList } from './chapter-sheet.tsx'
import { followScroll, pageTop } from './scroll.ts'

export interface ChapterNavProps {
  label: string
  onThisPage: string
  jump: string
  close: string
  chapters: ChapterList[]
}

// the width at which the chapters fit beside the page switcher, GitHub, the theme button and Download on one row
const roomy = '@media (width > 70rem)'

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

// The home page's chapters in the header, and on a phone the list of its sections. Both follow the page: the section in
// view is the last one whose top has passed a line a third of the way down the screen, or, at the end of the page, the
// last one on screen, as the list of releases on What's new does. Above the first section, in the hero, none is. Without
// JavaScript the links still lead to each chapter and section, and the field reads On this page.
export const ChapterNav = clientEntry(import.meta.url, function ChapterNav(handle: Handle<ChapterNavProps>) {
  let current: string | undefined
  let ids = handle.props.chapters.flatMap((chapter) => chapter.sections.map((section) => section.id))

  handle.queueTask(() => {
    if (handle.signal.aborted) return
    let root = document.documentElement
    let tops: { id: string; top: number }[] = []
    let end = 0
    let last = scrollY
    let measure = () => {
      tops = ids.flatMap((id) => {
        let element = document.getElementById(id)
        return element ? [{ id, top: pageTop(element) }] : []
      })
      end = root.scrollHeight - innerHeight
    }
    let draw = (y: number) => {
      // the island gives the section its room while the visitor reads on, and takes it back as they scroll up
      if (Math.abs(y - last) > 6) {
        root.toggleAttribute('data-scrolled', y > last && y > 120)
        last = y
      }
      let line = y + (y >= end - 4 ? innerHeight : innerHeight / 3)
      let pick = tops.findLast(({ top }) => top <= line)?.id
      if (pick === current) return
      current = pick
      handle.update()
    }
    followScroll(handle.signal, measure, draw)
    handle.signal.addEventListener('abort', () => root.removeAttribute('data-scrolled'))
  })

  let asked = { at: -1, until: 0 }
  let go = (way: 1 | -1) => {
    // a second swipe while the first still scrolls goes on from where that one leads
    let from = performance.now() < asked.until ? asked.at : current ? ids.indexOf(current) : -1
    let at = Math.max(-1, Math.min(ids.length - 1, from + way))
    asked = { at, until: performance.now() + 1000 }
    let next = ids[at]
    if (next) document.getElementById(next)?.scrollIntoView()
    else scrollTo({ top: 0 })
  }

  return () => {
    let { label, onThisPage, jump, close, chapters } = handle.props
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
        <ChapterField chapter={chapter?.name ?? onThisPage} section={section?.title ?? jump} go={go} />
        <ChapterSheet label={onThisPage} close={close} chapters={chapters} current={current} />
      </div>
    )
  }
})
