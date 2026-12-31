import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { sceneFrame, sceneRun } from './scene-frame.ts'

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

  it('has the whole board on screen from its first step to its last', () => {
    let screens = [
      { screen: 664, board: 520, phone: true },
      { screen: 831, board: 591, phone: true },
      { screen: 1180, board: 640, phone: true },
      { screen: 900, board: 640, phone: false },
      { screen: 1400, board: 650, phone: false },
    ]
    for (let { screen, board, phone } of screens) {
      let room = screen * 0.58
      let top = 1000
      let { from, length } = sceneRun({ top, screen, box: board + room, board, phone })
      // the board's top on screen: its place on the page, plus how far it has drifted, less the scroll
      let at = (progress: number) => top + room * progress - (from + length * progress)
      for (let progress of [0, 0.5, 1]) {
        assert.ok(at(progress) >= (phone ? 14 : 90) - 0.01, `the board's top leaves a ${screen}px screen at ${progress}`)
        assert.ok(at(progress) + board <= screen, `the board's foot leaves a ${screen}px screen at ${progress}`)
      }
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
