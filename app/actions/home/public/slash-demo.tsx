import { clientEntry, css, on } from 'remix/component'
import type { Handle } from 'remix/component'

import type { SlashCommand, SlashCopy, SlashGroup } from '../../../content/content.ts'
import { cardStyle } from '../../../ui/public/card.ts'
import { Myra } from '../../../ui/public/myra.tsx'
import { MyraMoveEvent } from '../../../ui/public/myra-event.ts'

// Myra's commands in the order her menu lists them, from the app's src/web/myra/greet.ts. The words after a command
// are code, as the app shows them, so they live here and not in the copy.
const commands: readonly { name: SlashCommand; arg: string; group: SlashGroup }[] = [
  { name: 'find', arg: '<words>', group: 'board' },
  { name: 'tag', arg: '<tag>', group: 'board' },
  { name: 'tidy', arg: '', group: 'board' },
  { name: 'due', arg: '[overdue|today]', group: 'board' },
  { name: 'fit', arg: '', group: 'board' },
  { name: 'timer', arg: '<minutes> <purpose>', group: 'board' },
  { name: 'template', arg: '<name>', group: 'board' },
  { name: 'project', arg: '[name]', group: 'make' },
  { name: 'folder', arg: '[name]', group: 'make' },
  { name: 'board', arg: '[name]', group: 'make' },
  { name: 'animate', arg: '<name>', group: 'chat' },
  { name: 'clear', arg: '', group: 'chat' },
  { name: 'help', arg: '', group: 'chat' },
]

interface Row {
  key: string
  // the command the row runs, which /animate's moves share
  name: SlashCommand
  command: string
  arg: string
  desc: string
  group?: string
  run: () => string
}

const listStyle = css({
  position: 'relative',
  display: 'grid',
  minHeight: 0,
  margin: 0,
  overflowY: 'auto',
  padding: '0.375rem',
  listStyle: 'none',
  // with no matches, the no-match message stands alone and the empty listbox leaves the page and its padding
  '&:empty': { display: 'none' },
  '& [data-group]': {
    padding: '0.625rem 0.625rem 0.25rem',
    color: 'var(--on-raised-soft)',
    fontSize: '0.75rem',
    fontWeight: 600,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  '& [role="option"]': {
    display: 'grid',
    gap: '0.0625rem',
    padding: '0.4375rem 0.625rem',
    borderRadius: 'var(--row-r, 10px)',
    cornerShape: 'var(--corner, squircle)',
    cursor: 'pointer',
  },
  '& [aria-selected="true"]': { background: 'var(--card-butter)', color: 'var(--card-butter-ink)' },
  '& code': { fontSize: '0.9375rem', fontWeight: 600 },
  '& code span': { opacity: 0.6, fontWeight: 400 },
  '& [role="option"] > span': { color: 'var(--on-raised-soft)', fontSize: '0.875rem' },
  '& [aria-selected="true"] > span': { color: 'var(--card-butter-ink)' },
})

export const SlashDemo = clientEntry(import.meta.url, function SlashDemo(handle: Handle<{ copy: SlashCopy }>) {
  let started = false
  let text = '/'
  let selected = 0
  let reply = ''
  let welcome = 0

  // the welcome is picked here, in the browser, since the page is built once; the bubble becomes a live region in the
  // same update, so a screen reader isn't told about the swap, and it holds every welcome, so the swap moves nothing
  handle.queueTask(() => {
    welcome = Math.floor(Math.random() * handle.props.copy.bubbles.length)
    started = true
    handle.update()
  })

  // she says her hop line only when a Myra really hopped: none does with reduced motion, or when none is on screen
  let hop = () => {
    let event = new MyraMoveEvent('hop')
    document.dispatchEvent(event)
    return event.hopped ? handle.props.copy.hop.line : handle.props.copy.hop.still
  }

  function runOf(name: SlashCommand): () => string {
    if (name === 'animate') return hop
    let { reply } = handle.props.copy.commands[name]
    return () => reply
  }

  function rows(): Row[] {
    let { copy } = handle.props
    let typed = /^\/(\w*)/.exec(text)
    if (!typed) return []
    let name = (typed[1] ?? '').toLowerCase()
    // as in the app, /animate lists the moves she can make, filtered by the word after it
    let move = /^\/animate(?:\s+(\S*))?\s*$/i.exec(text)
    if (name === 'animate' && /^\/animate\s/i.test(text))
      return move && 'hop'.startsWith((move[1] ?? '').toLowerCase())
        ? [{ key: 'animate hop', name: 'animate', command: '/animate hop', arg: '', desc: copy.hop.desc, run: hop }]
        : []
    return commands
      .filter((command) => command.name.startsWith(name))
      .map((command) => ({
        key: command.name,
        name: command.name,
        command: `/${command.name}`,
        arg: command.arg,
        desc: copy.commands[command.name].desc,
        group: copy.groups[command.group],
        run: runOf(command.name),
      }))
  }

  // keeps the chosen row, and the heading above it, inside the list's fixed height. It sets the list's own scrollTop,
  // since scrollIntoView would scroll the page as well
  let reveal = () => {
    let list = document.getElementById('slash-list')
    let row = document.getElementById(`slash-${selected}`)
    if (!list || !row) return
    if (selected === 0) {
      list.scrollTop = 0
      return
    }
    let above = row.previousElementSibling
    let top = above instanceof HTMLElement && above.hasAttribute('data-group') ? above.offsetTop : row.offsetTop
    let bottom = row.offsetTop + row.offsetHeight
    if (top < list.scrollTop) list.scrollTop = top
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
  }

  let refresh = () => {
    handle.queueTask(reveal)
    handle.update()
  }

  // after a command runs, the list starts over at / with the command just run still highlighted, whether it was
  // tapped, clicked or chosen with Enter; /animate hop is listed as /animate there
  function run(row: Row | undefined) {
    if (!row) return
    reply = row.run()
    text = '/'
    selected = Math.max(0, rows().findIndex((each) => each.name === row.name))
    refresh()
  }

  return () => {
    let { copy } = handle.props
    let shown = rows()
    let replies = commands.flatMap((command) => (command.name === 'animate' ? [] : [copy.commands[command.name].reply]))
    let lines = [...copy.bubbles, ...replies, copy.hop.line, copy.hop.still]
    let active = shown[Math.min(selected, shown.length - 1)]
    let last = ''

    return (
      <div
        mix={css({
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 34rem) minmax(0, 1fr)',
          alignItems: 'center',
          gap: '1.5rem 3rem',
          '@media (max-width: 52rem)': { gridTemplateColumns: 'minmax(0, 1fr)' },
        })}
      >
        <div mix={[cardStyle, css({ overflow: 'hidden' })]}>
          {/* a fixed height, so filtering shortens the list without moving the input, Myra or the page below. The
              list sits at the bottom, against the input, in its usual order, so the space collects above it; it
              scrolls itself, so the scrolling box is the labelled listbox. Its rows move as it filters, so the browser must not anchor the
              page's scroll to one of them */}
          <div
            mix={css({
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              height: '20rem',
              overflowAnchor: 'none',
            })}
          >
            <ul id="slash-list" role={started ? 'listbox' : undefined} aria-label={copy.input} mix={listStyle}>
              {shown.map((row, index) => {
                let head = row.group && row.group !== last ? row.group : ''
                last = row.group ?? last
                let isActive = started && row === active
                return [
                  head ? (
                    <li key={`group ${head}`} data-group="" role={started ? 'presentation' : undefined}>
                      {head}
                    </li>
                  ) : null,
                  <li
                    key={row.key}
                    id={`slash-${index}`}
                    role={started ? 'option' : undefined}
                    aria-selected={started ? isActive : undefined}
                    mix={[on('mousedown', (event) => event.preventDefault()), on('click', () => run(row))]}
                  >
                    <code>
                      {row.command}
                      {row.arg ? <span> {row.arg}</span> : null}
                    </code>
                    <span>{row.desc}</span>
                  </li>,
                ]
              })}
            </ul>
            {shown.length === 0 ? (
              <p mix={css({ padding: '0.875rem 1rem', color: 'var(--on-raised-soft)' })}>{copy.empty}</p>
            ) : null}
          </div>
          {/* rendered on the server too, so the row takes its space before the island starts; hidden without JavaScript.
              The field is a well sunk into the panel, as Myra's chat field is in the app; a solid theme keeps the strip
              along the panel's foot */}
            <div
              mix={css({
                ':root:not([data-js]) &': { display: 'none' },
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                margin: '0 var(--well-pad, 0) var(--well-pad, 0)',
                padding: '0.75rem 1.125rem',
                borderRadius: 'var(--r-full, 0)',
                cornerShape: 'var(--corner, squircle)',
                boxShadow: 'var(--inset-shadow, inset 0 1px 0 var(--border))',
                '& input': {
                  flex: 1,
                  minWidth: 0,
                  border: 0,
                  outline: 0,
                  background: 'transparent',
                  color: 'var(--on-raised)',
                  font: '600 1rem ui-monospace, SFMono-Regular, Menlo, monospace',
                },
                '&:focus-within': { boxShadow: 'var(--inset-shadow, inset 0 1px 0 var(--border)), inset 0 0 0 2px var(--select)' },
                '& span': { color: 'var(--on-raised-soft)', fontSize: '0.875rem' },
              })}
            >
              <input
                type="text"
                role="combobox"
                aria-label={copy.input}
                aria-controls="slash-list"
                aria-expanded={shown.length > 0}
                aria-autocomplete="list"
                aria-activedescendant={active ? `slash-${shown.indexOf(active)}` : undefined}
                autocomplete="off"
                spellcheck={false}
                value={text}
                mix={[
                  on('input', (event) => {
                    text = event.currentTarget.value
                    selected = 0
                    refresh()
                  }),
                  on('keydown', (event) => {
                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                      event.preventDefault()
                      if (shown.length === 0) return
                      let step = event.key === 'ArrowDown' ? 1 : -1
                      selected = ((active ? shown.indexOf(active) : 0) + step + shown.length) % shown.length
                      refresh()
                    } else if (event.key === 'Enter') {
                      event.preventDefault()
                      run(active)
                    }
                  }),
                ]}
              />
              <span>{copy.hint}</span>
            </div>
        </div>
        <div
          mix={css({
            display: 'grid',
            justifyItems: 'center',
            gap: '0.75rem',
            '@media (max-width: 52rem)': {
              order: -1,
              gridTemplateColumns: 'minmax(0, 1fr) auto',
              alignItems: 'center',
              justifyItems: 'start',
            },
          })}
        >
          {/* every line Myra can say sits in the same spot, hidden but for the current one, so the bubble is always as
              tall as her longest line at this width and a reply never moves the list; screen readers hear only the
              current line */}
          <p
            aria-live={started ? 'polite' : undefined}
            mix={css({
              display: 'grid',
              '& > *': { gridArea: '1 / 1' },
              '& > [aria-hidden]': { visibility: 'hidden' },
              maxWidth: '16rem',
              padding: '0.625rem 1rem',
              borderRadius: '20px',
              cornerShape: 'var(--corner, squircle)',
              background: 'var(--card-butter)',
              color: 'var(--card-butter-ink)',
              fontFamily: 'var(--hand)',
              fontSize: '1.0625rem',
              lineHeight: 1.4,
              boxShadow: 'var(--float-shadow, 0 8px 24px rgba(var(--sh), calc(.14 * var(--sh-k))))',
            })}
          >
            <span>{reply || copy.bubbles[welcome]}</span>
            {lines.map((line, index) => (
              <span key={index} aria-hidden="true" data-nosnippet="">
                {line}
              </span>
            ))}
          </p>
          <Myra pose="hello" label={copy.myraAlt} size="clamp(4.25rem, 9vw, 7rem)" lazy />
        </div>
      </div>
    )
  }
})
