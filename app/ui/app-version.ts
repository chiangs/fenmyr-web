import { en } from '../content/en.tsx'

// The app's version as the footer's badge shows it: major and minor, the patch only when it isn't 0, and beta for a
// prerelease, without its number, so 1.1.0-beta.5 reads 1.1 beta. A prerelease of another kind fails the build, so a new
// kind is a word in the copy first.
export function shortVersion(version: string) {
  let match = /^(\d+)\.(\d+)\.(\d+)(?:-([a-z]+)\.\d+)?$/.exec(version)
  if (!match) throw new Error(`${version} is not a version the badge reads`)
  let [, major, minor, patch, label] = match
  let number = patch === '0' ? `${major}.${minor}` : `${major}.${minor}.${patch}`
  if (label === undefined) return number
  if (label !== 'beta') throw new Error(`${version} is a ${label}, and the copy has a word only for beta`)
  return `${number} ${en.footer.beta}`
}

