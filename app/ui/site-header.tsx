import { css, unsafeHTML } from 'remix/component'
import type { Handle } from 'remix/component'

import type { PageId } from '../content/content.ts'
import { en } from '../content/en.tsx'
import { pages } from '../pages.ts'
import { routes } from '../routes.ts'
import { ButtonLink } from './button-link.tsx'
import { glassStyle } from './glass.tsx'
import { Mark } from './mark.tsx'
import { cardScheme } from './mode-variant.ts'
import { raisedEdge, raisedHover, raisedPill } from './public/raised.ts'
import { ChapterNav } from './public/chapter-nav.tsx'
import type { ChapterNavProps } from './public/chapter-nav.tsx'
import { PageSwitcher } from './public/page-switcher.tsx'
import { SiteMenu } from './public/site-menu.tsx'
import { ThemePicker } from './public/theme-picker.tsx'
import { modes, systemThemes, themeStorageKey, themes } from './themes.ts'

// Keeps --header-h at the header's real height, so the place held for it, the scroll padding and its popovers follow it
// when large text wraps the island onto a second row. Without JavaScript they use --header-min.
// An in-place navigation can swap the header for the new page's without running this script again, and the observer then
// reports the old one, gone and 0px tall, so it moves on to the new one.
const heightScript = unsafeHTML(
  `(()=>{let h=document.currentScript.previousElementSibling,r=document.documentElement,o=new ResizeObserver(()=>{if(!h.isConnected){let n=document.querySelector('[data-site-header]');if(!n)return;o.disconnect();h=n;o.observe(h)}r.style.setProperty('--header-h',h.offsetHeight+'px')});o.observe(h)})()`,
)

const github = 'https://github.com/chiangs/fenmyr'
const sponsor = 'https://github.com/sponsors/chiangs'
const wide = '@media (width > 52rem)'
const narrow = '@media (max-width: 52rem)'

// The island rests on the page as the app's widgets rest in its window: the board's colour with the panel's shade and no
// light. Clear and Lantern draw it as glass instead, in glass.tsx.
const islandStyle = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '0.5rem 1rem',
  maxWidth: '72rem',
  minHeight: 'calc(var(--header-min) - var(--island-gap))',
  marginInline: 'auto',
  padding: '0.375rem 0.5rem 0.375rem 1.125rem',
  borderRadius: 'var(--panel-r, 24px)',
  cornerShape: 'var(--corner, squircle)',
  background: 'var(--raised-face, var(--raised-fill))',
  color: 'var(--on-raised)',
  boxShadow:
    'var(--rest-shadow, var(--card-edge, 0 0 0 0 transparent), 0 8px 28px rgba(var(--sh), calc(.12 * var(--sh-k))), 0 0 0 1px rgba(var(--sh), calc(.05 * var(--sh-k))))',
  pointerEvents: 'auto',
  ...raisedEdge,
  [narrow]: { justifyContent: 'space-between', columnGap: '0.5rem', padding: '0.5rem' },
})

const quietLink = css({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '2.75rem',
  paddingInline: '1rem',
  borderRadius: 'var(--r-full, var(--pill-r))',
  cornerShape: 'var(--corner, squircle)',
  color: 'var(--on-raised-soft)',
  fontSize: '0.9375rem',
  fontWeight: 600,
  textDecoration: 'none',
  '@media (hover: hover)': { '&:hover': { background: raisedHover, color: 'var(--on-raised)' } },
})

// On a phone the page menu's button shows where you are: the logo, the page's name and a chevron that turns as the menu
// opens above it
const menuButtonStyle = css({
  ...raisedPill,
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.625rem',
  minWidth: 0,
  height: '3rem',
  padding: '0 1rem 0 0.375rem',
  border: 0,
  font: 'inherit',
  fontWeight: 700,
  cursor: 'pointer',
  '& > span': { minWidth: 0, maxWidth: '7rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& svg': { flex: 'none' },
  // while the visitor scrolls down the home page, the button is the logo alone, and the section's name takes its room
  [narrow]: {
    ':root[data-scrolled] &': { gap: 0, paddingInlineEnd: '0.375rem' },
    ':root[data-scrolled] & > span': { maxWidth: 0, opacity: 0 },
    ':root[data-scrolled] & > svg': { display: 'none' },
  },
  '@media (prefers-reduced-motion: no-preference)': {
    transition: 'gap 320ms var(--seg-ease-size), padding 320ms var(--seg-ease-size)',
    '& > span': { transition: 'max-width 320ms var(--seg-ease-size), opacity 180ms' },
  },
  ':root:has(#site-menu:popover-open) & svg': { rotate: '180deg' },
  '@media (hover: hover)': { '&:hover': { background: raisedHover } },
  [wide]: { display: 'none' },
  '@supports not selector(:popover-open)': { display: 'none' },
})

const markSize = css({ width: '2.25rem', height: '2.25rem' })

// A page with chapters, the home page, passes them, and the header shows them after the pages
export function SiteHeader(handle: Handle<{ page?: PageId; chapters?: ChapterNavProps['chapters'] }>) {
  return () => {
    let home = routes.home.href()
    let current = pages.find((page) => page.id === handle.props.page)
    let { theme } = en.header
    let groups = modes.map((mode) => ({
      mode,
      label: theme.modes[mode],
      choices: themes.filter((item) => item.mode === mode).map((item) => ({ id: item.id, name: theme.names[item.id] })),
    }))
    let here = current?.label ?? en.header.brand

    return (
      <>
        {/* Holds the fixed header's place at the top. The header is fixed, not sticky, because Firefox on Android moves
            fixed elements with its address bar as it hides and shows, and leaves a sticky one partly under it */}
        <div
          aria-hidden="true"
          mix={css({
            height: 'var(--header-h)',
            [narrow]: { display: 'none' },
            '@media print': { display: 'none' },
          })}
        />
        <header
          data-site-header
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
            [narrow]: {
              top: 'auto',
              bottom: 0,
              paddingTop: 0,
              paddingBottom: 'var(--island-gap)',
            },
          })}
        >
          <div mix={[islandStyle, cardScheme, glassStyle]}>
            <a
              href={home}
              mix={css({
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginRight: '0.5rem',
                color: 'var(--on-raised)',
                fontSize: '1.375rem',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                textDecoration: 'none',
                [narrow]: { display: 'none' },
              })}
            >
              <Mark ground="card" size={css({ width: '2rem', height: '2rem' })} />
              {en.header.brand}
            </a>
            <PageSwitcher
              label={en.header.navLabel}
              pages={pages.map((page) => ({ href: page.href, label: page.label, current: page === current }))}
            />
            <button
              type="button"
              popovertarget="site-menu"
              aria-label={`${here}, ${en.header.menu}`}
              mix={menuButtonStyle}
            >
              <Mark ground="card" size={markSize} />
              <span>{here}</span>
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
                <path d="M6 15l6-6 6 6" />
              </svg>
            </button>
            <SiteMenu
              navLabel={en.header.navLabel}
              pages={pages.map((page) => ({ href: page.href, label: page.label, current: page === current }))}
              links={[
                { href: github, label: en.header.github },
                { href: sponsor, label: en.header.sponsor },
              ]}
            />
            {handle.props.chapters && (
              <ChapterNav
                label={en.chapters.label}
                onThisPage={en.chapters.onThisPage}
                jump={en.chapters.jump}
                close={en.chapters.close}
                chapters={handle.props.chapters}
              />
            )}
            <div
              mix={css({
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginLeft: 'auto',
                [narrow]: { marginLeft: 0 },
              })}
            >
              <a href={github} mix={[quietLink, css({ [narrow]: { display: 'none' } })]}>
                {en.header.github}
              </a>
              <ThemePicker
                label={theme.label}
                system={theme.system}
                groups={groups}
                storageKey={themeStorageKey}
                systemThemes={systemThemes}
              />
              {/* no Download on a phone, which Fenmyr doesn't run on */}
              <span mix={css({ display: 'contents', [narrow]: { display: 'none' } })}>
                <ButtonLink href={`${home}#install`}>{en.header.download}</ButtonLink>
              </span>
            </div>
          </div>
        </header>
        <script innerHTML={heightScript} />
      </>
    )
  }
}
