import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChartCard } from '@/components/citation-review/ChartCard'
import { ContentsBar } from '@/components/citation-review/ContentsBar'
import { DocumentList } from '@/components/citation-review/DocumentList'
import { Panel } from '@/components/citation-review/Panel'
import * as content from '@/lib/citation-review/content'
import { parseListQuery } from '@/lib/citation-review/documents'
import { readFigures } from '@/lib/citation-review/figures'
import { getReviewFigures } from '@/lib/data/citation-review'
import { page as documentBreakdown } from '@/lib/document-breakdown/words'
import { SITE_NAME } from '@/lib/seo'
import { typography } from '@/lib/typography'

const { labels, nav, opening, REVIEW_SNAPSHOT_ID, SHOW_BUDGET_COMPARISON } =
  content

export const metadata: Metadata = {
  title: `${opening.title} | ${SITE_NAME}`,
  robots: { index: false, follow: false },
}

interface Section {
  id: string
  nav?: string
  content: ReactNode
}

// Outside app/secretariat, whose layout has a heading of its own.
export default async function CitationReviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const query = parseListQuery(await searchParams)
  const { asAt, cells } = await getReviewFigures(REVIEW_SNAPSHOT_ID)
  const figures = readFigures(cells)

  // In page order. The contents bar lists the ones with a name.
  const sections: Section[] = [
    { id: 'reading', content: <Panel {...content.reading} /> },
    {
      id: 'decisions',
      nav: nav.decisions,
      content: (
        <ChartCard
          chart={content.decisions(figures)}
          secondary={content.reasonsForKeeping(figures)}
        />
      ),
    },
    {
      id: 'reasons',
      nav: nav.reasons,
      content: <ChartCard chart={content.reasonsForRemoval(figures)} />,
    },
    {
      id: 'documents',
      nav: nav.documents,
      content: (
        <ChartCard
          chart={content.documents(figures)}
          secondary={content.citingEntities(figures)}
        />
      ),
    },
    ...(SHOW_BUDGET_COMPARISON
      ? [
          {
            id: 'budget',
            nav: nav.budget,
            content: (
              <ChartCard
                chart={content.budget(figures)}
                secondary={content.budgetByDecade(figures)}
              />
            ),
          },
          {
            id: 'find-a-document',
            nav: nav.findADocument,
            content: (
              <DocumentList snapshotId={REVIEW_SNAPSHOT_ID} query={query} />
            ),
          },
        ]
      : []),
    {
      id: 'about',
      nav: nav.about,
      content: <Panel {...content.about(figures, asAt)} />,
    },
  ]

  return (
    <div className="pb-10">
      <header className="mb-6 max-w-3xl text-foreground">
        <h1 className="text-3xl font-bold tracking-tight">{opening.title}</h1>
        <p className="mt-4 text-base leading-relaxed text-pretty md:text-lg">
          {opening.lead}
        </p>
        <p className="mt-3 text-base leading-relaxed">{opening.note}</p>
      </header>
      <ContentsBar
        label={labels.contents}
        items={sections.flatMap((section) =>
          section.nav ? [{ href: `#${section.id}`, label: section.nav }] : []
        )}
      />
      <div className="mt-6 space-y-6">
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-24 md:scroll-mt-32 [&_:is(a,button,input,summary)]:scroll-mt-32"
          >
            {section.content}
          </section>
        ))}
      </div>
      <p className={`mt-6 ${typography.meta}`}>
        {documentBreakdown.relatedPage}{' '}
        <Link
          href="/secretariat/document-breakdown"
          className="text-un-blue-text hover:underline"
        >
          {documentBreakdown.title}
        </Link>
      </p>
    </div>
  )
}
