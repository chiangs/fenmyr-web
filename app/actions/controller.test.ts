import { readdirSync, readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { router } from '../router.tsx'
import { pages } from '../pages.ts'
import { routes } from '../routes.ts'
import { en } from '../content/en.tsx'
import { releases } from '../content/releases.ts'
import { screenshots, srcset } from '../ui/screenshots.ts'
import { themeStorageKey, themes } from '../ui/themes.ts'
import type { ThemeId } from '../ui/themes.ts'
import { chapters, sections } from './home/sections.tsx'

function runThemeScript(script: string, stored: string | null, systemDark = false) {
  let dataset: Record<string, string> = {}
  let added: Record<string, string>[] = []
  runInNewContext(script, {
    document: {
      documentElement: { dataset },
      createElement: () => ({}),
      head: { append: (element: Record<string, string>) => added.push(element) },
    },
    localStorage: { getItem: (key: string) => (key === themeStorageKey ? stored : null) },
    matchMedia: (query: string) => ({ matches: systemDark && query === '(prefers-color-scheme: dark)' }),
  })
  return { dataset, added }
}

describe('root controller', () => {
  it('GET / shows every home section and the tagline once', async () => {
    let response = await router.fetch(new URL(routes.home.href(), 'http://localhost'))

    assert.equal(response.status, 200)
    assert.match(response.headers.get('Content-Type') ?? '', /text\/html/)

    let html = await response.text()

    for (let section of sections) {
      assert.ok(html.includes(section.title), `missing title "${section.title}"`)
      assert.ok(html.includes(`id="${section.id}"`), `missing element with id "${section.id}"`)
    }

    assert.equal(html.split('Where ideas thrive.').length - 1, 1)
  })

  it('GET / shows every tile of the prototype and Myra sections', async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()

    for (let id of ['prototype', 'myra'] as const) {
      let start = html.indexOf(`id="${id}"`)
      let section = html.slice(start, html.indexOf('</section>', start))
      let tiles = Object.values(en.sections[id].tiles)
      assert.equal(section.split('data-tile=').length - 1, tiles.length, `${id} renders a different number of tiles`)
      for (let tile of tiles) assert.ok(section.includes(`>${tile.title}</h3>`), `${id} is missing the tile "${tile.title}"`)
    }
  })

  it('GET / shows a process walking through after From idea to prototype, then its three tiles', async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    assert.equal(sections[sections.findIndex((section) => section.id === 'prototype') + 1]?.id, 'process')
    let start = html.indexOf('id="process"')
    let section = html.slice(start, html.indexOf('</section>', start))
    assert.equal(section.split('data-tile=').length - 1, 1, 'the drawing should be the one tile that plays')
    for (let lane of en.sections.process.labels.lanes) {
      assert.ok(section.includes(`>${lane.name}<`), `no section for ${lane.name}`)
      for (let step of lane.steps) assert.ok(section.includes(step), `no note "${step}"`)
    }
    for (let tile of Object.values(en.sections.process.tiles)) assert.ok(section.includes(`>${tile.title}</h3>`), `no tile "${tile.title}"`)
  })

  it('GET / offers Star on GitHub and Copy link beside Download in the hero and in Install, for phones', async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    let hero = html.slice(html.indexOf('id="hero-title"'), html.indexOf('id="prototype"'))
    let start = html.indexOf('id="install"')
    let install = html.slice(start, html.indexOf('</section>', start))
    for (let [name, part] of [['the hero', hero], ['Install', install]] as const) {
      assert.ok(part.includes(`>${en.onPhone.star}</a>`), `${name} has no Star on GitHub`)
      assert.ok(part.includes(`>${en.onPhone.copy}</span>`), `${name} has no Copy link`)
      assert.ok(part.includes(en.onPhone.line), `${name} doesn't say to open the page on a computer`)
    }
  })

  it('GET / gives the commands to install Fenmyr on Linux and Mac, and on Windows', async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    let start = html.indexOf('id="install"')
    let install = html.slice(start, html.indexOf('</section>', start))
    let { fromCode, windows } = en.sections.install
    let linuxAt = install.indexOf(`>${fromCode.title}</h3>`)
    let windowsAt = install.indexOf(`>${windows.title}</h3>`)
    assert.ok(linuxAt >= 0 && windowsAt > linuxAt, 'Install lacks a card for Linux and Mac, then one for Windows')
    assert.ok(install.slice(linuxAt, windowsAt).includes('./install.sh'), 'the Linux and Mac card has no ./install.sh')
    assert.ok(install.slice(windowsAt).includes('.\\install.cmd'), 'the Windows card has no .\\install.cmd')
  })

  it('GET / has a large card and a tile for each work feature, and picks one to show large', async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    let start = html.indexOf('id="work"')
    let section = html.slice(start, html.indexOf('</section>', start))
    let features = Object.keys(en.sections.work.features)

    assert.deepEqual([...section.matchAll(/data-work-large="([a-z]+)"/g)].map(([, feature]) => feature), features)
    assert.deepEqual([...section.matchAll(/data-tile="([a-z]+)"/g)].map(([, feature]) => feature), features)
    for (let { title } of Object.values(en.sections.work.features)) {
      assert.equal(section.split(`>${title}</h3>`).length - 1, 2, `"${title}" should be a large card and a tile`)
    }
    assert.ok(section.indexOf('dataset.workPick') < section.indexOf('data-work-large'), 'the pick runs before the cards')
  })

  it('GET / shows the four steps from budding idea to harvest, in order', async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    let start = html.indexOf('id="ripe"')
    let section = html.slice(start, html.indexOf('</section>', start))
    let steps = [...section.matchAll(/data-step="([a-z]+)"/g)].map(([, step]) => step)
    assert.deepEqual(steps, ['catch', 'sort', 'shape', 'try'])
    for (let step of Object.values(en.sections.ripe.steps)) assert.ok(section.includes(step.name), `missing "${step.name}"`)
  })

  it("GET / lists every one of Myra's slash commands, even without JavaScript", async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    let start = html.indexOf('id="slash"')
    let section = html.slice(start, html.indexOf('</section>', start))
    for (let name of Object.keys(en.sections.slash.commands)) assert.ok(section.includes(`/${name}`), `missing /${name}`)
    for (let { desc } of Object.values(en.sections.slash.commands)) assert.ok(section.includes(desc), `missing "${desc}"`)
  })

  it('GET / shows every template', async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    let start = html.indexOf('id="templates"')
    let section = html.slice(start, html.indexOf('</section>', start))
    let items = Object.values(en.sections.templates.items)
    let cards = new Map([...section.matchAll(/<li[^>]*data-template="(\w+)"[^>]*>([\s\S]*?)<\/li>/g)].map(([, id = '', card = '']) => [id, card]))
    assert.equal(cards.size, items.length)
    for (let [id, { name }] of Object.entries(en.sections.templates.items)) {
      assert.ok(cards.get(id)?.includes(`>${name.replace('&', '&amp;')}</strong>`), `the ${id} card doesn't show "${name}"`)
    }
  })

  it('GET / shows a card for each connection, and NOTICE names every logo', async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    let ids = Object.keys(en.sections.connections.items)
    assert.equal(html.split('data-connection=').length - 1, ids.length)
    assert.ok(
      html.indexOf('data-connection-more') > html.lastIndexOf('data-connection='),
      'no More to come card after the connections',
    )
    let notice = readFileSync(new URL('../../NOTICE', import.meta.url), 'utf8')
    for (let file of readdirSync(new URL('../../public/images/logos/', import.meta.url)).filter((name) => !name.startsWith('.'))) {
      assert.ok(notice.includes(`- ${file}:`), `NOTICE doesn't name public/images/logos/${file}`)
    }
  })

  it('GET / shows every Myra as a still picture, not an animated one', async () => {
    let response = await router.fetch(new URL(routes.home.href(), 'http://localhost'))
    let html = await response.text()

    for (let label of [en.hero.myraAlt, en.sections.ripe.myraAlt, en.sections.slash.myraAlt, en.sections.connections.more.myraAlt, en.sections.support.myraAlt, en.footer.myraAlt]) {
      assert.ok(html.includes(`alt="${label}"`), `missing Myra labelled "${label}"`)
    }
    assert.doesNotMatch(html, /myra-(hello|love)\.png/)
  })

  it('GET / and /whats-new mark their own page in the header and in the page menu', async () => {
    for (let page of pages) {
      let html = await (await router.fetch(new URL(page.href, 'http://localhost'))).text()
      let header = html.slice(html.indexOf('<header'), html.indexOf('</header>'))

      let switcher = header.slice(header.indexOf('<nav'), header.indexOf('</nav>'))
      for (let each of pages) {
        let current = each === page ? ' aria-current="page"' : ''
        assert.ok(switcher.includes(`<a href="${each.href}"${current}>${each.label}</a>`), `the switcher on ${page.href} shows ${each.label} wrongly`)
      }

      let button = header.match(/<button[^>]*popovertarget="site-menu"[^>]*>/)?.[0] ?? ''
      assert.ok(button.includes(`aria-label="${page.label.replaceAll("'", '&#39;')}, ${en.header.menu}"`), `the page menu's button on ${page.href} doesn't name the page`)
      let menuStart = header.search(/<div[^>]*id="site-menu"/)
      assert.ok(menuStart >= 0, 'no site-menu element')
      assert.match(header.slice(menuStart, header.indexOf('>', menuStart) + 1), /\spopover[\s=>]/)
      let menu = header.slice(menuStart)
      for (let each of pages) {
        let current = each === page ? ' aria-current="page"' : ''
        assert.ok(menu.includes(`<a href="${each.href}"${current}>${each.label}</a>`), `the page menu on ${page.href} shows ${each.label} wrongly`)
      }
      for (let link of [en.header.github, en.header.sponsor]) assert.ok(menu.includes(`>${link}</a>`), `the page menu has no ${link}`)
      assert.doesNotMatch(header, /href="\/#(?!install)/, 'the header still links to a section')
    }
  })

  it('GET / has a theme picker with Light, Dark and System, and every theme, labelled', async () => {
    let response = await router.fetch(new URL(routes.home.href(), 'http://localhost'))
    let html = await response.text()
    let { theme } = en.header

    let button = html.match(/<button[^>]*popovertarget="theme-picker"[^>]*>/)?.[0] ?? ''
    assert.ok(button.includes(`aria-label="${theme.label}"`), 'the theme button has no label')
    let start = html.search(/<div[^>]*id="theme-picker"/)
    assert.ok(start >= 0, 'no theme-picker element')
    assert.match(html.slice(start, html.indexOf('>', start) + 1), /\spopover[\s=>]/)
    let picker = html.slice(start, html.indexOf('</header>', start))

    let radios = (name: string) =>
      [...picker.matchAll(/<input[^>]*type="radio"[^>]*>/g)]
        .filter(([input]) => input.includes(`name="${name}"`))
        .map(([input]) => input.match(/value="([^"]*)"/)?.[1])
    assert.deepEqual(radios('theme-mode'), ['light', 'dark', 'system'])
    assert.deepEqual(radios('theme'), themes.map((item) => item.id))
    for (let legend of [theme.label, theme.modes.light, theme.modes.dark]) {
      assert.match(picker, new RegExp(`<legend[^>]*>${legend}</legend>`), `no legend "${legend}"`)
    }
    for (let name of [theme.modes.light, theme.modes.dark, theme.system, ...themes.map((item) => theme.names[item.id])]) {
      assert.ok(picker.includes(`<span>${name}</span>`), `no choice named "${name}"`)
    }
  })

  it('GET / sets the saved theme in a script before the first stylesheet', async () => {
    let response = await router.fetch(new URL(routes.home.href(), 'http://localhost'))
    let html = await response.text()

    let head = html.slice(0, html.indexOf('</head>'))
    let scriptAt = head.search(/<script>/)
    let stylesheetAt = head.search(/<link[^>]*rel="stylesheet"/)
    assert.ok(scriptAt >= 0, 'no inline script in <head>')
    assert.ok(stylesheetAt > scriptAt, 'the theme script comes after a stylesheet')
    let script = head.slice(scriptAt + '<script>'.length, head.indexOf('</script>', scriptAt))

    for (let theme of themes) {
      assert.deepEqual(runThemeScript(script, theme.id).dataset, { js: '', theme: theme.id, mode: theme.mode })
    }
    for (let stored of [null, '', 'sepia', '__proto__', 'constructor']) {
      assert.deepEqual(runThemeScript(script, stored).dataset, { js: '' }, `stored "${stored}" changed the theme`)
    }
  })

  it('GET / preloads the hero screenshot in the theme the theme script chose', async () => {
    let response = await router.fetch(new URL(routes.home.href(), 'http://localhost'))
    let html = await response.text()
    let script = html.slice(html.indexOf('<script>') + '<script>'.length, html.indexOf('</script>'))
    let preload = (theme: ThemeId) => ({
      rel: 'preload',
      as: 'image',
      type: 'image/avif',
      fetchPriority: 'high',
      imageSrcset: srcset('board', theme, 'avif'),
      imageSizes: screenshots.board.sizes,
    })

    for (let theme of themes) {
      for (let systemDark of [false, true]) {
        assert.deepEqual(runThemeScript(script, theme.id, systemDark).added, [preload(theme.id)])
      }
    }
    assert.deepEqual(runThemeScript(script, null, false).added, [preload('default-light')])
    assert.deepEqual(runThemeScript(script, null, true).added, [preload('default-dark')])
  })

  it("GET /whats-new shows the What's new page, indexed at its own address", async () => {
    let response = await router.fetch(new URL(routes.whatsNew.href(), 'http://localhost'))

    assert.equal(response.status, 200)
    let html = await response.text()
    assert.match(html, new RegExp(`<h1[^>]*>${en.whatsNew.heading}</h1>`))
    assert.ok(html.includes(`<link rel="canonical" href="https://www.fenmyr.com${routes.whatsNew.href()}"`), 'no canonical link')
  })

  it("GET /whats-new lists every release, links to each, and shows the newest open, quoted from the app", async () => {
    let html = await (await router.fetch(new URL(routes.whatsNew.href(), 'http://localhost'))).text()
    let nav = html.slice(html.search(/<nav[^>]*data-releases/), html.indexOf('</nav>', html.search(/<nav[^>]*data-releases/)))
    assert.deepEqual([...nav.matchAll(/href="#([^"]+)"/g)].map(([, id]) => id), releases.map((release) => release.id))
    assert.deepEqual([...html.matchAll(/<article[^>]*id="([^"]+)"/g)].map(([, id]) => id), releases.map((release) => release.id))
    let [latest, ...earlier] = releases
    let first = html.slice(html.indexOf(`id="${latest.id}"`), html.indexOf('</article>', html.indexOf(`id="${latest.id}"`)))
    assert.ok(first.includes(`>${en.whatsNew.latest}</span>`), 'the newest release has no Latest pill')
    assert.doesNotMatch(first, /<details/, 'the newest release is closed')
    assert.equal(html.split('<details').length - 1, earlier.length, 'every older release should be closed')
    assert.equal(html.split('<blockquote').length - 1, releases.length)
    assert.equal(html.split('data-quoted').length - 1, releases.length, "a release's lines aren't marked as quoted")
  })

  it('the pages registry lists every page once, and the footer links to each', async () => {
    assert.deepEqual(
      pages.map((page) => page.id),
      Object.keys(en.pages),
    )
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    let footer = html.slice(html.indexOf('<footer'))
    for (let page of pages) assert.ok(footer.includes(`href="${page.href}"`), `the footer has no link to ${page.href}`)
  })

  it('every page lists the pages in order in one data-pages nav, which the page glide reads for its direction', async () => {
    for (let page of [...pages.map((each) => each.href), '/does-not-exist']) {
      let html = await (await router.fetch(new URL(page, 'http://localhost'))).text()
      let navs = html.match(/<nav\b[^>]*\bdata-pages\b[\s\S]*?<\/nav>/g) ?? []
      assert.equal(navs.length, 1, `${page} has ${navs.length} data-pages navs`)
      let hrefs = [...(navs[0] ?? '').matchAll(/href="([^"]*)"/g)].map((match) => match[1])
      assert.deepEqual(hrefs, pages.map((each) => each.href), `${page} lists the pages out of order`)
    }
  })

  it('GET / names its chapters in the header, each a run of sections, and links to the first of each', async () => {
    let seen = new Set<string>()
    for (let chapter of chapters) {
      assert.ok(!seen.has(chapter.id), `the ${chapter.id} chapter's sections are split by another chapter's`)
      seen.add(chapter.id)
    }
    assert.deepEqual([...seen].sort(), Object.keys(en.chapters.names).sort(), 'a chapter has no sections or no name')
    assert.equal(sections[0]?.id, 'ripe', 'From budding idea to harvest should open the page')

    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    let header = html.slice(html.indexOf('<header'), html.indexOf('</header>'))
    let nav = header.match(new RegExp(`<nav aria-label="${en.chapters.label}"[\\s\\S]*?</nav>`))?.[0] ?? ''
    let links = [...nav.matchAll(/<a href="#([^"]*)"[^>]*>([^<]*)<\/a>/g)].map((match) => [match[1], match[2]])
    assert.deepEqual(links, chapters.map((chapter) => [chapter.sections[0]?.id, en.chapters.names[chapter.id]]))
    for (let section of sections) assert.ok(header.includes(`href="#${section.id}"`), `the list of sections misses ${section.id}`)

    let whatsNew = await (await router.fetch(new URL(routes.whatsNew.href(), 'http://localhost'))).text()
    assert.ok(!whatsNew.includes(`aria-label="${en.chapters.label}"`), "What's new shows chapters")
  })

  it('GET / travels between its chapters, and its footer links to each', async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    let trips = [...html.matchAll(/data-trip="([^"]+)"/g)].map(([, id]) => id)
    assert.deepEqual(trips, chapters.slice(1).map((chapter) => chapter.id))
    for (let chapter of chapters.slice(1)) {
      let first = html.indexOf(`<section id="${chapter.sections[0]?.id ?? ''}"`)
      assert.ok(first > html.indexOf(`data-trip="${chapter.id}"`), `the trip to ${chapter.id} comes after it`)
      assert.ok(chapter.sections.length > 1, `${chapter.id} has one section, which can't both arrive and leave`)
    }
    let footer = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))
    for (let { sections: run } of chapters) assert.ok(footer.includes(`href="#${run[0]?.id ?? ''}"`), `the footer's map misses ${run[0]?.id ?? ''}`)
  })

  it('GET an unknown path shows the not found page', async () => {
    let response = await router.fetch(new URL('/does-not-exist', 'http://localhost'))

    assert.equal(response.status, 404)
    assert.match(response.headers.get('Content-Type') ?? '', /text\/html/)
    let html = await response.text()
    assert.match(html, /Page not found/)
    assert.ok(html.includes(en.notFound.bubble), 'Myra says nothing on the not found page')
    assert.ok(html.includes(`alt="${en.notFound.myraAlt}"`), 'the not found page has no still Myra, labelled')
    assert.ok(html.includes('/images/myra-search-still.png'), 'Myra is not searching on the not found page')
  })

  it('GET /licences.txt serves the notices, including Mochiboard\'s MIT licence', async () => {
    let response = await router.fetch(new URL(routes.licences.href(), 'http://localhost'))

    assert.equal(response.status, 200)
    assert.match(response.headers.get('Content-Type') ?? '', /text\/plain/)
    let text = await response.text()
    assert.match(text, /EUPL/)
    assert.match(text, /MIT License/)
    assert.match(text, /Jessa Wolfe/)
  })
})
