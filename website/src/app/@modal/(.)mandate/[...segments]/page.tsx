import { getDocumentDiscovery } from '@/lib/data/document-discovery'
import { documentSeo } from '@/lib/seo'
import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { decodeUrlSegments } from '@/lib/utils'

import { getMandateBySymbol, getResolutionSeries } from '@/lib/data/mandates'
import { getAllEntities } from '@/lib/data/entities'
import { getRelatedMandates } from '@/lib/data/related'
import { getMandatedSgReports } from '@/lib/data/mandated-sg-reports'
import {
  SHOW_MANDATED_SG_REPORTS,
  SHOW_RELATED_MANDATES,
} from '@/lib/feature-flags'
import { getAllOrgans } from '@/lib/data/organs'
import { getParagraphsBySymbol } from '@/lib/data/paragraphs'
import { ParagraphsSection } from '@/components/ParagraphsSection'
import { CitationCounts } from '@/components/CitationCounts'
import { CitationCountsWithExpenditure } from '@/components/CitationCountsWithExpenditure'
import { detailSectionListClassName } from '@/components/MandateDetailUi'
import { MandateMetadata } from '@/components/MandateMetadata'
import { MandatedSgReportsBlock } from '@/components/MandatedSgReportsBlock'
import { MandateTopics } from '@/components/MandateTopics'
import { MandateVersionHistory } from '@/components/MandateVersionHistory'
import { Fold, MandateSummary } from '@/components/redesign/MandateSummary'
import { mandateVersions, selectVersion } from '@/components/versions/registry'
import { mandatePath } from '@/lib/seo'

interface ModalMandatePageProps {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({
  params,
  searchParams,
}: ModalMandatePageProps): Promise<Metadata> {
  const { segments } = await params
  const symbol = decodeUrlSegments(segments)
  const record = await getDocumentDiscovery(symbol)
  const query = await searchParams
  const version =
    typeof query.ppb_version === 'string' ? query.ppb_version : undefined
  return record
    ? documentSeo(record, version)
    : { title: 'Document not found', robots: { index: false } }
}

export default async function ModalMandatePage({
  params,
  searchParams,
}: ModalMandatePageProps) {
  const { segments } = await params
  const documentSymbol = decodeUrlSegments(segments)
  const sp = await searchParams
  const ppbVersion =
    typeof sp.ppb_version === 'string' ? sp.ppb_version : undefined

  const [mandate, entities, organs, series, related, sgReports] =
    await Promise.all([
      getMandateBySymbol(documentSymbol, ppbVersion),
      getAllEntities(),
      getAllOrgans(),
      getResolutionSeries(documentSymbol),
      // Flagged-off sections are skipped entirely, so the detail page does not
      // pay for their queries.
      SHOW_RELATED_MANDATES ? getRelatedMandates(documentSymbol) : [],
      SHOW_MANDATED_SG_REPORTS ? getMandatedSgReports(documentSymbol) : null,
    ])

  if (!mandate) notFound()

  // Same versions as the full page (keep both in sync). The modal has no
  // switch: its sheet closes with router.back(), so it links to the full
  // page for the current version instead.
  if (selectVersion(mandateVersions, sp.view) === 'summary')
    return (
      <div className="pb-12">
        <MandateSummary
          mandate={mandate}
          organs={organs}
          titleAs={null}
          folds={
            <>
              {series && (
                <Fold title="Other versions of this mandate">
                  <MandateVersionHistory
                    currentSymbol={mandate.full_document_symbol}
                    series={series}
                  />
                </Fold>
              )}
              <Fold title="All budget citations, in detail">
                <Suspense
                  fallback={
                    <CitationCounts
                      mandate={mandate}
                      entities={entities}
                      budgetVersion={ppbVersion}
                    />
                  }
                >
                  <CitationCountsWithExpenditure
                    mandate={mandate}
                    entities={entities}
                    budgetVersion={ppbVersion}
                  />
                </Suspense>
              </Fold>
              {sgReports && (
                <Fold title="Reports of the Secretary-General">
                  <MandatedSgReportsBlock block={sgReports} />
                </Fold>
              )}
              {(mandate.subject_headings?.length ?? 0) + related.length > 0 && (
                <Fold title="Subjects and related mandates">
                  <MandateTopics
                    subjects={mandate.subject_headings ?? []}
                    related={related}
                  />
                </Fold>
              )}
              <Fold title="Full text" note="Show the full text">
                <Suspense
                  fallback={
                    <ParagraphsSection
                      paragraphs={[]}
                      documentSymbol={documentSymbol}
                      isLoading
                      error={null}
                      compact
                      entities={entities}
                    />
                  }
                >
                  <MandateParagraphs
                    headingOffset={2}
                    sourceUrl={mandate.link}
                    documentSymbol={documentSymbol}
                    entities={entities}
                  />
                </Suspense>
              </Fold>
            </>
          }
        />
        <p className="text-sm text-muted-foreground">
          Prototype.{' '}
          <a
            href={`${mandatePath(documentSymbol)}?view=current`}
            className="text-[var(--color-un-blue-text)] underline underline-offset-2"
          >
            Open the current version of this page
          </a>
        </p>
      </div>
    )

  return (
    // The record's name, symbol and source link are in the sheet header, so
    // the body starts straight into the content. Repeating them here cost a
    // screen-height and pushed the first answer below the fold.
    <div className="pb-12">
      {/* Same section rhythm as the full page — see detailSectionListClassName's
          doc for why this is a shared constant and not its own tuning. */}
      <div className={detailSectionListClassName}>
        <MandateMetadata mandate={mandate} organs={organs} />
        {series && (
          <MandateVersionHistory
            currentSymbol={mandate.full_document_symbol}
            series={series}
          />
        )}
        <Suspense
          fallback={
            <CitationCounts
              mandate={mandate}
              entities={entities}
              budgetVersion={ppbVersion}
            />
          }
        >
          <CitationCountsWithExpenditure
            mandate={mandate}
            entities={entities}
            budgetVersion={ppbVersion}
          />
        </Suspense>
        {sgReports && <MandatedSgReportsBlock block={sgReports} />}
        <MandateTopics
          subjects={mandate.subject_headings ?? []}
          related={related}
        />
        {/* The document's own text is the expensive part and the last thing
            read, so it must not hold up the four answers above it. Streaming
            it lets everything else paint immediately; the section renders its
            own skeleton until the paragraphs arrive. */}
        <Suspense
          fallback={
            <ParagraphsSection
              paragraphs={[]}
              documentSymbol={documentSymbol}
              isLoading
              error={null}
              compact
              entities={entities}
            />
          }
        >
          <MandateParagraphs
            sourceUrl={mandate.link}
            documentSymbol={documentSymbol}
            entities={entities}
          />
        </Suspense>
      </div>
    </div>
  )
}

/**
 * The paragraphs, fetched off the critical path.
 *
 * Kept as its own async component so React can stream it: the surrounding page
 * resolves without it and this boundary fills in when the query returns.
 */
async function MandateParagraphs({
  sourceUrl,
  documentSymbol,
  entities,
  headingOffset,
}: {
  headingOffset?: number
  sourceUrl?: string | null
  documentSymbol: string
  entities: Awaited<ReturnType<typeof getAllEntities>>
}) {
  const paragraphs = await getParagraphsBySymbol(documentSymbol)
  return (
    <ParagraphsSection
      paragraphs={paragraphs}
      sourceUrl={sourceUrl}
      documentSymbol={documentSymbol}
      isLoading={false}
      error={null}
      compact
      entities={entities}
      headingOffset={headingOffset}
    />
  )
}
