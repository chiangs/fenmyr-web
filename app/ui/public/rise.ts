import { css } from 'remix/component'

import { cardShadow } from './card.ts'

type Rules = Parameters<typeof css>[0]

const layer: Rules = {
  content: '""',
  position: 'absolute',
  inset: 0,
  zIndex: -1,
  borderRadius: 'inherit',
  cornerShape: 'inherit',
  pointerEvents: 'none',
}

// A card that presses out of the board as it comes into view: it starts sunk, with the well's inset shadow, and rises to its
// own. The two shadows sit on layers of their own that fade over each other, so nothing repaints a shadow in between. It
// applies only while <html> has data-card-rise, which app/ui/public/card-rise.tsx sets once it is watching, and with motion
// allowed; otherwise the card keeps its plain shadow. Mix it in right after the card's look, before its layout, and put
// data-card on the element. The element can't clip its overflow, which would clip its shadow too.
// A card with a transition of its own passes it as also, since one transition replaces another.
export function rising(shadow: string, also?: string) {
  return css({
    '@media screen and (prefers-reduced-motion: no-preference)': {
      ':root[data-card-rise] &': {
        position: 'relative',
        isolation: 'isolate',
        boxShadow: 'none',
        // its top never moves, since a link can lead to a card and a tall one's would be far off
        transformOrigin: '50% 0',
        transition: `scale 900ms var(--seg-ease) calc(var(--rise-delay, 0ms) + 140ms)${also ? `, ${also}` : ''}`,
      },
      ':root[data-card-rise] &::before': {
        ...layer,
        boxShadow: shadow,
        transition: 'opacity 620ms ease-out calc(var(--rise-delay, 0ms) + 380ms)',
      },
      ':root[data-card-rise] &::after': {
        ...layer,
        boxShadow: 'var(--inset-shadow, inset 0 0 0 1px var(--border))',
        opacity: 0,
        transition: 'opacity 320ms ease-in calc(var(--rise-delay, 0ms) + 140ms)',
      },
      ':root[data-card-rise] &[data-sunk]': { scale: 0.96, transition: 'none' },
      ':root[data-card-rise] &[data-sunk]::before': { opacity: 0, transition: 'none' },
      ':root[data-card-rise] &[data-sunk]::after': { opacity: 1, transition: 'none' },
    },
  })
}

export const cardRise = rising(cardShadow)
