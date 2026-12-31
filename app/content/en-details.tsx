import type { HomeSectionsCopy } from './content.ts'

// the home page's sections from Connections to Support, in British English. en.tsx spreads them into its sections
export const details: Pick<
  HomeSectionsCopy,
  'connections' | 'local' | 'access' | 'built' | 'beta' | 'install' | 'support'
> = {
  connections: {
    title: 'Works with what you already use',
    lead: 'Connect the tools you already use, or none of them. The canvas works on its own.',
    link: 'How to connect each one',
    items: {
      claude: {
        name: 'Claude Code',
        line: 'Myra thinks with Claude Code on your computer, signed in with your own Claude account.',
      },
      obsidian: {
        name: 'Obsidian',
        line: 'Fenmyr reads your vault and never writes to it. Each board chooses its folders, and #private notes stay unread.',
      },
      github: {
        name: 'Git and GitHub',
        line: 'Prototypes live in your own git repository. Fenmyr uses your gh command, so it never holds a GitHub token.',
      },
      mobbin: { name: 'Mobbin', line: 'Myra finds real app screens for inspiration, through your Claude account.' },
      higgsfield: {
        name: 'Higgsfield',
        line: 'Myra makes pictures through your Claude account. She shows the price and your balance, and waits for your yes.',
      },
    },
    more: {
      name: 'More to come',
      line: 'Which tool should Fenmyr work with next?',
      suggest: 'Suggest one on GitHub',
      myraAlt: 'Myra, a pixel cloudberry, beams from the last card',
    },
  },
  local: {
    title: 'Yours, on your computer',
    lead: 'No account and no Fenmyr cloud. Your boards stay on your computer, and the AI runs only when you ask.',
    tiles: {
      offline: {
        title: 'Works offline',
        body: "Switch Myra's thinking off, and the canvas works with no AI and no internet.",
      },
      files: {
        title: 'Plain files',
        body: 'Each board is a JSON file, and its pictures are files of their own. Back them up or copy them like any other file.',
      },
      ask: {
        title: 'AI only when you ask',
        body: 'Myra thinks only when you ask her something or start a build. Then your board goes to Claude, the same as when you ask Claude yourself.',
      },
      export: {
        title: 'Take it with you',
        body: 'Export a board, a folder or a whole project as a zip to open elsewhere. A project linked to GitHub opens whole on another computer, boards and prototypes too.',
      },
    },
  },
  access: {
    title: 'Accessible by design',
    lead: 'Light and dark themes, with a high-contrast one in each mode: Clear and Lantern.',
    points: [
      <>Clear and Lantern hold AAA contrast, outline every card and thicken the focus ring.</>,
      <>Cards are named by their colour for screen readers.</>,
      <>F10 takes the keyboard to the bar over the selection, and every shortcut is listed.</>,
    ],
  },
  built: {
    title: 'Built to last',
    lead: 'Fenmyr is made with care, so your boards stay safe and each update keeps what you rely on.',
    points: [
      {
        label: 'Your work survives a crash',
        body: 'Each board is saved to a temporary file that is swapped in when it is complete, so a crash mid-save never leaves half a board.',
      },
      {
        label: 'Nothing is lost between versions',
        body: "An older Fenmyr keeps the cards it can't read and saves them back exactly as they were.",
      },
      {
        label: 'The board stays in its lane',
        body: 'The canvas runs sandboxed and reaches your computer only through one list of checked actions.',
      },
      {
        label: 'Nothing changes by accident',
        body: "Before a change ships, the app's screens are compared pixel by pixel with the version before.",
      },
    ],
    maker: {
      quote:
        "I plan Fenmyr on Fenmyr. Its ideas, plans and prototypes grow on its own boards, from the first note to each release. I'm building it as a tool I'll keep using myself, so it has to last.",
      by: 'Stephen Chiang, who makes Fenmyr',
    },
    codeMap: "Curious how it's made? The code map shows every source file, what it's for and what it imports.",
    codeMapButton: 'Explore the code map',
  },
  beta: {
    title: 'In beta, with lots more on the way',
    lead: 'Fenmyr is young and growing fast. New things land in the beta first, and lots more features are coming.',
    tiles: {
      update: {
        title: 'It updates itself',
        body: (
          <>
            When a new version is ready, a dot shows on the ⚙. <strong>Update now</strong> rebuilds and reopens
            without touching your boards.
          </>
        ),
      },
      channel: {
        title: 'Pick your pace',
        body: 'Choose Stable for tested releases, or Beta for new things early, with some rough edges.',
      },
      report: {
        title: 'Tell us what breaks',
        body: (
          <>
            Report it on GitHub, and paste in what <strong>Copy details</strong> in Settings gives you.
          </>
        ),
      },
    },
    labels: { update: 'Update now', channel: 'Beta', report: 'Copy details' },
    follow: 'Follow along on GitHub',
    report: 'Report a problem',
  },
  install: {
    title: 'Install on Linux, Mac or Windows',
    commands: 'See the install commands',
    lead: 'Fenmyr runs on Linux and on Macs with Apple Silicon or Intel. An early version runs on Windows 11.',
    needs: (
      <>
        Installing from the code needs <strong>Node.js 22.18</strong> or newer. On a Mac, the installer offers to set
        it up with Homebrew, and on Windows it gets a copy of its own. Myra and prototyping need <strong>Claude Code</strong>.
      </>
    ),
    fromCode: {
      title: 'Linux and Mac, from the code',
      note: 'Recommended on Arch, CachyOS and macOS.',
      result:
        "On Linux this adds Fenmyr to your app launcher. On macOS it builds Fenmyr.app into Applications, where it opens with no warning.",
      updates: 'Fenmyr then updates itself.',
    },
    windows: {
      title: 'Windows 11, from the code',
      note: 'An early version, for x64 computers. Run this in PowerShell.',
      git: 'No git yet? Run this first, then open a new PowerShell.',
      result: (
        <>
          The installer builds Fenmyr on your computer and adds it to the Start Menu. It needs no administrator account.
          Fenmyr isn't signed, so Windows may stop it on some computers.{' '}
          <a href="https://github.com/chiangs/fenmyr/blob/main/docs/install.md#if-windows-stops-it">
            What to do if Windows stops it
          </a>
        </>
      ),
      updates: 'Fenmyr then updates itself from the fenmyr folder, so keep that folder.',
    },
    appImage: {
      title: 'AppImage',
      note: 'For any x86-64 Linux with FUSE 2. It comes with the first stable release. Until then, install Fenmyr from the code.',
      button: 'See the releases',
    },
    linux:
      "On Linux, Fenmyr is made for Arch and CachyOS on Wayland, and runs on Hyprland, KDE Plasma, GNOME, Sway and niri. The board fills a window with no title bar, so your compositor's tiling works as it does for any other window. On the Caelestia shell it takes on your desktop's colours.",
  },
  support: {
    title: 'Support Fenmyr',
    myraAlt: 'Myra with heart eyes, hearts floating up',
    pitch: 'Fenmyr is free and made in spare hours. If it helps you think, you can help it grow.',
    star: (
      <>
        Star the <a href="https://github.com/chiangs/fenmyr">repository</a>, so others find it.
      </>
    ),
    sponsor: 'Sponsor on GitHub',
  },
}
