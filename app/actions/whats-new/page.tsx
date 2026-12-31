import { css, unsafeHTML } from 'remix/component'

import { en } from '../../content/en.tsx'
import { routes } from '../../routes.ts'
import { absolute } from '../../site.ts'
import { CardRise } from '../../ui/public/card-rise.tsx'
import { SiteFooter } from '../../ui/site-footer.tsx'
import { SiteHeader } from '../../ui/site-header.tsx'
import { Document } from '../document.tsx'
import { Releases } from './releases.tsx'

const { title, description, heading, lead } = en.whatsNew
const path = routes.whatsNew.href()

// What search engines read about the page, as schema.org JSON-LD: a page of the site. `<` is escaped so no string in the
// data can close the script.
const json = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: title,
  description,
  url: absolute(path),
  inLanguage: 'en-GB',
  isPartOf: { '@type': 'WebSite', name: en.header.brand, url: absolute(routes.home.href()) },
}).replaceAll('<', '\\u003c')

export function WhatsNewPage() {
  return () => (
    <Document
      path={path}
      title={title}
      description={description}
      head={<script type="application/ld+json" innerHTML={unsafeHTML(json)} />}
    >
      <SiteHeader page="whatsNew" />
      <main
        mix={css({
          display: 'grid',
          alignContent: 'start',
          gap: '1.25rem',
          maxWidth: '72rem',
          marginInline: 'auto',
          padding: 'clamp(2rem, 7vw, 5rem) clamp(1rem, 4vw, 2rem) clamp(3rem, 8vw, 5.5rem)',
        })}
      >
        <h1 mix={css({ fontSize: 'clamp(2.25rem, 7vw, 3.5rem)' })}>{heading}</h1>
        <p
          mix={css({
            maxWidth: '44rem',
            marginBottom: 'clamp(0.75rem, 3vw, 1.75rem)',
            color: 'var(--ink-soft)',
            fontSize: 'clamp(1.0625rem, 2vw, 1.1875rem)',
          })}
        >
          {lead}
        </p>
        <Releases />
      </main>
      <SiteFooter />
      <CardRise />
    </Document>
  )
}
