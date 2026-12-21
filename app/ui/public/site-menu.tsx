import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { closePopup, islandInset, popupStyle } from './popup.ts'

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
// then the links that leave the site, flat
const menuStyle = css({
  gap: '0.625rem',
  inset: `auto auto calc(var(--header-h) + 0.5rem) ${islandInset}`,
  width: `min(19rem, calc(100% - 2 * ${islandInset}))`,
  padding: '0.875rem',
  '& ul': { display: 'grid', gap: '0.25rem', margin: 0, padding: 0, listStyle: 'none' },
  '& nav ul': {
    padding: 'var(--well-pad, 0)',
    borderRadius: 'var(--well-r, 0)',
    cornerShape: 'var(--corner, squircle)',
    boxShadow: 'var(--inset-shadow, 0 0 0 0 transparent)',
  },
  '& a': { minHeight: '3rem', paddingInline: '1rem', fontSize: '1.0625rem' },
  '& nav + ul': { display: 'flex', flexWrap: 'wrap' },
  '& nav + ul a': { minHeight: '2.75rem', borderRadius: 'var(--r-full, var(--pill-r))', fontSize: '0.9375rem' },
})

// The button that opens it is in the header, since it shows the logo, which only the server draws
export const SiteMenu = clientEntry(import.meta.url, function SiteMenu(handle: Handle<SiteMenuProps>) {
  return () => {
    let { navLabel, pages, links } = handle.props

    return (
      <div
        id="site-menu"
        popover
        mix={[
          popupStyle,
          menuStyle,
          on('click', (event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            if (event.target instanceof Element && event.target.closest('a')) closePopup(event.currentTarget)
          }),
          ref((menu, signal) => {
            let wide = matchMedia('(width > 52rem)')
            wide.addEventListener('change', () => wide.matches && closePopup(menu), { signal })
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
