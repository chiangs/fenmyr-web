import { clientEntry, css, ref } from 'remix/component'
import type { Handle } from 'remix/component'

// The dots under a row of tiles at 52rem and below, where the row scrolls sideways: one for each tile, the current one
// filled with the accent. They are decoration, since the row itself scrolls by swipe and by keyboard. The space they take
// is held from the first paint, and they show once this has counted the tiles the page shows, since the work section
// hides its picked feature's tile. Without JavaScript, nothing would follow the row, so there are none.
const dotsStyle = css({
  display: 'none',
  '@media (max-width: 52rem)': {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.5rem',
    height: '0.5rem',
    marginTop: '0.25rem',
    visibility: 'hidden',
  },
  '&[data-ready]': { visibility: 'visible' },
  ':root:not([data-js]) &': { display: 'none' },
  '& span': {
    flex: 'none',
    width: '0.5rem',
    height: '0.5rem',
    borderRadius: '50%',
    background: 'color-mix(in oklab, var(--ink-soft) 35%, transparent)',
  },
  '& span[hidden]': { display: 'none' },
  '& span[data-current]': { background: 'var(--accent-text)' },
  '@media (prefers-reduced-motion: no-preference)': { '& span': { transition: 'background-color 200ms' } },
})

// Sits right after the row it follows, which is its previous element
export const TileDots = clientEntry(import.meta.url, function TileDots(handle: Handle<{ count: number }>) {
  let dots: HTMLElement | undefined
  let shown: boolean[] = []
  let current = 0
  let ready = false

  handle.queueTask(() => {
    let row = dots?.previousElementSibling
    if (!(row instanceof HTMLElement) || handle.signal.aborted) return
    let frame = 0
    // the current tile is the one nearest where the row snaps, its start; at the end of the row, the last one
    let sync = () => {
      frame = 0
      let tiles = Array.from(row.querySelectorAll<HTMLElement>('li'))
      let visible = tiles.filter((tile) => tile.getClientRects().length > 0)
      let start = row.getBoundingClientRect().left + (Number.parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0)
      let atEnd = row.scrollLeft > 0 && row.scrollLeft >= row.scrollWidth - row.clientWidth - 2
      let nearest = visible.reduce<HTMLElement | undefined>((best, tile) => {
        if (!best) return tile
        let gap = (each: Element) => Math.abs(each.getBoundingClientRect().left - start)
        return gap(tile) < gap(best) ? tile : best
      }, undefined)
      // in the deck a waiting tile is at the start too, so the current one is the first not yet more than half gone; the
      // ones under it are marked, so tile-motion.tsx holds their drawings back
      let first = visible[0]
      let deck = first !== undefined && getComputedStyle(first).position === 'sticky'
      let top = visible.find((tile) => tile.getBoundingClientRect().left - start > -tile.offsetWidth / 2)
      let at = tiles.indexOf((deck ? top : atEnd ? visible.at(-1) : nearest) ?? visible[0] ?? tiles[0])
      tiles.forEach((tile, index) => tile.toggleAttribute('data-covered', deck && index > at))
      let nowShown = tiles.map((tile) => visible.includes(tile))
      if (ready && at === current && nowShown.every((each, index) => each === shown[index])) return
      current = at
      shown = nowShown
      ready = true
      handle.update()
    }
    let queue = () => {
      if (!frame) frame = requestAnimationFrame(sync)
    }
    // A covered tile counts as on screen, so the browser doesn't scroll to one that find in page or a screen reader selects,
    // or that takes focus. This brings it to the top, and one already swiped off back.
    let bringUp = (node: Node | null) => {
      let tile = (node instanceof Element ? node : node?.parentElement)?.closest('li')
      if (!tile || !row.contains(tile) || getComputedStyle(tile).position !== 'sticky') return
      let tiles = Array.from(row.querySelectorAll('li'))
      if (tiles.indexOf(tile) === current) return
      let place = tiles.filter((each) => each.getClientRects().length > 0).indexOf(tile)
      let stop = row.querySelectorAll<HTMLElement>('[data-stop]')[place]
      if (stop) row.scrollTo({ left: stop.offsetLeft })
    }
    document.addEventListener('selectionchange', () => bringUp(getSelection()?.anchorNode ?? null), { signal: handle.signal })
    row.addEventListener('focusin', (event) => bringUp(event.target instanceof Node ? event.target : null), { signal: handle.signal })
    row.addEventListener('scroll', queue, { passive: true, signal: handle.signal })
    addEventListener('resize', queue, { signal: handle.signal })
    handle.signal.addEventListener('abort', () => cancelAnimationFrame(frame))
    sync()
  })

  return () => (
    <div aria-hidden="true" data-ready={ready ? '' : undefined} mix={[dotsStyle, ref((node) => (dots = node))]}>
      {Array.from({ length: handle.props.count }, (_, index) => (
        <span
          key={index}
          hidden={ready && !shown[index]}
          data-current={ready && index === current ? '' : undefined}
        />
      ))}
    </div>
  )
})
