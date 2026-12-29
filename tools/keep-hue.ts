const number = String.raw`\d*\.?\d+`
const relative = /oklch\(from (var\(--[\w-]+\)) (l|calc\(l [+-] [\d.]+\)) (c|(?:calc|min)\((?:[^()]|\([^()]*\))*\)) h\)/g
// a colour's chroma, held off zero so a true grey divides by something
const chroma = 'max(hypot(a, b), .0001)'

// How far a chroma formula of the app's scales a colour's chroma, as a factor of a and b
function factor(formula: string) {
  if (formula === 'c') return null
  let times = new RegExp(`^calc\\(c \\* (${number})\\)$`).exec(formula)
  if (times) return `${times[1]}`
  let root = new RegExp(`^calc\\(sqrt\\(c\\) \\* (${number})\\)$`).exec(formula)
  if (root) return `${root[1]} / sqrt(${chroma})`
  let capped = new RegExp(`^min\\(c \\* (${number}), c \\+ (${number})\\)$`).exec(formula)
  if (capped) return `min(${capped[1]}, 1 + ${capped[2]} / ${chroma})`
  throw new Error(`"${formula}" is a chroma formula tools/keep-hue.ts can't write in oklab yet`)
}

// The app works its light and shade out in oklch, keeping the board's hue. Chrome 157 to 159 drop the hue of a colour that is
// nearly grey, as most boards are, and paint its light and shade pink. The app's Electron is on 156, and Chrome 160 and
// Firefox keep the hue. The same colour in oklab has no hue to drop: scaling a and b by one factor scales the chroma and leaves the hue as it is.
export function keepHue(value: string) {
  let kept = value.replace(relative, (_, from: string, light: string, formula: string) => {
    let by = factor(formula)
    return by === null ? `oklab(from ${from} ${light} a b)` : `oklab(from ${from} ${light} calc(a * ${by}) calc(b * ${by}))`
  })
  if (kept.includes('oklch(from')) throw new Error(`"${value}" has a relative colour tools/keep-hue.ts can't write in oklab yet`)
  return kept
}
