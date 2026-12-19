import { clientEntry, css, on } from 'remix/component'
import type { Handle } from 'remix/component'

import { raisedEdge, raisedHover, raisedPill } from '../../../ui/public/raised.ts'

export interface CopyLinkProps {
  url: string
  label: string
  copied: string
  failed: string
}

// read by screen readers, unseen on screen
const hidden = css({
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
})

// A quiet raised pill, as a quiet ButtonLink is. Its words change to Copied for a moment, so every one of them is laid in
// the same spot and the button keeps the width of the longest. It needs JavaScript, so without it the button is hidden.
const buttonStyle = css({
  display: 'inline-grid',
  placeItems: 'center',
  minHeight: '2.75rem',
  paddingInline: '1.25rem',
  border: 0,
  ...raisedPill,
  font: 'inherit',
  fontWeight: 600,
  lineHeight: 1.2,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  '& > span': { gridArea: '1 / 1' },
  // opacity, not visibility, so the button's name stays its label while Copied shows
  '& > span[data-off]': { opacity: 0 },
  '&:hover': { background: raisedHover },
  '&:focus-visible': { outline: '2px solid var(--select)', outlineOffset: '3px' },
  ...raisedEdge,
  ':root:not([data-js]) &': { display: 'none' },
})

// Copy link, on a phone, where Fenmyr can't be installed: it copies the page's address to open on a computer, and says
// Copied in a live region. It is a button, so Enter and Space work it.
export const CopyLink = clientEntry(import.meta.url, function CopyLink(handle: Handle<CopyLinkProps>) {
  let said: 'copied' | 'failed' | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  handle.signal.addEventListener('abort', () => clearTimeout(timer))

  async function copy() {
    try {
      await navigator.clipboard.writeText(handle.props.url)
      said = 'copied'
    } catch {
      said = 'failed'
    }
    handle.update()
    clearTimeout(timer)
    timer = setTimeout(() => {
      said = null
      handle.update()
    }, 2500)
  }

  return () => {
    let { label, copied, failed } = handle.props
    let words = { copied, failed }
    return (
      <>
        <button type="button" mix={[buttonStyle, on('click', copy)]}>
          <span data-off={said ? '' : undefined}>{label}</span>
          <span aria-hidden="true" data-off={said === 'copied' ? undefined : ''}>
            {copied}
          </span>
          <span aria-hidden="true" data-off={said === 'failed' ? undefined : ''}>
            {failed}
          </span>
        </button>
        <span role="status" mix={hidden}>
          {said ? words[said] : ''}
        </span>
      </>
    )
  }
})
