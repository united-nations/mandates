import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Content opened from a line of text, which `className` styles. */
export function Fold({
  summary,
  className,
  children,
}: {
  summary: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <details>
      <summary
        className={cn(
          'flex w-fit cursor-pointer list-none items-center gap-1 rounded-sm py-1.5 text-sm font-medium text-un-blue-text hover:underline focus-visible:ring-2 focus-visible:ring-un-blue focus-visible:outline-none [&::-webkit-details-marker]:hidden',
          className
        )}
      >
        <ChevronRight
          aria-hidden
          className="-ml-1 size-4 shrink-0 transition-transform [[open]>summary>&]:rotate-90"
        />
        {summary}
      </summary>
      <div className="py-2">{children}</div>
    </details>
  )
}
