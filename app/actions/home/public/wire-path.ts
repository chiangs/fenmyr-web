import { clamp } from '../../../ui/public/scroll.ts'

export type Point = readonly [x: number, y: number]

// One piece of the wire: a straight drop or an S that also moves sideways, from one height to a lower one. reach holds how
// far down the page the wire has got after each equal share of the piece's length.
export interface Piece {
  d: string
  top: number
  bottom: number
  reach: readonly number[]
}

const samples = 48

function piece([x, y]: Point, [toX, toY]: Point): Piece {
  if (x === toX) return { d: `M${x} ${y}L${x} ${toY}`, top: y, bottom: toY, reach: [y, toY] }
  let middle = (y + toY) / 2
  // the curve's points, close enough together to measure along
  let points = Array.from({ length: samples * 4 + 1 }, (_, index): Point => {
    let t = index / (samples * 4)
    let s = 1 - t
    let blend = (a: number, b: number, c: number, d: number) => s ** 3 * a + 3 * s * s * t * b + 3 * s * t * t * c + t ** 3 * d
    return [blend(x, x, toX, toX), blend(y, middle, middle, toY)]
  })
  let along = 0
  let lengths = points.map((point, index) => {
    let before = points[index - 1] ?? point
    along += Math.hypot(point[0] - before[0], point[1] - before[1])
    return along
  })
  let reach = Array.from({ length: samples + 1 }, (_, index) => {
    let at = lengths.findIndex((length) => length >= (along * index) / samples - 1e-6)
    return points[at]?.[1] ?? toY
  })
  return { d: `M${x} ${y}C${x} ${middle} ${toX} ${middle} ${toX} ${toY}`, top: y, bottom: toY, reach }
}

// The wire through these points, as pieces, so scrolling redraws only the one its tip is in
export function wirePieces(points: readonly Point[]): Piece[] {
  return points.slice(1).flatMap((point, index) => {
    let from = points[index]
    return from && point[1] > from[1] ? [piece(from, point)] : []
  })
}

// The share of a piece's length that is above y
export function drawnTo({ top, bottom, reach }: Piece, y: number) {
  if (y <= top) return 0
  if (y >= bottom) return 1
  let steps = reach.length - 1
  let at = Math.max(0, reach.findLastIndex((each) => each <= y))
  let from = reach[at] ?? top
  let to = reach[at + 1] ?? bottom
  return clamp((at + (y - from) / (to - from || 1)) / steps)
}
