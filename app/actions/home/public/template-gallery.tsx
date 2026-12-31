import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import type { TemplateGroup, TemplateId, TemplateRole, TemplatesCopy } from '../../../content/content.ts'
import { toneWell } from '../../../ui/public/card.ts'
import { raisedEdge, raisedHover, raisedOr } from '../../../ui/public/raised.ts'
import { rising } from '../../../ui/public/rise.ts'

type Thumb = 'quad' | 'columns' | 'flow' | 'tree' | 'scatter' | 'list' | 'screens' | 'board' | 'window'

// The app's templates in its picker's order and groups, from src/web/features/templateList.ts, with the roles each
// one suits and the shape of its board for the thumbnail. Beta testing is for anyone trying Fenmyr, so it has no role
// and shows only under All.
const templates: readonly { id: TemplateId; group: TemplateGroup; thumb: Thumb; roles: readonly TemplateRole[] }[] = [
  { id: 'empathy', group: 'think', thumb: 'quad', roles: ['designers'] },
  { id: 'journey', group: 'think', thumb: 'flow', roles: ['designers'] },
  { id: 'affinity', group: 'think', thumb: 'scatter', roles: ['designers', 'facilitators'] },
  { id: 'hmw', group: 'think', thumb: 'list', roles: ['designers', 'facilitators'] },
  { id: 'opportunity', group: 'think', thumb: 'tree', roles: ['productLeads'] },
  { id: 'impact', group: 'think', thumb: 'quad', roles: ['productLeads', 'facilitators'] },
  { id: 'moodboard', group: 'capture', thumb: 'board', roles: ['designers', 'makers'] },
  { id: 'brainDump', group: 'capture', thumb: 'scatter', roles: ['facilitators', 'makers'] },
  { id: 'okrs', group: 'plan', thumb: 'tree', roles: ['productLeads'] },
  { id: 'kickoff', group: 'plan', thumb: 'list', roles: ['productLeads'] },
  { id: 'appPlan', group: 'plan', thumb: 'screens', roles: ['designers', 'productLeads', 'makers'] },
  { id: 'workshop', group: 'plan', thumb: 'flow', roles: ['facilitators'] },
  { id: 'betaTesting', group: 'plan', thumb: 'list', roles: [] },
  { id: 'kanban', group: 'plan', thumb: 'columns', roles: ['productLeads', 'makers'] },
  { id: 'orgChart', group: 'map', thumb: 'tree', roles: ['productLeads', 'facilitators'] },
  { id: 'flowChart', group: 'map', thumb: 'flow', roles: ['designers', 'productLeads', 'makers'] },
  { id: 'retro', group: 'lookBack', thumb: 'columns', roles: ['facilitators'] },
  { id: 'prototype', group: 'build', thumb: 'window', roles: ['designers', 'makers'] },
]

const gutter = 'clamp(1rem, 4vw, 2rem)'

const roles: readonly TemplateRole[] = ['designers', 'productLeads', 'facilitators', 'makers']

const block = (background: string, extra: Record<string, string> = {}) => ({ display: 'block', borderRadius: '3px', background, ...extra })

// The thumbnail's well keeps its shapes thumbInset inside its rim, clear of its inset shade, which covers about 6px; with
// the shapes' 3px corners, that holds in the well's round corners too
const thumbInset = '0.5rem'

// A scattered shape's place inside the well's padding, as a share of the room left beside and under it: an absolute
// shape measures from the padding box, so it would otherwise reach into the rim
const scattered = (x: number, y: number) => ({
  left: `calc(${thumbInset} + (100% - 2 * ${thumbInset} - 1rem) * ${x})`,
  top: `calc(${thumbInset} + (100% - 2 * ${thumbInset} - 0.8125rem) * ${y})`,
})

const thumbStyles: Record<Thumb, ReturnType<typeof css>> = {
  quad: css({
    gridTemplate: '1fr 1fr / 1fr 1fr',
    '& i:nth-child(1)': block('var(--card-pink)'),
    '& i:nth-child(2)': block('var(--card-mint)'),
    '& i:nth-child(3)': block('var(--card-sky)'),
    '& i:nth-child(4)': block('var(--card-butter)'),
  }),
  columns: css({
    gridTemplateColumns: 'repeat(3, 1fr)',
    alignContent: 'start',
    '& i': block('var(--card-white)', { height: '0.5rem' }),
    '& i:nth-child(n+4)': block('var(--card-butter)', { height: '0.5rem' }),
  }),
  flow: css({
    gridTemplateColumns: 'repeat(4, 1fr)',
    alignItems: 'center',
    justifyItems: 'center',
    '& i': block('var(--card-sky)', { width: '0.625rem', height: '0.625rem', borderRadius: '50%' }),
    '& i:nth-child(even)': block('var(--pink-deep)', { width: '0.625rem', height: '0.625rem', borderRadius: '50%' }),
  }),
  tree: css({
    gridTemplate: '1fr 1fr / 1fr 1fr 1fr',
    '& i': block('var(--card-mint)', { gridRow: '2' }),
    '& i:first-child': block('var(--card-butter)', { gridRow: '1', gridColumn: '2' }),
  }),
  scatter: css({
    position: 'relative',
    display: 'block',
    '& i': block('var(--card-butter)', { position: 'absolute', width: '1rem', height: '0.8125rem' }),
    '& i:nth-child(1)': { ...scattered(0.1, 0.05), rotate: '-8deg' },
    '& i:nth-child(2)': { ...scattered(0.5, 0.5), rotate: '6deg', background: 'var(--card-pink)' },
    '& i:nth-child(3)': { ...scattered(0.92, 0), background: 'var(--card-mint)' },
    '& i:nth-child(4)': { ...scattered(0.15, 0.95), rotate: '4deg', background: 'var(--card-sky)' },
  }),
  list: css({
    alignContent: 'center',
    '& i': block('color-mix(in oklab, var(--card-white-ink) 22%, transparent)', { height: '0.375rem' }),
    '& i:first-child': block('var(--pink-deep)', { height: '0.375rem', width: '60%' }),
  }),
  screens: css({
    gridTemplateColumns: 'repeat(3, 1fr)',
    '& i': block('var(--card-white)', {
      border: '1.5px solid color-mix(in oklab, var(--card-white-ink) 40%, transparent)',
      borderRadius: '4px',
    }),
  }),
  board: css({
    gridTemplate: '1fr 1fr / 1.4fr 1fr',
    '& i:nth-child(1)': block('var(--card-lilac)', { gridRow: 'span 2' }),
    '& i:nth-child(2)': block('var(--myra-body)'),
    '& i:nth-child(3)': block('var(--card-mint)'),
  }),
  window: css({
    gridTemplateRows: '0.5rem 1fr',
    '& i:first-child': block('color-mix(in oklab, var(--card-white-ink) 28%, transparent)'),
    '& i:last-child': block('var(--card-white)'),
  }),
}

const count: Record<Thumb, number> = { quad: 4, columns: 6, flow: 4, tree: 4, scatter: 4, list: 3, screens: 3, board: 3, window: 2 }

// read by screen readers, unseen on screen
const hidden = css({
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
})

// The app's chosen in a picker: the chips lie flat in a well, and the chosen one rises out of it as a raised piece with its
// words in the accent, never filled with it. Where the raised variables are initial, as in Clear and Lantern, the chips
// fall back to white ones with an edge, the chosen one filled with the accent. Each colour that differs is a custom
// property made with raisedOr, which the fallback replaces there.
const chipsStyle = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.25rem',
  justifySelf: 'start',
  // 5px in a raised look, the app's for a picker's well, and none where it falls back
  padding: 'calc(var(--well-pad, 7px) - 7px)',
  borderRadius: '1.5rem',
  cornerShape: 'var(--corner, squircle)',
  boxShadow: 'var(--inset-shadow, 0 0 0 0 transparent)',
  ':root:not([data-js]) &': { display: 'none' },
  // one row on a phone, scrolled sideways
  '@media (max-width: 52rem)': { flexWrap: 'nowrap', maxWidth: '100%', overflowX: 'auto', scrollbarWidth: 'none', '& > button': { flex: 'none' } },
})

const chipStyle = css({
  '--chip-fill': raisedOr('transparent'),
  '--chip-edge': raisedOr('transparent'),
  '--chip-chosen-ink': raisedOr('var(--accent-text)'),
  minHeight: '2.75rem',
  padding: '0.375rem 1rem',
  border: '1px solid var(--chip-edge, var(--border))',
  borderRadius: 'var(--r-full, 999px)',
  cornerShape: 'var(--corner, squircle)',
  background: 'var(--chip-fill, var(--card-white))',
  color: 'var(--on-raised-soft)',
  font: 'inherit',
  fontSize: '0.9375rem',
  fontWeight: 600,
  cursor: 'pointer',
  '& span': { marginLeft: '0.375rem', fontWeight: 400 },
  '@media (hover: hover)': { '&:hover': { background: raisedHover, color: 'var(--on-raised)' } },
  '&[aria-pressed="true"]': {
    borderColor: 'var(--chip-edge, var(--pink-deep))',
    background: 'var(--raised-fill, var(--pink-deep))',
    color: 'var(--chip-chosen-ink, var(--on-accent))',
    fontWeight: 700,
    boxShadow: 'var(--raised-shadow-sm, 0 0 0 0 transparent)',
  },
  '&:focus-visible': { outline: '3px solid var(--select)', outlineOffset: '2px' },
  ...raisedEdge,
})

// On a phone the templates are a row to swipe through, four to a page. They are a list to look over, so they don't pile up
// as a set of tiles does
const deckStyle = css({
  '@media (max-width: 52rem)': {
    gridTemplate: 'repeat(4, minmax(6rem, auto)) / none',
    gridAutoFlow: 'column',
    gridAutoColumns: 'min(86%, 22rem)',
    marginInline: `calc(-1 * ${gutter})`,
    // room under it for the cards' shade
    marginBottom: '-0.75rem',
    padding: `0.75rem ${gutter} 2rem`,
    overflowX: 'auto',
    overscrollBehaviorX: 'contain',
    scrollSnapType: 'x mandatory',
    scrollPaddingInline: gutter,
    scrollbarWidth: 'none',
    '&:focus-visible': { outlineOffset: '-3px' },
  },
  '@media (max-width: 52rem) and (prefers-reduced-motion: no-preference)': { scrollBehavior: 'smooth' },
})

const smallShadow =
  'var(--raised-shadow-sm, var(--card-edge, 0 0 0 0 transparent), 0 6px 18px rgba(var(--sh), calc(.08 * var(--sh-k))), 0 1px 3px rgba(var(--sh), calc(.06 * var(--sh-k))))'
const templateRise = rising(smallShadow, 'opacity 160ms ease, filter 160ms ease')

export const TemplateGallery = clientEntry(
  import.meta.url,
  function TemplateGallery(handle: Handle<{ copy: TemplatesCopy }>) {
    let role: TemplateRole | null = null
    let chosen = false

    let deck: HTMLElement | undefined

    let choose = (next: TemplateRole | null, chip: HTMLElement) => {
      role = next
      chosen = true
      void handle.update().then(() => {
        deck?.scrollTo({ left: 0 })
        chip.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      })
    }

    return () => {
      let { copy } = handle.props
      let matches = (template: (typeof templates)[number]) => !role || template.roles.includes(role)
      let shown = templates.filter(matches)

      return (
        <div mix={css({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1.25rem' })}>
          {/* the chips render on the server too, so they take their space before the island starts; without
              JavaScript, which the head script marks with data-js, they stay hidden and all of them show */}
          <div role="group" aria-label={copy.filter} mix={chipsStyle}>
              <button type="button" aria-pressed={role === null} mix={[chipStyle, on('click', (event) => choose(null, event.currentTarget))]}>
                {copy.all}
                <span>{templates.length}</span>
              </button>
              {roles.map((each) => (
                <button
                  key={each}
                  type="button"
                  aria-pressed={role === each}
                  mix={[chipStyle, on('click', (event) => choose(each, event.currentTarget))]}
                >
                  {copy.roles[each]}
                  <span>{templates.filter((template) => template.roles.includes(each)).length}</span>
                </button>
              ))}
          </div>
          <p aria-live="polite" mix={hidden}>
            {chosen ? copy.shown.replace('{count}', String(shown.length)) : ''}
          </p>
          <ul
            aria-label={copy.list}
            tabIndex={0}
            mix={[css({
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 15.5rem), 1fr))',
              gap: '1rem',
              margin: 0,
              padding: 0,
              listStyle: 'none',
              overflowAnchor: 'none',
            }), deckStyle, ref((node) => (deck = node))]}
          >
            {/* every template stays on the page, so choosing a role never moves what comes after; the ones that
                don't suit it fade into the background, and screen readers skip them, as they would a removed card */}
            {templates.map((template) => {
              let { name, line } = copy.items[template.id]
              let faded = !matches(template)
              return (
                <li
                  key={template.id}
                  data-template={template.id}
                  data-card
                  data-rmx-preserve-attrs="data-sunk style"
                  data-faded={faded ? '' : undefined}
                  aria-hidden={faded ? true : undefined}
                  mix={[css({
                    display: 'grid',
                    gridTemplateColumns: '4.25rem minmax(0, 1fr)',
                    alignItems: 'center',
                    gap: '0.875rem',
                    padding: '0.75rem',
                    borderRadius: 'var(--well-r, 18px)',
                    cornerShape: 'var(--corner, squircle)',
                    background: 'var(--raised-fill, var(--card-white))',
                    color: 'var(--on-raised-soft)',
                    // a small card in a dense grid, so a chip's lift, which keeps clear of its neighbours
                    boxShadow: smallShadow,
                    ...raisedEdge,
                    '&[data-faded]': { opacity: 0.3, filter: 'saturate(0.4)' },
                    // in the grid the cards stay put and fade, so nothing jumps to a new place; the deck shows only the
                    // matches, since its height is the same however many there are
                    // A card in the deck floats, so it has the shade and no light, as a tile in its row does
                    '@media (max-width: 52rem)': { scrollSnapAlign: 'start', '--raised-shadow-sm': 'var(--rest-shadow)', '&[data-faded]': { display: 'none' } },
                  }), templateRise]}
                >
                  <span
                    aria-hidden="true"
                    mix={[
                      css({
                        display: 'grid',
                        gap: '3px',
                        height: '3.5rem',
                        padding: thumbInset,
                        borderRadius: 'var(--row-r, 10px)',
                        cornerShape: 'var(--corner, squircle)',
                      }),
                      toneWell('peach'),
                      thumbStyles[template.thumb],
                    ]}
                  >
                    {Array.from({ length: count[template.thumb] }, (_, index) => (
                      <i key={index} />
                    ))}
                  </span>
                  <span mix={css({ display: 'grid', gap: '0.125rem', minWidth: 0 })}>
                    <small
                      mix={css({ fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' })}
                    >
                      {copy.groups[template.group]}
                    </small>
                    <strong mix={css({ color: 'var(--on-raised)', fontSize: '1rem', fontWeight: 800 })}>{name}</strong>
                    <span mix={css({ fontSize: '0.875rem', lineHeight: 1.4 })}>{line}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )
    }
  },
)
