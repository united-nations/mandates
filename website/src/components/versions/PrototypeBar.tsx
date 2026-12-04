import { FlaskConical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PrototypeSourcesToggle, VersionLinks } from './PrototypeLinks'
import type { VersionSet } from './registry'

/** The small prototype switch (Results' PrototypeBar): a dark band with one
 * link per version and the "Sources" overlay switch. Tooling, not part of
 * the page design. `?view=` is dropped for the default version; the links
 * keep `?sources=1`. Without a `set` (a new page with no versions yet) the
 * band names the page as new. */
export function PrototypeBar({
  set,
  active,
  pathname,
  newPage,
  className,
}: {
  set?: VersionSet
  active?: string
  pathname: string
  /** For a page without versions: a short description of the new page. */
  newPage?: string
  className?: string
}) {
  const current = set?.options.find((option) => option.id === active)
  return (
    <nav
      aria-label="Prototype versions"
      className={cn(
        'bg-[#1b1a17] text-white shadow-[inset_0_-1px_0_rgb(255_255_255/0.08)]',
        className
      )}
    >
      {/* On a phone the versions scroll sideways; the fade at the right
          edge shows that more follow, and the end padding lets the last
          one scroll clear of it. */}
      <div className="mx-auto flex max-w-6xl [scrollbar-width:none] items-center gap-1.5 overflow-x-auto px-4 py-2 max-md:[mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)] max-md:pe-12 md:px-12 lg:px-16 [&::-webkit-scrollbar]:hidden">
        <p className="me-2 flex shrink-0 items-center gap-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-white/55 uppercase">
          <FlaskConical aria-hidden className="size-3.5" />
          Prototype
        </p>
        {set ? (
          <VersionLinks
            links={set.options.map((option) => ({
              id: option.id,
              label: option.label,
              title: option.description,
              href:
                option.id === set.defaultId
                  ? pathname
                  : `${pathname}?view=${option.id}`,
              selected: option.id === active,
            }))}
          />
        ) : (
          <span
            className="inline-flex h-7 shrink-0 items-center rounded-full bg-white px-3 text-xs font-semibold whitespace-nowrap text-[#1b1a17]"
            title={newPage}
          >
            New page
          </span>
        )}
        <PrototypeSourcesToggle />
      </div>
      {current && (
        <p className="sr-only">
          {current.label}. {current.description}
        </p>
      )}
      {newPage && <p className="sr-only">New page. {newPage}</p>}
    </nav>
  )
}
