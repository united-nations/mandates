import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { explainerTexts } from '@/lib/en_text_contents'

export type Crumb = { label: string; href?: string }

/** Where the page sits in the site: one trail, the same on every page that
 * is not a top-level page. The last crumb is the page itself. */
export function Breadcrumbs({
  items,
  className,
}: {
  items: Crumb[]
  className?: string
}) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
        {items.map((item, i) => (
          <li key={i} className="inline-flex items-center gap-1.5">
            {i > 0 && <ChevronRight aria-hidden className="size-3.5" />}
            {item.href ? (
              <Link
                href={item.href}
                className="hover:text-foreground hover:underline"
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-foreground">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

const HOME: Crumb = {
  label: explainerTexts.mainHeader.title,
  href: '/secretariat',
}

const PAGE_LABELS: Record<string, string> = {
  '/compare': 'Compare two versions',
  '/about': 'About',
  '/technical-briefing': 'Technical briefing',
  '/focal-points/directory': 'Focal points',
}

/** The trail of a page outside the Secretariat section, from its path;
 * null where the page has its own (bodies, programme). */
export function trailFor(
  pathname: string,
  /** Landing D: the trail starts at the landing page and names the
   * section and its tab. */
  landingD = false
): Crumb[] | null {
  if (pathname.startsWith('/bodies/') || pathname === '/programme') return null
  const home = landingD ? { ...HOME, href: '/' } : HOME
  if (pathname.startsWith('/mandate/')) {
    const symbol = decodeURIComponent(pathname.slice('/mandate/'.length))
    return [
      home,
      ...(landingD
        ? [
            { label: 'UN Secretariat', href: '/secretariat' },
            { label: 'Documents', href: '/secretariat' },
          ]
        : [{ label: 'Documents', href: '/secretariat#mandates' }]),
      { label: symbol },
    ]
  }
  const label =
    PAGE_LABELS[pathname] ??
    decodeURIComponent(pathname.split('/').filter(Boolean).pop() ?? '')
      .replace(/-/g, ' ')
      .replace(/^./, (c) => c.toUpperCase())
  return [
    home,
    { label: landingD && pathname === '/compare' ? 'Compare versions' : label },
  ]
}
