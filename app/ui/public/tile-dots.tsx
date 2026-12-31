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
      // in the stack every covered tile is near the start, so the current one is the last to come more than half way
      let first = visible[0]
      let stacked = first !== undefined && getComputedStyle(first).position === 'sticky'
      let top = visible.findLast((tile) => tile.getBoundingClientRect().left - start < tile.offsetWidth / 2)
      let at = tiles.indexOf((stacked ? top : atEnd ? visible.at(-1) : nearest) ?? visible[0] ?? tiles[0])
      let nowShown = tiles.map((tile) => visible.includes(tile))
      if (ready && at === current && nowShown.every((each, index) => each === shown[index])) return
      visible.forEach((tile, index) => tile.style.setProperty('--i', String(index)))
      row.style.setProperty('--n', String(visible.length))
      current = at
      shown = nowShown
      ready = true
      handle.update()
    }
    let queue = () => {
      if (!frame) frame = requestAnimationFrame(sync)
    }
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
