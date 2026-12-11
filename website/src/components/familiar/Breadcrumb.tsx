import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

/**
 * The breadcrumb of a detail page (Landing D): from the home page through
 * the section and its tab to the page. Tab pages show the tab bar instead,
 * never both. The last item is the current page and has no link.
 */
export function Breadcrumb({
  items,
}: {
  items: { href?: string; label: string }[]
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight aria-hidden className="size-3.5" />}
            {item.href && i < items.length - 1 ? (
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
