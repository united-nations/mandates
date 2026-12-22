import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

/** Content opened from a line of text, with a rule above it after an open one. */
export function Fold({
  summary,
  children,
}: {
  summary: ReactNode
  children: ReactNode
}) {
  return (
    <details className="min-w-0 open:basis-full [[open]+&]:mt-4 [[open]+&]:basis-full [[open]+&]:border-t [[open]+&]:border-border [[open]+&]:pt-2">
      <summary className="flex w-fit cursor-pointer list-none items-start gap-1 rounded-sm py-1.5 text-sm font-medium text-un-blue-text hover:underline focus-visible:ring-2 focus-visible:ring-un-blue focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <ChevronRight
          aria-hidden
          className="mt-0.5 -ml-1 size-4 shrink-0 transition-transform [[open]>summary>&]:rotate-90"
        />
        {summary}
      </summary>
      <div className="pt-2 pb-2">{children}</div>
    </details>
  )
}
