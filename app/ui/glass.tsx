import { css } from 'remix/component'

import { themes } from './themes.ts'

// The header island's glass, after the frosted glass card on experiments.chiang.ink. Two layers sit under the island's
// content. ::before lightly blurs and saturates the page behind it, which every engine draws. ::after ripples that through
// the SVG filter below, blurs it again and carries the tint and the sheen. An engine that can't use an SVG filter as a
// backdrop filter leaves ::after's backdrop as it is, so the island falls back to smooth glass with the lighter blur; the
// tint is strong enough for AA either way. No CSS can tell which engine draws it, since they all accept the syntax. On dark
// cards the page behind is dimmed, as the card's scrim does, so the island's text keeps AA contrast.

const rippleId = 'island-ripple'

const sheen = (top: number, middle: number, end: number) =>
  `linear-gradient(135deg, ${[
    [top, 0],
    [middle, 42],
    [end, 100],
  ]
    .map(([share, at]) => `color-mix(in oklab, var(--paper) ${share}%, transparent) ${at}%`)
    .join(', ')})`

const layer = {
  content: '""',
  position: 'absolute',
  inset: 0,
  zIndex: -1,
  borderRadius: 'inherit',
  cornerShape: 'inherit',
  pointerEvents: 'none',
} as const

// Safari before 18 reads only the prefixed backdrop filter
const backdrop = (filter: string) => ({ backdropFilter: filter, WebkitBackdropFilter: filter })

const darkCards = {
  '&::before': backdrop('blur(3px) saturate(1.8) brightness(0.42)'),
  '&::after': {
    background: `${sheen(9, 3, 1)}, color-mix(in oklab, var(--card-white) 60%, transparent)`,
  },
}

let darkRules: Parameters<typeof css>[0] = {
  '@media (prefers-color-scheme: dark)': { ':root:not([data-theme]) &': darkCards },
}
for (let theme of themes) if (theme.cards === 'dark') darkRules[`:root[data-theme="${theme.id}"] &`] = darkCards

export const glassStyle = css({
  position: 'relative',
  isolation: 'isolate',
  '&::before': { ...layer, ...backdrop('blur(3px) saturate(1.8)') },
  '&::after': {
    ...layer,
    background: `${sheen(24, 9, 5)}, color-mix(in oklab, var(--card-white) 62%, transparent)`,
    backdropFilter: `url(#${rippleId}) blur(6px)`,
    // the high-contrast themes' outline, drawn over the glass, which would otherwise cover the island's own
    boxShadow: 'var(--card-edge, 0 0 0 0 transparent)',
  },
  ...darkRules,
})

// The near-solid island the site had before the glass, where see-through would cost contrast: when the system asks for
// less transparency or more contrast, or forces its own colours, and in the high-contrast themes, which promise AAA. Mix it
// in after glassStyle.
const solid = {
  '&::before': backdrop('blur(14px)'),
  '&::after': { background: 'color-mix(in oklab, var(--card-white) 88%, transparent)', backdropFilter: 'none' },
}
let solidRules: Parameters<typeof css>[0] = {
  '@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)': solid,
}
for (let theme of themes) if (theme.contrast === 'high') solidRules[`:root[data-theme="${theme.id}"] &`] = solid
export const solidGlassStyle = css(solidRules)

// The ripple: fractal noise that displaces what is behind the glass, as the experiment's card does. Render it once, beside
// the island that uses it.
export function GlassRipple() {
  return () => (
    <svg aria-hidden="true" width={0} height={0} mix={css({ position: 'absolute' })}>
      <filter id={rippleId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.016" numOctaves={2} seed={7} result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale={24} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}
