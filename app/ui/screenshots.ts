import type { ThemeId } from './themes.ts'

export const formats = ['avif', 'webp'] as const

export type Format = (typeof formats)[number]

export interface ScreenshotImage {
  width: number
  height: number
  widths: readonly number[]
  sizes: string
}

const pageColumn = {
  widths: [360, 720, 1088, 1760],
  sizes: '(min-width: 72rem) 68rem, (min-width: 50rem) calc(100vw - 4rem), (min-width: 25rem) 92vw, calc(100vw - 2rem)',
}

export const screenshots = {
  board: { width: 1760, height: 1100, ...pageColumn },
  'proto-built': { width: 1760, height: 1100, ...pageColumn },
} satisfies Record<string, ScreenshotImage>

export type ScreenshotName = keyof typeof screenshots

// a screenshot has one version for each theme, taken in the app in that theme
export function sourcePath(name: string, theme: ThemeId) {
  return `/images/${name}-${theme}.png`
}

export function encodedPath(name: string, theme: ThemeId, width: number, format: Format) {
  return `/images/${name}-${theme}-${width}.${format}`
}

export function srcset(name: ScreenshotName, theme: ThemeId, format: Format) {
  return screenshots[name].widths.map((width) => `${encodedPath(name, theme, width, format)} ${width}w`).join(', ')
}
