import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

import type { ChapterId, SectionId } from '../../content/content.ts'
import { en } from '../../content/en.tsx'
import { ButtonLink } from '../../ui/button-link.tsx'
import { cardStyle, toneWell } from '../../ui/public/card.ts'
import { cardRise } from '../../ui/public/rise.ts'
import type { Tone } from '../../ui/tile.tsx'
import { Myra } from '../../ui/public/myra.tsx'
import { Screenshot } from '../../ui/screenshot.tsx'
import { TextTiles, Tiles } from '../../ui/tile.tsx'
import { ProcessDrawing } from '../../ui/tile-art/process.tsx'
import { BuiltNotes } from './built-notes.tsx'
import { Connections } from './connections.tsx'
import { betaTiles, localTiles, myraTiles, processTiles, prototypeTiles } from './home-tiles.tsx'
import { InstallCommands } from './install-cards.tsx'
import { SlashDemo } from './public/slash-demo.tsx'
import { TemplateGallery } from './public/template-gallery.tsx'
import { OnPhone } from './on-phone.tsx'
import { RipePath } from './ripe-path.tsx'
import { WorkFeatures } from './work-features.tsx'

const { prototype, process, myra, work, local, access, built, beta, install, support } = en.sections

export interface HomeSection {
  id: SectionId
  chapter: ChapterId
  title: string
  content: RemixNode
}

// Each Lead icon, a file in public/images/, and how much to enlarge it so its glyph fills the box as a Phosphor icon does.
// The cloudberry is drawn smaller in its square than Phosphor's glyphs are.
const leadIcons = {
  access: 1,
  beta: 1,
  built: 1,
  connections: 1,
  local: 1,
  'mark-outline': 1.2,
  myra: 1,
  platforms: 1,
  prototype: 1,
  templates: 1,
  users: 1,
  work: 1,
} as const satisfies Record<string, number>

function Lead(handle: Handle<{ icon: keyof typeof leadIcons; tone: Tone; children?: RemixNode }>) {
  return () => {
    let { icon, tone, children } = handle.props

    return (
      <div mix={css({ display: 'flex', alignItems: 'flex-start', gap: '1rem', maxWidth: '44rem' })}>
        <span
          mix={[toneWell(tone), css({
            flex: 'none',
            display: 'grid',
            placeItems: 'center',
            width: '3rem',
            height: '3rem',
            // a well sunk into the board, fully round in a raised look: sunk, not raised, since a raised one would read as a button
            borderRadius: 'var(--r-full, var(--pill-r))',
            cornerShape: 'var(--corner, squircle)',
          })]}
        >
          <span
            aria-hidden="true"
            style={{ maskImage: `url(/images/${icon}.svg)`, maskSize: `${leadIcons[icon] * 100}%` }}
            mix={css({
              width: '1.75rem',
              height: '1.75rem',
              background: 'var(--card-butter-ink)',
              maskPosition: 'center',
              maskRepeat: 'no-repeat',
            })}
          />
        </span>
        <p mix={css({ alignSelf: 'center', fontSize: 'clamp(1.0625rem, 2vw, 1.1875rem)', color: 'var(--ink)' })}>{children}</p>
      </div>
    )
  }
}

// A few short claims in one raised card, side by side with a quiet divider between them, and one above another at 52rem
// and below
function Points(handle: Handle<{ items: RemixNode[] }>) {
  return () => (
    <ul
      data-card
      data-rmx-preserve-attrs="data-sunk style"
      mix={[
        cardStyle,
        cardRise,
        css({
          display: 'grid',
          gridAutoFlow: 'column',
          gridAutoColumns: '1fr',
          margin: 0,
          padding: '0.5rem',
          listStyle: 'none',
          color: 'var(--on-raised-soft)',
          '& li': { padding: '1rem 1.375rem' },
          '& li + li': { borderInlineStart: '1px solid var(--border)' },
          '@media (max-width: 52rem)': {
            gridAutoFlow: 'row',
            padding: '0.25rem 0.5rem',
            '& li': { padding: '1rem 0.875rem' },
            '& li + li': { borderInlineStart: 'none', borderBlockStart: '1px solid var(--border)' },
          },
        }),
      ]}
    >
      {handle.props.items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  )
}

export const sections: readonly HomeSection[] = [
  {
    id: 'ripe',
    chapter: 'prototype',
    title: en.sections.ripe.title,
    content: (
      <>
        <Lead icon="mark-outline" tone="butter">
          {en.sections.ripe.lead}
        </Lead>
        <RipePath copy={en.sections.ripe} />
      </>
    ),
  },
  {
    id: 'prototype',
    chapter: 'prototype',
    title: prototype.title,
    content: (
      <>
        <Lead icon="prototype" tone="butter">
          {prototype.lead}
        </Lead>
        <Screenshot
          name="proto-built"
          alt={prototype.screenshotAlt}
        />
        <Tiles items={prototypeTiles} label={prototype.title} />
      </>
    ),
  },
  {
    id: 'process',
    chapter: 'prototype',
    title: process.title,
    content: (
      <>
        <Lead icon="users" tone="mint">
          {process.lead}
        </Lead>
        <ProcessDrawing labels={process.labels} />
        <TextTiles items={processTiles} label={process.title} />
      </>
    ),
  },
  {
    id: 'myra',
    chapter: 'myra',
    title: myra.title,
    content: (
      <>
        <Lead icon="myra" tone="pink">
          {myra.lead}
        </Lead>
        <Tiles items={myraTiles} label={myra.title} />
      </>
    ),
  },
  {
    id: 'slash',
    chapter: 'myra',
    title: en.sections.slash.title,
    content: (
      <>
        <Lead icon="myra" tone="lilac">
          {en.sections.slash.lead}
        </Lead>
        <SlashDemo copy={en.sections.slash} />
      </>
    ),
  },
  {
    id: 'work',
    chapter: 'board',
    title: work.title,
    content: (
      <>
        <Lead icon="work" tone="butter">
          {work.lead}
        </Lead>
        <WorkFeatures copy={work} />
      </>
    ),
  },
  {
    id: 'templates',
    chapter: 'board',
    title: en.sections.templates.title,
    content: (
      <>
        <Lead icon="templates" tone="mint">
          {en.sections.templates.lead}
        </Lead>
        <TemplateGallery copy={en.sections.templates} />
      </>
    ),
  },
  {
    id: 'connections',
    chapter: 'board',
    title: en.sections.connections.title,
    content: (
      <>
        <Lead icon="connections" tone="sky">
          {en.sections.connections.lead}
        </Lead>
        <Connections copy={en.sections.connections} />
      </>
    ),
  },
  {
    id: 'local',
    chapter: 'yours',
    title: local.title,
    content: (
      <>
        <Lead icon="local" tone="mint">
          {local.lead}
        </Lead>
        <Tiles items={localTiles} label={local.title} narrow />
      </>
    ),
  },
  {
    id: 'access',
    chapter: 'yours',
    title: access.title,
    content: (
      <>
        <Lead icon="access" tone="lilac">
          {access.lead}
        </Lead>
        <Points items={access.points} />
      </>
    ),
  },
  {
    id: 'built',
    chapter: 'yours',
    title: built.title,
    content: (
      <>
        <Lead icon="built" tone="peach">
          {built.lead}
        </Lead>
        <BuiltNotes copy={built} />
        <div mix={css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem 1.5rem' })}>
          <p mix={css({ maxWidth: '36rem', color: 'var(--ink-soft)' })}>{built.codeMap}</p>
          <ButtonLink href="https://code-map.fenmyr.com/" quiet>
            {built.codeMapButton}
          </ButtonLink>
        </div>
      </>
    ),
  },
  {
    id: 'beta',
    chapter: 'install',
    title: beta.title,
    content: (
      <>
        <Lead icon="beta" tone="pink">
          {beta.lead}
        </Lead>
        <Tiles items={betaTiles} label={beta.title} />
        <div mix={css({ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' })}>
          <ButtonLink href="https://github.com/chiangs/fenmyr" quiet>
            {beta.follow}
          </ButtonLink>
          <ButtonLink href="https://github.com/chiangs/fenmyr/issues/new/choose" quiet>
            {beta.report}
          </ButtonLink>
        </div>
      </>
    ),
  },
  {
    id: 'install',
    chapter: 'install',
    title: install.title,
    content: (
      <>
        <Lead icon="platforms" tone="sky">
          {install.lead}
        </Lead>
        <OnPhone lineFirst />
        <InstallCommands />
      </>
    ),
  },
  {
    id: 'support',
    chapter: 'install',
    title: support.title,
    content: (
      <div
        data-card
        data-rmx-preserve-attrs="data-sunk style"
        mix={[
          cardStyle,
          cardRise,
          css({
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '1.5rem 2rem',
            padding: 'clamp(1.5rem, 4vw, 2.5rem)',
          }),
        ]}
      >
        <Myra pose="love" label={support.myraAlt} size="6.375rem" lazy />
        <div mix={css({ flex: '1 1 20rem', display: 'grid', gap: '1rem', color: 'var(--on-raised-soft)' })}>
          <p mix={css({ fontSize: '1.1875rem', color: 'var(--on-raised)' })}>{support.pitch}</p>
          <p mix={css({ '& a': { color: 'var(--on-raised-link)' } })}>{support.star}</p>
          <div>
            <ButtonLink href="https://github.com/sponsors/chiangs">{support.sponsor}</ButtonLink>
          </div>
        </div>
      </div>
    ),
  },
]

export interface Chapter {
  id: ChapterId
  sections: readonly HomeSection[]
}

// The chapters, in the page's order, each with its run of sections. app/actions/controller.test.ts fails when a chapter's
// sections are split by another chapter's
export const chapters: readonly Chapter[] = sections.reduce<Chapter[]>((list, section) => {
  let last = list.at(-1)
  if (last?.id === section.chapter) last.sections = [...last.sections, section]
  else list.push({ id: section.chapter, sections: [section] })
  return list
}, [])
