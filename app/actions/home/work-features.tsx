import type { Handle, RemixNode } from 'remix/component'
import { css, unsafeHTML } from 'remix/component'

import type { HomeSectionsCopy, WorkFeature } from '../../content/content.ts'
import { cardStyle, toneWell, wellStyle } from '../../ui/public/card.ts'
import { cardRise } from '../../ui/public/rise.ts'
import type { Tone } from '../../ui/tile.tsx'
import { Tiles } from '../../ui/tile.tsx'
import { WiresArt } from '../../ui/tile-art/wires.tsx'
import { CollectionsArt, DocsArt, DueArt } from '../../ui/tile-art/work-large.tsx'
import { workTiles } from './home-tiles.tsx'
import { TimerArt } from './timer-card.tsx'

type WorkCopy = HomeSectionsCopy['work']

// Ideas and the work around them: five features, one shown large and the other four as tiles. Each visit picks the large
// one at random. The script that picks runs as the page is read, before the section is drawn, and marks <html> with
// data-work-pick, so the section never draws one feature large and then swaps it. Without JavaScript the timer is large.
const workFeatures = ['timer', 'due', 'collections', 'docs', 'wires'] as const satisfies readonly WorkFeature[]

// each feature's tone, as its tile has it
const tones = new Map<string, Tone>(workTiles.map((tile) => [tile.key, tile.tone]))

// it is the section's own constant, with no outside data in it
const pickScript = unsafeHTML(
  `document.documentElement.dataset.workPick=${JSON.stringify(workFeatures)}[Math.floor(Math.random()*${workFeatures.length})]`,
)

function largeArt(feature: WorkFeature, labels: WorkCopy['labels']): RemixNode {
  switch (feature) {
    case 'timer':
      return <TimerArt labels={labels.timer} />
    case 'due':
      return <DueArt labels={labels.due} />
    case 'collections':
      return <CollectionsArt labels={labels.collections} />
    case 'docs':
      return <DocsArt labels={labels.docs} />
    case 'wires':
      return <WiresArt labels={labels.wires} />
  }
}

const largeStyle = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 20rem), 1fr))',
  alignItems: 'center',
  gap: '1.5rem',
  padding: '0.875rem',
  color: 'var(--on-raised-soft)',
})

const largeArtStyle = css({
  display: 'grid',
  placeItems: 'center',
  minHeight: '17rem',
  padding: '2rem 1rem',
  overflow: 'hidden',
  color: 'var(--card-butter-ink)',
  containerType: 'inline-size',
  '@media (width < 26rem)': { minHeight: '14rem', paddingInline: '0.5rem' },
})

// Shows the picked feature large and hides its tile; without a pick, the timer. The rules sit on the large cards and the
// tiles themselves, last in their mix, since css() puts each mixin in its own layer and the later one wins.
let largeRules: Parameters<typeof css>[0] = {
  ':root:not([data-work-pick]) &:not([data-work-large="timer"])': { display: 'none' },
}
let tileRules: Parameters<typeof css>[0] = {
  ':root:not([data-work-pick]) &[data-tile="timer"]': { display: 'none' },
  ':root:not([data-work-pick]) [data-tile="timer"] ~ &': { '--gone': 1 },
}
for (let feature of workFeatures) {
  largeRules[`:root[data-work-pick="${feature}"] &:not([data-work-large="${feature}"])`] = { display: 'none' }
  tileRules[`:root[data-work-pick="${feature}"] &[data-tile="${feature}"]`] = { display: 'none' }
  // the tiles after it move up a place in the deck
  tileRules[`:root[data-work-pick="${feature}"] [data-tile="${feature}"] ~ &`] = { '--gone': 1 }
}
const largePick = css(largeRules)
const tilePick = css(tileRules)

// The drawings other than the timer's are drawn at tile size, at most 18.5rem wide: larger where their box has room,
// and a little smaller where it is narrow, as on a small phone
const enlarge = css({
  display: 'block',
  '@container (width >= 25rem)': { zoom: 1.35 },
  '@container (width < 18.5rem)': { zoom: 0.85 },
})

export function WorkFeatures(handle: Handle<{ copy: WorkCopy }>) {
  return () => {
    let { copy } = handle.props

    return (
      <div mix={css({ display: 'grid', gap: '1.75rem' })}>
        <script innerHTML={pickScript} />
        {workFeatures.map((feature) => {
          let words = copy.features[feature]
          return (
            <div key={feature} data-work-large={feature} data-card data-rmx-preserve-attrs="data-sunk style" mix={[cardStyle, cardRise, largeStyle, largePick]}>
              <div
                aria-hidden="true"
                mix={[wellStyle, toneWell(tones.get(feature) ?? 'butter'), largeArtStyle]}
              >
                <span mix={feature === 'timer' ? undefined : enlarge}>{largeArt(feature, copy.labels)}</span>
              </div>
              <div
                mix={css({
                  display: 'grid',
                  gap: '0.75rem',
                  padding: '0.5rem 0.75rem 1rem',
                  '& code, & strong': { color: 'var(--on-raised)' },
                })}
              >
                <h3 mix={css({ fontSize: '1.5rem', color: 'var(--on-raised)' })}>{words.title}</h3>
                {words.more.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          )
        })}
        <Tiles items={workTiles} label={copy.title} narrow shown={workTiles.length - 1} itemStyle={tilePick} />
      </div>
    )
  }
}
