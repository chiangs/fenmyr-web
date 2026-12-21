import { css } from 'remix/component'

import { themes } from './themes.ts'

// The header island's glass, the fallback where the raised variables are initial and the island has no fill of its own:
// in the themes whose surfaces are solid, Clear and Lantern, and in every theme in a browser without relative colours.
// Two layers sit under its content: ::before blurs the page behind, and ::after tints it with --card-white at 88%,
// near-solid, so the island's words keep the AAA contrast those themes promise, and draws their outline over the glass.
// Every other theme raises the island in the board's colour and draws neither. The SVG ripple the glass had is gone, as
// the app dropped its own for what it cost.

const layer = {
  content: '""',
  position: 'absolute',
  inset: 0,
  zIndex: -1,
  borderRadius: 'inherit',
  cornerShape: 'inherit',
  pointerEvents: 'none',
} as const

const glass = {
  position: 'relative',
  isolation: 'isolate',
  // Safari before 18 reads only the prefixed backdrop filter
  '&::before': { ...layer, backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' },
  '&::after': {
    ...layer,
    // --glass-tint is solid while the page glide runs, which captures the header apart from the page it would blur
    background: 'color-mix(in oklab, var(--card-white) var(--glass-tint, 88%), transparent)',
    boxShadow: 'var(--card-edge, 0 0 0 0 transparent)',
  },
} as const

let rules: Parameters<typeof css>[0] = { '@supports not (color: oklch(from red l c h))': glass }
for (let theme of themes) if (theme.surface === 'solid') rules[`:root[data-theme="${theme.id}"] &`] = glass
export const glassStyle = css(rules)
