import { css, unsafeHTML } from 'remix/component'

import { sections } from '../actions/home/sections.tsx'
import { en } from '../content/en.tsx'
import { routes } from '../routes.ts'
import { ButtonLink } from './button-link.tsx'
import { GlassRipple, glassStyle, solidGlassStyle } from './glass.tsx'
import { Mark } from './mark.tsx'
import { cardScheme } from './mode-variant.ts'
import { SiteMenu } from './public/site-menu.tsx'
import { ThemePicker } from './public/theme-picker.tsx'
import { modes, themeStorageKey, themes } from './themes.ts'

// Keeps --header-h at the header's real height, so the place held for it, the scroll padding and its popovers follow it
// when large text wraps its links onto a second row. Without JavaScript they use --header-min.
const heightScript = unsafeHTML(
  `(()=>{let h=document.currentScript.previousElementSibling,r=document.documentElement;new ResizeObserver(()=>r.style.setProperty('--header-h',h.offsetHeight+'px')).observe(h)})()`,
)

export function SiteHeader() {
  return () => {
    let home = routes.home.href()
    let links = [
      ...sections.flatMap((section) => (section.nav ? [{ label: section.nav, href: `${home}#${section.id}` }] : [])),
      { label: en.header.github, href: 'https://github.com/chiangs/fenmyr' },
    ]
    let { theme } = en.header
    let groups = modes.map((mode) => ({
      mode,
      label: theme.modes[mode],
      choices: themes.filter((item) => item.mode === mode).map((item) => ({ id: item.id, name: theme.names[item.id] })),
    }))

    return (
      <>
        {/* Holds the fixed header's place at the top. The header is fixed, not sticky, because Firefox on Android moves
            fixed elements with its address bar as it hides and shows, and leaves a sticky one partly under it */}
        <div
          aria-hidden="true"
          mix={css({
            height: 'var(--header-h)',
            '@media (max-width: 52rem)': { display: 'none' },
            '@media print': { display: 'none' },
          })}
        />
        <header
          mix={css({
            position: 'fixed',
            insetInline: 0,
            top: 0,
            zIndex: 10,
            minHeight: 'var(--header-min)',
            paddingTop: 'var(--island-gap)',
            paddingInline: 'clamp(0.5rem, 3vw, 2rem)',
            pointerEvents: 'none',
            // printed once, at the top, not over every sheet
            '@media print': { position: 'static' },
            // on a phone the island floats at the bottom, where a thumb reaches it
            '@media (max-width: 52rem)': {
              top: 'auto',
              bottom: 0,
              paddingTop: 0,
              paddingBottom: 'var(--island-gap)',
            },
          })}
        >
          <GlassRipple />
          <div
            mix={[
              css({
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0, 1fr) auto',
                gridTemplateAreas: '"brand nav cta"',
                alignItems: 'center',
                gap: '0.75rem 1.5rem',
                maxWidth: '72rem',
                minHeight: 'calc(var(--header-min) - var(--island-gap))',
                marginInline: 'auto',
                padding: '0.375rem 0.625rem 0.375rem 1.25rem',
                borderRadius: '24px',
                cornerShape: 'squircle',
                boxShadow:
                  'var(--card-edge, 0 0 0 0 transparent), 0 8px 28px rgba(var(--sh), calc(.12 * var(--sh-k))), 0 0 0 1px rgba(var(--sh), calc(.05 * var(--sh-k)))',
                pointerEvents: 'auto',
                '@media (max-width: 52rem)': {
                  gridTemplateColumns: '1fr auto auto',
                  gridTemplateAreas: '"brand cta menu"',
                  gap: '0.5rem',
                  paddingInline: '0.875rem 0.375rem',
                },
                '@media (52rem < width <= 64rem)': { columnGap: '0.75rem' },
                '@media (width < 25rem)': {
                  gap: '0.375rem',
                  paddingLeft: '0.625rem',
                },
              }),
              cardScheme,
              glassStyle,
              solidGlassStyle,
            ]}
          >
            <a
              href={home}
              mix={css({
                gridArea: 'brand',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--card-white-ink)',
                fontSize: '1.375rem',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                textDecoration: 'none',
                '@media (width < 25rem)': {
                  gap: '0.375rem',
                  fontSize: '1.125rem',
                },
              })}
            >
              <Mark
                ground="card"
                size={css({
                  width: '2rem',
                  height: '2rem',
                  '@media (width < 25rem)': {
                    width: '1.75rem',
                    height: '1.75rem',
                  },
                })}
              />
              <span
                mix={css({
                  '@media (width < 22.5rem)': {
                    position: 'absolute',
                    width: '1px',
                    height: '1px',
                    overflow: 'hidden',
                    clipPath: 'inset(50%)',
                    whiteSpace: 'nowrap',
                  },
                })}
              >
                {en.header.brand}
              </span>
            </a>
            <nav
              aria-label={en.header.navLabel}
              mix={css({
                gridArea: 'nav',
                '@media (max-width: 52rem)': { display: 'none' },
              })}
            >
              <ul
                mix={css({
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '0.25rem',
                  margin: 0,
                  padding: 0,
                  listStyle: 'none',
                  '@media (width <= 64rem)': { gap: 0 },
                  '& a': {
                    display: 'block',
                    padding: '0.5rem 0.75rem',
                    borderRadius: 'var(--pill-r)',
                    cornerShape: 'squircle',
                    color: 'var(--card-white-ink)',
                    fontWeight: 600,
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                    '@media (width <= 64rem)': { paddingInline: '0.5rem' },
                  },
                  '@media (hover: hover)': {
                    '& a:hover': {
                      background: 'color-mix(in oklab, var(--card-white-ink) 7%, transparent)',
                      color: 'var(--card-white-ink)',
                    },
                  },
                })}
              >
                {links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
            <div
              mix={css({
                gridArea: 'cta',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                '@media (width < 25rem)': { gap: '0.375rem' },
              })}
            >
              <ButtonLink href={`${home}#install`}>{en.header.download}</ButtonLink>
              <ThemePicker label={theme.label} system={theme.system} groups={groups} storageKey={themeStorageKey} />
            </div>
            <div
              mix={css({
                gridArea: 'menu',
                '@media (width > 52rem)': { display: 'none' },
              })}
            >
              <SiteMenu label={en.header.menu} navLabel={en.header.navLabel} links={links} />
            </div>
          </div>
        </header>
        <script innerHTML={heightScript} />
      </>
    )
  }
}
