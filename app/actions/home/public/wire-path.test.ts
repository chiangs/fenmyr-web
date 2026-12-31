import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { drawnTo, wirePieces } from './wire-path.ts'
import type { Point } from './wire-path.ts'

const points: Point[] = [[500, 100], [900, 400], [900, 1000], [500, 1300]]

describe('the wire', () => {
  it('is one unbroken line down the page', () => {
    let pieces = wirePieces(points)
    assert.equal(pieces.length, 3)
    pieces.forEach((piece, index) => {
      assert.equal(piece.top, points[index]?.[1])
      assert.equal(piece.bottom, points[index + 1]?.[1])
      assert.ok(piece.reach.every((y, at) => y >= (piece.reach[at - 1] ?? y)), 'the wire goes back up')
    })
  })

  it('leaves out a piece that would go up, as when a page is too short for it', () => {
    assert.equal(wirePieces([[0, 100], [50, 300], [50, 250]]).length, 1)
  })

  it('draws down to the reading line and no further', () => {
    for (let piece of wirePieces(points)) {
      assert.equal(drawnTo(piece, piece.top - 1), 0)
      assert.equal(drawnTo(piece, piece.bottom + 1), 1)
      let last = 0
      for (let y = piece.top; y <= piece.bottom; y += 5) {
        let share = drawnTo(piece, y)
        assert.ok(share >= last && share <= 1, `the wire jumps back at ${y}`)
        last = share
      }
    }
    let [, drop] = wirePieces(points)
    assert.ok(drop)
    assert.equal(drawnTo(drop, 700), 0.5)
  })
})
