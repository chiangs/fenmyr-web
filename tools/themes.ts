import { readFile, writeFile } from 'node:fs/promises'
import * as path from 'node:path'

import { themes } from '../app/ui/themes.ts'
import type { Theme, ThemeId } from '../app/ui/themes.ts'
import { keepHue } from './keep-hue.ts'
import { dotPress, grainOf, saveGrains } from './matte.ts'

const app = 'chiangs/fenmyr'
const commit = '63aa500042f045a645d2c6b1042e1b91433133e0'
const root = path.resolve(import.meta.dirname, '..')
const check = process.argv.includes('--check')
const output = path.resolve(process.argv.slice(2).find((arg) => arg !== '--check') ?? path.join(root, 'public/themes.css'))

const tokens = [
  '--ink',
  '--ink-soft',
  '--board',
  '--dot',
  '--border',
  '--surface',
  '--shade',
  '--pink-deep',
  '--accent-glow',
  '--accent-dim',
  '--accent-text',
  '--on-accent',
  '--select',
  '--sh',
  '--sh-k',
  '--card-white',
  '--card-white-ink',
  '--card-white-soft',
  '--card-white-link',
  '--card-butter',
  '--card-butter-ink',
  '--card-pink',
  '--card-mint',
  '--card-sky',
  '--card-lilac',
  '--card-peach',
] as const

// the app's raised look, copied as the app writes it, but in oklab, as keep-hue.ts says: the light and the shade worked out from --board, the radii and the
// shadows built from them. A theme that is not raised sets each to initial, so a rule's fallback, var(--raised-shadow, …), draws
const raised = [
  '--lift-hi',
  '--lift-lo',
  '--lift-lo-soft',
  '--lift-rim',
  '--chip-rim',
  '--sink-hi',
  '--sink-lo',
  '--sink-wash',
  '--accent-shadow',
  '--corner',
  '--panel-r',
  '--well-r',
  '--well-pad',
  '--row-r',
  '--r-full',
  '--raised-fill',
  '--raised-shadow',
  '--rest-shadow',
  '--raised-shadow-sm',
  '--knob-shadow',
  '--float-shadow',
  '--float-fill',
  '--inset-shadow',
  '--action-fill',
  '--action-hover-fill',
  '--action-lift',
  // the matte finish's, which tools/matte.ts works out
  '--grain',
  '--dot-press',
] as const
// --panel is the person's own panel colour in the app; the site has none, so --raised-fill falls back to --surface
const appOnly = new Set(['--panel'])

const appThemes: Record<ThemeId, { id: string; classes: string[] }> = {
  'default-light': { id: 'default-light', classes: [] },
  'fog-light': { id: 'fog-light', classes: ['theme-fog'] },
  midsummer: { id: 'midsummer-light', classes: ['theme-midsummer'] },
  'cranberry-cream': { id: 'cranberry-cream-light', classes: ['theme-cranberry-cream'] },
  'cranberry-jam-light': { id: 'cranberry-jam-light', classes: ['theme-cranberry-jam'] },
  'pool-light': { id: 'pool-light', classes: ['theme-pool'] },
  clear: { id: 'clear-light', classes: ['theme-clear'] },
  'default-dark': { id: 'default-dark', classes: ['dark'] },
  'fog-dark': { id: 'fog-dark', classes: ['dark', 'theme-fog'] },
  'polar-night': { id: 'polar-night-dark', classes: ['dark', 'theme-polar-night'] },
  'cranberry-jam-dark': { id: 'cranberry-jam-dark', classes: ['dark', 'theme-cranberry-jam'] },
  moss: { id: 'moss-dark', classes: ['dark', 'theme-moss'] },
  pool: { id: 'pool-dark', classes: ['dark', 'theme-pool'] },
  lantern: { id: 'lantern-dark', classes: ['dark', 'theme-lantern'] },
}

const shapes: Record<string, RegExp> = {
  '--sh': /^\d{1,3}, \d{1,3}, \d{1,3}$/,
  '--sh-k': /^\d+(?:\.\d+)?$/,
  '--accent-dim': /^\d+%$/,
  '--shade': /^#000000$/,
}
const hex = /^#(?:[0-9a-f]{6}|[0-9a-f]{3})$/i

interface Rule {
  selector: string
  body: string
}

async function fetchFile(file: string) {
  let url = `https://raw.githubusercontent.com/${app}/${commit}/${file}`
  let response = await fetch(url)
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response
}

const fetchText = async (file: string) => (await fetchFile(file)).text()
const fetchBytes = async (file: string) => Buffer.from(await (await fetchFile(file)).arrayBuffer())

function split(text: string, separator: string) {
  let parts: string[] = []
  let depth = 0
  let quote = ''
  let start = 0
  for (let i = 0; i < text.length; i++) {
    let char = text[i]
    if (quote) {
      if (char === '\\') i++
      else if (char === quote) quote = ''
    } else if (char === '"' || char === "'") quote = char
    else if (char === '(') depth++
    else if (char === ')') depth--
    else if (char === separator && depth === 0) {
      parts.push(text.slice(start, i))
      start = i + 1
    }
  }
  parts.push(text.slice(start))
  return parts
}

function topLevelRules(css: string) {
  let text = css.replace(/\/\*[\s\S]*?\*\//g, '')
  let rules: Rule[] = []
  let depth = 0
  let quote = ''
  let start = 0
  let open = 0
  for (let i = 0; i < text.length; i++) {
    let char = text[i]
    if (quote) {
      if (char === '\\') i++
      else if (char === quote) quote = ''
    } else if (char === '"' || char === "'") quote = char
    else if (char === '{') {
      if (depth === 0) open = i
      depth++
    } else if (char === '}') {
      depth--
      if (depth === 0) {
        rules.push({ selector: text.slice(start, open).trim(), body: text.slice(open + 1, i) })
        start = i + 1
      }
    } else if (char === ';' && depth === 0) start = i + 1
  }
  return rules
}

function declarations(body: string) {
  let found = new Map<string, string>()
  if (body.includes('{')) return found
  for (let part of split(body, ';')) {
    let colon = part.indexOf(':')
    let name = part.slice(0, colon).trim()
    if (colon > 0 && name.startsWith('--')) found.set(name, part.slice(colon + 1).trim())
  }
  return found
}

// a rule for the page: body with the classes it must have and, in :not(), the ones it must not
const bodySelector = /^body((?:\.[\w-]+|:not\(\.[\w-]+\))*)$/
function bodyRule(part: string) {
  let compound = bodySelector.exec(part.trim())
  if (!compound) return null
  let found = [...(compound[1] ?? '').matchAll(/(:not\()?\.([\w-]+)/g)]
  return {
    has: found.flatMap(([, not, name = '']) => (not ? [] : [name])),
    lacks: found.flatMap(([, not, name = '']) => (not ? [name] : [])),
  }
}
// the class the app's Settings, Appearance, Look, Panels, Glass puts on <body>; the site has no such setting
const glassOn = 'glass-panels'
// the class of the matte finish, which the app puts on <body> to begin with where the surfaces are raised
const matteOn = 'matte'

// the classes the app puts on <body>; a rule with a bare class of its own, such as .card resetting --corner, is one element's
const bodyClasses = new Set([...Object.values(appThemes).flatMap((theme) => theme.classes), glassOn, matteOn])

function pageLevel(selector: string) {
  return split(selector, ',').some((part) => {
    let match = /^(:root|html|body)?((?:[.#:[][^\s>+~]*)?)$/.exec(part.trim())
    if (!match) return false
    let classes = [...(match[2] ?? '').matchAll(/\.([\w-]+)/g)].map(([, name = '']) => name)
    return Boolean(match[1]) || classes.length === 0 || classes.some((name) => bodyClasses.has(name))
  })
}

function checkSelectors(rules: Rule[]) {
  let tracked = new Set<string>([...tokens, ...raised, '--card-edge'])
  for (let rule of rules) {
    if (rule.selector.includes(`.${glassOn}`)) continue
    if (rule.selector === ':root' || split(rule.selector, ',').every(bodyRule) || !pageLevel(rule.selector)) continue
    let names = [...rule.body.matchAll(/(--[\w-]+)\s*:/g)].flatMap(([, name = '']) => (tracked.has(name) ? [name] : []))
    if (names.length) throw new Error(`"${rule.selector}" sets ${[...new Set(names)].join(', ')}, but only :root and rules on body's classes are read`)
  }
}

function cascade(rules: Rule[], classes: string[]) {
  let matching = rules.flatMap((rule, order) => {
    if (rule.selector === ':root') return [{ rule, rank: 0, order }]
    let ranks = split(rule.selector, ',').flatMap((part) => {
      let body = bodyRule(part)
      let matches = body?.has.every((name) => classes.includes(name)) && !body.lacks.some((name) => classes.includes(name))
      return body && matches ? [1 + body.has.length + body.lacks.length] : []
    })
    return ranks.length ? [{ rule, rank: Math.max(...ranks), order }] : []
  })
  matching.sort((a, b) => a.rank - b.rank || a.order - b.order)
  let values = new Map<string, string>()
  for (let { rule } of matching) for (let [name, value] of declarations(rule.body)) values.set(name, value)
  return values
}

function resolve(values: Map<string, string>, name: string, seen: string[] = []): string {
  if (seen.includes(name)) throw new Error(`${[...seen, name].join(' -> ')} refers to itself`)
  let value = values.get(name)
  if (value === undefined) throw new Error(`the app sets no ${name}`)
  return value.replace(/var\((--[\w-]+)\)/g, (_, inner: string) => resolve(values, inner, [...seen, name]))
}

function formula(values: Map<string, string>, name: string) {
  let value = values.get(name)
  if (value === undefined) throw new Error(`the app sets no ${name}`)
  for (let [, inner = ''] of value.matchAll(/var\((--[\w-]+)/g)) {
    let known = [...tokens, ...raised].some((token) => token === inner) || appOnly.has(inner)
    if (!known) throw new Error(`${name} "${value}" reads ${inner}, which the site does not write`)
  }
  return value
}

function edgeOf(values: Map<string, string>) {
  let edge = values.get('--card-edge') ?? ''
  for (let [, name = ''] of edge.matchAll(/var\((--[\w-]+)\)/g)) {
    if (!tokens.some((token) => token === name)) throw new Error(`--card-edge "${edge}" uses ${name}, which the site has no token for`)
  }
  if (!edge) throw new Error('the app sets no --card-edge')
  return edge
}

// a theme in src/web/settings/themes.ts names its board, outline and ring; a raised one in themeRaised.ts is made by raised(),
// which sets outline and ring false, and may take its board from src/shared/defaultBoard.ts
function appTheme(sources: { themes: string; raised: string; boards: string }, id: string) {
  let fromRaised = new RegExp(`raised\\(\\s*'${id}'`).exec(sources.raised)
  let source = fromRaised ? sources.raised : sources.themes
  let start = fromRaised ? fromRaised.index : source.indexOf(`id: '${id}'`)
  if (start < 0) throw new Error(`the app has no theme ${id}`)
  let next = source.slice(start + 1).search(fromRaised ? /raised\(\s*'/ : /id: '/)
  let chunk = source.slice(start, next < 0 ? undefined : start + 1 + next)
  let field = (pattern: RegExp) => {
    let match = pattern.exec(chunk)
    if (!match?.[1]) throw new Error(`theme ${id} has no ${pattern.source}`)
    return match[1]
  }
  let bg = field(/\bbg: ('#[0-9a-f]+'|DEFAULT_BOARD\.(?:light|dark))/i)
  let named = /^DEFAULT_BOARD\.(light|dark)$/.exec(bg)?.[1]
  let board = named ? new RegExp(`\\b${named}: '(#[0-9a-f]+)'`, 'i').exec(sources.boards)?.[1] : bg.slice(1, -1)
  if (!board) throw new Error(`theme ${id} takes its board from DEFAULT_BOARD.${named}, which defaultBoard.ts does not set`)
  if (fromRaised) return { board, outline: false, ring: false }
  return {
    board,
    outline: field(/\boutline: (true|false)\b/) === 'true',
    ring: field(/\bring: (true|false)\b/) === 'true',
  }
}

function block(selectors: string[], lines: string[], indent = '') {
  return [`${indent}${selectors.join(`,\n${indent}`)} {`, ...lines.map((line) => `${indent}  ${line}`), `${indent}}`].join('\n')
}

let [themesCss, styleCss, themesTs, raisedTs, boardsTs, gridTs] = await Promise.all([
  fetchText('web/themes.css'),
  fetchText('web/style.css'),
  fetchText('src/web/settings/themes.ts'),
  fetchText('src/web/settings/themeRaised.ts'),
  fetchText('src/shared/defaultBoard.ts'),
  fetchText('src/web/canvas/gridLook.ts'),
])
let rules = topLevelRules(`${themesCss}\n${styleCss}`)
checkSelectors(rules)

let resolved = themes.map((theme: Theme) => {
  let source = appThemes[theme.id]
  let isRaised = theme.surface === 'raised'
  let values = cascade(rules, isRaised ? [...source.classes, matteOn] : source.classes)
  values.set('--grain', grainOf(values.get('--grain')))
  values.set('--dot-press', isRaised ? dotPress(gridTs, theme.mode) : 'initial')
  let extra = appTheme({ themes: themesTs, raised: raisedTs, boards: boardsTs }, source.id)
  values.set('--board', extra.board)
  let lines = [`color-scheme: ${theme.mode};`]
  for (let name of tokens) {
    let value = resolve(values, name)
    let shape = shapes[name] ?? hex
    if (!shape.test(value)) throw new Error(`${theme.id} ${name} is "${value}", expected ${shape.source}`)
    lines.push(`${name}: ${value.toLowerCase()};`)
  }
  // a theme that is not raised writes only what it turns off, so every theme that is not raised shares one block
  let lit = raised.map((name) => [name, keepHue(formula(values, name))] as const)
  let off = lit.some(([, value]) => value === 'initial')
  let raisedLines = lit.filter(([, value]) => !off || value === 'initial').map(([name, value]) => `${name}: ${value};`)
  return { theme, lines, raisedLines, edge: extra.outline ? edgeOf(values) : null, ring: extra.ring }
})

let byId = (id: ThemeId) => {
  let entry = resolved.find((item) => item.theme.id === id)
  if (!entry) throw new Error(`no theme ${id}`)
  return entry
}
let selector = (id: ThemeId) => `[data-theme="${id}"]`
let outlined = resolved.filter((item) => item.edge)
let ringed = resolved.filter((item) => item.ring)
let edges = new Set(outlined.map((item) => item.edge))
// the raised values are the same for every raised theme of a mode, so they are written once for each group that shares them
let groups = new Map<string, ThemeId[]>()
for (let item of resolved) {
  let key = item.raisedLines.join('\n')
  groups.set(key, [...(groups.get(key) ?? []), item.theme.id])
}
let raisedBlocks = [...groups].map(([key, ids]) =>
  block(
    ids.flatMap((id) => (id === 'default-light' ? [':root', selector(id)] : [selector(id)])),
    key.split('\n'),
    '  ',
  ),
)
let darkRaised = `  @media (prefers-color-scheme: dark) {\n${block([':root:not([data-theme])'], byId('default-dark').raisedLines, '    ')}\n  }`
if (edges.size > 1) throw new Error(`the outlined themes draw different card edges: ${[...edges].join(' | ')}`)

let css = [
  block([':root', selector('default-light')], byId('default-light').lines),
  `@media (prefers-color-scheme: dark) {\n${block([':root:not([data-theme])'], byId('default-dark').lines, '  ')}\n}`,
  ...resolved.filter((item) => item.theme.id !== 'default-light').map((item) => block([selector(item.theme.id)], item.lines)),
  // A browser without relative colours keeps a value it can't read in --lift-hi or --float-fill, and var()'s fallback
  // never applies, so a popup's fill and every shadow would vanish. There the raised values stay unset, and every
  // theme draws the solid look, as Clear does
  `@supports (color: oklch(from red l c h)) {\n${[...raisedBlocks, darkRaised].join('\n\n')}\n}`,
  ...(outlined.length ? [block(outlined.map((item) => selector(item.theme.id)), [`--card-edge: ${[...edges][0]};`])] : []),
  ...(ringed.length
    ? [block(ringed.map((item) => `${selector(item.theme.id)} :focus-visible`), ['outline: 3px solid var(--select);', 'outline-offset: 2px;'])]
    : []),
].join('\n\n')

let grains = await saveGrains(fetchBytes, check)
for (let file of grains) console.log(`${check ? 'differs:' : 'wrote'} ${file}`)
if (check && grains.length) process.exitCode = 1

let text = `${css}\n`
let before = await readFile(output, 'utf8').catch(() => '')
if (before === text) console.log(`${path.relative(root, output)} matches ${app}@${commit.slice(0, 7)}`)
else if (check) {
  console.error(`${path.relative(root, output)} differs from ${app}@${commit.slice(0, 7)}; run npm run themes`)
  process.exitCode = 1
} else {
  await writeFile(output, text)
  console.log(`wrote ${path.relative(root, output)}: ${themes.length} themes, ${tokens.length + raised.length} tokens each, from ${app}@${commit.slice(0, 7)}`)
}
