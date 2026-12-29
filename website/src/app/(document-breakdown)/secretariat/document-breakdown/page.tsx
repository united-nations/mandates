import type { Metadata } from 'next'
import { connection } from 'next/server'
import Link from 'next/link'
import { DocumentBreakdown } from '@/components/document-breakdown/DocumentBreakdown'
import { opening as citationReview } from '@/lib/citation-review/content'
import { getBreakdownBoxes } from '@/lib/data/document-breakdown'
import { readBreakdowns } from '@/lib/document-breakdown/breakdown'
import {
  openingSentence,
  preliminaryNote,
} from '@/lib/document-breakdown/sentences'
import { BREAKDOWN_SNAPSHOT_ID } from '@/lib/document-breakdown/views'
import { page } from '@/lib/document-breakdown/words'
import { SITE_NAME } from '@/lib/seo'
import { typography } from '@/lib/typography'

export const metadata: Metadata = {
  title: `${page.title} | ${SITE_NAME}`,
  robots: { index: false, follow: false },
}

export default async function DocumentBreakdownPage() {
  await connection()
  const { asAt, boxes } = await getBreakdownBoxes(BREAKDOWN_SNAPSHOT_ID)
  const breakdowns = readBreakdowns(boxes)
  return (
    <div className="-mt-6 pb-10">
      <h1 className="text-3xl font-bold tracking-tight">{page.title}</h1>
      <p className="mt-2 mb-1 text-sm leading-relaxed text-pretty md:text-base">
        {openingSentence(breakdowns.step_by_step[0].counts.documents)}
      </p>
      <DocumentBreakdown breakdowns={breakdowns} />
      <div className={`mt-8 space-y-1 ${typography.meta}`}>
        <p>{preliminaryNote(asAt)}</p>
        <p>
          {page.relatedPage}{' '}
          <Link
            href="/secretariat/citation-review"
            className="text-un-blue-text hover:underline"
          >
            {citationReview.title}
          </Link>
        </p>
      </div>
    </div>
  )
}
