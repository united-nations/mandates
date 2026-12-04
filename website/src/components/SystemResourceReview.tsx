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
import { explainerTexts } from '@/lib/en_text_contents'
import type { UnSystemResourceCategory, UnSystemResourceType } from '@/types'
import { Info } from 'lucide-react'
import type { ReactNode } from 'react'

/** Keep queries/fragments intact; leave trailing prose outside plain-URL links. */
function ReviewNote({ note }: { note: string }) {
  return note.split(/(https?:\/\/[^\s]+)/g).map((part, index) => {
    if (!/^https?:\/\//.test(part)) return part

    // Punctuation can be meaningful inside a nonempty query or fragment.
    const url = /[?#].+/.test(part) ? part : part.replace(/[.,;!?]+$/, '')
    return (
      <span key={index} className="min-w-0">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="max-w-full min-w-0 rounded-sm break-all text-un-blue-text underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {url}
        </a>
        {part.slice(url.length)}
      </span>
    )
  })
}

/** Review applies to this purpose, not to every use of the canonical URL. */
export function SystemResourceReview({
  name,
  review,
  showInfo = true,
  children,
}: {
  name: string
  showInfo?: boolean
  review?: NonNullable<UnSystemResourceType['reviewByCategory']>[
    UnSystemResourceCategory | 'other']
  children: ReactNode
}) {
  const text = explainerTexts.systemResources
  const needsReview = review?.status === 'needs-review'
  const description = `${name} — ${text.resourceNotes}`

  return (
    <span
      role={needsReview ? 'group' : undefined}
      aria-label={needsReview ? `${name} — ${text.needsReview}` : undefined}
      className="inline min-w-0 break-words"
    >
      {children}
      {needsReview && (
        <span className="ml-1 text-xs font-medium text-amber-800">
          {text.needsReview}
        </span>
      )}
      {showInfo && review?.note && (
        <Popover>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger
                type="button"
                aria-label={description}
                className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded align-middle text-muted-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent
              side="top"
              className="max-w-80 break-words whitespace-pre-wrap"
            >
              {review.note}
            </TooltipContent>
          </Tooltip>
          <PopoverContent
            align="start"
            aria-label={description}
            className="max-w-80 min-w-0 text-sm break-words whitespace-pre-wrap"
          >
            <ReviewNote note={review.note} />
          </PopoverContent>
        </Popover>
      )}
    </span>
  )
}
