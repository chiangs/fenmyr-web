// What an island that follows the page's scroll shares: positions are measured when the layout changes, and a frame reads
// only the scroll position, so scrolling never makes the browser work out the layout again.

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))
export const mix = (from: number, to: number, share: number) => from + (to - from) * share

// An element's top on the page where the layout puts it, whatever a scroll-driven transform does to it meanwhile
export function pageTop(element: HTMLElement) {
  let top = 0
  let at: Element | null = element
  while (at instanceof HTMLElement) {
    top += at.offsetTop
    at = at.offsetParent
  }
  return top
}

// Calls measure once, and again after the page or the window changes size, and draw after it and on each frame the page
// scrolled in. measure may read the layout; draw should only write.
export function followScroll(signal: AbortSignal, measure: () => void, draw: (y: number) => void) {
  let frame = 0
  let stale = true
  let run = () => {
    frame = 0
    if (stale) measure()
    stale = false
    draw(scrollY)
  }
  let queue = () => {
    if (!frame) frame = requestAnimationFrame(run)
  }
  let remeasure = () => {
    stale = true
    queue()
  }
  // before the browser paints the new layout, so nothing placed from a page position is a frame behind it
  let sizes = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    stale = true
    run()
  })
  sizes.observe(document.body)
  addEventListener('scroll', queue, { passive: true, signal })
  addEventListener('resize', remeasure, { passive: true, signal })
  signal.addEventListener('abort', () => {
    sizes.disconnect()
    cancelAnimationFrame(frame)
  })
  queue()
}
