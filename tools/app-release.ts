import { execFile } from 'node:child_process'
import { appendFile, writeFile } from 'node:fs/promises'
import * as path from 'node:path'
import { promisify } from 'node:util'

import { appRelease } from './app-release-pin.ts'

// Pins the app's newest release, prereleases included, in tools/app-release-pin.ts, then runs npm run whatsnew, so
// What's new shows every release the app has published and nothing it hasn't. With --check it changes nothing and
// fails when the app has a newer release than the pin. The daily workflow in .github/workflows/app-release.yml runs it
// and opens a pull request when the pin moved.

const app = 'chiangs/fenmyr'
const root = path.resolve(import.meta.dirname, '..')
const check = process.argv.includes('--check')
const run = promisify(execFile)

// the same versions tools/whatsnew.ts reads in a release's heading, as a v* tag; anything else is not a release
const tag = /^refs\/tags\/(v(\d+)\.(\d+)\.(\d+)(?:-([a-z]+)\.(\d+))?)(\^\{\})?$/

interface Tag {
  name: string
  commit: string
  // major, minor, patch, then the prerelease's label and number, with no label for a full release
  parts: [number, number, number, string | undefined, number]
}

function compare(a: Tag, b: Tag) {
  let [aMajor, aMinor, aPatch, aLabel, aNumber] = a.parts
  let [bMajor, bMinor, bPatch, bLabel, bNumber] = b.parts
  if (aMajor !== bMajor) return aMajor - bMajor
  if (aMinor !== bMinor) return aMinor - bMinor
  if (aPatch !== bPatch) return aPatch - bPatch
  // a full release comes after every prerelease of its version
  if (aLabel === undefined || bLabel === undefined) return (aLabel === undefined ? 1 : 0) - (bLabel === undefined ? 1 : 0)
  if (aLabel !== bLabel) return aLabel < bLabel ? -1 : 1
  return aNumber - bNumber
}

// `git ls-remote` needs no token, so GitHub's limits for anonymous API calls don't apply. An annotated tag lists its
// own object, then the commit it points at with ^{} after the name; the commit is what the notes are read at.
// the name and commit are safe to write between quotes: the tag pattern and the hash test allow no quote
async function newestRelease(): Promise<Tag> {
  let { stdout } = await run('git', ['ls-remote', '--tags', `https://github.com/${app}.git`])
  let tags = new Map<string, Tag>()
  for (let line of stdout.split('\n')) {
    if (line === '') continue
    let [commit = '', ref = ''] = line.split('\t')
    let match = tag.exec(ref)
    if (!match || !/^[0-9a-f]{40}$/.test(commit)) continue
    let [, name = '', major = '', minor = '', patch = '', label, number = '0', peeled] = match
    if (tags.has(name) && !peeled) continue
    tags.set(name, { name, commit, parts: [Number(major), Number(minor), Number(patch), label, Number(number)] })
  }
  let newest = [...tags.values()].sort(compare).at(-1)
  if (!newest) throw new Error(`${app} has no v* release tags`)
  return newest
}

let newest = await newestRelease()
let moved = newest.name !== appRelease.tag || newest.commit !== appRelease.commit

if (check) {
  if (moved) {
    console.error(`${app} has released ${newest.name}, and the pin says ${appRelease.tag}; run npm run app-release`)
    process.exitCode = 1
  } else console.log(`the pin matches ${app}'s newest release, ${newest.name}`)
} else {
  if (moved) {
    await writeFile(
      path.join(root, 'tools/app-release-pin.ts'),
      `// Written by tools/app-release.ts: run npm run app-release, never edit it by hand.
// The app's newest release, prereleases included: npm run whatsnew reads its release notes at this commit.
export const appRelease = {
  tag: '${newest.name}',
  commit: '${newest.commit}',
}
`,
    )
    console.log(`pinned ${app}@${newest.name}, ${newest.commit.slice(0, 7)}`)
  } else console.log(`the pin already matches ${app}'s newest release, ${newest.name}`)
  // a new process, since the pin it imports may have just changed
  let { stdout } = await run(process.execPath, [path.join(root, 'tools/whatsnew.ts')])
  process.stdout.write(stdout)
  // the workflow names its branch and pull request after the release
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `tag=${newest.name}\n`)
}
