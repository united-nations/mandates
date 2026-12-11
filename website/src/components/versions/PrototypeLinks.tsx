'use client'

import { SourcesToggle } from '@/components/look/SourceOverlay'
import { cn } from '@/lib/utils'

const pill =
  'inline-flex h-7 shrink-0 items-center rounded-full px-3 text-xs whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-un-blue'

/** The "Sources" switch of the prototype bar (developer overlay). */
export function PrototypeSourcesToggle() {
  return (
    <SourcesToggle
      className={cn(
        pill,
        'ms-auto gap-1.5 text-white/80 ring-1 ring-white/25 ring-inset hover:bg-white/10 hover:text-white aria-pressed:bg-[#f2c94c] aria-pressed:font-semibold aria-pressed:text-[#1b1a17] aria-pressed:ring-0'
      )}
    />
  )
}
