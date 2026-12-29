'use client'

import { Plus } from 'lucide-react'
import type { Ref } from 'react'
import { Button } from '@/components/ui/button'
import { describe } from '@/lib/document-breakdown/sentences'
import { canExclude, type View } from '@/lib/document-breakdown/view-state'
import { page } from '@/lib/document-breakdown/words'
import { typography } from '@/lib/typography'

export function SelectionDetails({
  view,
  ref,
  onDocuments,
  onExclude,
  onClear,
}: {
  view: View
  ref: Ref<HTMLDivElement>
  onDocuments: () => void
  onExclude: () => void
  onClear: () => void
}) {
  const { selected } = view.state
  if (selected === null)
    return (
      <div ref={ref} className="mt-4 border-t border-border py-3">
        <p className={typography.meta}>
          <span className="hidden md:inline">{page.hint.point}</span>
          <span className="md:hidden">{page.hint.tap}</span>{' '}
          <Plus
            aria-label="+"
            className="inline size-4.5 rounded-sm border border-neutral-text p-0.5 align-[-4px] text-foreground"
          />{' '}
          {page.hint.parts}
        </p>
      </div>
    )

  const { main, more } = describe(view, selected)
  return (
    <>
      <div
        ref={ref}
        className="sticky bottom-0 z-20 mt-4 flex scroll-mt-[calc(var(--site-header-height,65px)+0.5rem)] flex-col justify-between gap-x-6 gap-y-2 border-t border-border bg-background py-3 shadow-[0_-6px_10px_-8px_rgba(0,0,0,0.25)] xl:flex-row xl:items-center"
      >
        <div className="max-w-3xl">
          <h3 aria-live="polite" className={typography.subTitle}>
            {main}
          </h3>
          <p className={`hidden md:block ${typography.meta}`}>{more}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" size="sm" onClick={onDocuments}>
            {page.documents}
          </Button>
          {canExclude(view, selected) && (
            <Button variant="outline" size="sm" onClick={onExclude}>
              {page.exclude}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            aria-label={page.clearLabel}
            onClick={onClear}
          >
            {page.clear}
          </Button>
        </div>
      </div>
      <p className={`mt-1 mb-3 md:hidden ${typography.meta}`}>{more}</p>
    </>
  )
}
