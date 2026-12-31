import { css } from 'remix/component'

// The app's segmented control, after its src/web/ui/seg.ts: the chosen option is marked by one pill, the group's ::before,
// that glides to it. Script places the pill with --glide-x and --glide-w and works out how far it may overshoot, and CSS
// moves it on the app's spring, --seg-ease, in --seg-dur, so reduced motion turns the glide off in the stylesheet. Until
// script has placed it, which data-glide on the group marks, the pill is hidden and the chosen option draws its own, so
// the server's page and a page without JavaScript show the choice too. The pill falls back to the white button's outline
// where the raised variables are initial, as in Clear and Lantern.

// `option` is the selector of the group's options, which sit over the pill, and `fill` the pill's colour
export function glideStyle(option: string, fill: string) {
  let rules: Parameters<typeof css>[0] = {
    position: 'relative',
    isolation: 'isolate',
    '&::before': {
      content: '""',
      position: 'absolute',
      zIndex: 0,
      top: '3px',
      bottom: '3px',
      left: 0,
      width: 'var(--glide-w, 0px)',
      translate: 'var(--glide-x, 0px) 0',
      borderRadius: 'var(--r-full, calc(var(--pill-r) - 3px))',
      cornerShape: 'var(--corner, squircle)',
      background: fill,
      boxShadow: 'var(--raised-shadow-sm, inset 0 0 0 1.5px var(--border))',
      opacity: 0,
      pointerEvents: 'none',
    },
    '@media (prefers-reduced-motion: no-preference)': {
      '&::before': {
        transition:
          'translate var(--seg-dur) var(--glide-ease, var(--seg-ease)), width var(--seg-dur) var(--seg-ease-size), opacity 150ms',
      },
    },
    '&[data-glide]::before': { opacity: 1 },
    '&[data-still]::before': { transition: 'none' },
  }
  rules[option] = { position: 'relative', zIndex: 1 }
  return css(rules)
}

// A damped spring's step response as a CSS linear() curve, as the app draws it. The peak sets the damping, and the
// stiffness is chosen so it settles within the duration.
function springEase(peak: number) {
  let over = Math.min(Math.max(peak - 1, 0), 0.99)
  let zeta = over <= 0 ? 1 : -Math.log(over) / Math.sqrt(Math.PI ** 2 + Math.log(over) ** 2)
  let under = zeta < 1
  let root = Math.sqrt(Math.max(1 - zeta * zeta, 0))
  let envelope = (w: number) => (under ? Math.exp(-zeta * w) / root : Math.exp(-w) * (1 + w))
  let lo = 0.1
  let hi = 200
  for (let i = 0; i < 60; i++) {
    let mid = (lo + hi) / 2
    if (envelope(mid) > 0.002) lo = mid
    else hi = mid
  }
  let at = (t: number) =>
    under
      ? 1 - Math.exp(-zeta * hi * t) * (Math.cos(hi * root * t) + (zeta / root) * Math.sin(hi * root * t))
      : 1 - Math.exp(-hi * t) * (1 + hi * t)
  let steps = 40
  let points: string[] = []
  for (let i = 0; i <= steps; i++) points.push(String(i === 0 ? 0 : i === steps ? 1 : Number(at(i / steps).toFixed(3))))
  return `linear(${points.join(', ')})`
}

// The app's switch overshoots by 8% of its move. A pill that crosses a whole row of options would swing far past the
// end at that rate, so the overshoot stops at this many pixels.
const overshootPx = 4
const overshootMax = 0.08

const px = (group: HTMLElement, name: string) => Number.parseFloat(group.style.getPropertyValue(name)) || 0

// A resize or a font loading puts the pill back with no transition, so it never trails behind its option
const stillTokens = new WeakMap<HTMLElement, number>()
function holdStill(group: HTMLElement) {
  let token = (stillTokens.get(group) ?? 0) + 1
  stillTokens.set(group, token)
  group.setAttribute('data-still', '')
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (stillTokens.get(group) === token) group.removeAttribute('data-still')
    }),
  )
}

const sitsOn = (group: HTMLElement, option: HTMLElement) =>
  group.hasAttribute('data-glide') &&
  px(group, '--glide-x') === option.offsetLeft &&
  px(group, '--glide-w') === option.offsetWidth

function place(group: HTMLElement, option: HTMLElement, still: boolean) {
  let x = option.offsetLeft
  let w = option.offsetWidth
  // a hidden group, such as a closed popup's, is placed by the watcher once it shows
  if (w === 0) return
  let shown = group.hasAttribute('data-glide')
  if (still || !shown) holdStill(group)
  let distance = Math.abs(x - px(group, '--glide-x'))
  if (!still && shown && distance > 0) {
    group.style.setProperty('--glide-ease', springEase(1 + Math.min(overshootMax, overshootPx / distance)))
  }
  group.style.setProperty('--glide-x', `${x}px`)
  group.style.setProperty('--glide-w', `${w}px`)
  group.setAttribute('data-glide', '')
}

const chosenOf = new WeakMap<HTMLElement, HTMLElement>()
const groupOf = new WeakMap<Element, HTMLElement>()

// Every option is watched, not only the group, since a group can keep its size while a font loads and its options grow.
// Made at the first glide, so importing this starts nothing.
let watcher: ResizeObserver | undefined
const watch = () =>
  (watcher ??= new ResizeObserver((entries) => {
    let groups = new Set<HTMLElement>()
    for (let entry of entries) {
      let group = groupOf.get(entry.target)
      if (group) groups.add(group)
    }
    for (let group of groups) {
      let chosen = chosenOf.get(group)
      if (chosen?.isConnected && !sitsOn(group, chosen)) place(group, chosen, true)
    }
  }))

// Sends the group's pill to its chosen option, gliding unless `still`, or with nothing chosen hides it. Gliding to where
// it already is moves nothing. The first placing never glides, since nobody has seen the pill anywhere yet.
export function glide(group: HTMLElement, chosen: HTMLElement | null, still = false) {
  for (let child of group.children) {
    groupOf.set(child, group)
    watch().observe(child, { box: 'border-box' })
  }
  if (!chosen) {
    chosenOf.delete(group)
    group.removeAttribute('data-glide')
    return
  }
  chosenOf.set(group, chosen)
  if (!sitsOn(group, chosen)) place(group, chosen, still)
}
