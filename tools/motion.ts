// Audits how the built site moves, `.vercel/output/static`, so every page is held to DESIGN.md's Motion rules, including
// one added later. It reads the CSS of each page and of the stylesheets, and the page's own markup. Run `npm run build`
// first; `npm run check` runs both. It reads rules, not a running page, so how a motion looks is still for review.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import * as path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const staticDir = path.join(root, '.vercel/output/static')
if (!existsSync(staticDir)) throw new Error('no .vercel/output/static: run npm run build first')

const problems = new Set<string>()
const fail = (where: string, problem: string) => problems.add(`${where}: ${problem}`)

interface Declaration {
  property: string
  value: string
  // the at-rules and selectors around it, outermost first
  around: readonly string[]
}

// The declarations in a stylesheet. It knows strings, comments and nesting, which is all the site's CSS needs.
function declarationsOf(css: string): Declaration[] {
  let found: Declaration[] = []
  let around: string[] = []
  let text = ''
  let depth = 0
  let end = () => {
    let colon = text.indexOf(':')
    let property = text.slice(0, colon).trim()
    if (colon > 0 && /^-{0,2}[a-z][\w-]*$/i.test(property)) {
      found.push({ property: property.toLowerCase(), value: text.slice(colon + 1).trim(), around: [...around] })
    }
    text = ''
  }
  for (let [token] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[\s\S]/g)) {
    if (token === '(') depth++
    if (token === ')') depth--
    if (depth === 0 && token === '{') {
      around.push(text.trim().replace(/\s+/g, ' '))
      text = ''
    } else if (depth === 0 && token === '}') {
      end()
      around.pop()
    } else if (depth === 0 && token === ';') end()
    else text += token
  }
  return found
}

const allowsMotion = (rule: string) => /^@media\b/.test(rule) && rule.includes('prefers-reduced-motion: no-preference')
const isKeyframes = (rule: string) => rule.startsWith('@keyframes')
// the visitor's own scrolling moves these, so they are a reading of where they are and not motion of the page's own
const readings = new Set(['page-progress'])
// what a keyframe may change: nothing here makes the browser lay the page out again
const cheap =
  /^(?:transform|translate|scale|rotate|opacity|clip-path|visibility|color|background(?:-color|-position)?|fill|stroke|stroke-dash(?:array|offset)|box-shadow|filter|animation-timing-function|--[\w-]+)$/

function auditCss(where: string, css: string) {
  let declarations = declarationsOf(css)
  let names = new Set(declarations.flatMap(({ around }) => around.filter(isKeyframes).map((rule) => rule.slice('@keyframes'.length).trim())))
  for (let { property, value, around } of declarations) {
    let at = around.filter((rule) => !rule.startsWith('@layer')).join(' ')
    if (around.some(isKeyframes)) {
      if (!cheap.test(property)) fail(where, `${at} animates ${property}, which lays the page out again on every frame`)
      continue
    }
    let moves = /^(?:animation|animation-name|transition)$/.test(property) && value !== 'none'
    let reading = property === 'animation' && [...readings].some((name) => value.startsWith(`${name} `))
    // a view transition runs only when the script starts one, and page-glide.ts and the theme picker don't with reduced motion
    let viewTransition = at.includes('::view-transition')
    if (moves && !reading && !viewTransition && !around.some(allowsMotion)) {
      fail(where, `"${property}: ${value}" in ${at} runs with reduced motion: put it in @media (prefers-reduced-motion: no-preference)`)
    }
    if (property === 'animation-timeline' && !around.some((rule) => rule.startsWith('@supports') && rule.includes('animation-timeline'))) {
      fail(where, `${at} uses a scroll timeline outside @supports, so a browser without one plays it as the page loads`)
    }
  }
  return names
}

// Left alone, a view timeline leaves out the page's scroll padding, which is the room the header's island takes, so its
// motion starts late by that much wherever the island is
function auditInsets(where: string, css: string) {
  let rules = new Map<string, Set<string>>()
  for (let { property, value, around } of declarationsOf(css)) {
    let rule = around.join(' ')
    rules.set(rule, (rules.get(rule) ?? new Set()).add(property))
    if (property === 'animation-timeline' && /\bview\(\s*(?:block|inline|x|y)?\s*\)/.test(value)) {
      fail(where, `${rule} uses ${value}, which shifts with the island's room: write view(0px)`)
    }
  }
  for (let [rule, properties] of rules) {
    if (properties.has('view-timeline-name') && !properties.has('view-timeline-inset')) {
      fail(where, `${rule} names a view timeline that shifts with the island's room: add view-timeline-inset: 0px`)
    }
  }
}

function auditTimelines(where: string, css: string, html: string) {
  // the scripts and styles set some names through a custom property, so a name counts wherever it is written
  let named = new Set([...`${css} ${html}`.matchAll(/(?:view-timeline-name|timeline-scope|--trip)\s*:\s*([^;"}]+)/g)].flatMap(([, names = '']) => names.split(',').map((name) => name.trim())))
  for (let { property, value } of declarationsOf(css)) {
    if (property !== 'animation-timeline') continue
    for (let name of value.split(',').map((each) => each.trim())) {
      if (name.startsWith('--') && !named.has(name)) fail(where, `nothing on the page names the timeline ${name}`)
    }
  }
}

const sheets = ['styles.css', 'themes.css'].map((name) => ({ name, css: readFileSync(path.join(staticDir, name), 'utf8') }))
const shared = new Set(sheets.flatMap(({ name, css }) => [...auditCss(name, css)]))

const pages = readdirSync(staticDir, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.html'))
  .sort()
for (let page of pages) {
  let html = readFileSync(path.join(staticDir, page), 'utf8')
  let css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(([, text = '']) => text).join('\n')
  if (!css) fail(page, 'has no styles in the page, so this audit has nothing to read')
  let names = new Set([...shared, ...auditCss(page, css)])
  auditTimelines(page, css, html)
  auditInsets(page, css)
  for (let { property, value } of declarationsOf(css)) {
    if (property !== 'animation' || value === 'none') continue
    for (let each of value.split(/,(?![^(]*\))/)) {
      if (!each.trim().split(/\s+/).some((word) => names.has(word))) fail(page, `"animation: ${each.trim()}" names no @keyframes on the page`)
    }
  }

  // what every page shares
  let body = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
  let count = (pattern: RegExp) => body.match(pattern)?.length ?? 0
  let words = count(/\sdata-wordmark[\s=>]/g)
  if (words !== 1 || body.indexOf('data-wordmark') < body.indexOf('<footer')) fail(page, `has ${words} wordmarks, expected one in its footer: use SiteFooter`)
  if (count(/\sdata-card[\s=>]/g) > 0 && !html.includes('CardRise')) fail(page, 'has cards marked data-card but no <CardRise />, so they never rise')
  if (count(/\sdata-tile[\s=>]/g) > 0 && !html.includes('TileMotion')) fail(page, 'has drawings marked data-tile but no <TileMotion />, so they never play')
}

for (let problem of problems) console.log(problem)
if (problems.size > 0) {
  console.log(`${problems.size} motion problem${problems.size === 1 ? '' : 's'}.`)
  process.exit(1)
}
console.log(`motion: ${pages.length} pages and ${sheets.length} stylesheets pass`)
