import { readFile, readdir, rm, writeFile } from 'node:fs/promises'
import * as path from 'node:path'
import sharp from 'sharp'
import type { Sharp } from 'sharp'

import { preview } from '../app/site.ts'
import { encodedPath, formats, screenshots, sourcePath } from '../app/ui/screenshots.ts'
import { themes } from '../app/ui/themes.ts'
import type { Format } from '../app/ui/screenshots.ts'

const root = path.resolve(import.meta.dirname, '..')
const publicDir = path.join(root, 'public')
const imagesDir = path.join(publicDir, 'images')

// The matte finish's grain is noise, which costs AVIF three times the bytes at the widest size, where only a dense screen
// sees it. A lower quality there smooths the grain away and keeps words and edges sharp
const widest = 1760

const encoders: Record<Format, (image: Sharp, width: number) => Sharp> = {
  avif: (image, width) => image.avif({ quality: width >= widest ? 45 : 60, chromaSubsampling: '4:4:4', effort: 4 }),
  webp: (image) => image.webp({ quality: 85, effort: 6 }),
}

async function existing(file: string) {
  try {
    return await readFile(file)
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return null
    throw error
  }
}

let expected = new Set<string>()
let written = 0
let unchanged = 0

async function save(file: string, bytes: Buffer) {
  let before = await existing(file)
  if (before?.equals(bytes)) {
    unchanged++
    return
  }
  await writeFile(file, bytes)
  written++
  console.log(`wrote ${path.relative(root, file)} (${bytes.length} bytes)`)
}

for (let [name, shot] of Object.entries(screenshots)) {
  for (let { id } of themes) {
    let source = path.join(publicDir, sourcePath(name, id))
    let { width, height } = await sharp(source).metadata()
    let { isOpaque } = await sharp(source).stats()
    if (width !== shot.width || height !== shot.height) {
      throw new Error(`${path.relative(root, source)} is ${width}x${height}, app/ui/screenshots.ts says ${shot.width}x${shot.height}`)
    }
    let tooWide = shot.widths.find((w) => w > shot.width)
    if (tooWide) throw new Error(`${name} lists width ${tooWide}, wider than its ${shot.width} px source`)
    let jobs = shot.widths.flatMap((w) =>
      formats.map(async (format) => {
        let file = path.join(publicDir, encodedPath(name, id, w, format))
        expected.add(file)
        await save(file, await encoders[format](isOpaque ? sharp(source).removeAlpha().resize(w) : sharp(source).resize(w), w).toBuffer())
      }),
    )
    await Promise.all(jobs)
  }
}

// the link preview: the top of the board in the default light theme, cropped to the 1.91:1 that Open Graph previews show
let previewSource = path.join(publicDir, preview.from)
let { width: sourceWidth = 0 } = await sharp(previewSource).metadata()
let crop = { left: 0, top: 0, width: sourceWidth, height: Math.round((sourceWidth * preview.height) / preview.width) }
await save(
  path.join(publicDir, preview.path),
  await sharp(previewSource).removeAlpha().extract(crop).resize(preview.width, preview.height).jpeg({ quality: 82, mozjpeg: true }).toBuffer(),
)

// an encoded file is a screenshot's name, then anything, such as an old theme or mode, then a width
let encoded = (entry: string) =>
  Object.keys(screenshots).some((name) => entry.startsWith(`${name}-`)) && /-\d+\.(?:avif|webp)$/.test(entry)
for (let entry of await readdir(imagesDir)) {
  let file = path.join(imagesDir, entry)
  if (encoded(entry) && !expected.has(file)) {
    await rm(file)
    console.log(`removed ${path.relative(root, file)}`)
  }
}

console.log(`${written} written, ${unchanged} unchanged`)
