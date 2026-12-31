# fenmyr.com design

This file holds the site's visual and copy rules. The site follows the app's [DESIGN.md](https://github.com/chiangs/fenmyr/blob/main/DESIGN.md) for Fenmyr's brand: the feel, the colours and themes, the fonts, Myra and the Words rules. This file records only what the site adds or does differently. For the rules' checks, how changes land and where files live, see [AGENTS.md](AGENTS.md).

The values below come from the code: `public/styles.css`, `app/ui/` and `app/actions/home/`. If they disagree with this file, the code is correct, so fix this file. A new pattern lands here in the same pull request that adds it.

## The feel

The site is the app's calm Nordic paper, with playful moments from Myra and the demos. Most of the page is quiet: a matte, dotted board, with cards raised from it in its own colour and lit from the top left, as the app's panels are. The colour and motion go where they explain something. It stays light and fast, and nothing moves without a reason.

Every section answers one question a visitor has, in the order they would ask it, and shows rather than tells: a drawing, a demo, a real screenshot.

## Page structure

- **One column,** at most `72rem` wide, with `clamp(1rem, 4vw, 2rem)` at the sides. The footer shares the width.
- **The header is a floating island,** fixed at the top, with a block in the page holding its place. It is fixed, not sticky, because Firefox on Android carries fixed elements along as its address bar hides and shows, and left the sticky one partly under the bar on tablets; on phones it was already fixed, at the bottom. A small script after it keeps `--header-h` at its real height, so the held place, the scroll padding and its popups follow it when large text wraps it. It prints once, at the top. It is at most `72rem` wide, `clamp(0.5rem, 3vw, 2rem)` from the sides and `--island-gap` from the top. At `52rem` and below it floats at the bottom instead, where a thumb reaches it, and the footer's band runs under it with room for it. It stays first in the page, so the keyboard and screen readers reach the site's links before the content, as on wider screens.
- **The island rests on the page** as the app's widgets rest in its window: the matte face in the board's colour, `--raised-face`, with the panel's shade and no light, `--rest-shadow`, and the panel corner. Its words are `--on-raised`. In Clear and Lantern, whose raised variables are `initial`, it is glass instead, from `app/ui/glass.tsx`: the page behind blurred under `--card-white` at 88%, near-solid so its words keep AAA, with `--card-edge` drawn over it. The SVG ripple the glass had is gone, as the app dropped its own for what it cost, and so are the see-through tint and sheen, since every theme now draws the island raised or near-solid. The island is a card surface, so its logo and its controls follow the theme's cards, which in Lantern are light on a dark page: `cards` in `app/ui/themes.ts` records this, and `cardVariant` and `cardScheme` in `app/ui/mode-variant.ts` apply it.
- **Above `52rem` the island holds** the brand, the page switcher, then, at the right, a quiet GitHub link, the theme button and Download, the main action. The page switcher is the app's segmented control: a sunk pill track with the current page marked by a raised pill, its name in `--on-raised-link` at weight 700 with `aria-current="page"`, and the other pages in `--on-raised-soft`. It is the island `app/ui/public/page-switcher.tsx`, and the header stays on the page through an in-place navigation, so when the new page renders the pill glides to it from the page left behind. The pages come from `app/pages.ts`, so a new page joins the switcher, the page menu and the footer at once. The home page also shows its five chapters after the switcher, from `70rem` up, where they fit on the island's one row: plain text in `--on-raised-soft`, `0.875rem` at weight 600, after a hairline, with no track or pill, so they read as a step below the pages. Each links to its chapter's first section. The chapter in view turns `--on-raised` and gets a dot in `--on-raised-link` under it, and `aria-current="location"`, so it isn't marked by colour alone. Between `52rem` and `70rem` they would wrap the island, so it shows none. What's new has no chapters: its list of releases already sits beside them.
- **At `52rem` and below the island holds** the page menu's button on the left, showing the logo, the current page's name and a chevron, and the theme button on the right, both raised pills `3rem` tall. On the home page a sunk field sits between them, with the chapter in view above the section in view, or On this page above Jump to a section in the hero, on a fill that grows across it as the page scrolls. A swipe sideways goes to the next section or the one before, and a tap or a drag up opens the sheet of chapters above the island: each chapter a row that opens to its sections, one at a time, the current one open. The sheet closes by its handle, dragged down or pressed, and when a section is chosen. Everything a swipe or a drag does, a tap or a key does too. While the page scrolls down, the page menu's button shrinks to the logo, so the section's name has room; scrolling up brings its name back. The parts are the island `app/ui/public/chapter-nav.tsx` with `chapter-field.tsx`, `chapter-sheet.tsx` and `drag.ts`. There is no Download, since Fenmyr doesn't run on a phone. The page menu, `app/ui/public/site-menu.tsx`, opens above the island as a popup: the pages as rows in a well, the current one a raised row with its name in the accent, then GitHub and Sponsor, flat. Choosing a page closes it.
- **The theme button opens the theme picker,** `app/ui/public/theme-picker.tsx`, at every width: a popup under the island at the top, or above it at the bottom, holding a segmented Light, Dark and System, then the themes of that mode, three across, each a small Splash card, as the app's Splash card style draws one: the theme's board colour, two lines of its ink, and in the top right corner a hill of its accent with two contour lines, its name under it. The chosen one has a ring in the accent and its name in bold. Light or Dark keeps the chosen theme when it is of that mode and otherwise takes the mode's first; System follows the system. Every option is a radio button, so the arrow keys move through them, and opening the picker focuses the chosen one.
- **Popups,** the page menu, the list of sections and the theme picker, are the app's, the first two from `popupStyle` in `app/ui/public/popup.ts`: `--float-face`, the grain over `--float-fill`, a step lighter than the panel, with `--float-shadow` and the panel corner. Clear and Lantern draw them as the white card with its edge.
- **A section** is a `<section>` from `app/ui/section.tsx`: an `h2`, then its content, `1.75rem` apart, with `clamp(3rem, 8vw, 5.5rem)` above and below.
- **Most sections open with a Lead:** a `3rem` squircle in a card tone holding the section's icon, and one sentence beside it, at most `44rem` wide. The icon is a mask filled with `--card-butter-ink`.
- **After the Lead comes the section's content,** in this order. A main visual, such as a screenshot, a demo or a card, may come first. Then the feature list: tiles, points or cards. Links and buttons that lead on come last. A section has one feature list.
- **What's new** is the page's `h1` and a lead, then the releases from the app's release notes. Above `52rem` the list of releases sits on the left, a column of rows in a well, held in view under the header as the page scrolls, with the release in view a raised row with its version in the accent. The releases are cards on the right: the newest large and open, with a Latest pill, its month and, on a computer, Download; each older one closed in a `<details>`, its version and month on the row that opens it. At `52rem` and below the list is a row of chips above the releases, scrolled sideways, and there is no Download. Each release has an id, such as `v1-1-0-beta-5`, to link to, and a link to a closed one opens it.
- **Every page ends on the wordmark.** The footer has no band of its own: it is more of the board, with Fenmyr's name pressed into it, as wide as the column, and Myra standing on a letter. A press on a letter brings her there, and a press on her moves her to the next. In Clear and Lantern, and for a visitor who asks for more contrast, the pressed letters also have an outline in `--border`, since a soft shade alone isn't enough there. `SiteFooter` draws it, so a page has it by having its footer.
- **The home page ends by zooming to fit.** Its footer fills the screen, and as it scrolls in, the board zooms out until all five chapters show as small boards on one wire, each a link to its chapter, as the app's zoom to fit does. Only the home page passes this map, `app/actions/home/footer-map.tsx`, to `SiteFooter`, since only it has chapters.
- **The home page's chapters are places on one board.** Between two of them is a trip, a stretch of board with a few notes and the five names, where a pill moves from one to the next. One wire runs from the hero to Install, behind the cards, and draws itself to where the visitor reads. A chapter needs at least two sections, one to arrive and one to leave.
- **A phone shows less at once.** Templates are a deck to swipe, four to a page, with their roles in one row. Install's commands are folded behind a row that opens them, since a phone can't use them, and stay open where script doesn't run.
- **The footer's brand carries the app's version** as a badge after its name: the newest release on What's new, short, as `1.1 beta` for 1.1.0-beta.5, the patch shown only when it isn't 0 and a prerelease's number left out. It is the Latest pill's look, a raised pill with its words in `--on-raised-link` at `0.8125rem` and weight 800, and it links to that release on What's new, named in full for a screen reader, as What's new in Fenmyr 1.1 beta. It follows the app's releases through `npm run app-release`, so nobody edits it.
- **No Download on a phone.** At `52rem` and below, the hero's Download and Install's link to the releases give way to Star on GitHub, the main action, and Copy link, which copies the page's address and says Copied, with one line: Fenmyr is for Linux, Mac and Windows, so open the page on a computer to install it. `OnPhone` in `app/actions/home/on-phone.tsx` draws them, and the island `public/copy-link.tsx` copies. Without JavaScript, Copy link is hidden. Install's cards stay, folded away, without the AppImage's link to the releases.
- **The order and anchors** of the home page's sections come from the registry in `app/actions/home/sections.tsx`. A section is added there, not in the page.
- **Breakpoints:** `52rem` turns two-column layouts into one, moves the header's island to the bottom and swaps the page switcher for the page menu. `34rem` shrinks tile drawings.

Check: a test in `app/actions/controller.test.ts` checks that every section in the registry is on the page, with its title and anchor. Nothing checks the rest of this structure; review does.

## Colour

The app's token system applies as it is. `public/themes.css` is generated from the app's fourteen themes by `npm run themes` and is never edited by hand. A component takes every colour from a token, and a shade is a `color-mix()` of tokens.

The site's own colour tokens, in `public/styles.css`, are the same in every theme:

| Token | Use |
|---|---|
| `--on-raised`, `--on-raised-soft`, `--on-raised-link` | The words on a raised surface: the board's `--ink`, `--ink-soft` and `--link`, or the white card's inks in Clear and Lantern. Each board ink is mixed with `--raised-fill` at 0%, which changes nothing but makes it invalid where the raised variables are `initial`, so the card's ink applies there. `raisedOr` in `app/ui/public/raised.ts` writes the same trick for a colour of a component's own |
| `--link` | A link's words on the board or a raised surface: the app's `--accent-text`, 14% toward `--ink`, since the matte grain darkens a light board enough to take the accent alone under 4.5:1 |
| `--logo-tile`, `--logo-ink` | The tile behind another tool's logo, white so the logo keeps its brand colours, and the ink for logos drawn as masks |
| `--glow-red`, `--glow-green` | Myra's glow on the timer card, as in the app |
| `--paper`, `--paper-ink` | A sheet of paper and the pen on it, as in the Start on paper drawing. White and dark in every theme, as real paper is |
| `--myra-*` | Myra's pixels. Nothing else uses them |

The same file also defines `--font` and `--hand`, the two font stacks, `--pill-r`, the `12px` corner for buttons and small squares where the raised look's radii fall back, and `--island-gap`, `--header-min` and `--header-h`: the gap between the header's island and the screen's edge, the header's height with one row of links, and its real height, which the header's script keeps and which is `--header-min` without JavaScript. `--header-h` sets the held place, the scroll padding, the room the page keeps for the island at the bottom, and where the header's popovers open.

How the colours are used:

- **The accent,** `--pink-deep`, fills primary buttons and marks the one thing that matters in a drawing: the slider's handle, the last commit, the step a process is on. As text, the accent is `--link`, or `--accent-text` where it marks a chosen chip.
- **Card tones,** `--card-<tone>`, fill tile drawings and Lead icons. Within one section's tiles, each tone appears once.
- **Text on a tone** is `--card-butter-ink`, which reads on every pastel tone in both modes. Text on a card or any other raised surface is `--on-raised`, or `--on-raised-soft` for the quieter line, and a link on it is `--on-raised-link`. Inside a drawing, the app's own white pieces keep `--card-white` and `--card-white-ink`.
- **Shadows** are the app's raised look, which `npm run themes` copies: `--raised-shadow` lifts a card, `--raised-shadow-sm` a pill, a chip or a small card, `--rest-shadow` the header's island, `--float-shadow` a popup and Myra's bubble, `--inset-shadow` sinks a well, and `--action-lift` lifts the main action. The light and the shade are worked out from `--board`, so a warm board is lit warm. They are worked out in `oklab`, never `oklch`: Chrome 157 to 159 drop the hue of a colour that is nearly grey, as most boards are, and paint its light and shade pink. `tools/keep-hue.ts` writes the app's `oklch` formulas as the same colours in `oklab`. Clear and Lantern set them to `initial`, so a rule reads each with the look it had as the fallback, `var(--raised-shadow, …)`: warm shadows in `rgba(var(--sh), …)`, scaled by `--sh-k` so they stay warm in light mode and dim in dark mode. A well that holds a card tone, such as a tile's drawing box or a Lead's icon, uses `toneWell` from `app/ui/public/card.ts`: the same inset shadow, deeper in a light theme as the matte finish's is, with its shade and light worked out from the tone, not the board, since a shadow takes the colour of the surface it falls on. From the board, the light was darker than a pastel tone in a dark look and blurred into it. It has no wash, so the tone stays as it is.
- **The matte finish** is on in every raised theme, as the app starts, and Clear and Lantern have none. The board and the panels, which are cards, the header's island and popups, have the app's fine grain over their fill, `--raised-face` and `--float-face` in `public/styles.css`, and the fill is a touch lighter at the top left. On the home page `Board` in `travel.tsx` draws the board, and its grain pans with its dots, as the app's does. What is sunk into the board keeps its grain: the wordmark's letters and the trips' row of names. The scene's phone and the small boards on the footer's map are panels. Pills, chips, wells and rows stay plain, and so do note cards, the trips' and the scene's among them, which lie on the board as paper with `--rest-shadow`. The board's dots are pressed into it by `--dot-press`, at 40% of the app's strength: the app's words sit on cards, but the site's sit on the board, where a full-strength dot between two letters reads as a full stop or an accent. In a light theme the shade is deeper and keeps the board's own strength of colour. With more contrast or forced colours the grain and the pressed edges go. Each mode has one grain picture of about 30 KB, and a page loads only its own.
- **With more contrast, less transparency or forced colours,** a raised surface gets a `1px` `--border` edge, `raisedEdge` in `app/ui/public/raised.ts`, since a soft shadow no longer tells it from the board.
- **Text sits on solid colour.** A translucent card lets the page through, and its text can fall below contrast.

Checks: the budget's `rawColours` count, `app/ui/themes.test.ts` for tokens that are used but not defined and for relative colours in `oklch`, and `npm run themes -- --check` against the app.

## Type

- **Figtree** for everything people read. Body text is `1.0625rem` with a line height of 1.6.
- **Headings** are weight 800, line height 1.1, tracking `-0.03em`, and balanced.
  - The hero's `h1`: `clamp(2.75rem, 9vw, 5.25rem)`, tracked tighter at `-0.045em`.
  - A section's `h2`: `clamp(1.875rem, 4.5vw, 2.75rem)`.
  - A card's `h3`: `1.125rem` in tiles, points and logo cards. A large card that stands alone, such as an install option, uses `1.375rem`.
- **A Lead** is `clamp(1.0625rem, 2vw, 1.1875rem)`. **Card text** is `0.96875rem` with a line height of 1.5.
- **Small labels** above a group are `0.6875rem` to `0.75rem`, weight 600, uppercase, tracked `0.06em`.
- **Shantell Sans,** `--hand`, is for Myra's bubbles and the From budding idea to harvest step names only. It is never body text.
- **Monospace** is for commands, slash commands and code, at `0.9em`.

Nothing checks these sizes; review does.

## Shape and space

- **One round corner** for everything off the board, `--corner`, as in the app's raised look; Clear and Lantern keep their squircles. Radii come from the app's tokens: `--panel-r`, `36px`, for a card, `--well-r`, `28px`, for a well, `--row-r`, `16px`, for a row or a code box in a well, and `--r-full` for a pill or a circle. Drawings of the app keep their own shapes.
- **Cards** use `cardStyle` from `app/ui/public/card.ts`: raised off the board in `raisedFace`, the matte face in the board's colour, with `--raised-shadow` and the panel corner. Clear and Lantern keep the `24px` squircle in `--card-white`, two warm shadows and `--card-edge`. Cards in a grid sit `1.75rem` apart, so each one's light and shade have room beside its neighbour's. A small card in a dense grid, such as a template, has a chip's lift, `--raised-shadow-sm`.
- **Buttons** are `ButtonLink`: at least `2.75rem` tall, fully round, and weight 600.
  - The primary button is the app's main action, `--action-fill`, the flat accent, with `--action-lift`, and a section has at most one. Clear and Lantern keep the flat accent fill.
  - `quiet` is a raised pill, `raisedPill`, in the board's colour with `--raised-shadow-sm`. Clear and Lantern keep the white button.
- **Text links** that lead on end with ` →`, as in "How to connect each one →".
- **Small squares:**
  - Lead icons are `3rem` round wells in a card tone, sunk into the board with `toneWell`, and `--pill-r` squircle corners in Clear and Lantern. They are sunk, not raised, since a raised circle reads as a button. The icon is line art, never a filled shape, as the app draws its icons in Phosphor's regular weight; for the cloudberry that is `mark-outline.svg`, enlarged 1.2 times in `leadIcons` so it fills its box as the others do without heavier lines. A test fails when a masked icon on the page is missing from `public/images/`.
  - Logo tiles are `3.25rem` with `14px` corners, in `--logo-tile`.
  - Tile drawings sit in a well, `7.5rem` tall with `--well-r` corners, filled with the tile's tone, so a drawing's motion stays clear of the well's shade, which covers about `6px` inside its rim. It shrinks to `6.25rem`, and the drawing to 80%, under `34rem`. The steps of From budding idea to harvest use the same well. Clear and Lantern keep the flat box with `16px` corners.
  - A template's thumbnail is a small peach well with its board's shapes `0.5rem` inside the rim, so they stay clear of its shade, corners included. A shape placed freely, as in the scattered thumbnail, is placed within that padding.
- **Wells:** what sinks into a card is a well, `--inset-shadow`: the code to install, the slash demo's field, which is fully round as the app's chat field is, and the template filter's track. A well that sits on the board, as the text tiles' on a phone does, is filled with `--raised-fill`, so the board's dots don't show through its words.
- **Note cards** are the app's notes on the board. Each is a card tone, each tone once in the section and never the Lead's, with its words in `--card-butter-ink`, and the board card's `24px` squircle in every theme, not the panel corner. In a raised look it has the shade the app gives every card, `--rest-shadow`, with no light at its top left, which would wash over a card under it; in Clear and Lantern it is the app's flat card, with its warm shadow and `--card-edge`. Its label is the app's: a chip in `--hand` at `15px` bold, over the card's top left edge at `-12px` and `14px`, tilted `-3deg`, in `--card-white` with `--card-white-ink`, which give the app's white tag in a light look and its dark one in a dark look. The notes lie in one well, `--inset-shadow` with `--well-r` corners and twice `--well-pad` inside, so the first row's labels and the cards' shade stay clear of the rim; Clear and Lantern outline it in `--border`. Above `52rem` the points are two columns with the maker's note across the well under them; at `52rem` and below they stack in one column.
- **Myra's bubble** is `--card-butter` with `--hand` at about `1.0625rem` and a popup's shade, `--float-shadow`. Its corners are a `20px` to `24px` squircle. A bubble that speaks from beside Myra, as in From budding idea to harvest, keeps one small corner, `6px`, as its tail.
- **Floating chrome,** the header's island and its popups, uses the panel corner, `--panel-r`, round, so the outer curve follows the round pills and rows inside it; Clear and Lantern keep `24px` squircles. A quiet control in the header, such as the GitHub link or a page in the switcher, tints toward its ink on hover, only where the device can hover, so a tapped one doesn't stay lit.
- **Filter chips** follow the app's chosen in a picker: they lie flat in a well, and the chosen one rises out of it as a raised piece with its words in `--accent-text` at weight 700. No chip is filled with the accent. Clear and Lantern keep the outlined chips, the chosen one in the accent. Chips and pills are fully round.
- **Something not here yet** gets a dashed outline and no shadow, in the card's fill, as with More to come in Connections. A dashed *wire* is different: inside a drawing of a board, it is an optional path, as in the app.

Nothing checks these shapes; review does.

## Building blocks

Reach for these before making something new.

| Block | Where | Use it for |
|---|---|---|
| Rising card | `cardRise` or `rising` from `app/ui/public/rise.ts` after the card's own look, `data-card`, and `<CardRise />` once on the page | Every card on the board, on every page. It lies pressed into the board until it scrolls in, then rises |
| Wordmark | `app/ui/public/wordmark.tsx`, from `SiteFooter` | The end of every page |
| Trip and wire | `app/actions/home/travel.tsx`, `app/actions/home/public/wire.tsx` | Going between chapters, on a page long enough to have them. Today that is the home page |
| Scene | `app/actions/home/public/ripe-scene.tsx` | One story told by scrolling, as From budding idea to harvest's notes become a prototype. At most one on a page. Its still version, shown with reduced motion or without script, tells the same story |
| Tiles | `app/ui/tile.tsx`, drawings in `app/ui/tile-art/` | A set of features. Each tile has a drawing, a title and one or two sentences |
| Points | `Points` in `sections.tsx` | Three or four short claims in one raised card, as in Accessible by design: side by side with a `1px` `--border` divider between them, and one above another at `52rem` and below |
| Logo cards | `app/actions/home/connections.tsx` | Other tools Fenmyr works with |
| Screenshot | `app/ui/screenshot.tsx` | A real screen of the app, in the visitor's theme |
| Demo | an island in `app/actions/home/public/` | Something visitors try: the slash commands, the template filter |
| Myra with a bubble | `app/ui/public/myra.tsx` | Myra saying one thing, in her voice |
| Note cards | `BuiltNotes` in `app/actions/home/built-notes.tsx`, their lift in `app/ui/note.ts` | Claims shown as Fenmyr's notes on the board, as in Built to last: pastel cards raised in one large well, each with a label for its opening phrase and a body |
| Dropped note | `app/actions/not-found-page.tsx` | A page that is only a message, such as the 404: one sky note with the same lift, tilted `-2deg` as if dropped by hand, its words in the neutral voice and Myra on its top corner with her bubble. Only the note tilts, so her pixels stay square |
| Maker's note | the note card that closes Built to last | The maker speaking for himself, signed by its label |
| KeyCap | `app/ui/tile-art/key-cap.tsx` | A key or a button's name inside a drawing |
| Segmented control | the page switcher in `public/page-switcher.tsx`, the mode in `theme-picker.tsx`, both gliding with `public/glide.ts` | One choice among a few, all in view: a sunk pill track with the chosen one marked by one raised pill that glides to it, its words in the accent at weight 700 |
| Swatch | `swatchesStyle` in `app/ui/public/theme-picker-style.ts` | A theme to pick: a small raised Splash card in its colours, the chosen one ringed in the accent |
| Release list | `app/actions/whats-new/releases.tsx`, with `public/release-nav.tsx` | The app's releases: a list to move between them, and a card for each, its lines quoted from the app. The list's words keep one weight, so a row doesn't change width as it rises |
| Text tiles | `TextTiles` in `app/ui/tile.tsx` | Tiles without a drawing, under a section's large drawing that shows them, as in Prototype a process. Cards in a row of three, and at `52rem` and below rows in one well: the app's well, in `--raised-fill` with `--inset-shadow`, `--well-r` and `--well-pad`, its rows flat with `--row-r` and no shade, their words in the raised inks, and a hairline between rows in line with their words. Clear and Lantern draw the well as the white card with its edge |
| Process drawing | `app/ui/tile-art/process.tsx` | Prototype a process's large drawing: a board with two people's sections, and four notes joined by arrowed wires in a staircase, Support's first note under Customer's last. It shows the idea, not the app's Walk through panel, so nothing in it looks like a control: the tiles under it name the app's tabs in words. A card of its own, as wide as the page, drawn at its own size and not zoomed, with the line about the case under the board. Under `34rem` the notes wrap and the wires shorten |
| Featured tiles | `app/actions/home/work-features.tsx` | A set of tiles with one shown large, picked at random on each visit, as in Ideas and the work around them. Each feature has a large card, its drawing beside two short paragraphs, and a tile with one sentence. The page hides the large one's tile, so a set of five shows one large and four tiles |

Tiles come in sets that fill their rows. At `1440px`, `Tiles` lays out three columns, so use three or six tiles. With `narrow`, it lays out four, for a set of four. To add one to a full set, merge two that belong together rather than leave a gap. Nothing checks this; review does.

At `52rem` and below a set of tiles is a row to swipe through instead, as a phone's own carousels are. Each tile takes most of the screen's width, at most `22rem`, so the next one shows at the edge, and snaps into place. The row runs to the screen's edges with room above and below for the tiles' shadows. It is a list labelled with the section's title, and it takes focus, so the arrow keys scroll it. Under the row, a dot stands for each tile, the current one in the accent: the island `app/ui/public/tile-dots.tsx` draws them in every browser and fills the one nearest the row's start as it scrolls, or the last at its end. They are `aria-hidden`, since the row itself scrolls by swipe and by keyboard. Their space is held from the first paint and they show once the island has counted the tiles the page shows, as the work section hides its picked feature's; without JavaScript there are none, and the tile at the edge says there is more. Each drawing plays as its tile comes into view, sideways as well as down. Every set today has drawings; a set without them may stay a column.

## Drawings

Tile drawings are HTML, CSS and inline SVG in `app/ui/tile-art/`, one file per section, with what they share in `base.ts`. They weigh almost nothing and follow every theme.

- **Draw the feature's own shape, simplified:** the phone preview, the slider, the commits on a line. A visitor should recognise it in the app.
- **Line work** is `--card-butter-ink`. Quiet parts are mixes of `--card-white-ink`, at 22% for faint and 45% for soft. The accent marks one thing. Paper is the one exception: it uses `--paper` and `--paper-ink`, so it stays white in dark mode.
- **Words inside a drawing** come from the copy, like any other text.
- **A large drawing** is a tile drawing given more room: drawn at tile size, at most `18.5rem` wide, and zoomed by its box's container query, to 1.35 where the box has room and 0.85 on a small phone. The work section's are in `app/ui/tile-art/work-large.tsx` and `wires.tsx`. The timer and the process are the exceptions: the timer's large drawing, in `timer-card.tsx`, is the app's timer chip and Myra's glowing pills at their own size, and the process's, in `process.tsx`, is a card as wide as the page; neither is zoomed.
- **Icons** are Phosphor, regular weight, taken from the app's own icon pack into `app/ui/pack-icons.ts`. A section's icon is an SVG in `public/images/`, used as a mask.
- **A sparkle means AI,** so it appears only where the AI itself is the subject, as on AI only when you ask. For anything else, use a concrete object or Myra herself.

Check: `app/ui/screenshot.test.ts` fails when the page points at a picture that isn't in `public/`. Nothing checks that a drawing matches the app; review does.

## Myra on the site

The app's DESIGN.md describes who Myra is. On the site:

- **She has only the hello and love poses, searching with the app's magnifying glass, and the hop.** No copy or alt text claims anything else, such as a wave. She searches only on the 404 page, for the page that isn't there.
- **On the 404 page she can be pressed.** Pressing her makes her hop twice, as `/animate hop` does, and she hops once as the page arrives. With reduced motion she is a still picture and no button.
- **Every Myra has a label in the copy.** A test in `app/actions/controller.test.ts` checks the labels it lists, so a new Myra adds hers to that list.
- **Keep her pixels whole.** Her canvas is 17 art units wide, so widths in multiples of 17 px stay crisp: `2.125rem`, `4.25rem` or `6.375rem`. A size that grows with the screen starts on one of these. Nothing checks this; review does.
- **She speaks only in bubbles,** in her voice, with ✦ at most once. Everywhere else the page uses the neutral voice.
- **Another piece makes her move** by sending `MyraMoveEvent` from `app/ui/public/myra-event.ts`, never by reaching into her canvas.
- **With reduced motion,** she is a still picture.

## Motion

- **Use the platform first:** CSS transitions and keyframes, scroll-driven animation, the Web Animations API, view transitions, and canvas for Myra. AGENTS.md's Motion pattern says when a library is worth it. Changing the theme cross-fades for `350ms`.
- **Moving between pages glides the board,** as dragging the app's canvas does. The dots pan three of their spacings, `78px`, in `460ms`, so they land where dots began, and the grain, too fine to follow by eye, doesn't line up; the header stays put; the page leaves with the board in `200ms`, fading and moving `0.4` of the pan, and the next arrives from the other side in `300ms` after `170ms`. Going on to a later page in the page switcher pans one way and coming back the other. A move to or from a page outside it, such as the 404, only fades the page. With reduced motion, or in a browser without view transition types, the page changes at once.
- **A segmented control glides as the app's does.** The chosen option is marked by one pill, the group's `::before`, which `glide` in `app/ui/public/glide.ts` places with `--glide-x` and `--glide-w`, and CSS moves it in `--seg-dur`, `260ms`, on the app's spring, `--seg-ease`, its width on `--seg-ease-size`. Each move's spring overshoots by at most `4px`, however far it goes. A resize or a font loading puts the pill back with no transition, and so does a picker opening, since nobody has seen the pill yet; with reduced motion it jumps. Until script has placed it, the chosen option draws its own pill, so the page without JavaScript shows the choice. Clear and Lantern glide the white button with its outline.
- **Motion explains something:** berries ripen as the steps scroll in, Myra's glow pulses on the timer, Myra hops when asked.
- **Calm, with a few big moments.** The big ones are the trips, the scene and the zoom in the footer, all on the home page. Any other page has the small ones: its cards rise and it ends on the wordmark. A new big moment replaces one or belongs to a page that has none.
- **Scrolling stays the visitor's.** Nothing holds the page, snaps it or changes its speed. A motion tied to scrolling follows the finger both ways and rests where it stops.
- **A card rises after it is in view.** It starts sunk, `--inset-shadow`, and rises to its raised shadow once its top is about a quarter of the screen up, so the rise is seen, one card `80ms` after another. Only the shadows' opacity changes, so nothing moves around it and nothing repaints. A card already on screen as the page loads never sinks. Its drawing waits until it has risen, then plays as Tile drawings in motion says. The slash demo's card doesn't rise, since it clips what overflows it.
- **The scene starts once its whole board is on screen,** so the first step is seen. The board slows as it crosses the screen, and the page doesn't. Under `38rem` of height, as on a phone held sideways, the board can't fit, so the four steps' cards show instead.
- **Scroll-driven motion is CSS first,** inside `@supports (animation-timeline: …)`, so a browser without it shows the page at rest. Where a script must draw, as with the wire and the scene, `followScroll` in `app/ui/public/scroll.ts` measures the page only when its size changes, and draws at most once a frame.
- **Reduced motion stops all of it.** Write motion inside `prefers-reduced-motion: no-preference`, never switch it off afterwards. The one exception is a reading of where the visitor is, such as the fill in the phone's section field, which moves only as they scroll.
- **Check:** `npm run motion` reads the CSS and markup of every built page, so a new page is held to these too. It fails on motion outside `prefers-reduced-motion: no-preference`, a scroll timeline outside `@supports`, keyframes that change the layout, an animation or timeline that nothing defines, a page without the wordmark, and cards or drawings without the island that plays them. A test holds the scene's steps, and another the wire's line. How a motion looks and feels: nothing checks it; review does, on a phone, a tablet in portrait and a computer.
- **Nothing shifts the layout:**
  - A demo renders on the server at its full size, and hides what needs JavaScript with `:root:not([data-js]) &`.
  - A list that filters keeps its size. Inside a box, it keeps the box the same height and fills it from the bottom, as the slash demo does. In a grid, every item stays in place and the ones that don't match fade, as the template gallery does. On a phone the templates are a deck, which shows only the matches and returns to its start; its height is the same however many there are. Nothing checks this; review does.
  - A box whose rows move sets `overflow-anchor: none`.
  - A bubble whose words change, as Myra's in the slash demo does with each reply, holds all her lines in the same spot, hidden but for the current one, so it is always as tall as the longest at that width. A new reply joins the list in `slash-demo.tsx` and needs nothing else. Nothing checks this; review measures it.
  - A random choice, such as which work feature shows large, is made by a small inline script before the part it changes is drawn. The script marks `<html>`, and CSS shows the choice, so nothing is drawn one way and then swapped. Without JavaScript the page shows a fixed default.
  - Measure in a browser before saying a layout holds still.

### Tile drawings in motion

- **A drawing plays its feature when its tile scrolls into view, then again every 10 seconds while the tile stays on screen,** and at once when the pointer or focus comes to the tile. The slider's handles try values, the /vibe swatches pop in one by one. The long rest between plays keeps the page calm, no two drawings start within 0.9 s of each other, and nothing plays while the tile is off screen or the tab is hidden.
- **`playOnSeen` in `app/ui/tile-art/base.ts` does the waiting.** `app/ui/public/tile-motion.tsx` marks a tile `data-seen` when its drawing should play: once 60% of the tile is on screen and its turn comes, at most one drawing starting every 0.9 s, and again after each 10 s rest while the tab is in front. It keeps the mark through an in-place navigation. Until the first play, once that island is watching, the drawing waits in its first frame. With reduced motion, without the island, or in print, it is the still drawing, and with reduced motion no timer runs.
- **A key cap that names an action presses, then shows it,** and settles back on the key alone: + Add hands over a picture, a text file and a note, Undo springs two nudged cards back into place, and Ctrl+. stops a working indicator with a stop square. Other key caps only press.
- **The icons of Yours, on your computer move by their own parts:** the slash draws across the wifi icon, a copy of the file slides out from behind it, the two small AI sparkles fade in turn, and the download arrow sinks into the tray and drops back in. Each icon is the pack's path split where its pieces begin, so the still icon is the pack's own. A drawing that paints in its tile's colour, as the slash's gap and the file's page do, takes the tone from the tile list in `home-tiles.tsx`, so the tone is written once.
- **Prototype a process walks one case through.** Each note the case reaches is outlined in the accent, the wire to the next lights in the accent from its start as the case moves along it, and at the third note a check pops in for the rule it holds to. The line under the board speaks of that moment, where the still drawing rests. The outlines fade and the accent wires scale over the plain ones, so nothing reflows.
- **The tiles of Ideas and the work around them show their feature at work:** the timer's bar runs down to the time left, the docs page's selection sweeps across its words, and the wire draws itself from the note to the doc before its arrowhead and label arrive. The large drawings stay still, apart from the timer's glow.
- **The four steps of From budding idea to harvest keep their own drawings** under the scene, which shows instead of them, and gives way to them if its script hasn't started in 5 seconds. On a screen too short for the scene they show and play as tiles do. With reduced motion, in print or without script they show, still. Each step's drawing box is a tile, not the whole step, since the berry's scroll-driven animation in the step's heading would otherwise count as the drawing still playing. Catch presses its key and a thought drops out of it, Sort lines the notes up as `/tidy` does and lets them drift back, Shape sketches the phone's screen in block by block, and Try sends a message to Myra, whose three dots work for a moment before the preview window grows in. The berries still ripen as the steps scroll in.
- **Every animation ends on the still drawing,** with fill-mode `both`, so after its motion a drawing looks exactly as it does with reduced motion or without JavaScript. Before it is seen, it may wait in a first frame that hides the parts it is about to draw, such as the pen lines on the paper.
- **About 1.5 to 2.5 seconds,** eased, with nothing faster than the eye can follow. A drawing that shows work going on before its key stops it, as Ctrl+. does, runs to about 3.2 s.
- **Only transforms, opacity, clip reveals and SVG stroke drawing move.** A moving part rides on a layer moved by `translate` or grows by `scale`, as the slider's handles and fills do, so nothing reflows. A part with round ends that grows from nothing, as the docs tile's selection does, is uncovered by a `clip-path` inset with the same rounding instead, since scaling would squash its ends. A drawn stroke has its dash only while it draws, one on and two off, and none on the last frame.
- **`@keyframes` names start with `tile-`** and the drawing's name, since keyframe names are global.

Check: nothing in `npm run check` runs the motion. Review measures it in a browser for each drawing: it waits until seen, plays, ends on the still drawing as the reduced-motion page shows it, plays again after its rest, replays on hover, and stays still with reduced motion. Every drawing in a tile or step moves; a new one with no part that moves meaningfully may stay still.

## Images and video

- **App screenshots are real,** taken in each of the fourteen themes, and the page shows the one in the visitor's theme. They are served as AVIF, WebP and PNG. The widest AVIF is encoded a little softer, which smooths the matte grain in it and keeps the hero as light as it was. AGENTS.md's Images pattern has the details.
- **App footage is always a real recording, never generated.** The video plan is [#23](https://github.com/chiangs/fenmyr-web/issues/23).
- **The link preview,** `public/images/og.jpg`, is cropped from the board screenshot in the default light theme by `npm run images`.
- **Other tools' logos** come only from their owners, unchanged except for size or one colour where their brand rules allow it. Each is listed in NOTICE.

## Words

The app's Words rules apply: British English, one thought per sentence, no long dashes, no brackets inside sentences, ✦ at most once and only from Myra, and the tagline at most once a page. On top of those:

- **Lead with what the visitor gets, then the proof.** "Your work survives a crash", then how. Not the technique first.
- **Claim only what the app does.** Check each claim in the app's code before it goes on the page, and name the file in the pull request. "See that version run again" is not "restore that version".
- **No counts or thresholds the app can change.** Say what a number means, not the number: "before a large change", not "more than ten cards"; "Start from a template", not "Fifteen ways to start". A number stays when the visitor needs it exactly, such as the Node.js version to install, and inside a drawing, which is a picture of the app, such as the timer's presets.
- **Section titles name the benefit,** in sentence case: "Works with what you already use", "Built to last".
- **One exception to the two voices:** a note signed by the maker speaks as "I".
- **The app's own words, quoted,** such as its release notes on What's new, stay as the app wrote them, brackets and all. They sit in a `<blockquote data-quoted>` that cites the app's repository, and the site's own words around them follow these rules.
- **Commands and URLs are not copy.** They stay in components. Everything else is in `app/content/`.

Check: `app/actions/copy.test.ts` checks British spelling, long dashes, brackets, ✦ and the tagline, everywhere but inside a quote from the app. Voice, accuracy and counts: nothing checks them; review does.

## Accessibility

The site holds WCAG 2.2 AA. Nothing checks it yet: [#5](https://github.com/chiangs/fenmyr-web/issues/5).

- **Focus** shows as a `2px` `--select` outline, `3px` out.
- **Touch targets** are at least `2.75rem`, and the header's on a phone `3rem`.
- **Pictures:**
  - Every `<img>` has `alt`, empty when it is decoration.
  - Drawings are `aria-hidden`, since the tile's title and text say what they show.
- **Demos:** a demo that changes a list says so in a live region, such as "6 templates shown".
- **Colour is never the only signal,** and text keeps its contrast in all fourteen themes, light and dark.
