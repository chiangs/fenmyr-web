import { defaultResolveFrame } from 'remix/component'
import type { ResolveFrame } from 'remix/component'

// Moving between the site's pages glides the board, as dragging the app's canvas does: the dots pan sideways and the page
// fades out with them, and the next fades in from the other side. The way it pans follows the pages' order in the page
// switcher, so going on to a later page pans one way and coming back the other. A move to or from a page outside that
// order, such as the 404 page, only fades the page, with the board still. With reduced motion, or without view
// transitions, the page changes at once. The CSS is the page glide in public/styles.css.

// The board pans by three of its 26px dot spacings, so its dots end where dots began and it lands with no jump
const pan = 78
const dot = 26

const reducedMotion = '(prefers-reduced-motion: reduce)'

function pathOf(url: string | null | undefined) {
  return url ? new URL(url, location.href).pathname : null
}

// 1 when the next page comes later in the page switcher, -1 when earlier, 0 when either is not in it
function direction(from: string | null, to: string | null) {
  let order = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-pages] a[href]'), (link) => pathOf(link.href))
  let a = from === null ? -1 : order.indexOf(from)
  let b = to === null ? -1 : order.indexOf(to)
  if (a < 0 || b < 0 || a === b) return 0
  return b > a ? 1 : -1
}

// where the board's dots sit in a dot spacing, as the page scrolls them
const dotShift = () => scrollY % dot

// Remix scrolls the new page only once the commit is done, after the transition has taken its picture of it, so the page
// would jump at the end. The glide scrolls it first, to where Remix will: back to where a page was left when going back
// or forward, and otherwise to the top, or to the link's anchor.
const left = new Map<string, number>()

function scrollNewPage(to: string, traverse: boolean) {
  let place = (top: number) => scrollTo({ top, left: 0, behavior: 'instant' })
  if (traverse) {
    let top = left.get(navigation.currentEntry?.key ?? '')
    if (top !== undefined) place(top)
    return
  }
  let hash = new URL(to, location.href).hash
  let target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
  if (target) target.scrollIntoView({ behavior: 'instant' })
  else place(0)
}

export const resolveFrame: ResolveFrame = (src, options) => {
  let kind = options?.navigationType
  let animate = !options?.target && kind !== undefined && kind !== 'reload'

  return defaultResolveFrame(src, options, {
    async commit(commitFrame, { to, signal }) {
      let from = pathOf(options?.from?.url)
      let next = pathOf(to)
      // the types option is newer than view transitions themselves, so a browser without it changes the page at once
      let typed = typeof ViewTransition === 'function' && 'types' in ViewTransition.prototype
      if (!animate || !typed || from === next || matchMedia(reducedMotion).matches || signal.aborted) return commitFrame()

      let root = document.documentElement
      let way = direction(from, next)
      let before = dotShift()
      if (options?.from) left.set(options.from.key, scrollY)
      root.style.setProperty('--glide-x', `${way * pan}px`)
      root.dataset.glide = 'out'
      let transition = document.startViewTransition({
        types: [way ? 'page-glide' : 'page-fade'],
        update: async () => {
          await commitFrame()
          // a later navigation can cancel this one, and then nothing rendered and the page shown keeps its scroll
          if (signal.aborted) return
          scrollNewPage(to, kind === 'traverse')
          // the new page may sit at another scroll, so the board also drifts by the difference to keep its dots aligned
          root.style.setProperty('--glide-y', `${before - dotShift()}px`)
          root.dataset.glide = 'in'
        },
      })
      let skip = () => transition.skipTransition()
      signal.addEventListener('abort', skip, { once: true })
      transition.ready.catch(() => {})
      try {
        await transition.finished
      } finally {
        signal.removeEventListener('abort', skip)
        delete root.dataset.glide
        root.style.removeProperty('--glide-x')
        root.style.removeProperty('--glide-y')
      }
    },
  })
}
