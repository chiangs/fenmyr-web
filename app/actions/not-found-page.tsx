import { css } from 'remix/component'

import { en } from '../content/en.tsx'
import { routes } from '../routes.ts'
import { ButtonLink } from '../ui/button-link.tsx'
import { noteStyle } from '../ui/note.ts'
import { Myra } from '../ui/public/myra.tsx'
import { SiteFooter } from '../ui/site-footer.tsx'
import { SiteHeader } from '../ui/site-header.tsx'
import { Document } from './document.tsx'

// The page is a note left on the board, raised off it as the app's notes are and tilted as one dropped by hand. Myra
// sits on its top corner with her magnifying glass, still searching, and says so in her bubble. The note itself speaks
// in the neutral voice.
// the note's place on the page: tilted, with room at the top for Myra
const placeStyle = css({
  display: 'grid',
  justifyItems: 'center',
  gap: '1rem',
  padding: 'clamp(2.25rem, 6vw, 3rem) clamp(1.25rem, 5vw, 2.5rem) clamp(1.75rem, 5vw, 2.25rem)',
  background: 'var(--card-sky)',
  fontSize: '1.0625rem',
  rotate: '-2deg',
  textAlign: 'center',
})

const perchStyle = css({
  position: 'absolute',
  insetBlockEnd: 'calc(100% - 1.25rem)',
  insetInline: 'clamp(0.5rem, 4vw, 1.75rem)',
  zIndex: 1,
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'flex-start',
  gap: '0.25rem',
})

const bubbleStyle = css({
  margin: 0,
  marginTop: '0.5rem',
  padding: '0.625rem 0.875rem',
  borderRadius: '20px',
  borderEndEndRadius: '6px',
  cornerShape: 'var(--corner, squircle)',
  background: 'var(--card-butter)',
  color: 'var(--card-butter-ink)',
  fontFamily: 'var(--hand)',
  fontSize: '1.0625rem',
  lineHeight: 1.35,
  // on a narrow screen the bubble wraps beside her rather than running off the page
  minWidth: 0,
  textWrap: 'balance',
  boxShadow: 'var(--float-shadow, 0 8px 24px rgba(var(--sh), calc(.2 * var(--sh-k))))',
})

export function NotFoundPage() {
  return () => (
    <Document title={en.notFound.title}>
      <SiteHeader />
      <main
        mix={css({
          display: 'grid',
          justifyItems: 'center',
          maxWidth: '40rem',
          marginInline: 'auto',
          padding: 'clamp(9rem, 20vw, 12rem) clamp(1rem, 4vw, 2rem) clamp(4rem, 10vw, 7rem)',
        })}
      >
        {/* Myra sits beside the note, not in it, so its tilt leaves her pixels square, and after it, so the heading and the
            way home come first to a screen reader and the keyboard */}
        <div mix={css({ position: 'relative', width: 'min(100%, 30rem)' })}>
          <div mix={[noteStyle, placeStyle]}>
            <h1 mix={css({ margin: 0, fontSize: 'clamp(2rem, 7vw, 3rem)', lineHeight: 1.1 })}>{en.notFound.heading}</h1>
            <p mix={css({ margin: 0 })}>{en.notFound.body}</p>
            <ButtonLink href={routes.home.href()}>{en.notFound.home}</ButtonLink>
          </div>
          <div mix={perchStyle}>
            <p mix={bubbleStyle}>{en.notFound.bubble}</p>
            <Myra pose="search" label={en.notFound.myraAlt} size="6.375rem" greet press={en.notFound.hop} />
          </div>
        </div>
      </main>
      <SiteFooter />
    </Document>
  )
}
