import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { raisedEdge, raisedHover } from './raised.ts'

export interface SiteMenuLink {
  label: string
  href: string
}

export interface SiteMenuProps {
  navLabel: string
  pages: (SiteMenuLink & { current: boolean })[]
  links: SiteMenuLink[]
}

// The page menu, which the header's button opens on a phone: a popup above the island, with the pages as rows in a well,
// the current one a raised row with its name in the accent, then the links that leave the site, flat. Clear and Lantern
// draw it as the white card it falls back to.
const menuStyle = css({
  display: 'none',
  '&:popover-open': { display: 'grid' },
  gap: '0.625rem',
  position: 'fixed',
  inset: 'auto auto calc(var(--header-h) + 0.5rem) clamp(0.5rem, 3vw, 2rem)',
  width: 'min(19rem, calc(100% - 2 * clamp(0.5rem, 3vw, 2rem)))',
  maxHeight: 'calc(100dvh - var(--header-h) - 1rem)',
  overflow: 'auto',
  margin: 0,
  padding: '0.875rem',
  border: 0,
  borderRadius: 'var(--panel-r, 24px)',
  cornerShape: 'var(--corner, squircle)',
  background: 'var(--float-fill, var(--card-white))',
  color: 'var(--on-raised)',
  boxShadow:
    'var(--float-shadow, var(--card-edge, 0 0 0 0 transparent), 0 18px 40px rgba(var(--sh), calc(.16 * var(--sh-k))), 0 0 0 1px rgba(var(--sh), calc(.05 * var(--sh-k))))',
  ...raisedEdge,
  '& ul': { display: 'grid', gap: '0.25rem', margin: 0, padding: 0, listStyle: 'none' },
  '& nav ul': {
    padding: 'var(--well-pad, 0)',
    borderRadius: 'var(--well-r, 0)',
    cornerShape: 'var(--corner, squircle)',
    boxShadow: 'var(--inset-shadow, 0 0 0 0 transparent)',
  },
  '& a': {
    display: 'flex',
    alignItems: 'center',
    minHeight: '3rem',
    paddingInline: '1rem',
    borderRadius: 'var(--row-r, var(--pill-r))',
    cornerShape: 'var(--corner, squircle)',
    color: 'var(--on-raised-soft)',
    fontSize: '1.0625rem',
    fontWeight: 600,
    textDecoration: 'none',
  },
  '& nav + ul': { display: 'flex', flexWrap: 'wrap' },
  '& nav + ul a': { minHeight: '2.75rem', borderRadius: 'var(--r-full, var(--pill-r))', fontSize: '0.9375rem' },
  '@media (hover: hover)': { '& a:hover': { background: raisedHover, color: 'var(--on-raised)' } },
  '& a[aria-current="page"]': {
    background: 'var(--float-fill, color-mix(in oklab, var(--card-white-ink) 7%, transparent))',
    boxShadow: 'var(--raised-shadow-sm, 0 0 0 0 transparent)',
    color: 'var(--on-raised-link)',
    fontWeight: 700,
  },
  '@media (prefers-reduced-motion: no-preference)': {
    '&:popover-open': {
      transition: 'opacity 180ms ease-out, translate 180ms ease-out',
      '@starting-style': { opacity: 0, translate: '0 0.5rem' },
    },
  },
})

function close(menu: HTMLElement) {
  if (typeof menu.hidePopover === 'function' && menu.matches(':popover-open')) menu.hidePopover()
}

// The button that opens it is in the header, since it shows the logo, which only the server draws
export const SiteMenu = clientEntry(import.meta.url, function SiteMenu(handle: Handle<SiteMenuProps>) {
  return () => {
    let { navLabel, pages, links } = handle.props

    return (
      <div
        id="site-menu"
        popover
        mix={[
          menuStyle,
          on('click', (event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            if (event.target instanceof Element && event.target.closest('a')) close(event.currentTarget)
          }),
          ref((menu, signal) => {
            let wide = matchMedia('(width > 52rem)')
            wide.addEventListener('change', () => wide.matches && close(menu), { signal })
          }),
        ]}
      >
        <nav aria-label={navLabel}>
          <ul>
            {pages.map((page) => (
              <li key={page.href}>
                <a href={page.href} aria-current={page.current ? 'page' : undefined}>
                  {page.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      </div>
    )
  }
})
