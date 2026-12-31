import { clientEntry } from 'remix/component'
import type { Handle } from 'remix/component'

// cards that come into view together rise one after another, this far apart
const step = 80

// Sinks each [data-card] below the screen into the board and lets it rise once its top is well on screen, 26% up from the
// bottom, so the visitor sees it happen. rise.ts has the look. A card already on screen when this starts stays as it is,
// and a card rises once.
export const CardRise = clientEntry(import.meta.url, function CardRise(handle: Handle) {
  handle.queueTask(() => {
    let signal = handle.signal
    if (signal.aborted) return
    let root = document.documentElement
    let known = new WeakSet<Element>()
    let seen = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
          .forEach(({ target }, index) => {
            seen.unobserve(target)
            if (!(target instanceof HTMLElement)) return
            target.style.setProperty('--rise-delay', `${index * step}ms`)
            target.removeAttribute('data-sunk')
          })
      },
      { rootMargin: '0px 0px -26% 0px' },
    )
    // every card is watched, including ones an in-place navigation puts on the page later
    let watch = () => {
      let fresh = Array.from(document.querySelectorAll('[data-card]')).filter((card) => !known.has(card))
      let below = fresh.filter((card) => card.getBoundingClientRect().top >= innerHeight)
      for (let card of fresh) known.add(card)
      for (let card of below) {
        card.setAttribute('data-sunk', '')
        seen.observe(card)
      }
    }
    watch()
    root.setAttribute('data-card-rise', '')
    // a new page's cards are measured a frame later, once it has been scrolled to where the visitor will see it
    let frame = 0
    let added = new MutationObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(watch)
    })
    added.observe(document.body, { childList: true, subtree: true })
    signal.addEventListener('abort', () => {
      seen.disconnect()
      added.disconnect()
      cancelAnimationFrame(frame)
      root.removeAttribute('data-card-rise')
    })
  })

  return () => <span hidden />
})
