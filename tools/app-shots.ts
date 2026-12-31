import * as fs from 'node:fs'
import * as path from 'node:path'
import { pathToFileURL } from 'node:url'

import { sourcePath } from '../app/ui/screenshots.ts'
import type { ScreenshotName } from '../app/ui/screenshots.ts'
import { themes } from '../app/ui/themes.ts'

// Takes the app's screenshots, board and proto-built, in each theme, and writes them to public/images/:
//   npm run app-shots -- <a built checkout of chiangs/fenmyr> [theme ids]
// It opens the app from that checkout with the code that takes the app's own README screenshots, so the checkout's commit
// is the version shown. That code can change with the app, so each piece is looked for by name before anything opens.

type Settings = Record<string, string>

// the parts of Playwright's page used here; the app has Playwright, and the site doesn't
interface Page {
  addStyleTag(options: { content: string }): Promise<unknown>
  evaluate(run: () => void): Promise<unknown>
  mouse: { move(x: number, y: number): Promise<void> }
}

interface Opened {
  page: Page
  close(): Promise<void>
}

interface Frame {
  OUT: string
  opened(settings: Settings, open: { env?: Record<string, string>; size: [number, number] }): Promise<Opened>
  repaintAll(page: Page): Promise<void>
  save(page: Page, name: string): Promise<void>
  withExample(settings: Settings): Promise<Opened>
}

interface Prototypes {
  PROTO_GROUPS: Record<string, { env?: Record<string, string>; states: [string, (page: Page) => Promise<void>][] }>
  openPrototype(page: Page): Promise<void>
  removeProtoFolders(): void
}

interface Launch {
  settle(page: Page, ms: number): Promise<void>
}

const [checkout, ...asked] = process.argv.slice(2)
if (!checkout) throw new Error('say where a built checkout of the app is: npm run app-shots -- <checkout> [theme ids]')
const app = path.resolve(checkout)
const publicDir = path.resolve(import.meta.dirname, '../public')

const unknownTheme = asked.find((id) => !themes.some((theme) => theme.id === id))
if (unknownTheme) throw new Error(`${unknownTheme} is not a theme in app/ui/themes.ts`)
if (!fs.existsSync(path.join(app, 'web/dist/app.js'))) throw new Error(`${app} is not a built checkout of the app: run npm run build in it`)

function has<T extends object>(module: unknown, names: readonly (keyof T & string)[]): module is T {
  return typeof module === 'object' && module !== null && names.every((name) => Reflect.get(module, name) !== undefined)
}

async function load<T extends object>(file: string, names: readonly (keyof T & string)[]): Promise<T> {
  let module: unknown = await import(pathToFileURL(path.join(app, file)).href)
  if (!has<T>(module, names)) throw new Error(`${file} in the app no longer exports all of ${names.join(', ')}`)
  return module
}

const { OUT, opened, repaintAll, save, withExample } = await load<Frame>('tools/readme-frame.ts', [
  'OUT',
  'opened',
  'repaintAll',
  'save',
  'withExample',
])
const { PROTO_GROUPS, openPrototype, removeProtoFolders } = await load<Prototypes>('tools/visual-proto.ts', [
  'PROTO_GROUPS',
  'openPrototype',
  'removeProtoFolders',
])
const { settle } = await load<Launch>('tests/support/launch.ts', ['settle'])

const group = PROTO_GROUPS['proto-build']
const built = group?.states.find(([name]) => name === 'built')?.[1]
if (!group || !built) throw new Error('tools/visual-proto.ts in the app no longer has the built state of proto-build')

const takers: Record<ScreenshotName, (settings: Settings, file: string) => Promise<void>> = {
  async board(settings, file) {
    let { page, close } = await withExample(settings)
    try {
      await repaintAll(page)
      await save(page, file)
    } finally {
      await close()
    }
  },
  async 'proto-built'(settings, file) {
    let { page, close } = await opened(settings, { env: group.env, size: [1440, 900] })
    try {
      await openPrototype(page)
      await built(page)
      await page.addStyleTag({ content: '* { caret-color: transparent !important; }' })
      await page.mouse.move(1, 1)
      await settle(page, 1500)
      await repaintAll(page)
      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      })
      await settle(page, 300)
      await save(page, file)
    } finally {
      await close()
    }
  },
}

try {
  for (let { id, mode } of themes) {
    if (asked.length > 0 && !asked.includes(id)) continue
    // the app names a theme with a light and a dark side once, and the site's id says which side
    let settings = { theme: mode, [`${mode}Theme`]: id.replace(/-(?:light|dark)$/, '') }
    for (let [name, take] of Object.entries(takers)) {
      let image = path.join(publicDir, sourcePath(name, id))
      let file = path.basename(image, '.png')
      await take(settings, file)
      // the app saves beside its README's pictures, and the checkout may be on another disk, so the file is copied over
      let saved = path.join(OUT, `${file}.png`)
      fs.copyFileSync(saved, image)
      fs.rmSync(saved)
    }
  }
} finally {
  removeProtoFolders()
}
console.log('now run npm run images, and look at every picture before committing it')
