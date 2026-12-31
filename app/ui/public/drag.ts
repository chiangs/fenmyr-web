// Follows a finger or the mouse from where it presses an element. move gets how far it has gone, once that is far enough
// to be a drag and not a press; end gets the same, how fast it went down in pixels a millisecond, and whether it was one.
// A drag never also counts as a press: its click is stopped, along with what the browser would do for it.
export interface Drag {
  move(dx: number, dy: number): void
  end(dx: number, dy: number, speed: number, dragged: boolean): void
}

const threshold = 8

export function followDrag(element: HTMLElement, signal: AbortSignal, drag: Drag) {
  let from: { x: number; y: number; time: number; moved: boolean } | undefined
  let justDragged = false

  let finish = (event: PointerEvent) => {
    if (!from) return
    let { x, y, time, moved } = from
    from = undefined
    justDragged = moved
    setTimeout(() => (justDragged = false), 50)
    let dy = event.clientY - y
    drag.end(event.clientX - x, dy, dy / Math.max(1, event.timeStamp - time), moved && event.type !== 'pointercancel')
  }
  element.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return
      from = { x: event.clientX, y: event.clientY, time: event.timeStamp, moved: false }
      element.setPointerCapture(event.pointerId)
    },
    { signal },
  )
  element.addEventListener(
    'pointermove',
    (event) => {
      if (!from) return
      let dx = event.clientX - from.x
      let dy = event.clientY - from.y
      if (Math.hypot(dx, dy) > threshold) from.moved = true
      if (from.moved) drag.move(dx, dy)
    },
    { signal },
  )
  element.addEventListener('pointerup', finish, { signal })
  element.addEventListener('pointercancel', finish, { signal })
  element.addEventListener(
    'click',
    (event) => {
      if (!justDragged) return
      event.preventDefault()
      event.stopPropagation()
    },
    { capture: true, signal },
  )
}
