import type { RemixNode } from 'remix/component'

import type { Mode, ThemeId } from '../ui/themes.ts'

interface SectionCopy {
  title: string
}

interface FeatureCopy extends SectionCopy {
  lead: string
}

export interface TileCopy {
  title: string
  body: RemixNode
}

export type PrototypeTile = 'paper' | 'run' | 'live' | 'code' | 'vibe' | 'git'
export type ProcessTile = 'walk' | 'time' | 'simulate'
export type LocalTile = 'offline' | 'files' | 'ask' | 'export'
export type BetaTile = 'update' | 'channel' | 'report'
export type WorkFeature = 'timer' | 'due' | 'collections' | 'docs' | 'wires'
export type MyraTile = 'sees' | 'asks' | 'undo' | 'stop' | 'research' | 'settings'

// A feature of Ideas and the work around them: one sentence when it is a tile, and its paragraphs when the page picks it
// to show large
interface WorkFeatureCopy extends TileCopy {
  more: readonly [RemixNode, ...RemixNode[]]
}

// the words inside the work section's drawings
export interface WorkLabels {
  timer: { time: string; purpose: string; presets: readonly string[] }
  due: { when: readonly [string, string, string]; notes: readonly [string, string, string] }
  collections: { name: string; columns: readonly [string, string, string] }
  docs: { title: string; ask: string; rewrites: readonly [string, string, string]; exports: readonly [string, string] }
  wires: { idea: string; brief: string; becomes: string; shows: string }
}

// the words inside Prototype a process's drawing: the two people's sections with their notes, in the order a case
// walks through them, and the line under the board
export interface ProcessLabels {
  lanes: readonly [{ name: string; steps: readonly [string, string] }, { name: string; steps: readonly [string, string] }]
  note: string
}

export interface HomeSectionsCopy {
  prototype: FeatureCopy & {
    screenshotAlt: string
    tiles: Record<PrototypeTile, TileCopy>
    // the words inside the /vibe tile's drawing: the command, and the letters that stand for a font
    labels: { vibe: string; type: string }
  }
  // process's tiles have no drawing: the large drawing above them shows the process
  process: FeatureCopy & {
    tiles: Record<ProcessTile, TileCopy>
    labels: ProcessLabels
  }
  ripe: SectionCopy & RipeCopy
  slash: SectionCopy & SlashCopy
  myra: FeatureCopy & { tiles: Record<MyraTile, TileCopy>; labels: { add: string; undo: string; stop: string } }
  work: FeatureCopy & { features: Record<WorkFeature, WorkFeatureCopy>; labels: WorkLabels }
  templates: SectionCopy & TemplatesCopy
  connections: SectionCopy & ConnectionsCopy
  local: FeatureCopy & { tiles: Record<LocalTile, TileCopy> }
  access: FeatureCopy & { points: RemixNode[] }
  // each point is a note card: its label, then its body. maker is a note in the maker's own words, signed by its label
  built: FeatureCopy & {
    points: { label: string; body: string }[]
    maker: { quote: string; by: string }
    codeMap: string
    codeMapButton: string
  }
  beta: FeatureCopy & {
    tiles: Record<BetaTile, TileCopy>
    labels: { update: string; channel: string; report: string }
    follow: string
    report: string
  }
  // install also says which computers Fenmyr runs on, with the Linux desktops in linux
  install: FeatureCopy & {
    // opens the commands on a phone, where they start closed
    commands: string
    needs: RemixNode
    fromCode: { title: string; note: string; result: string; updates: string }
    // git comes before the command that installs it, for a computer without it
    windows: { title: string; note: string; git: string; result: RemixNode; updates: string }
    appImage: { title: string; note: string; button: string }
    linux: string
  }
  support: SectionCopy & {
    myraAlt: string
    pitch: string
    star: RemixNode
    sponsor: string
  }
}

export type SectionId = keyof HomeSectionsCopy

// One release in the app's WHATSNEW.md, as tools/whatsnew.ts reads it into app/content/releases.ts: its version, its
// month as the heading names it, an id to link to, and its lines in the app's own words. Each line is a list of inline
// parts, plain text, bold or code, as the markdown has them.
export type ReleasePart = { text: string } | { bold: string } | { code: string }

export interface Release {
  id: string
  version: string
  month: string
  lines: readonly (readonly ReleasePart[])[]
}

// the site's pages; app/pages.ts lists them in order with their addresses
export type PageId = 'home' | 'whatsNew'

// The home page's chapters, in order: each is a run of its sections, which app/actions/home/sections.tsx assigns
export type ChapterId = 'prototype' | 'myra' | 'board' | 'yours' | 'install'

export interface Content {
  // title and description are what search results show; previewAlt describes the picture a shared link shows
  // platforms and author are what the structured data tells search engines
  document: { title: string; description: string; previewAlt: string; platforms: string; author: string }
  header: {
    brand: string
    // navLabel names the list of pages, in the header and in the page menu; menu is said after the page's name on the
    // button that opens the page menu
    navLabel: string
    menu: string
    github: string
    sponsor: string
    download: string
    theme: { label: string; system: string; modes: Record<Mode, string>; names: Record<ThemeId, string> }
  }
  hero: {
    tagline: string
    lead: string
    body: string
    bubble: string
    download: string
    github: string
    myraAlt: string
    screenshotAlt: string
  }
  sections: HomeSectionsCopy
  // what the hero and Install offer on a phone, where Fenmyr can't be installed: star is the main action, copy copies the
  // page's address, and copied or failed says how that went
  onPhone: { star: string; copy: string; copied: string; failed: string; line: string }
  // each page's name, as the header's page switcher, the page menu and the footer show it
  pages: Record<PageId, string>
  // the home page's chapters, as the header names them. label names the header's list of chapters. On a phone a box in
  // the header shows the chapter and section in view and opens a list of every section: onThisPage names that list and
  // labels the box above the first chapter, where jump stands in for a section's name, and close names the list's handle.
  // next names the links in the stretch of board before a chapter, with its name in place of {chapter}, and whole the map
  // of the page in the footer
  chapters: { label: string; onThisPage: string; jump: string; close: string; next: string; whole: string; names: Record<ChapterId, string> }
  // releases names the list of releases; latest is the pill beside the newest; download leads to Install on a computer
  whatsNew: { title: string; description: string; heading: string; lead: string; releases: string; latest: string; download: string }
  // beta follows the app's version on the badge beside the brand, as in 1.1 beta; version names its link, before the
  // version, as in What's new in Fenmyr 1.1 beta. myraAlt says what Myra does on the big name, hop names her button, and
  // zoom is the reading beside the home page's map
  footer: {
    brand: string
    beta: string
    version: string
    navLabel: string
    github: string
    sponsor: string
    codeMap: string
    licence: string
    madeBy: string
    site: string
    linkedIn: string
    myraAlt: string
    hop: string
    zoom: string
  }
  // bubble is Myra's, beside her on the note; myraAlt says what she is doing, and hop names her button
  notFound: { title: string; heading: string; body: string; home: string; bubble: string; myraAlt: string; hop: string }
}

export type RipeStep = 'catch' | 'sort' | 'shape' | 'try'

export interface RipeCopy {
  lead: string
  bubble: string
  myraAlt: string
  steps: Record<RipeStep, { name: string; body: RemixNode }>
  labels: { capture: string; ask: string }
  // the scene that plays the four steps: six notes, in the order they are caught, and what they become on the phone. The
  // first note is its title and the second a picture; pressed is what the button says when tried
  scene: {
    notes: readonly [string, string, string, string, string, string]
    day: string
    baskets: string
    button: string
    pressed: string
    bring: string
  }
}

export type SlashCommand =
  | 'find'
  | 'tag'
  | 'tidy'
  | 'due'
  | 'fit'
  | 'timer'
  | 'template'
  | 'project'
  | 'folder'
  | 'board'
  | 'animate'
  | 'clear'
  | 'help'
export type SlashGroup = 'board' | 'make' | 'chat'

export interface SlashCopy {
  lead: string
  // Myra's welcomes: the page is built with the first, and the demo picks one at random when it starts
  bubbles: readonly [string, ...string[]]
  myraAlt: string
  input: string
  hint: string
  empty: string
  groups: Record<SlashGroup, string>
  commands: Record<Exclude<SlashCommand, 'animate'>, { desc: string; reply: string }> & { animate: { desc: string } }
  hop: { desc: string; line: string; still: string }
}

export type TemplateId =
  | 'empathy'
  | 'journey'
  | 'affinity'
  | 'hmw'
  | 'opportunity'
  | 'impact'
  | 'moodboard'
  | 'brainDump'
  | 'okrs'
  | 'kickoff'
  | 'appPlan'
  | 'workshop'
  | 'betaTesting'
  | 'kanban'
  | 'orgChart'
  | 'flowChart'
  | 'retro'
  | 'prototype'
export type TemplateGroup = 'think' | 'capture' | 'plan' | 'map' | 'lookBack' | 'build'
export type TemplateRole = 'designers' | 'productLeads' | 'facilitators' | 'makers'

export interface TemplatesCopy {
  lead: string
  filter: string
  // names the templates' list, a deck to swipe on a phone
  list: string
  all: string
  shown: string
  roles: Record<TemplateRole, string>
  groups: Record<TemplateGroup, string>
  items: Record<TemplateId, { name: string; line: string }>
}

export type ConnectionId = 'claude' | 'obsidian' | 'github' | 'mobbin' | 'higgsfield'

export interface ConnectionsCopy {
  lead: string
  link: string
  items: Record<ConnectionId, { name: string; line: string }>
  // the last card, which says more connections are coming and asks which one to make next
  more: { name: string; line: string; suggest: string; myraAlt: string }
}
