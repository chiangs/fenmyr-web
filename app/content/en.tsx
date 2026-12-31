import type { Content } from './content.ts'
import { details } from './en-details.tsx'
import { showcase } from './en-showcase.tsx'

const summary =
  'A canvas for growing ideas, from the first note to a rapid prototype you can experiment with and test, with Myra the cloudberry to help.'

export const en: Content = {
  document: {
    title: 'Fenmyr · A free idea canvas for Linux, Mac and Windows',
    description: summary,
    previewAlt:
      "A Fenmyr board with Myra's how-to note, Raw ideas and Ripe collections, a This week kanban and Unsorted ideas",
    platforms: 'Linux, macOS, Windows 11',
    author: 'Stephen Chiang',
  },
  header: {
    brand: 'Fenmyr',
    navLabel: 'Pages',
    menu: 'Menu',
    github: 'GitHub',
    sponsor: 'Sponsor',
    download: 'Download',
    theme: {
      label: 'Theme',
      system: 'System',
      modes: { light: 'Light', dark: 'Dark' },
      names: {
        'default-light': 'Default',
        'fog-light': 'Fog',
        midsummer: 'Midsummer',
        'cranberry-cream': 'Cranberry Cream',
        'cranberry-jam-light': 'Cranberry Jam',
        'pool-light': 'Pool',
        clear: 'Clear',
        'default-dark': 'Default',
        'fog-dark': 'Fog',
        'polar-night': 'Polar Night',
        'cranberry-jam-dark': 'Cranberry Jam',
        moss: 'Moss',
        pool: 'Pool',
        lantern: 'Lantern',
      },
    },
  },
  hero: {
    tagline: 'Where ideas thrive.',
    lead: summary,
    body: 'Fenmyr is a free, open-source canvas for Linux and macOS, with an early version for Windows. Spread notes, pictures, links, checklists, docs and wireframes across an endless board, then ask Myra to research, sort, plan and prototype. Your boards are plain files on your computer, and the AI runs only when you ask.',
    bubble: "Hello, I'm Myra. The messier the board, the more useful I am ✦",
    download: 'Download',
    github: 'View on GitHub',
    myraAlt: 'Myra, a pixel cloudberry, hops and beams',
    screenshotAlt:
      "A Fenmyr board: Myra's how-to note, Raw ideas and Ripe collections, a This week kanban, Unsorted ideas on the right, the tools at the top right and the boards on the left",
  },
  sections: {
    ...showcase,
    ...details,
  },
  onPhone: {
    star: 'Star on GitHub',
    copy: 'Copy link',
    copied: 'Copied',
    failed: "Couldn't copy",
    line: 'Fenmyr is for Linux, Mac and Windows. Open this page on your computer to install it.',
  },
  pages: {
    home: 'Home',
    whatsNew: "What's new",
  },
  chapters: {
    label: 'Chapters',
    onThisPage: 'On this page',
    jump: 'Jump to a section',
    close: 'Close the list',
    next: 'Next, {chapter}',
    whole: 'The whole page',
    names: {
      prototype: 'Prototype',
      myra: 'Myra',
      board: 'Board',
      yours: 'Yours',
      install: 'Install',
    },
  },
  whatsNew: {
    title: "What's new in Fenmyr · Updates to the idea canvas",
    description:
      'What changed in Fenmyr, the free idea canvas for Linux, Mac and Windows: each update in short lines, newest first.',
    heading: "What's new",
    lead: 'Each update in short lines, newest first. Fenmyr shows the same lines in Settings when an update is ready.',
    releases: 'Releases',
    latest: 'Latest',
    download: 'Download',
  },
  footer: {
    brand: 'Fenmyr',
    beta: 'beta',
    version: "What's new in Fenmyr",
    navLabel: 'Footer',
    github: 'GitHub',
    sponsor: 'Sponsor',
    codeMap: 'Code map',
    licence: 'Licences',
    madeBy: 'Made with care by Stephen Chiang.',
    site: 'chiang.ink',
    linkedIn: 'LinkedIn',
    myraAlt: 'Myra, a pixel cloudberry, stands on the big Fenmyr',
    hop: 'Hop to the next letter',
    zoom: 'Zoom to fit',
  },
  notFound: {
    title: 'Page not found · Fenmyr',
    heading: 'Page not found',
    body: 'Nothing lives at this address. The link may be old or mistyped.',
    home: 'Go to the home page',
    bubble: 'Uh oh! The rotten 404.',
    myraAlt: 'Myra, searching with her magnifying glass',
    hop: 'Make Myra hop',
  },
}
