import { readFile, writeFile } from 'node:fs/promises'
import * as path from 'node:path'
import sharp from 'sharp'

// The app's matte finish, which it puts on every raised theme to begin with: the grain, and the dots pressed into the board.
// tools/themes.ts reads its deeper shade and flat main action from the app's rules like any other token.

const publicDir = path.resolve(import.meta.dirname, '../public')
// the app draws a 512 px picture at 256 px, and AVIF holds it at a fraction of the PNG's bytes
const grains: Record<string, { image: string; quality: number }> = {
  'grain.png': { image: '/images/grain.avif', quality: 50 },
  'grain-dark.png': { image: '/images/grain-dark.avif', quality: 30 },
}

// the app's --grain, url("grain.png"), as the site's own picture
export function grainOf(value: string | undefined) {
  if (value === undefined) return 'initial'
  let image = grains[/^url\("([\w-]+\.png)"\)$/.exec(value)?.[1] ?? '']?.image
  if (!image) throw new Error(`--grain is "${value}", which tools/matte.ts has no picture for`)
  return `url(${image})`
}

// how strong a pressed dot's edges are beside the app's: words sit on the site's board, where the app's lie on cards, and at
// full strength a dot between two letters reads as a full stop or an accent
const softer = 0.4

// The edges that press the plain dots into the board, from dotEdges and LIP in src/web/canvas/gridLook.ts
export function dotPress(source: string, mode: 'light' | 'dark') {
  let [, wall, lip] = /const dotEdges = [^[]*\[\s*'(radial-gradient\([^']+\))',\s*`(radial-gradient\([^`]+\))`,?\s*\]/.exec(source) ?? []
  let light = new RegExp(`const LIP = \\{[^}]*\\b${mode}: ([\\d.]+)`).exec(source)?.[1]
  if (!wall || !lip?.includes('${light}') || !light) throw new Error('gridLook.ts no longer draws a pressed dot as tools/matte.ts reads it')
  return `${wall}, ${lip.replace('${light}', light)}`.replace(
    /(rgb\(\d+ \d+ \d+ \/ )([\d.]+)\)/g,
    (_, colour: string, alpha: string) => `${colour}${Number((Number(alpha) * softer).toFixed(3))})`,
  )
}

// Writes the grain pictures from the app's, or with check says which differ
export async function saveGrains(fetchBytes: (file: string) => Promise<Buffer>, check: boolean) {
  let changed: string[] = []
  await Promise.all(
    Object.entries(grains).map(async ([source, { image, quality }]) => {
      let bytes = await sharp(await fetchBytes(`web/${source}`)).avif({ quality, effort: 6 }).toBuffer()
      let file = path.join(publicDir, image)
      let before = await readFile(file).catch(() => null)
      if (before?.equals(bytes)) return
      changed.push(`public${image}`)
      if (!check) await writeFile(file, bytes)
    }),
  )
  return changed.sort()
}
