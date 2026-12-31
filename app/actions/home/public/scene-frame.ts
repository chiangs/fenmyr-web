import { clamp, mix } from '../../../ui/public/scroll.ts'

// Where the notes of From budding idea to harvest are at any point of its scene. progress runs from 0 to 1 as the scene
// scrolls: the notes are caught one by one, line up in rows, become the parts of a wireframe on a phone, and the
// wireframe turns into a prototype.

// each note's place among the scattered ones, as a share of the room, and its tilt
const scattered = [
  [0.05, 0.1, -5],
  [0.62, 0.05, 4],
  [0.33, 0.3, 3],
  [0.7, 0.58, -4],
  [0.08, 0.62, 6],
  [0.4, 0.68, -3],
] as const

// the parts' heights on the phone, in the notes' order; the picture, the second, takes the room that is left
const heights = [26, 0, 38, 38, 42, 20]
const gap = 9

const ease = (t: number) => t * t * (3 - 2 * t)
const during = (progress: number, from: number, to: number) => ease(clamp((progress - from) / (to - from)))

interface NoteFrame {
  x: number
  y: number
  width: number
  height: number
  turn: number
  // how far it has landed, and how much of it is a note, a wireframe part and the finished part
  landed: number
  note: number
  wire: number
  part: number
}

interface SceneSizes {
  // the page position of the box the board drifts down, the screen, that box and the board
  top: number
  screen: number
  box: number
  board: number
  // whether the header's island floats at the bottom
  phone: boolean
}

// The scroll position the scene starts at and how far it runs. It starts once the whole board is on screen, clear of the
// island, and ends as the board comes to rest at the top. The board's drift, in CSS, and the notes both follow these, so
// neither can start without the other.
export function sceneRun({ top, screen, box, board, phone }: SceneSizes) {
  let rest = phone ? 14 : 90
  let foot = phone ? 84 : 14
  let start = Math.max(rest + Math.min(90, screen * 0.08), screen - foot - board)
  return { from: top - start, length: start - rest + box - board }
}

export interface SceneFrame {
  phone: { x: number; y: number; width: number; height: number; shown: number; sketched: number }
  notes: NoteFrame[]
  step: 0 | 1 | 2 | 3
  // the berry's place on the track, so it passes each step's name as that step begins
  berry: number
}

const stepStarts = [0.27, 0.5, 0.75] as const
const berryAt = [
  [0, 0.02],
  [0.14, 0.11],
  [0.27, 0.25],
  [0.38, 0.37],
  [0.5, 0.5],
  [0.62, 0.63],
  [0.75, 0.76],
  [0.9, 0.89],
  [1, 0.89],
] as const

function berryPlace(progress: number) {
  let next = berryAt.findIndex(([at]) => at >= progress)
  let to = berryAt[next]
  let from = berryAt[next - 1]
  if (!to || !from) return berryAt[0][1]
  return mix(from[1], to[1], (progress - from[0]) / (to[0] - from[0]))
}

export function sceneFrame(progress: number, width: number, height: number): SceneFrame {
  let p = clamp(progress)
  let noteWidth = clamp(width * 0.27, 88, 168)
  let noteHeight = noteWidth * 0.6
  let space = clamp(width * 0.03, 10, 26)
  let phone = { width: Math.min(230, width * 0.66), height: height - 28 }
  let phoneX = (width - phone.width) / 2
  let picture = Math.max(0, phone.height - 32 - heights.reduce((sum, each) => sum + each, 0) - gap * (heights.length - 1))
  let slotY = 14 + 16

  let notes = scattered.map(([x, y, turn], index): NoteFrame => {
    let slot = { x: phoneX + 16, y: slotY, width: phone.width - 32, height: heights[index] || picture }
    slotY += slot.height + gap
    let late = index * 0.012
    let sorted = during(p, 0.27 + late, 0.4 + late)
    let shaped = during(p, 0.5 + late, 0.65 + late)
    let wired = during(p, 0.54 + late, 0.65 + late)
    let part = during(p, 0.75 + late * 1.6, 0.84 + late * 1.6)
    // the first note is there from the start, so the scene never opens on an empty board
    let landed = index === 0 ? 1 : during(p, -0.01 + index * 0.02, 0.05 + index * 0.02)
    let rowX = (width - noteWidth * 3 - space * 2) / 2 + (index % 3) * (noteWidth + space)
    let rowY = (height - noteHeight * 2 - space) / 2 + (index > 2 ? noteHeight + space : 0)
    return {
      x: mix(mix(x * (width - noteWidth) * 1.25, rowX, sorted), slot.x, shaped),
      y: mix(mix(y * (height - noteHeight) * 1.2, rowY, sorted), slot.y, shaped) - (1 - landed) * 30,
      width: mix(noteWidth, slot.width, shaped),
      height: mix(noteHeight, slot.height, shaped),
      turn: turn * (1 - sorted),
      landed,
      note: 1 - wired,
      wire: wired * (1 - part),
      part,
    }
  })

  return {
    phone: { x: phoneX, y: 14, ...phone, shown: during(p, 0.48, 0.6), sketched: 1 - during(p, 0.78, 0.9) },
    notes,
    step: p < stepStarts[0] ? 0 : p < stepStarts[1] ? 1 : p < stepStarts[2] ? 2 : 3,
    berry: berryPlace(p),
  }
}
