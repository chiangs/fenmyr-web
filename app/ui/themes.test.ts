import { readFileSync, readdirSync, statSync } from 'node:fs'
import * as path from 'node:path'
import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { themes } from './themes.ts'

const root = path.resolve(import.meta.dirname, '../..')
const themesCss = readFileSync(path.join(root, 'public/themes.css'), 'utf8')
const stylesCss = readFileSync(path.join(root, 'public/styles.css'), 'utf8')

function blocks(css: string) {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector = '', body = '']) => ({
    selectors: selector.split(',').map((part) => part.trim()),
    names: new Set([...body.matchAll(/(--[\w-]+)\s*:/g)].map(([, name = '']) => name)),
  }))
}

function defined(css: string) {
  return new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(([, name = '']) => name))
}

function sources(dir: string) {
  return readdirSync(path.join(root, dir), { recursive: true, encoding: 'utf8' })
    .map((name) => path.join(root, dir, name))
    .filter((file) => statSync(file).isFile() && /\.tsx?$/.test(file) && !file.endsWith('.test.ts'))
}

describe('themes', () => {
  let all = blocks(themesCss)
  let base = all.find((block) => block.selectors.includes(':root'))

  it('the system default defines the same tokens as every theme', () => {
    assert.ok(base, 'public/themes.css has no :root block')
    let dark = all.find((block) => block.selectors.includes(':root:not([data-theme])'))
    assert.ok(dark, 'public/themes.css has no dark :root block')
    assert.deepEqual([...dark.names].sort(), [...base.names].sort())
  })

  for (let theme of themes) {
    it(`${theme.id} has a block defining every token`, () => {
      let own = all.find((block) => block.selectors.includes(`[data-theme="${theme.id}"]`) && block.names.has('--ink'))
      assert.ok(own, `public/themes.css has no [data-theme="${theme.id}"] block`)
      let missing = [...(base?.names ?? [])].filter((name) => !own.names.has(name))
      assert.deepEqual(missing, [], `${theme.id} lacks ${missing.join(', ')}`)
      assert.match(themesCss, new RegExp(`\\[data-theme="${theme.id}"\\] \\{\\s*color-scheme: ${theme.mode};`))
    })
  }

  for (let theme of themes) {
    it(`${theme.id} lists its cards as ${theme.cards}, as its --card-white is`, () => {
      let block = [...themesCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
        ([, selector = '', body = '']) =>
          selector.includes(`[data-theme="${theme.id}"]`) && body.includes('--card-white:'),
      )
      let hex = /--card-white:\s*#([0-9a-f]{6})/i.exec(block?.[2] ?? '')?.[1]
      assert.ok(hex, `public/themes.css has no hex --card-white for ${theme.id}`)
      let [r = 0, g = 0, b = 0] = [0, 2, 4].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255)
      assert.equal(0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5 ? 'light' : 'dark', theme.cards)
    })
  }

  for (let theme of themes) {
    it(`${theme.id} draws ${theme.surface} surfaces, as its raised variables say`, () => {
      let block = [...themesCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
        ([, selector = '', body = '']) => selector.includes(`[data-theme="${theme.id}"]`) && body.includes('--raised-shadow:'),
      )
      let value = /--raised-shadow:\s*([^;]+);/.exec(block?.[2] ?? '')?.[1]
      assert.ok(value, `public/themes.css sets no --raised-shadow for ${theme.id}`)
      assert.equal(value === 'initial' ? 'solid' : 'raised', theme.surface)
    })
  }

  for (let theme of themes) {
    it(`${theme.id} ${theme.surface === 'raised' ? 'has' : 'leaves out'} the matte finish`, () => {
      let block = [...themesCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
        ([, selector = '', body = '']) => selector.includes(`[data-theme="${theme.id}"]`) && body.includes('--grain:'),
      )
      let value = (name: string) => new RegExp(`${name}:\\s*([^;]+);`).exec(block?.[2] ?? '')?.[1]
      if (theme.surface === 'solid') {
        assert.deepEqual([value('--grain'), value('--dot-press')], ['initial', 'initial'])
        return
      }
      let picture = /^url\((\/images\/[\w-]+\.avif)\)$/.exec(value('--grain') ?? '')?.[1]
      assert.ok(picture, `${theme.id} has no grain picture`)
      assert.equal(picture.includes('dark'), theme.mode === 'dark')
      assert.ok(statSync(path.join(root, 'public', picture)).isFile())
      assert.match(value('--dot-press') ?? '', /^radial-gradient\(/)
      assert.equal(value('--action-fill'), 'var(--pink-deep)')
    })
  }

  it('no relative colour is worked out in oklch, where Chrome 157 to 159 drop a nearly grey board’s hue', () => {
    let texts = [themesCss, stylesCss, ...sources('app').map((file) => readFileSync(file, 'utf8'))]
    let found = texts.flatMap((text) => text.match(/oklch\(from (?:var|\$)[^;`]*/g) ?? [])
    assert.deepEqual(found, [], 'write it in oklab, scaling a and b, as tools/keep-hue.ts does')
  })

  it('every token the site reads is defined', () => {
    // a component can set one of its own, in its style or its script
    let own = sources('app').flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/'(--[\w-]+)':|setProperty\('(--[\w-]+)'/g)].map(([, key, set]) => key ?? set ?? ''),
    )
    let known = new Set([...defined(themesCss), ...defined(stylesCss), ...own])
    let used = [stylesCss, ...sources('app').map((file) => readFileSync(file, 'utf8'))].flatMap((text) =>
      [...text.matchAll(/var\((--[\w-]+)(\s*,)?/g)].flatMap(([, name = '', fallback]) =>
        name.endsWith('-') || fallback ? [] : [name],
      ),
    )
    let missing = [...new Set(used)].filter((name) => !known.has(name))
    assert.deepEqual(missing, [], `no value for ${missing.join(', ')}`)
  })
})
