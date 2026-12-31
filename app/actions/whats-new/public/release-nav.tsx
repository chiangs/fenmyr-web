import { clientEntry } from 'remix/component'
import type { Handle } from 'remix/component'

// The list of releases, which the server draws as plain links, follows the page: the release in view gets
// aria-current="location", which raises its row or chip, and on a phone its chip scrolls into the row. The release in
// view is the last one whose top has passed a line a third of the way down the screen, or, at the end of the page, the
// last one on screen. A link to a closed release, followed or opened from the address, opens it. Without JavaScript the
// links still lead to each release.
export const ReleaseNav = clientEntry(import.meta.url, function ReleaseNav(handle: Handle) {
  handle.queueTask(() => {
    let signal = handle.signal
    if (signal.aborted) return
    let list = document.querySelector('nav[data-releases] ul')
    if (!(list instanceof HTMLElement)) return
    let row = list
    let calm = matchMedia('(prefers-reduced-motion: reduce)')
    let links = [...row.querySelectorAll('a')].flatMap((link) => {
      let release = document.getElementById(decodeURIComponent(link.hash.slice(1)))
      return release ? [{ link, release }] : []
    })
    if (links.length === 0) return

    let nav = row.closest('nav')
    let phone = matchMedia('(max-width: 52rem)')
    let current: HTMLAnchorElement | undefined
    let mark = () => {
      // on a phone the row floats at the top, 8px down, once its place in the page has scrolled past there
      let place = nav?.parentElement?.getBoundingClientRect().top ?? 0
      nav?.toggleAttribute('data-stuck', phone.matches && place < 8)
      let line = innerHeight / 3
      let atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      let pick = links[0]
      for (let each of links) {
        let top = each.release.getBoundingClientRect().top
        if (top <= line || (atEnd && top < innerHeight)) pick = each
      }
      if (!pick || pick.link === current) return
      current?.removeAttribute('aria-current')
      current = pick.link
      current.setAttribute('aria-current', 'location')
      // on a phone the list is a row of chips: bring the chip into the row, without scrolling the page
      if (row.scrollWidth > row.clientWidth) {
        // the row is positioned, so a chip's offset is its place along the row's whole length
        let left = current.offsetLeft
        let right = left + current.offsetWidth
        if (left < row.scrollLeft || right > row.scrollLeft + row.clientWidth) {
          row.scrollTo({ left: left - 16, behavior: calm.matches ? 'instant' : 'smooth' })
        }
      }
    }
    let queued = false
    let onScroll = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(() => {
        queued = false
        mark()
      })
    }

    let open = (hash: string) => {
      let release = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
      let details = release?.querySelector('details')
      if (details && !details.open) details.open = true
    }

    row.addEventListener('click', (event) => {
      let link = event.target instanceof Element ? event.target.closest('a') : null
      if (link) open(link.hash)
    }, { signal })
    addEventListener('hashchange', () => open(location.hash), { signal })
    addEventListener('scroll', onScroll, { passive: true, signal })
    addEventListener('resize', onScroll, { passive: true, signal })
    // a release opened or closed moves the ones under it
    for (let { release } of links) release.addEventListener('toggle', onScroll, { capture: true, signal })
    open(location.hash)
    mark()
  })

  return () => <span hidden />
})
