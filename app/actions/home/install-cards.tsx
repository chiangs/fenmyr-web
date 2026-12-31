import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import { en } from '../../content/en.tsx'
import { ButtonLink } from '../../ui/button-link.tsx'
import { cardStyle } from '../../ui/public/card.ts'
import { raisedPill } from '../../ui/public/raised.ts'
import { cardRise } from '../../ui/public/rise.ts'
import { InstallFold } from './public/install-fold.tsx'

const { appImage, commands, fromCode, linux, needs, windows } = en.sections.install

const repository = 'https://github.com/chiangs/fenmyr.git'

const installCard = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  alignContent: 'start',
  gap: '1rem',
  padding: '1.5rem',
  '& h3': { fontSize: '1.375rem' },
  '& p': { color: 'var(--on-raised-soft)' },
  '& p a': { color: 'var(--on-raised-link)' },
})

// the commands to run, in a well sunk into the card; a solid theme keeps the tinted box
function Commands(handle: Handle<{ lines: string[] }>) {
  return () => (
    <pre
      mix={css({
        margin: 0,
        padding: '1rem 1.125rem',
        overflowX: 'auto',
        borderRadius: 'var(--row-r, var(--pill-r))',
        cornerShape: 'var(--corner, squircle)',
        background: 'var(--raised-fill, color-mix(in oklab, var(--card-white-ink) 7%, var(--card-white)))',
        boxShadow: 'var(--inset-shadow, 0 0 0 0 transparent)',
        color: 'var(--on-raised)',
        lineHeight: 1.7,
      })}
    >
      <code>{handle.props.lines.join('\n')}</code>
    </pre>
  )
}

// The ways to install Fenmyr: from the code on Linux or Mac, and on Windows, side by side where both commands fit, then
// the AppImage under them
function InstallCards() {
  return () => (
    <div
      mix={css({
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 26rem), 1fr))',
        gap: '1.75rem',
      })}
    >
      <div data-card data-rmx-preserve-attrs="data-sunk style" mix={[cardStyle, cardRise, installCard]}>
        <h3>{fromCode.title}</h3>
        <p>{fromCode.note}</p>
        <Commands lines={[`git clone ${repository}`, 'cd fenmyr', './install.sh']} />
        <p>{fromCode.result}</p>
        <p>{fromCode.updates}</p>
      </div>
      <div data-card data-rmx-preserve-attrs="data-sunk style" mix={[cardStyle, cardRise, installCard]}>
        <h3>{windows.title}</h3>
        <p>{windows.note}</p>
        <Commands lines={['cd ~', `git clone ${repository}`, 'cd fenmyr', '.\\install.cmd']} />
        <p>{windows.git}</p>
        <Commands lines={['winget install --id Git.Git -e --scope user']} />
        <p>{windows.result}</p>
        <p>{windows.updates}</p>
      </div>
      <div data-card data-rmx-preserve-attrs="data-sunk style" mix={[cardStyle, cardRise, installCard, css({ gridColumn: '1 / -1' })]}>
        <h3>{appImage.title}</h3>
        <p>{appImage.note}</p>
        <div mix={css({ '@media (max-width: 52rem)': { display: 'none' } })}>
          <ButtonLink href="https://github.com/chiangs/fenmyr/releases" quiet>{appImage.button}</ButtonLink>
        </div>
      </div>
    </div>
  )
}

const foldStyle = css({
  '& > summary': { display: 'none' },
  '& > div': { display: 'grid', gap: '1.75rem' },
  '@media (max-width: 52rem)': {
    '& > summary': {
      ...raisedPill,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem',
      minHeight: '3.25rem',
      paddingInline: '1.25rem',
      fontWeight: 600,
      listStyle: 'none',
      cursor: 'pointer',
    },
    '& > summary::-webkit-details-marker': { display: 'none' },
    '&[open] > summary': { marginBottom: '1.75rem' },
    '&[open] > summary svg': { rotate: '180deg' },
  },
  '@media (prefers-reduced-motion: no-preference)': { '& > summary svg': { transition: 'rotate 200ms ease-out' } },
})

const quietText = css({ maxWidth: '44rem', color: 'var(--ink-soft)' })

// What Fenmyr needs and the ways to install it, folded away on a phone behind a row that opens them
export function InstallCommands() {
  return () => (
    <>
      <details open mix={foldStyle}>
        <summary>
          {commands}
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
        <div>
          <p mix={quietText}>{needs}</p>
          <p mix={quietText}>{linux}</p>
          <InstallCards />
        </div>
      </details>
      <InstallFold />
    </>
  )
}
