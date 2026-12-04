import Link from 'next/link'
import { FlaskConical } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { VersionSet } from './registry'

/** The small prototype switch (Results' PrototypeBar): a dark band with one
 * link per version. Tooling, not part of the page design. Plain links keep
 * it a Server Component; `?view=` is dropped for the default version. */
export function PrototypeBar({
  set,
  active,
  pathname,
  className,
}: {
  set: VersionSet
  active: string
  pathname: string
  className?: string
}) {
  const current = set.options.find((option) => option.id === active)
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
        {set.options.map((option) => {
          const selected = option.id === active
          const href =
            option.id === set.defaultId
              ? pathname
              : `${pathname}?view=${option.id}`
          return (
            <Link
              key={option.id}
              href={href}
              scroll={false}
              title={option.description}
              aria-current={selected ? 'page' : undefined}
              className={cn(
                'inline-flex h-7 shrink-0 items-center rounded-full px-3 text-xs whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-un-blue',
                selected
                  ? 'bg-white font-semibold text-[#1b1a17] shadow-sm'
                  : 'text-white/80 ring-1 ring-white/15 ring-inset hover:bg-white/10 hover:text-white'
              )}
            >
              {option.label}
            </Link>
          )
        })}
      </div>
      {current && (
        <p className="sr-only">
          {current.label}. {current.description}
        </p>
      )}
    </nav>
  )
}
