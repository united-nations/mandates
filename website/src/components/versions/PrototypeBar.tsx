import { FlaskConical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PrototypeSourcesToggle } from './PrototypeLinks'

/** The small prototype band of a new page that is not linked from the site
 * yet (Results' PrototypeBar): it names the page as new and holds the
 * "Sources" overlay switch. Tooling, not part of the page design. */
export function PrototypeBar({
  newPage,
  className,
}: {
  /** A short description of the new page. */
  newPage: string
  className?: string
}) {
  return (
    <nav
      aria-label="Prototype"
      className={cn(
        'bg-[#1b1a17] text-white shadow-[inset_0_-1px_0_rgb(255_255_255/0.08)]',
        className
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto px-4 py-2 md:px-12 lg:px-16">
        <p className="me-2 flex shrink-0 items-center gap-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-white/55 uppercase">
          <FlaskConical aria-hidden className="size-3.5" />
          Prototype
        </p>
        <span
          className="inline-flex h-7 shrink-0 items-center rounded-full bg-white px-3 text-xs font-semibold whitespace-nowrap text-[#1b1a17]"
          title={newPage}
        >
          New page
        </span>
        <PrototypeSourcesToggle />
      </div>
      <p className="sr-only">New page. {newPage}</p>
    </nav>
  )
}
