import { clientEntry, css, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { followScroll, pageTop } from '../../../ui/public/scroll.ts'
import { drawnTo, wirePieces } from './wire-path.ts'
import type { Piece, Point } from './wire-path.ts'

export interface WireProps {
  // ids of the elements it starts under, passes through the middle of, and ends beside
  from: string
  to: string
}

const narrow = '(max-width: 52rem)'
const reducedMotion = '(prefers-reduced-motion: reduce)'
// how far down the screen the drawn end stays
const tip = 0.6

const wireStyle = css({
  position: 'absolute',
  inset: 0,
  zIndex: -1,
  width: '100%',
  height: '100%',
  overflow: 'visible',
  pointerEvents: 'none',
  fill: 'none',
  '--wire-bed': 'color-mix(in oklab, var(--board) 90%, var(--sink-lo))',
  '& path': { strokeWidth: 9, strokeLinecap: 'round' },
  // the groove: shade along its top left, light along its bottom right, and its floor. Clear and Lantern draw a flat line
  '& [data-part="shade"]': { stroke: 'var(--sink-lo, transparent)', transform: 'translate(-1px, -1px)' },
  '& [data-part="light"]': { stroke: 'var(--sink-hi, transparent)', transform: 'translate(1.3px, 1.3px)' },
  '& [data-part="floor"]': { stroke: 'var(--wire-bed, var(--dot))', strokeWidth: 7 },
  '& [data-part="drawn"]': { stroke: 'var(--pink-deep)', strokeWidth: 3.5, strokeDasharray: '1 2', strokeDashoffset: 1, opacity: 0 },
  '@media print': { display: 'none' },
})

const endStyle = css({
  position: 'absolute',
  display: 'grid',
  placeItems: 'center',
  width: '3.5rem',
  height: '3.5rem',
  margin: '-1.75rem',
  borderRadius: '50%',
  background: 'var(--raised-fill, var(--card-white))',
  boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))',
  pointerEvents: 'none',
  '& img': { width: '2.1rem', height: '2.1rem', opacity: 0.35, scale: 0.7 },
  '&[data-lit]': { boxShadow: 'var(--raised-shadow-sm, 0 0 0 2px var(--pink-deep))' },
  '&[data-lit] img': { opacity: 1, scale: 1 },
  '@media (prefers-reduced-motion: no-preference)': {
    transition: 'box-shadow 300ms',
    '& img': { transition: 'opacity 300ms, scale 700ms var(--seg-ease)' },
  },
  '@media print': { display: 'none' },
})

// One wire down the page, in a groove pressed into the board: it leaves the hero's screenshot, runs down the side past the
// sections, crosses the middle on each trip between chapters, and ends in a cloudberry at Install, which rises when the wire
// reaches it. The accent fills the groove as the page scrolls; with reduced motion it is full. It is decoration, so without
// JavaScript there is none.
export const Wire = clientEntry(import.meta.url, function Wire(handle: Handle<WireProps>) {
  let svg: SVGSVGElement | undefined
  let end: HTMLElement | undefined
  let pieces: Piece[] = []
  let last: Point = [0, 0]
  let shape = ''

  handle.queueTask(() => {
    let page = svg?.closest('main')
    if (!page || handle.signal.aborted) return
    let phone = matchMedia(narrow)
    let calm = matchMedia(reducedMotion)
    let pageY = 0
    let drawn: number[] = []
    let ready = false

    let measure = () => {
      let start = document.getElementById(handle.props.from)
      let target = document.getElementById(handle.props.to)
      if (!start || !target) return
      pageY = pageTop(page)
      let top = (element: HTMLElement) => pageTop(element) - pageY
      let width = page.clientWidth
      let gutter = Number.parseFloat(getComputedStyle(page).paddingLeft)
      let middle = width / 2
      let lane = phone.matches ? width - gutter / 2 : width - gutter - 52
      let from = top(start) + start.offsetHeight - 60
      let endY = top(target) + (phone.matches ? 14 : 52)
      let points: Point[] = [[middle, from], [lane, from + 230]]
      for (let trip of page.querySelectorAll<HTMLElement>('[data-trip]')) {
        let y = top(trip)
        let height = trip.offsetHeight
        if (height) points.push([lane, y - 40], [middle, y + height * 0.42], [middle, y + height * 0.58], [lane, y + height + 40])
      }
      last = [phone.matches ? width - gutter - 30 : lane, endY]
      points.push([lane, endY - 60], last)
      let next = points.join(' ')
      if (next === shape) return
      shape = next
      pieces = wirePieces(points)
      drawn = []
      // the new pieces are on the page only once this has rendered them
      ready = false
      void handle.update().then(() => {
        ready = true
        draw(scrollY)
      })
    }

    let draw = (y: number) => {
      let line = calm.matches ? Infinity : y + innerHeight * tip - pageY
      if (!ready) return
      let paths = svg?.querySelectorAll<SVGPathElement>('[data-part="drawn"]') ?? []
      pieces.forEach((piece, index) => {
        let share = drawnTo(piece, line)
        let path = paths[index]
        if (!path || share === drawn[index]) return
        drawn[index] = share
        path.style.strokeDashoffset = String(1 - share)
        path.style.opacity = share > 0 ? '1' : '0'
      })
      end?.toggleAttribute('data-lit', pieces.length > 0 && line >= last[1])
    }
    followScroll(handle.signal, measure, draw)
    calm.addEventListener('change', () => draw(scrollY), { signal: handle.signal })
  })

  return () => {
    let groove = pieces.map((piece) => piece.d).join('')
    return (
      <>
        <svg aria-hidden="true" mix={[wireStyle, ref((node) => (svg = node))]}>
          {['shade', 'light', 'floor'].map((part) => (
            <path key={part} data-part={part} d={groove} />
          ))}
          {pieces.map((piece, index) => (
            <path key={`${shape} ${index}`} data-part="drawn" d={piece.d} pathLength={1} />
          ))}
        </svg>
        <div
          aria-hidden="true"
          hidden={pieces.length === 0}
          style={{ left: `${last[0]}px`, top: `${last[1]}px` }}
          mix={[endStyle, css({ '&[hidden]': { display: 'none' } }), ref((node) => (end = node))]}
        >
          <img src="/images/mark.svg" alt="" width={256} height={256} loading="lazy" />
        </div>
      </>
    )
  }
})
