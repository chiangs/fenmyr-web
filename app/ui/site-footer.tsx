import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

import { en } from '../content/en.tsx'
import { releases } from '../content/releases.ts'
import { pages } from '../pages.ts'
import { routes } from '../routes.ts'
import { shortVersion } from './app-version.ts'
import { Mark } from './mark.tsx'
import { raisedHover, raisedPill } from './public/raised.ts'
import { Wordmark } from './public/wordmark.tsx'

// The end of every page: Fenmyr's name pressed into the board, then the links. A page can put something of its own above
// the name, as the home page does with its map, and the footer then fills the screen.
export function SiteFooter(handle: Handle<{ children?: RemixNode }>) {
  // the newest release, which What's new shows first and npm run app-release keeps current
  let [newest] = releases
  let version = shortVersion(newest.version)
  return () => (
    <footer
      data-full={handle.props.children ? '' : undefined}
      mix={css({
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: 'clamp(0.75rem, 2.5svh, 1.75rem)',
        inlineSize: '100%',
        maxWidth: '72rem',
        marginInline: 'auto',
        padding: 'clamp(1.5rem, 4vw, 2.5rem) clamp(1rem, 4vw, 2rem) 1.75rem',
        // what it shows stays out from behind the section above, however large it starts
        '&[data-full]': { overflowY: 'clip', minHeight: '100svh', paddingTop: 'calc(var(--header-h) + 1.5rem)' },
        // room for the header's island, which floats at the bottom here
        '@media (max-width: 52rem)': {
          paddingBottom: 'calc(var(--header-h) + 1rem)',
          '&[data-full]': { paddingTop: '1.5rem' },
        },
      })}
    >
      {handle.props.children}
      <Wordmark myraAlt={en.footer.myraAlt} hop={en.footer.hop} />
      <div mix={css({ display: 'grid', gap: '0.5rem', color: 'var(--ink-soft)', fontSize: '0.9375rem' })}>
        <div
          mix={css({
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem 2rem',
          })}
        >
          <span
            mix={css({
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--ink)',
              fontSize: '1.125rem',
              fontWeight: 800,
              letterSpacing: '-0.03em',
            })}
          >
            <Mark size={css({ width: '1.75rem', height: '1.75rem' })} />
            {en.footer.brand}
            {/* the app's version, as What's new's Latest pill, leading to that release's notes */}
            <a
              href={`${routes.whatsNew.href()}#${newest.id}`}
              aria-label={`${en.footer.version} ${version}`}
              mix={css({
                ...raisedPill,
                marginLeft: '0.25rem',
                padding: '0.125rem 0.75rem',
                color: 'var(--on-raised-link)',
                fontSize: '0.8125rem',
                fontWeight: 800,
                letterSpacing: 'normal',
                textDecoration: 'none',
                '@media (hover: hover)': { '&:hover': { background: raisedHover } },
              })}
            >
              {version}
            </a>
          </span>
          <nav aria-label={en.footer.navLabel}>
            <ul
              mix={css({
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.25rem 1.5rem',
                margin: 0,
                padding: 0,
                listStyle: 'none',
                '& a': { color: 'var(--ink)', fontWeight: 600 },
              })}
            >
              {pages.map((page) => (
                <li key={page.id}>
                  <a href={page.href}>{page.label}</a>
                </li>
              ))}
              <li>
                <a href="https://github.com/chiangs/fenmyr">{en.footer.github}</a>
              </li>
              <li>
                <a href="https://github.com/sponsors/chiangs">{en.footer.sponsor}</a>
              </li>
              <li>
                <a href="https://code-map.fenmyr.com/">{en.footer.codeMap}</a>
              </li>
              <li>
                <a href={routes.licences.href()}>{en.footer.licence}</a>
              </li>
            </ul>
          </nav>
        </div>
        <p
          mix={css({
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.25rem 1rem',
            '& a': { color: 'var(--ink)', fontWeight: 600 },
          })}
        >
          <span>{en.footer.madeBy}</span>
          {/* the maker's own pages, kept together so they wrap as a pair */}
          <span mix={css({ display: 'inline-flex', gap: '1rem' })}>
            <a href="https://www.chiang.ink">{en.footer.site}</a>
            <a href="https://www.linkedin.com/in/chiangs">{en.footer.linkedIn}</a>
          </span>
        </p>
      </div>
    </footer>
  )
}
