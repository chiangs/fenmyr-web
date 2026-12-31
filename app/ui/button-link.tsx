import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

import { raisedEdge, raisedHover, raisedPill } from './public/raised.ts'

export interface ButtonLinkProps {
  href: string
  quiet?: boolean
  children?: RemixNode
}

// The primary button is the app's main action: the flat accent with its lift. quiet is a raised pill. A solid theme
// keeps the accent button with a warm shadow, and the white one.
const buttonStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '2.75rem',
  paddingInline: '1.25rem',
  borderRadius: 'var(--r-full, var(--pill-r))',
  cornerShape: 'var(--corner, squircle)',
  background: 'var(--action-fill, var(--pink-deep))',
  color: 'var(--on-accent)',
  fontWeight: 600,
  lineHeight: 1.2,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  boxShadow: 'var(--action-lift, 0 8px 26px rgba(var(--sh), calc(.14 * var(--sh-k))))',
  '&:hover': {
    background: 'var(--action-hover-fill, color-mix(in oklab, var(--pink-deep) 88%, var(--ink)))',
  },
  ...raisedEdge,
  '&[data-quiet]': raisedPill,
  '&[data-quiet]:hover': { background: raisedHover },
})

export function ButtonLink(handle: Handle<ButtonLinkProps>) {
  return () => {
    let { href, quiet, children } = handle.props

    return (
      <a href={href} data-quiet={quiet ? '' : undefined} mix={buttonStyle}>
        {children}
      </a>
    )
  }
}
