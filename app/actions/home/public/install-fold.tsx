import { clientEntry, css, ref } from 'remix/component'
import type { Handle } from 'remix/component'

// Closes the <details> before it on a phone, where Fenmyr can't be installed and the commands would be a long scroll, and
// opens it on a wider screen, where it has no row to open it. It is open in the page itself, so without JavaScript the
// commands show at every width.
export const InstallFold = clientEntry(import.meta.url, function InstallFold(handle: Handle) {
  let mark: HTMLElement | undefined
  handle.queueTask(() => {
    let fold = mark?.previousElementSibling
    if (!(fold instanceof HTMLDetailsElement) || handle.signal.aborted) return
    let phone = matchMedia('(max-width: 52rem)')
    let sync = () => (fold.open = !phone.matches)
    phone.addEventListener('change', sync, { signal: handle.signal })
    // a visitor who followed a link into the commands keeps them open
    if (!fold.querySelector(':target')) sync()
  })
  return () => <span hidden mix={[css({ display: 'none' }), ref((node) => (mark = node))]} />
})
