import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { shortVersion } from './app-version.ts'

describe('shortVersion', () => {
  it('shows a beta as its major and minor, then beta', () => {
    assert.equal(shortVersion('1.1.0-beta.5'), '1.1 beta')
  })

  it('shows a full release without its patch when the patch is 0', () => {
    assert.equal(shortVersion('1.1.0'), '1.1')
    assert.equal(shortVersion('1.1.2'), '1.1.2')
    assert.equal(shortVersion('1.2.3-beta.1'), '1.2.3 beta')
  })

  it('fails on a prerelease the copy has no word for, and on anything else', () => {
    assert.throws(() => shortVersion('1.2.0-rc.1'), /only for beta/)
    assert.throws(() => shortVersion('v1.2.0'), /not a version/)
  })
})
