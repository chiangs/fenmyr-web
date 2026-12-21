import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { Goo } from './myra/goo.ts'
import type { Pose } from './myra/goo.ts'
import { MyraMoveEvent, myraEvent } from './myra-event.ts'

export interface MyraProps {
  pose: Pose
  label: string
  size: string
  lazy?: boolean
  // hops once the first time she comes into view, to greet whoever arrives
  greet?: boolean
  // makes her a button with this name that hops her twice when pressed, as /animate hop does
  press?: string
}

const reducedMotion = '(prefers-reduced-motion: reduce)'

function animate(canvas: HTMLCanvasElement, pose: Pose, greet: boolean, signal: AbortSignal): () => boolean {
  let goo = Goo(canvas, pose)
  let reduced = matchMedia(reducedMotion)
  let seen = false
  let frame = 0
  let last = 0
  let nextHop = 0
  let tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    if (now - last < 32) return
    last = now
    if (pose === 'hello' && now >= nextHop) {
      goo.hop()
      nextHop = now + 3000 + Math.random() * 3000
    }
    goo.draw(now, false)
  }
  let sync = () => {
    cancelAnimationFrame(frame)
    if (reduced.matches) goo.draw(0, true)
    else if (seen && document.visibilityState === 'visible') frame = requestAnimationFrame(tick)
  }
  let greeted = !greet
  let greeting = 0
  let observer = new IntersectionObserver((entries) => {
    seen = entries.at(-1)?.isIntersecting ?? seen
    sync()
    if (seen && !greeted && !reduced.matches) {
      greeted = true
      greeting = window.setTimeout(() => goo.hop(), 400)
    }
  })
  observer.observe(canvas)
  // /animate hop in the slash demo, or pressing her: two hops, 520 ms apart, as in the app, but only for a Myra on screen
  // and moving. It says whether she hopped.
  let second = 0
  let hopTwice = () => {
    if (!seen || reduced.matches) return false
    goo.hop()
    clearTimeout(second)
    second = window.setTimeout(() => goo.hop(), 520)
    nextHop = performance.now() + 4000
    return true
  }
  document.addEventListener(
    myraEvent,
    (event) => {
      if (event instanceof MyraMoveEvent && event.move === 'hop' && hopTwice()) event.hopped = true
    },
    { signal },
  )
  reduced.addEventListener('change', sync, { signal })
  document.addEventListener('visibilitychange', sync, { signal })
  signal.addEventListener('abort', () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    clearTimeout(second)
    clearTimeout(greeting)
  })
  goo.draw(0, true)
  return hopTwice
}

const pixelArt = css({ flex: 'none', display: 'block', maxWidth: '100%', height: 'auto', imageRendering: 'pixelated' })

const pressStyle = css({
  display: 'block',
  padding: 0,
  border: 0,
  borderRadius: '16px',
  background: 'none',
  cursor: 'pointer',
  touchAction: 'manipulation',
})

export const Myra = clientEntry(import.meta.url, function Myra(handle: Handle<MyraProps>) {
  let started = false
  // with reduced motion she can't hop, so she is no button
  let still = false
  let hop = () => false
  handle.queueTask(() => {
    let reduced = matchMedia(reducedMotion)
    let sync = () => {
      still = reduced.matches
      handle.update()
    }
    reduced.addEventListener('change', sync, { signal: handle.signal })
    started = true
    sync()
  })

  return () => {
    let { pose, label, size, lazy, greet = false, press } = handle.props

    if (!started) {
      return (
        <img
          src={`/images/myra-${pose}-still.png`}
          alt={label}
          width={136}
          height={160}
          loading={lazy ? 'lazy' : undefined}
          style={{ width: size }}
          mix={pixelArt}
        />
      )
    }

    let canvas = (
      <canvas
        id={handle.id}
        role="img"
        aria-label={label}
        width={136}
        height={160}
        style={{ width: size }}
        mix={[
          pixelArt,
          ref((element, signal) => {
            hop = animate(element, pose, greet, signal)
          }),
        ]}
      />
    )
    if (!press || still) return canvas
    return (
      <button
        type="button"
        aria-label={press}
        // a button's content is not read, so her label describes it
        aria-describedby={handle.id}
        mix={[
          pressStyle,
          on('click', () => {
            hop()
          }),
        ]}
      >
        {canvas}
      </button>
    )
  }
})
