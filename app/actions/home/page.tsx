import { Fragment, css } from 'remix/component'

import { ButtonLink } from '../../ui/button-link.tsx'
import { Screenshot } from '../../ui/screenshot.tsx'
import { en } from '../../content/en.tsx'
import { routes } from '../../routes.ts'
import { Section } from '../../ui/section.tsx'
import { SiteFooter } from '../../ui/site-footer.tsx'
import { SiteHeader } from '../../ui/site-header.tsx'
import { Myra } from '../../ui/public/myra.tsx'
import { CardRise } from '../../ui/public/card-rise.tsx'
import { TileMotion } from '../../ui/public/tile-motion.tsx'
import { Document } from '../document.tsx'
import { FooterMap } from './footer-map.tsx'
import { OnPhone } from './on-phone.tsx'
import { Wire } from './public/wire.tsx'
import { chapters } from './sections.tsx'
import type { HomeSection } from './sections.tsx'
import { StructuredData } from './structured-data.tsx'
import { Board, Trip, arriveStyle, leaveStyle, shrinkStyle } from './travel.tsx'

const hero = 'board'

// A chapter's first section arrives and its last leaves. The page's first has nothing to arrive from, and its last shrinks
// into the footer's map.
function travelOf(index: number, section: HomeSection) {
  let run = chapters[index]?.sections ?? []
  if (section === run.at(-1)) return index === chapters.length - 1 ? shrinkStyle : leaveStyle
  return section === run[0] && index > 0 ? arriveStyle : undefined
}

export function HomePage() {
  return () => (
    <Document hero={hero} path={routes.home.href()} head={<StructuredData />}>
      <Board />
      <SiteHeader
        page="home"
        chapters={chapters.map((chapter) => ({
          id: chapter.id,
          name: en.chapters.names[chapter.id],
          sections: chapter.sections.map((section) => ({ id: section.id, title: section.title })),
        }))}
      />
      <main
        mix={css({
          // over the board, with the wire between them
          position: 'relative',
          zIndex: 1,
          maxWidth: '72rem',
          marginInline: 'auto',
          paddingInline: 'clamp(1rem, 4vw, 2rem)',
        })}
      >
        <Wire from="hero" to="install-title" />
        <section
          id="hero"
          aria-labelledby="hero-title"
          mix={css({ display: 'grid', gap: 'clamp(2rem, 5vw, 3rem)', paddingBlock: 'clamp(2rem, 7vw, 5rem) 1rem' })}
        >
          <div
            mix={css({
              display: 'grid',
              justifyItems: 'center',
              gap: '1.25rem',
              maxWidth: '48rem',
              marginInline: 'auto',
              textAlign: 'center',
            })}
          >
            <h1 id="hero-title" mix={css({ fontSize: 'clamp(2.75rem, 9vw, 5.25rem)', letterSpacing: '-0.045em' })}>
              {en.hero.tagline}
            </h1>
            <p mix={css({ fontSize: 'clamp(1.1875rem, 2.4vw, 1.4375rem)', lineHeight: 1.45 })}>
              {en.hero.lead}
            </p>
            <p mix={css({ maxWidth: '40rem', color: 'var(--ink-soft)' })}>
              {en.hero.body}
            </p>
            <div
              mix={css({
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.75rem',
                marginTop: '0.5rem',
                '@media (max-width: 52rem)': { display: 'none' },
              })}
            >
              <ButtonLink href="#install">{en.hero.download}</ButtonLink>
              <ButtonLink href="https://github.com/chiangs/fenmyr" quiet>
                {en.hero.github}
              </ButtonLink>
            </div>
            <div mix={css({ marginTop: '0.5rem' })}>
              <OnPhone center />
            </div>
          </div>
          <div>
            <div
              mix={css({
                position: 'relative',
                zIndex: 1,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'flex-end',
                gap: '0.5rem',
                marginBottom: '-1.25rem',
                paddingInline: 'clamp(0.5rem, 3vw, 2rem)',
              })}
            >
              <p
                mix={css({
                  maxWidth: '17rem',
                  marginBottom: '4.5rem',
                  padding: '0.75rem 1rem',
                  borderRadius: '24px',
                  cornerShape: 'var(--corner, squircle)',
                  background: 'var(--card-butter)',
                  color: 'var(--card-butter-ink)',
                  fontFamily: 'var(--hand)',
                  fontSize: '1.0625rem',
                  lineHeight: 1.4,
                  boxShadow: 'var(--float-shadow, 0 8px 24px rgba(var(--sh), calc(.2 * var(--sh-k))))',
                })}
              >
                {en.hero.bubble}
              </p>
              <Myra pose="hello" label={en.hero.myraAlt} size="clamp(6.375rem, 11vw, 8.5rem)" />
            </div>
            <Screenshot
              name={hero}
              alt={en.hero.screenshotAlt}
              priority
            />
          </div>
        </section>
        {chapters.map((chapter, index) => (
          <Fragment key={chapter.id}>
            {index > 0 && <Trip to={chapter.id} />}
            {chapter.sections.map((section) => (
              <Section key={section.id} id={section.id} title={section.title} travel={travelOf(index, section)}>
                {section.content}
              </Section>
            ))}
          </Fragment>
        ))}
      </main>
      <SiteFooter>
        <FooterMap />
      </SiteFooter>
      <CardRise />
      <TileMotion />
    </Document>
  )
}
