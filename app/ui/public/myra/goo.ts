import { grid } from './pixels.ts'

// search is the app's magnifier look: the glass over her right eye while her eyes read along a line
export type Pose = 'hello' | 'love' | 'search'

function context2d(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')
  if (!g) throw new Error('no 2D canvas for Myra')
  return g
}

const LENS = ['.RRRR.', 'R....R', 'R....R', 'R....R', 'R....R', '.RRRR.']

// where her eyes go while she searches: along a line left to right, then quickly back for the next, as in the app
function reading(t: number, still: boolean) {
  if (still) return { dx: 0, dy: 0.5 }
  const ph = (t * 0.7) % 1,
    along = ph < 0.85 ? ph / 0.85 : 1 - (ph - 0.85) / 0.15
  return { dx: Math.round((along * 2 - 1) * 2) / 2, dy: 0.5 }
}

export function Goo(canvas: HTMLCanvasElement, pose: Pose) {
  const GW = 16,
    GH = 15,
    W = canvas.width,
    H = canvas.height,
    px = Math.max(1, Math.floor(Math.min(W / (GW + 1), H / (GH + 1))))
  const g = context2d(canvas)
  const style = getComputedStyle(canvas)
  const token = (name: string) => style.getPropertyValue(`--myra-${name}`).trim()
  const P = {
    B: token('body'),
    S: token('shine'),
    s: token('soft-shine'),
    D: token('seam'),
    d: token('shade'),
    L: token('leaf'),
    l: token('leaf-dark'),
  }
  const ink = token('ink'),
    blush = token('blush'),
    heart = token('heart'),
    lens = token('lens'),
    glass = token('glass'),
    handle = token('handle')
  let hopT = -9,
    look = 0,
    lookTo = 0,
    nextLook = 0
  function frame(now: number, still: boolean) {
    const t = now / 1000
    g.clearRect(0, 0, W, H)
    if (t > nextLook) {
      lookTo = [-1, 0, 0, 1][Math.floor(Math.random() * 4)] ?? 0
      nextLook = t + 1.5 + Math.random() * 2.5
    }
    look += (lookTo - look) * 0.2
    const hp = t - hopT,
      lift = !still && hp < 0.45 ? Math.sin((hp / 0.45) * Math.PI) * 3 : 0
    const breathe = still ? 0 : Math.sin(t * 2.4) * 0.04
    if (still) look = 0
    const ox = (W - GW * px) / 2,
      oy = H - GH * px - Math.round(lift) * px
    g.save()
    g.translate(W / 2, H)
    g.scale(1 - breathe * 0.5, 1 + breathe)
    g.translate(-W / 2, -H)
    grid.forEach((row, y) => {
      row.forEach((c, x) => {
        if (c) {
          g.fillStyle = P[c]
          g.fillRect(ox + x * px, oy + y * px, px, px)
        }
      })
    })
    const blink = t % 3.3 > 3.15,
      ex = Math.round(look),
      eyes = pose === 'search' ? reading(t, still) : { dx: ex, dy: 0 }
    if (pose === 'love') {
      g.fillStyle = heart
      for (const c of [3, 10]) {
        g.fillRect(ox + c * px, oy + 7.5 * px, px, px)
        g.fillRect(ox + (c + 2) * px, oy + 7.5 * px, px, px)
        g.fillRect(ox + c * px, oy + 8.5 * px, px * 3, px)
        g.fillRect(ox + (c + 1) * px, oy + 9.5 * px, px, px)
      }
    } else {
      g.fillStyle = ink
      for (const c of [4, 11]) {
        g.fillRect(ox + (c + eyes.dx) * px, oy + (blink ? 8.5 : 8 + eyes.dy) * px, px, blink ? px * 0.4 : px * 2)
      }
    }
    g.fillStyle = blush
    for (const c of [2, 13]) {
      g.fillRect(ox + c * px, oy + 10 * px, px, px)
    }
    g.fillStyle = P.d
    g.fillRect(ox + 7 * px, oy + 11 * px, px * 2, px)
    if (pose === 'love') {
      g.fillStyle = heart
      for (const [i, o] of [0, 0.5].entries()) {
        const ph = (t / 2 + o) % 1,
          u = Math.max(1, px * 0.6),
          hx = ox + (i ? 2 : 12) * px,
          hy = oy + (3 - ph * 5) * px
        g.globalAlpha = Math.sin(ph * Math.PI)
        g.fillRect(hx, hy, u, u)
        g.fillRect(hx + u * 2, hy, u, u)
        g.fillRect(hx, hy + u, u * 3, u)
        g.fillRect(hx + u, hy + u * 2, u, u)
      }
      g.globalAlpha = 1
    }
    if (pose === 'search') {
      // the magnifying glass over her right eye, its handle down to the side, bobbing a little as she reads. It sits a cell
      // further in than the app's, so the handle's end stays inside her 17-cell canvas
      const bob = still ? 0 : Math.sin(t * 1.6) * 0.3,
        cell = (x: number, y: number, w = 1, h = 1) => g.fillRect(ox + x * px, oy + y * px, w * px, h * px)
      g.globalAlpha = 0.3
      g.fillStyle = glass
      cell(9.5, 7 + bob, 4, 4)
      g.globalAlpha = 1
      g.fillStyle = lens
      LENS.forEach((row, y) => [...row].forEach((c, x) => c === 'R' && cell(8.5 + x, 6 + bob + y)))
      g.fillStyle = handle
      for (const [x, y] of [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]] as const) cell(13.5 + x, 11.5 + bob + y)
    }
    g.restore()
  }
  return {
    hop() {
      hopT = performance.now() / 1000
    },
    draw: frame,
  }
}
