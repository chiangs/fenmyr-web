import { readFileSync } from 'node:fs'
import * as path from 'node:path'
import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { themes } from '../../../ui/themes.ts'
import { shapeLightness, shapeTokens, wellLightness } from './thumb-colours.ts'

const read = (name: string) => readFileSync(path.resolve(import.meta.dirname, '../../../../public', name), 'utf8')
const themesCss = read('themes.css')
const stylesCss = read('styles.css')

function hexOf(css: string, token: string) {
  let hex = new RegExp(`${token}:\\s*#([0-9a-f]{6})`, 'i').exec(css)?.[1]
  assert.ok(hex, `no hex ${token}`)
  return hex
}

// the luminance of a colour once its oklab lightness is changed, with its a and b kept, as oklab(from …) does
function luminance(hex: string, lightness: (l: number) => number) {
  let [r = 0, g = 0, b = 0] = [0, 2, 4].map((at) => {
    let c = Number.parseInt(hex.slice(at, at + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  let long = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  let medium = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  let short = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  let l = lightness(0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short)
  let A = 1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short
  let B = 0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short
  let L = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3
  let M = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3
  let S = (l - 0.0894841775 * A - 1.291485548 * B) ** 3
  let clip = (c: number) => Math.min(1, Math.max(0, c))
  return (
    0.2126 * clip(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S) +
    0.7152 * clip(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S) +
    0.0722 * clip(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S)
  )
}

describe('template thumbnails', () => {
  for (let theme of themes.filter(({ surface }) => surface === 'raised')) {
    it(`${theme.id} keeps every shape at 3:1 or more on its well`, () => {
      let block = new RegExp(`\\[data-theme="${theme.id}"\\] \\{([^}]*)\\}`).exec(themesCss)?.[1] ?? ''
      let well = luminance(hexOf(block, '--surface'), (l) => Math.min(l, wellLightness))
      for (let token of Object.values(shapeTokens)) {
        let hex = hexOf(token.startsWith('--myra') ? stylesCss : block, token)
        let ratio = (luminance(hex, (l) => Math.max(l, shapeLightness)) + 0.05) / (well + 0.05)
        assert.ok(ratio >= 3, `${token} is at ${ratio.toFixed(2)}:1`)
      }
    })
  }
})
