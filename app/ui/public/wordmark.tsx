import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { MyraMoveEvent } from './myra-event.ts'
import { Myra } from './myra.tsx'
import { raisedOr } from './raised.ts'

export interface WordmarkProps {
  myraAlt: string
  // names Myra's button, which moves her to the next letter
  hop: string
}

// Fenmyr's name in Figtree's extra bold, as outlines, so it is the same picture in every browser and its edges are known
// before the font loads. A capital is 280 units tall. Each letter has the point Myra's feet land on: its middle and top.
const letters = [
  { path: 'M27.2 0V-280H212.8V-220.8H91.6V-166.8H189.6V-108H91.6V0Z', x: 120, y: -280 },
  {
    path: 'M322 4.8Q290.8 4.8 266.8 -8.6Q242.8 -22 229.2 -45.6Q215.6 -69.2 215.6 -100Q215.6 -131.2 229.4 -154.8Q243.2 -178.4 267.2 -191.6Q291.2 -204.8 322.8 -204.8Q351.2 -204.8 374 -191.2Q396.8 -177.6 410.2 -150.8Q423.6 -124 423.6 -84H280.4Q282.4 -66.8 294.6 -56.6Q306.8 -46.4 323.6 -46.4Q338.4 -46.4 348.6 -53Q358.8 -59.6 362.8 -69.6L418 -50.8Q410 -32 395.4 -19.6Q380.8 -7.2 362 -1.2Q343.2 4.8 322 4.8ZM282 -125.6H358.4Q356.8 -137.6 350.8 -144.6Q344.8 -151.6 336.8 -154.6Q328.8 -157.6 320.8 -157.6Q313.2 -157.6 304.8 -154.6Q296.4 -151.6 290.2 -144.6Q284 -137.6 282 -125.6Z',
    x: 320,
    y: -204,
  },
  {
    path: 'M432 0V-200H490.8L493.2 -174.4Q503.2 -188.8 517.6 -196.8Q532 -204.8 550 -204.8Q574 -204.8 590.4 -195Q606.8 -185.2 615 -165.2Q623.2 -145.2 623.2 -114V0H560.8V-102.4Q560.8 -118.4 557.2 -127.8Q553.6 -137.2 547 -141.6Q540.4 -146 530.8 -146.4Q512.8 -146.8 503.6 -136.6Q494.4 -126.4 494.4 -105.6V0Z',
    x: 536,
    y: -202,
  },
  {
    path: 'M643.2 0V-200H702L704.4 -174.8Q714 -189.6 728.2 -197.2Q742.4 -204.8 759.6 -204.8Q784.4 -204.8 800.6 -194.6Q816.8 -184.4 824.4 -163.6Q833.6 -183.6 849.6 -194.2Q865.6 -204.8 885.6 -204.8Q921.6 -204.8 939.8 -182.8Q958 -160.8 957.6 -114.4V0H895.2V-102.4Q895.2 -118.4 891.8 -127.8Q888.4 -137.2 882 -141.6Q875.6 -146 866.8 -146.4Q849.6 -146.8 840.6 -136.6Q831.6 -126.4 831.6 -105.6V0H769.2V-102.4Q769.2 -118.4 765.8 -127.8Q762.4 -137.2 756 -141.6Q749.6 -146 740.8 -146.4Q723.6 -146.8 714.6 -136.6Q705.6 -126.4 705.6 -105.6V0Z',
    x: 800,
    y: -198,
  },
  {
    path: 'M1028 84.8Q1015.2 84.8 1001 80Q986.8 75.2 977.2 69.6L1000.4 18.8Q1006 22.8 1011.4 24.8Q1016.8 26.8 1021.2 26.8Q1028.8 26.8 1034.8 23Q1040.8 19.2 1044.4 10.8L1050 -3.2L958 -200H1027.2L1078.4 -73.2L1126.8 -200H1196L1107.6 12Q1098.8 33.6 1089.2 50Q1079.6 66.4 1065.4 75.6Q1051.2 84.8 1028 84.8Z',
    x: 1077,
    y: -200,
  },
  {
    path: 'M1199.2 0V-200H1261.6V-162.8Q1274 -181.6 1293.2 -191.2Q1312.4 -200.8 1332.4 -200.8V-140Q1314 -140 1297.8 -136Q1281.6 -132 1271.6 -123.8Q1261.6 -115.6 1261.6 -102.8V0Z',
    x: 1262,
    y: -200,
  },
]

// The picture's box in the letters' units, 47 wider than them on both sides, so no letter or its light meets an edge
const box = { x: -20, y: -328, width: 1400, height: 462 }

const wordStyle = css({
  position: 'relative',
  containerType: 'inline-size',
  // as wide as the column, unless the window is too low for a word that tall
  width: 'min(100%, 90svh)',
  marginInline: 'auto',
  // room above for Myra
  paddingTop: 'clamp(1rem, 4vw, 2.25rem)',
  '--word-fill': 'color-mix(in oklab, var(--board) 82%, var(--sink-lo))',
  '--word-edge': raisedOr('transparent'),
  '& > svg': { display: 'block', width: '100%', height: 'auto', overflow: 'visible' },
  '& [data-letter]': { cursor: 'pointer', transformBox: 'fill-box', transformOrigin: 'center' },
  // Clear and Lantern edge every surface, so the word has an outline there too, as it has where a soft shade isn't enough
  '& [data-outline]': { fill: 'none', stroke: 'var(--word-edge, var(--border))', strokeWidth: 3, pointerEvents: 'none' },
  '@media (prefers-contrast: more), (prefers-reduced-transparency: reduce), (forced-colors: active)': {
    '& [data-outline]': { stroke: 'var(--border)' },
  },
  // the letters press in one after another the first time the word is in view
  '@media screen and (prefers-reduced-motion: no-preference)': {
    '& [data-letter]': {
      transition: 'opacity 200ms ease-in calc(var(--letter) * 75ms), scale 340ms cubic-bezier(0.3, 0, 0.2, 1) calc(var(--letter) * 75ms)',
    },
    '&[data-waiting] [data-letter]': { opacity: 0, scale: 1.12, transition: 'none' },
    '& [data-letter]:active': { translate: '3px 5px' },
  },
  '@media print': { display: 'none' },
})

// The board's grain over the letters' floor, cut to their shape. It lies over the picture, since an SVG can't read the
// theme's grain, and comes in once they are pressed. Without the matte finish there is none.
const grainStyle = css({
  position: 'absolute',
  insetInline: 0,
  bottom: 0,
  aspectRatio: `${box.width} / ${box.height}`,
  background: 'var(--grain, none) 0 0 / var(--grain-size)',
  clipPath: 'url(#word-shape)',
  pointerEvents: 'none',
  '@media screen and (prefers-reduced-motion: no-preference)': {
    transition: 'opacity 300ms ease-out 500ms',
    '[data-waiting] > &': { opacity: 0, transition: 'none' },
  },
})

const standStyle = css({
  '--myra-w': '6.375rem',
  '@media (max-width: 52rem)': { '--myra-w': '4.25rem' },
  '@media (max-width: 34rem)': { '--myra-w': '3.1875rem' },
  position: 'absolute',
  left: 0,
  bottom: 0,
  // from the picture's bottom left corner to her letter, in shares of the picture's width; her feet are at her foot
  translate: 'calc(var(--x) * 1cqi - 50%) calc(var(--y) * -1cqi + 3%)',
  '@media (prefers-reduced-motion: no-preference)': { transition: 'translate 420ms cubic-bezier(0.35, 0, 0.3, 1)' },
})

const share = (units: number) => ((units / box.width) * 100).toFixed(2)

// The app's name pressed into the board at the foot of every page, with Myra standing on a letter. Pressing a letter
// brings her to it, and pressing her takes her to the next. The word is decoration: the footer's brand names the site.
export const Wordmark = clientEntry(import.meta.url, function Wordmark(handle: Handle<WordmarkProps>) {
  let word: HTMLElement | undefined
  let at = 0
  let waiting = false

  handle.queueTask(() => {
    if (!word || handle.signal.aborted || word.getBoundingClientRect().top < innerHeight) return
    let seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        seen.disconnect()
        waiting = false
        handle.update()
      },
      { threshold: 0.5 },
    )
    seen.observe(word)
    handle.signal.addEventListener('abort', () => seen.disconnect())
    waiting = true
    handle.update()
  })

  return () => {
    let { myraAlt, hop } = handle.props
    let stand = letters[at] ?? letters[0]

    return (
      <div
        data-wordmark=""
        data-waiting={waiting ? '' : undefined}
        mix={[
          wordStyle,
          ref((node) => (word = node)),
          on('click', (event) => {
            if (!(event.target instanceof Element)) return
            let letter = event.target.closest('[data-letter]')?.getAttribute('data-letter')
            if (letter) document.dispatchEvent(new MyraMoveEvent('hop'))
            else if (!event.target.closest('button')) return
            at = letter ? Number(letter) : (at + 1) % letters.length
            handle.update()
          }),
        ]}
      >
        <svg viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} aria-hidden="true">
          <Press />
          <clipPath id="word-shape" clipPathUnits="objectBoundingBox">
            <path d={letters.map((letter) => letter.path).join('')} transform={`scale(${1 / box.width} ${1 / box.height}) translate(${-box.x} ${-box.y})`} />
          </clipPath>
          <g filter="url(#word-press)">
            {letters.map((letter, index) => (
              <path key={index} d={letter.path} data-letter={index} style={{ '--letter': String(index) }} />
            ))}
          </g>
          <path data-outline="" d={letters.map((letter) => letter.path).join('')} />
        </svg>
        <div aria-hidden="true" mix={grainStyle} />
        <div
          style={{ '--x': share((stand?.x ?? 0) - box.x), '--y': share(box.y + box.height - (stand?.y ?? 0)) }}
          mix={standStyle}
        >
          <Myra pose="hello" label={myraAlt} size="var(--myra-w)" lazy press={hop} />
        </div>
      </div>
    )
  }
})

// Turns the letters into a dent in the board: the board a step darker, shade along the top left rim, light along the
// bottom right one, and a thin lit edge outside it. It is drawn once for the whole word, over the picture's own box, so it
// has no edge near a letter. Where a browser can't read relative colours the floods are transparent and only the outline shows.
function Press() {
  let { x, y, width, height } = box
  let flood = (colour: string) => <feFlood style={{ floodColor: `var(${colour}, transparent)` }} />
  return () => (
    <filter id="word-press" filterUnits="userSpaceOnUse" x={x} y={y} width={width} height={height} color-interpolation-filters="sRGB">
      {flood('--word-fill')}
      <feComposite in2="SourceAlpha" operator="in" result="base" />
      <feComponentTransfer in="SourceAlpha" result="outside">
        <feFuncA type="linear" slope="-1" intercept="1" />
      </feComponentTransfer>
      <feGaussianBlur in="outside" stdDeviation="6" />
      <feOffset dx="9" dy="9" />
      <feComposite in2="SourceAlpha" operator="in" result="shadeShape" />
      {flood('--sink-lo')}
      <feComposite in2="shadeShape" operator="in" result="shade" />
      <feGaussianBlur in="outside" stdDeviation="4.5" />
      <feOffset dx="-6" dy="-6" />
      <feComposite in2="SourceAlpha" operator="in" result="lightShape" />
      {flood('--sink-hi')}
      <feComposite in2="lightShape" operator="in" result="light" />
      <feOffset in="SourceAlpha" dx="2.4" dy="2.4" result="rimShape" />
      {flood('--lift-hi')}
      <feComposite in2="rimShape" operator="in" result="rim" />
      <feMerge>
        <feMergeNode in="rim" />
        <feMergeNode in="base" />
        <feMergeNode in="light" />
        <feMergeNode in="shade" />
      </feMerge>
    </filter>
  )
}
