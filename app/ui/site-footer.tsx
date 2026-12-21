import { css } from 'remix/component'

import { en } from '../content/en.tsx'
import { releases } from '../content/releases.ts'
import { pages } from '../pages.ts'
import { routes } from '../routes.ts'
import { shortVersion } from './app-version.ts'
import { Mark } from './mark.tsx'
import { raisedHover, raisedPill } from './public/raised.ts'

export function SiteFooter() {
  // the newest release, which What's new shows first and npm run app-release keeps current
  let [newest] = releases
  let version = shortVersion(newest.version)
  return () => (
    <footer
      mix={css({
        marginTop: 'clamp(2rem, 6vw, 4rem)',
        borderTop: '1px solid var(--dot)',
        background: 'color-mix(in oklab, var(--board) 82%, transparent)',
        // room for the header's island, which floats at the bottom here, so the footer's band runs under it
        '@media (max-width: 52rem)': { paddingBottom: 'var(--header-h)' },
      })}
    >
      <div
        mix={css({
          display: 'grid',
          gap: '1rem',
          maxWidth: '72rem',
          marginInline: 'auto',
          padding: 'clamp(2rem, 5vw, 3rem) clamp(1rem, 4vw, 2rem)',
          color: 'var(--ink-soft)',
          fontSize: '0.9375rem',
        })}
      >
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
