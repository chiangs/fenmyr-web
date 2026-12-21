import { clientEntry, css, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { glide, glideStyle } from './glide.ts'
import { raisedHover } from './raised.ts'

export interface PageSwitcherProps {
  label: string
  pages: { href: string; label: string; current: boolean }[]
}

// The app's segmented control: a sunk pill track, with the current page marked by a raised pill, its name in the accent.
// The header stays on the page through an in-place navigation, and so does this, so when the new page renders with a new
// current page the pill glides there from the page left behind. Until it has placed its pill, the current page draws its
// own, as glide.ts says.
const switcherStyle = css({
  '@media (max-width: 52rem)': { display: 'none' },
  '& ul': {
    display: 'flex',
    margin: 0,
    padding: '3px',
    listStyle: 'none',
    borderRadius: 'var(--r-full, var(--pill-r))',
    cornerShape: 'var(--corner, squircle)',
    boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))',
  },
  '& a': {
    display: 'flex',
    alignItems: 'center',
    minHeight: '2.75rem',
    paddingInline: '1rem',
    borderRadius: 'var(--r-full, calc(var(--pill-r) - 3px))',
    cornerShape: 'var(--corner, squircle)',
    color: 'var(--on-raised-soft)',
    fontSize: '0.9375rem',
    fontWeight: 600,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
  },
  '@media (hover: hover)': {
    '& a:not([aria-current="page"]):hover': { background: raisedHover, color: 'var(--on-raised)' },
  },
  '@media (prefers-reduced-motion: no-preference)': { '& a': { transition: 'color 200ms' } },
  '& a[aria-current="page"]': {
    background: 'var(--raised-fill, var(--card-white))',
    boxShadow: 'var(--raised-shadow-sm, inset 0 0 0 1.5px var(--border))',
    color: 'var(--on-raised-link)',
    fontWeight: 700,
  },
  '& ul[data-glide] a[aria-current="page"]': { background: 'none', boxShadow: 'none' },
})

const trackGlide = glideStyle('& a', 'var(--raised-fill, var(--card-white))')

export const PageSwitcher = clientEntry(import.meta.url, function PageSwitcher(handle: Handle<PageSwitcherProps>) {
  let track: HTMLElement | undefined

  return () => {
    let { label, pages } = handle.props
    handle.queueTask(() => {
      if (track) glide(track, track.querySelector<HTMLElement>('a[aria-current="page"]'))
    })

    return (
      <nav aria-label={label} data-pages mix={switcherStyle}>
        <ul mix={[trackGlide, ref((node) => (track = node))]}>
          {pages.map((page) => (
            <li key={page.href}>
              <a href={page.href} aria-current={page.current ? 'page' : undefined}>
                {page.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    )
  }
})
