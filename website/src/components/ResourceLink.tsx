import { ArrowUpRight } from 'lucide-react'

interface ResourceLinkProps {
  title: string
  description: string
  href: string
}

/** A compact link card for an external resource (the ResourceCard of UN
 * Results): title with an outward arrow, one short muted line, and the
 * site it opens. */
export function ResourceLink({ title, description, href }: ResourceLinkProps) {
  const host = new URL(href).hostname.replace(/^www\./, '')
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-2xl border border-foreground/[0.08] bg-white py-3.5 ps-[1.125rem] pe-4 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_2px_8px_rgb(0_0_0/0.03)] transition duration-200 ease-out hover:-translate-y-0.5 hover:border-foreground/[0.16] hover:shadow-[0_2px_4px_rgb(0_0_0/0.05),0_12px_28px_rgb(0_0_0/0.09)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-un-blue motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <span className="flex items-start justify-between gap-3">
        <h3 className="text-[0.9375rem] leading-5 font-semibold group-hover:text-un-blue-text">
          {title}
        </h3>
        <ArrowUpRight
          aria-hidden
          className="mt-0.5 size-4 flex-none text-muted-foreground transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-un-blue-text motion-reduce:transition-none"
        />
      </span>
      <span className="mt-1 line-clamp-2 text-[0.8125rem] leading-[1.125rem] text-muted-foreground">
        {description}
      </span>
      <span className="mt-auto pt-2 text-[0.8125rem] leading-4 font-medium text-foreground/60">
        {host}
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
    </a>
  )
}
