import type { ReactNode } from 'react'
import { InfoNote } from '@/components/citation-review/InfoNote'
import { labels } from '@/lib/citation-review/content'
import { typography } from '@/lib/typography'

/** One subject: a heading, an optional line and note, and what they introduce. */
export function Card({
  title,
  line,
  info,
  children,
}: {
  title: string
  line?: string
  info?: string
  children: ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-white p-4 md:p-6">
      <div className="flex items-baseline gap-2">
        <h2 className={`text-balance ${typography.subTitle}`}>{title}</h2>
        {info && <InfoNote label={`${labels.info}: ${title}`}>{info}</InfoNote>}
      </div>
      {line && (
        <p className={`mt-1 max-w-3xl text-pretty ${typography.meta}`}>
          {line}
        </p>
      )}
      <div className="mt-4">{children}</div>
    </div>
  )
}
