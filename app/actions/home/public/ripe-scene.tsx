import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import type { RipeCopy, RipeStep } from '../../../content/content.ts'
import { cardStyle } from '../../../ui/public/card.ts'
import { MyraMoveEvent } from '../../../ui/public/myra-event.ts'
import { clamp, followScroll, pageTop } from '../../../ui/public/scroll.ts'
import { sceneFrame } from './scene-frame.ts'
import { finishedStyle, noteLook, phoneStyle, stageStyle, trackStyle, wordsStyle } from './scene-style.ts'

const steps: readonly RipeStep[] = ['catch', 'sort', 'shape', 'try']
const tones = ['butter', 'mint', 'sky', 'pink', 'lilac', 'butter'] as const

// Shown in place of the four steps' cards, where motion is allowed and the screen is tall enough for the whole board.
// ripe-path.tsx hides those then, from the first paint, so nothing moves when this starts, and shows them again if it never
// does.
export const withScene = ':root[data-ripe-scene] &'
export const motionAllowed = '@media screen and (min-height: 38rem) and (prefers-reduced-motion: no-preference)'

const sceneStyle = css({ display: 'none', [motionAllowed]: { [withScene]: { display: 'block' } } })

// The board slows as it crosses the screen, so its scene has time to play, but it never stops the scroll: the room under
// it, --room, is how far it is carried down while the page moves on. The browser moves it, not the script. Without
// scroll-driven animation it sticks under the header for that room instead.
const slowStyle = css({
  '--room': '58svh',
  '@media (min-height: 64rem)': { '--room': '42svh' },
  viewTimelineName: '--scene',
  '&::after': { content: '""', display: 'block', height: 'var(--room)' },
})

const boardStyle = css({
  padding: 'var(--well-pad, 12px)',
  '@keyframes scene-drift': { to: { transform: 'translateY(var(--room))' } },
  '@supports (animation-timeline: view()) and (animation-range: entry)': {
    [motionAllowed]: {
      '&[data-ready]': {
        animation: 'scene-drift linear both',
        animationTimeline: '--scene',
        animationRange: 'cover var(--from) cover var(--till)',
      },
    },
  },
  '@supports not ((animation-timeline: view()) and (animation-range: entry))': { position: 'sticky', top: 'calc(var(--header-h) + 0.875rem)' },
  '@media (max-width: 52rem)': { top: '0.875rem' },
})

const px = (value: number) => `${value.toFixed(2)}px`

// Scattered notes become a prototype as the visitor scrolls. The scene starts once the whole board is on screen, so the
// first step is seen, and is over by the time the board reaches the top.
export const RipeScene = clientEntry(import.meta.url, function RipeScene(handle: Handle<{ copy: RipeCopy }>) {
  let slow: HTMLElement | undefined
  let board: HTMLElement | undefined
  let stage: HTMLElement | undefined
  let pressed = false
  let release = 0

  handle.queueTask(() => {
    if (!slow || !board || !stage || handle.signal.aborted) return
    let [slowBox, boardBox, stageBox] = [slow, board, stage]
    document.documentElement.setAttribute('data-ripe-scene', 'on')
    let phone = matchMedia('(max-width: 52rem)')
    let part = (name: string) => Array.from(boardBox.querySelectorAll<HTMLElement>(`[data-scene="${name}"]`))
    let [notes, names, words] = [part('note'), part('name'), part('words')]
    let [frame, track, button] = [part('phone')[0], part('track')[0], part('button')[0]]
    let size = { width: 0, height: 0 }
    // the scroll position the scene starts at, and how far it runs
    let run = { from: 0, length: 1 }
    let shown = -1

    let measure = () => {
      size = { width: stageBox.clientWidth, height: stageBox.clientHeight }
      shown = -1
      // where the board rests at the end and what the header's island covers, at the top or, on a phone, at the bottom
      let rest = phone.matches ? 14 : 90
      let foot = phone.matches ? 84 : 14
      let start = Math.max(rest + Math.min(90, innerHeight * 0.08), innerHeight - foot - boardBox.offsetHeight)
      run = { from: pageTop(slowBox) - start, length: start - rest + slowBox.offsetHeight - boardBox.offsetHeight }
      boardBox.style.setProperty('--from', px(innerHeight - start))
      boardBox.style.setProperty('--till', px(innerHeight - start + run.length))
      boardBox.setAttribute('data-ready', '')
    }

    let draw = (y: number) => {
      let progress = clamp((y - run.from) / run.length)
      if (progress === shown || size.width === 0) return
      shown = progress
      let now = sceneFrame(progress, size.width, size.height)
      now.notes.forEach((each, index) => {
        let note = notes[index]
        if (!note) return
        note.style.width = px(each.width)
        note.style.height = px(each.height)
        note.style.transform = `translate(${px(each.x)}, ${px(each.y)}) rotate(${each.turn.toFixed(2)}deg)`
        note.style.opacity = String(each.landed)
        note.style.setProperty('--note', String(each.note))
        note.style.setProperty('--wire', String(each.wire))
        note.style.setProperty('--part', String(each.part))
      })
      if (frame) {
        frame.style.left = px(now.phone.x)
        frame.style.top = px(now.phone.y)
        frame.style.width = px(now.phone.width)
        frame.style.height = px(now.phone.height)
        frame.style.opacity = String(now.phone.shown)
        frame.style.setProperty('--sketched', String(now.phone.sketched))
      }
      // out of the keyboard's and a screen reader's way until it is there to press
      if (button) button.style.visibility = (now.notes.at(4)?.part ?? 0) > 0.9 ? 'visible' : 'hidden'
      track?.style.setProperty('--berry', now.berry.toFixed(4))
      for (let list of [names, words]) list.forEach((each, index) => each.toggleAttribute('data-now', index === now.step))
    }
    followScroll(handle.signal, measure, draw)
    let resized = new ResizeObserver(() => {
      measure()
      draw(scrollY)
    })
    resized.observe(stageBox)
    handle.signal.addEventListener('abort', () => {
      resized.disconnect()
      clearTimeout(release)
    })
  })

  let press = () => {
    pressed = true
    document.dispatchEvent(new MyraMoveEvent('hop'))
    clearTimeout(release)
    release = window.setTimeout(() => {
      pressed = false
      handle.update()
    }, 2600)
    handle.update()
  }

  return () => {
    let { copy } = handle.props
    let { scene } = copy
    let finished = [
      <span key="title" data-part="title">{scene.notes[0]}</span>,
      <span key="picture" data-part="picture"><i /><b /><b /><b /></span>,
      <span key="day" data-part="field">{scene.day}</span>,
      <span key="baskets" data-part="field">{scene.baskets}</span>,
      <button key="button" type="button" data-part="button" data-scene="button" style={{ visibility: 'hidden' }} mix={on('click', press)}>
        {pressed ? scene.pressed : scene.button}
      </button>,
      <span key="bring" data-part="small">{scene.bring}</span>,
    ]

    return (
      <div mix={sceneStyle}>
        <div mix={[slowStyle, ref((node) => (slow = node))]}>
          <div data-rmx-preserve-attrs="data-ready style" mix={[cardStyle, boardStyle, ref((node) => (board = node))]}>
            <div mix={[stageStyle, ref((node) => (stage = node))]}>
              <div aria-hidden="true" data-scene="phone" mix={phoneStyle} />
              {scene.notes.map((note, index) => (
                <div key={note} data-scene="note" mix={noteLook}>
                  <span aria-hidden="true" data-look="note" style={{ background: `var(--card-${tones[index] ?? 'butter'})` }}>
                    {note}
                  </span>
                  <span aria-hidden="true" data-look="wire" />
                  {/* only the button is more than a picture */}
                  <span aria-hidden={index === 4 ? undefined : true} data-look="part" mix={finishedStyle}>
                    {finished[index]}
                  </span>
                </div>
              ))}
            </div>
            <div aria-hidden="true" data-scene="track" mix={trackStyle}>
              {steps.map((step) => (
                <span key={step} data-scene="name">{copy.steps[step].name}</span>
              ))}
            </div>
            <ol mix={wordsStyle}>
              {steps.map((step) => (
                <li key={step} data-scene="words">
                  <span>{copy.steps[step].name}. </span>
                  {copy.steps[step].body}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    )
  }
})
