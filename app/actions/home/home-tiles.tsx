import type { RemixNode } from 'remix/component'
import { css } from 'remix/component'

import type { BetaTile, LocalTile, MyraTile, ProcessTile, PrototypeTile, TileCopy, WorkFeature } from '../../content/content.ts'
import { en } from '../../content/en.tsx'
import type { Tone } from '../../ui/tile.tsx'
import { AddKey, KeyCap, StopKey, UndoKey } from '../../ui/tile-art/key-cap.tsx'
import { DashedPlan, ResearchDoc, Switches } from '../../ui/tile-art/myra.tsx'
import { Phone } from '../../ui/tile-art/phone.tsx'
import { CodeLines, Commits, PaperSketch, Slider, Vibe } from '../../ui/tile-art/prototype.tsx'
import { DocTile } from '../../ui/tile-art/work-large.tsx'
import { WireTile } from '../../ui/tile-art/wires.tsx'
import { Columns, DueList, Icon } from '../../ui/tile-art/work.tsx'
import { TimerChip } from './timer-card.tsx'

// each section's tiles: the order, the card tone and the drawing, with the words from the copy
const { prototype, process, myra, work, local, beta } = en.sections

// a drawing, or one made for the tile's tone, for a drawing that paints in the tile's own colour, so the tone is
// written once
type Art = readonly [tone: Tone, art: RemixNode | ((tone: Tone) => RemixNode)]

function tilesOf<Id extends string>(copy: Record<Id, TileCopy>, art: readonly (readonly [Id, ...Art])[]) {
  return art.map(([key, tone, picture]) => ({
    key,
    tone,
    art: typeof picture === 'function' ? picture(tone) : picture,
    ...copy[key],
  }))
}

export const prototypeTiles = tilesOf<PrototypeTile>(prototype.tiles, [
  ['paper', 'lilac', <PaperSketch />],
  ['run', 'sky', <Phone />],
  ['live', 'butter', <Slider />],
  ['code', 'peach', <CodeLines />],
  ['vibe', 'mint', <Vibe command={prototype.labels.vibe} type={prototype.labels.type} />],
  ['git', 'pink', <Commits />],
])

// Prototype a process's tiles have no drawing, since the large drawing above them shows the process
export const processTiles = (['walk', 'time', 'simulate'] as const satisfies readonly ProcessTile[]).map((key) => ({
  key,
  ...process.tiles[key],
}))

export const myraTiles = tilesOf<MyraTile>(myra.tiles, [
  ['sees', 'sky', <AddKey label={myra.labels.add} />],
  ['asks', 'butter', <DashedPlan />],
  ['undo', 'mint', <UndoKey label={myra.labels.undo} />],
  ['stop', 'peach', <StopKey label={myra.labels.stop} />],
  ['research', 'lilac', <ResearchDoc />],
  ['settings', 'pink', <Switches />],
])

// all five of Ideas and the work around them: the page hides the tile of the one it picks to show large
export const workTiles = tilesOf<WorkFeature>(work.features, [
  [
    'timer',
    'peach',
    // the chip at its real size in the large card is almost a tile's width, so the tile shows it smaller; transform, not
    // scale, so it composes with the scale a narrow tile gives its drawing
    <span mix={css({ display: 'block', transform: 'scale(0.85)' })}>
      <TimerChip time={work.labels.timer.time} purpose={work.labels.timer.purpose} />
    </span>,
  ],
  ['due', 'pink', <DueList labels={work.labels.due.when} />],
  ['collections', 'mint', <Columns />],
  ['docs', 'lilac', <DocTile />],
  ['wires', 'sky', <WireTile label={work.labels.wires.becomes} />],
])

export const localTiles = tilesOf<LocalTile>(local.tiles, [
  ['offline', 'sky', (tone) => <Icon name="wifi" off={tone} />],
  ['files', 'butter', (tone) => <Icon name="file-text" on={tone} />],
  ['ask', 'lilac', <Icon name="sparkle" />],
  ['export', 'mint', <Icon name="download" />],
])

export const betaTiles = tilesOf<BetaTile>(beta.tiles, [
  ['update', 'butter', <KeyCap label={beta.labels.update} />],
  ['channel', 'lilac', <KeyCap label={beta.labels.channel} />],
  ['report', 'pink', <KeyCap label={beta.labels.report} />],
])
