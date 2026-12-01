'use client'

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

/** One explanation for hover/focus and the persistent tap/click disclosure. */
export function SystemResourceCategoryLabel({
  label,
  description,
}: {
  label: string
  description: string
}) {
  return (
    <Popover>
      <Tooltip delayDuration={200}>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <button
              type="button"
              onClick={(event) => event.stopPropagation()}
              className="-my-1 inline-flex min-h-8 cursor-help items-center rounded-sm text-inherit underline decoration-dotted underline-offset-4 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {label}
            </button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          className="max-w-72 text-left leading-relaxed"
        >
          {description}
        </TooltipContent>
      </Tooltip>
      <PopoverContent
        aria-label={label}
        align="start"
        onClick={(event) => event.stopPropagation()}
        className="max-w-[calc(100vw-2rem)] text-left text-sm leading-relaxed"
      >
        <p>{description}</p>
      </PopoverContent>
    </Popover>
  )
}
