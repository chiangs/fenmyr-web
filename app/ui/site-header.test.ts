import { runInNewContext } from 'node:vm'
import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { router } from '../router.tsx'
import { routes } from '../routes.ts'

describe('the header', () => {
  it('keeps --header-h at its height, and at the new header’s after an in-place navigation swaps it', async () => {
    let html = await (await router.fetch(new URL(routes.home.href(), 'http://localhost'))).text()
    assert.equal(html.split('data-site-header').length - 1, 2, 'one header and the script that looks for it')
    let script = /<script>([^<]*--header-h[^<]*)<\/script>/.exec(html)?.[1]
    assert.ok(script, 'no script sets --header-h')

    let first = { offsetHeight: 76, isConnected: true }
    let second = { offsetHeight: 152, isConnected: true }
    let height = ''
    let watched: unknown[] = []
    let resized = () => {}
    runInNewContext(script, {
      document: {
        currentScript: { previousElementSibling: first },
        documentElement: { style: { setProperty: (_name: string, value: string) => (height = value) } },
        querySelector: (selector: string) => (selector === '[data-site-header]' ? second : null),
      },
      ResizeObserver: class {
        constructor(callback: () => void) {
          resized = callback
        }
        observe(element: unknown) {
          watched.push(element)
        }
        disconnect() {
          watched = []
        }
      },
    })

    resized()
    assert.equal(height, '76px')

    first.isConnected = false
    first.offsetHeight = 0
    resized()
    assert.equal(height, '152px')
    assert.equal(watched.length, 1)
    assert.equal(watched[0], second)
  })
})
