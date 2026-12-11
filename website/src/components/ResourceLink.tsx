import { ArrowUpRight } from 'lucide-react'

interface ResourceLinkProps {
  title: string
  description: string
  href: string
}

/** A compact link card for an external resource (flat: a hairline frame,
 * no shadow or lift): title with an outward arrow, one short muted line, and the
 * site it opens. */
export function ResourceLink({ title, description, href }: ResourceLinkProps) {
  const host = new URL(href).hostname.replace(/^www\./, '')
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-lg border border-border bg-white px-4 py-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-un-blue"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base leading-snug font-semibold group-hover:text-un-blue-text">
          {title}
        </h3>
        <ArrowUpRight
          aria-hidden
          className="mt-1 size-4 flex-none text-muted-foreground group-hover:text-un-blue-text"
        />
      </div>
      <span className="mt-1 line-clamp-2 text-sm text-muted-foreground">
        {description}
      </span>
      <span className="mt-auto pt-2 text-sm font-medium text-foreground/60">
        {host}
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
    </a>
  )
}
