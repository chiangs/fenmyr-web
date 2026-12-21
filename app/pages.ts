import type { PageId } from './content/content.ts'
import { en } from './content/en.tsx'
import { routes } from './routes.ts'

export interface SitePage {
  id: PageId
  href: string
  label: string
}

// The site's pages, in the order the header's page switcher, the page menu on phones and the footer list them. A new
// page is a route in routes.ts, a page in tools/build.ts and public/sitemap.xml, and an entry here.
export const pages: readonly SitePage[] = [
  { id: 'home', href: routes.home.href(), label: en.pages.home },
  { id: 'whatsNew', href: routes.whatsNew.href(), label: en.pages.whatsNew },
]
