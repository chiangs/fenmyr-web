import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { sceneFrame } from './scene-frame.ts'

const sizes = [[330, 300], [700, 460], [1080, 420]] as const

describe('the scene', () => {
  it('opens on the first note alone, and ends on the prototype', () => {
    for (let [width, height] of sizes) {
      let first = sceneFrame(0, width, height)
      assert.equal(first.step, 0)
      assert.equal(first.notes.filter((note) => note.landed > 0.2).length, 1, 'the board should open on one note')
      let end = sceneFrame(1, width, height)
      assert.equal(end.step, 3)
      assert.ok(end.notes.every((note) => note.part === 1 && note.note === 0), 'a note is left at the end')
    }
  })

  it('keeps every note inside the board', () => {
    for (let [width, height] of sizes) {
      for (let p = 0; p <= 1; p += 0.01) {
        for (let note of sceneFrame(p, width, height).notes) {
          if (note.landed < 1) continue
          assert.ok(note.x >= 0 && note.x + note.width <= width, `a note leaves the side of a ${width}px board at ${p}`)
          assert.ok(note.y >= 0 && note.y + note.height <= height, `a note leaves the top or foot of a ${height}px board at ${p}`)
        }
      }
    }
  })

  it('goes through the four steps in order, with the berry never going back', () => {
    let steps: number[] = []
    let berry = 0
    for (let p = 0; p <= 1; p += 0.01) {
      let frame = sceneFrame(p, 700, 460)
      if (steps.at(-1) !== frame.step) steps.push(frame.step)
      assert.ok(frame.berry >= berry)
      berry = frame.berry
    }
    assert.deepEqual(steps, [0, 1, 2, 3])
  })
})
