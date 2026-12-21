import { execFile } from 'node:child_process'
import { appendFile, writeFile } from 'node:fs/promises'
import * as path from 'node:path'
import { promisify } from 'node:util'

import { appRelease } from './app-release-pin.ts'

// Pins the app's newest published release, prereleases included, in tools/app-release-pin.ts, then runs npm run whatsnew, so
// What's new shows every release the app has published and nothing it hasn't. With --check it changes nothing and
// fails when the app has a newer release than the pin. The daily workflow in .github/workflows/app-release.yml runs it
// and opens a pull request when the pin moved.

const app = 'chiangs/fenmyr'
const root = path.resolve(import.meta.dirname, '..')
const check = process.argv.includes('--check')
const run = promisify(execFile)

// the versions tools/whatsnew.ts reads in a release's heading, as a tag; a published release with any other tag fails,
// so a new form is a change here first, and the name is safe to write between quotes in the pin
const version = /^v(\d+)\.(\d+)\.(\d+)(?:-([a-z]+)\.(\d+))?$/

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

// The tags of the app's published releases, newest first, prereleases included and drafts left out: a tag can exist
// before its release is published, or without one when the release build fails. The first page holds the newest.
// GitHub allows 60 requests an hour without a token, so a token in GITHUB_TOKEN, as the workflow sets, is sent along.
async function publishedTags(): Promise<string[]> {
  let url = `https://api.github.com/repos/${app}/releases?per_page=100`
  let token = process.env.GITHUB_TOKEN
  let response = await fetch(url, {
    headers: { accept: 'application/vnd.github+json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
  })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  let releases: unknown = await response.json()
  if (!Array.isArray(releases)) throw new Error(`${url} should answer a list of releases`)
  return releases.flatMap((release: unknown) => {
    if (typeof release !== 'object' || release === null) throw new Error(`${url} listed a release that isn't an object`)
    let name: unknown = Reflect.get(release, 'tag_name')
    let draft: unknown = Reflect.get(release, 'draft')
    if (typeof name !== 'string' || typeof draft !== 'boolean') throw new Error(`${url} listed a release without its tag`)
    return draft ? [] : [name]
  })
}

// Each tag's commit, which the notes are read at, from `git ls-remote`, which needs no token. An annotated tag lists
// its own object, then the commit it points at with ^{} after the name.
async function tagCommits(): Promise<Map<string, string>> {
  let { stdout } = await run('git', ['ls-remote', '--tags', `https://github.com/${app}.git`])
  let commits = new Map<string, string>()
  for (let line of stdout.split('\n')) {
    let match = /^([0-9a-f]{40})\trefs\/tags\/(.+?)(\^\{\})?$/.exec(line)
    if (!match) continue
    let [, commit = '', name = '', peeled] = match
    if (peeled || !commits.has(name)) commits.set(name, commit)
  }
  return commits
}

async function newestRelease(): Promise<Tag> {
  let [names, commits] = await Promise.all([publishedTags(), tagCommits()])
  let tags = names.map((name): Tag => {
    let match = version.exec(name)
    if (!match) throw new Error(`${app} published a release tagged ${name}, which isn't vX.Y.Z or vX.Y.Z-label.N`)
    let commit = commits.get(name)
    if (!commit) throw new Error(`${app} published a release tagged ${name}, and git ls-remote doesn't list that tag`)
    let [, major = '', minor = '', patch = '', label, number = '0'] = match
    return { name, commit, parts: [Number(major), Number(minor), Number(patch), label, Number(number)] }
  })
  let newest = tags.sort(compare).at(-1)
  if (!newest) throw new Error(`${app} has published no releases`)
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
