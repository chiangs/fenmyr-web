import type { HomeSectionsCopy } from './content.ts'

// the home page's showcase sections, in British English. en.tsx spreads them into its sections
export const showcase: Pick<HomeSectionsCopy, 'prototype' | 'process' | 'ripe' | 'myra' | 'slash' | 'work' | 'templates'> = {
  prototype: {
    title: 'From idea to prototype',
    lead: 'Make any board a prototype board. Myra turns its cards into a clickable React and Tailwind preview through Claude Code, so you can experiment with the idea and test it. Each prototype board keeps its own rules and design cards, and every build reads them.',
    screenshotAlt:
      "A prototype board: the board's cards, the preview at phone width, the code pane, and Myra's chat after a build, with its files and Undo this build",
    tiles: {
      paper: {
        title: 'Start on paper',
        body: 'Photograph a paper sketch and drop it in, or draw on the board. Myra builds from what she sees, wireframes too.',
      },
      run: {
        title: 'See it run',
        body: 'The preview sits beside the board at any device width. Capture it as you go, and every build can be undone.',
      },
      live: {
        title: 'Change it live',
        body: (
          <>
            Try colours and sizes as the preview changes, with no AI and no tokens spent. Myra adds the controls when
            you ask, and <strong>Keep these values</strong> saves them to the prototype.
          </>
        ),
      },
      code: {
        title: 'Read the code',
        body: (
          <>
            The code pane lists every file and marks what the last build changed. <strong>Point</strong> at anything in
            the preview to open the line that draws it, and the code links back to the cards it came from.
          </>
        ),
      },
      vibe: {
        title: 'Set the mood with /vibe',
        body: (
          <>
            Gather pictures, colours, fonts and songs on a board. Myra names the mood and builds a prototype that
            carries it, and <strong>Keep the look</strong> saves it for later builds.
          </>
        ),
      },
      git: {
        title: 'Git, explained',
        body: 'The code lives in your own git repository. Myra explains each git step in plain words, and waits for your yes before she commits, pushes or pulls.',
      },
    },
    labels: { vibe: '/vibe', type: 'Aa' },
  },
  process: {
    title: 'Prototype a process',
    lead: 'Put the steps on notes, join them with arrowed wires and give each person a section. Myra builds a process you can walk through one case at a time.',
    tiles: {
      walk: {
        title: 'Walk through a case',
        body: "Step through one case and see who does what next, checked against the process's rules.",
      },
      time: {
        title: 'See where the time goes',
        body: "The Time tab shows where a case's time goes and which change would save the most.",
      },
      simulate: {
        title: 'Simulate, an early version',
        body: 'Run many cases through a model built from your cards to see where they pile up, and set changes side by side.',
      },
    },
    labels: {
      lanes: [
        { name: 'Customer', steps: ['Asks for a refund', 'Sends the receipt'] },
        { name: 'Support', steps: ['Checks the order', 'Approves it'] },
      ],
      note: 'Case 3 of 12. The rules say a receipt comes before Support checks the order.',
    },
  },
  ripe: {
    title: 'From budding idea to harvest',
    lead: 'Fenmyr is named for the northern bog where cloudberries grow, and only when the conditions are right. Ideas are the same.',
    bubble: "Your berries. I'll carry the basket.",
    myraAlt: 'Myra, a pixel cloudberry, beams beside her bubble',
    steps: {
      catch: {
        name: 'Catch',
        body: (
          <>
            Press <strong>Ctrl+K</strong> and the thought lands in Unsorted, without losing your place. Or talk it
            out in a voice memo.
          </>
        ),
      },
      sort: {
        name: 'Sort',
        body: (
          <>
            Ask Myra to sort the pile, or type <code>/tidy</code> to line the loose notes up in rows. An affinity map
            helps you find the themes.
          </>
        ),
      },
      shape: {
        name: 'Shape',
        body: 'Sketch the screens, by hand or as wireframes, map the journey, and give the next steps due dates.',
      },
      try: {
        name: 'Try',
        body: 'Make it a prototype board. Myra builds a clickable preview you can experiment with and test.',
      },
    },
    labels: { capture: 'Ctrl+K', ask: 'Build from wireframes' },
    scene: {
      notes: ['Berry picking', 'A picture of the bog', 'Pick a day', 'How many baskets?', 'One big button', 'Say what to bring'],
      day: 'Saturday, 10:00',
      baskets: '2 baskets',
      button: 'Count me in',
      pressed: 'See you Saturday',
      bring: 'Bring boots',
    },
  },
  myra: {
    title: 'Myra shows her work',
    lead: 'Myra reads your board and answers in the chat beside it. She asks before big changes, and one Undo takes back a whole reply.',
    tiles: {
      sees: {
        title: 'She shows what she reads',
        body: (
          <>
            The <strong>Myra sees</strong> strip shows what she will read, and <strong>+ Add</strong> hands her pictures, text
            files or vault notes.
          </>
        ),
      },
      asks: {
        title: 'She asks first',
        body: 'Before she makes a large change or removes a card, she draws her plan on the board in dashed lines and waits.',
      },
      undo: {
        title: 'One undo per reply',
        body: (
          <>
            After a reply she lists what changed, with <strong>Show on board</strong> and one <strong>Undo</strong> for
            the whole reply.
          </>
        ),
      },
      stop: {
        title: 'Stop her any time',
        body: (
          <>
            While she works, <strong>Ctrl+.</strong> stops her. On a prototype board it ends the build too.
          </>
        ),
      },
      research: {
        title: 'She researches with you',
        body: (
          <>
            Turn on <strong>Let Myra search the web</strong>, and she looks things up and lays out what she finds as
            cards and docs for you to sort.
          </>
        ),
      },
      settings: {
        title: 'Set her your way',
        body: 'Choose her model and effort, how chatty she is and how much she moves.',
      },
    },
    labels: { add: '+ Add', undo: 'Undo', stop: 'Ctrl+.' },
  },
  slash: {
    title: 'Type / for the quick things',
    lead: "Commands in Myra's chat that answer at once, with no AI and no internet. They work even with her thinking switched off.",
    bubbles: ["Type / and I'm your huckleberry… I mean, cloudberry.", 'Type / and I answer at once. Quick, for a berry.'],
    myraAlt: 'Myra, a pixel cloudberry, beams beside the command list',
    input: "Type one of Myra's commands",
    hint: 'Enter runs it',
    empty: 'No command starts like that',
    groups: { board: 'On this board', make: 'Make something', chat: 'In this chat' },
    commands: {
      find: { desc: 'Find cards that mention something', reply: "In Fenmyr I'd show you every card that mentions it, even the ones you'd forgotten." },
      tag: { desc: 'Show the cards with a tag', reply: "In Fenmyr I'd show you the cards with that tag, and dim the rest." },
      tidy: { desc: 'Line the loose notes up in rows', reply: "In Fenmyr I'd line your loose notes up in rows. They look better for it." },
      due: {
        desc: 'List what is overdue and coming up on every board',
        reply: "In Fenmyr I'd list what's overdue and coming up, on every board. Gently.",
      },
      fit: { desc: 'Zoom to see everything', reply: "In Fenmyr I'd zoom out until everything fits. It's a lot, in a good way." },
      timer: {
        desc: 'Start a timer, with an optional purpose',
        reply: "In Fenmyr I'd start the clock and warn you before the end, no surprises.",
      },
      template: {
        desc: 'Add a template, or start a board from one',
        reply: "In Fenmyr I'd add the template you name, or start a new board from it.",
      },
      project: {
        desc: 'Start a project and choose how its first board begins',
        reply: "In Fenmyr I'd start a project and ask how its first board should begin.",
      },
      folder: { desc: 'Add a folder to this project', reply: "In Fenmyr I'd add a folder to this project. Somewhere for things to live." },
      board: { desc: 'Add a board to this folder and open it', reply: "In Fenmyr I'd add a board here and open it, ready for whatever's next." },
      animate: { desc: 'Make me hop' },
      clear: { desc: 'Start a fresh chat', reply: "In Fenmyr I'd start us a fresh chat. I won't take it personally." },
      help: {
        desc: 'What I can do without thinking',
        reply: 'Everything in this list works without me thinking. A nice break for us both.',
      },
    },
    hop: {
      desc: 'A little jump',
      line: "Boing. That's my whole routine.",
      still: "I'd hop, but I'm keeping still for you. Imagine it was impressive.",
    },
  },
  work: {
    title: 'Ideas and the work around them',
    lead: 'An idea comes with things to do. Keep both in the same place.',
    // each feature's tile sentence, and its paragraphs when the page picks it to show large
    features: {
      timer: {
        title: 'Timers with a face',
        body: (
          <>
            <code>/timer 25</code> counts down through sleep and restarts, and Myra hops when time is up.
          </>
        ),
        more: [
          <>
            Type <code>/timer 25 write the intro</code>, or just ask Myra. The timer counts down by the clock, so it
            keeps going through sleep, restarts and switching boards.
          </>,
          'Myra warns you before time runs out. She looks sleepy through a break and startled near the finish. When time is up she hops, berry confetti bursts out, and her pill glows red after work or green after a break.',
        ],
      },
      due: {
        title: 'Due dates that find you',
        body: (
          <>
            Give a note a due date. <code>/due</code> lists what is overdue and coming up on every board, and Myra
            reminds you, even about notes on other boards.
          </>
        ),
        more: [
          <>
            Give any note a due date. <code>/due</code> lists what is overdue and coming up on every board, so nothing
            waits on a board you haven't opened.
          </>,
          'Myra reminds you of due dates too, even for notes on other boards.',
        ],
      },
      collections: {
        title: 'Collections and kanbans',
        body: "Group cards in a named collection that grows to fit them. Give it columns and it's a kanban.",
        more: [
          <>
            Press <strong>G</strong> for a collection: a named frame in the colour you choose. Drop cards in and they
            stack in columns, the frame grows to fit, and its header counts them. Or ask Myra to make one.
          </>,
          'A kanban is a collection with columns, on the same board as the ideas. Cards move across until they are done, each column counts its cards, and a column can have a limit.',
        ],
      },
      docs: {
        title: 'Docs beside the board',
        body: 'Write the brief next to the ideas it came from, then export it as PDF or Word.',
        more: [
          'A doc opens beside the board for writing at length, with styles, lists, tables and pictures. It stays a card on the board, next to the ideas it came from.',
          'Select some words and ask Myra to make them shorter, clearer or friendlier, or tell her what you want. When it is ready, download it as a PDF, or as a Word file you can keep editing.',
        ],
      },
      wires: {
        title: 'Wires that say why',
        body: 'Wire notes, docs and pictures together, and label each wire with how they connect.',
        more: [
          'Draw a wire from one card to another and give it a label. Point it one way, both ways or neither, and pick its colour and thickness.',
          'Myra reads the wires and their labels too. She sees how your ideas connect and, when she builds a prototype, which screen leads to which. A dashed wire is an optional path.',
        ],
      },
    },
    labels: {
      timer: { time: '23:41', purpose: 'write the intro', presets: ['15 min break', '50 min focus', '5 min breather'] },
      due: { when: ['Overdue', 'Today', 'Friday'], notes: ['Send the survey', 'Review the flow', 'Plan the workshop'] },
      collections: { name: 'Ripe', columns: ['To do', 'Doing', 'Done'] },
      docs: { title: 'Brief', ask: 'Myra, make this…', rewrites: ['Shorter', 'Clearer', 'Friendlier'], exports: ['PDF', 'Word'] },
      wires: { idea: 'Idea', brief: 'Brief', becomes: 'becomes', shows: 'shows' },
    },
  },
  templates: {
    title: 'Start from a template',
    lead: 'Templates for designers, product leads, workshop facilitators and makers. Each one comes with an instruction card, so you never face a blank board. Make your own, too.',
    filter: 'Show templates for',
    list: 'Templates',
    all: 'All',
    shown: '{count} templates match',
    roles: {
      designers: 'Designers',
      productLeads: 'Product leads',
      facilitators: 'Facilitators',
      makers: 'Makers',
    },
    groups: { think: 'Think', capture: 'Capture', plan: 'Plan', map: 'Map', lookBack: 'Look back', build: 'Build' },
    // names and lines as the app's template picker shows them
    items: {
      empathy: { name: 'Empathy map', line: 'What they say, think, do and feel' },
      journey: { name: 'Journey map', line: 'Steps, feelings and pain points' },
      affinity: { name: 'Affinity map', line: 'Cluster notes into themes' },
      hmw: { name: 'How might we', line: 'Turn problems into questions' },
      opportunity: { name: 'Opportunity map', line: 'Outcome → opportunities → solutions' },
      impact: { name: 'Impact / effort', line: 'Sort ideas into four boxes' },
      moodboard: { name: 'Moodboard', line: 'Images, colours and fonts for a feeling' },
      brainDump: { name: 'Brain dump', line: "Empty your head, then I'll sort it" },
      okrs: { name: 'OKRs and opportunities', line: 'A vision, its key results and an opportunity tree' },
      kickoff: { name: 'Product kickoff', line: 'Why, who for, the edges and the first steps' },
      appPlan: { name: 'App plan', line: "Who it's for, the problem, the screens" },
      workshop: { name: 'Workshop planning', line: 'Define, design, prepare, run and follow up a workshop' },
      betaTesting: { name: 'Beta testing', line: "Try Fenmyr's features and send back what you notice" },
      kanban: { name: 'Kanban', line: 'Cards move from to do to done' },
      orgChart: { name: 'Org chart', line: 'A team as a hierarchy, with wire moves to try' },
      flowChart: { name: 'Flow chart', line: 'Steps, a decision and a loop, with wire moves to try' },
      retro: { name: 'Start, stop, continue', line: 'A quick, kind retro' },
      prototype: { name: 'Prototype', line: 'A clickable prototype Myra codes from your screens and notes. Needs Claude Code and git. GitHub is optional.' },
    },
  },
}
