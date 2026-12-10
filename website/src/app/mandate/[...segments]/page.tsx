import { getDocumentDiscovery } from '@/lib/data/document-discovery'
import { documentSeo, mandatePath, SITE_URL, serializeJsonLd } from '@/lib/seo'
import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getMandateDisplayTitle, decodeUrlSegments } from '@/lib/utils'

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
import {
  detailSectionListClassName,
  MandateDetailHeader,
} from '@/components/MandateDetailUi'
import { MandateMetadata } from '@/components/MandateMetadata'
import { MandatedSgReportsBlock } from '@/components/MandatedSgReportsBlock'
import { MandateTopics } from '@/components/MandateTopics'
import { MandateVersionHistory } from '@/components/MandateVersionHistory'
import { ScrollToTop } from '@/components/ScrollToTop'
import { Fold, MandateSummary } from '@/components/redesign/MandateSummary'
import { mandateVersions, selectVersion } from '@/components/versions/registry'
import { ReaderView } from '@/components/reader/ReaderView'
import { bodyName, bodyNames } from '@/components/redesign/bodies'
import { getReaderData } from '@/lib/diff/reader'
import { getDocumentPdfUrl } from '@/lib/data/source-links'
import { documentKind } from '@/lib/readable-title'
import { agendaHref, type ReaderAnswers } from '@/components/reader/answers'
import { getLinkedReports, symbolKey } from '@/lib/data/linked-reports'
import { bodyHref } from '@/lib/suggest/links'

interface MandatePageProps {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({
  params,
  searchParams,
}: MandatePageProps): Promise<Metadata> {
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

export default async function MandatePage({
  params,
  searchParams,
}: MandatePageProps) {
  const { segments } = await params
  const documentSymbol = decodeUrlSegments(segments)
  const sp = await searchParams
  const ppbVersion =
    typeof sp.ppb_version === 'string' ? sp.ppb_version : undefined
  const view = selectVersion(mandateVersions, sp.view)

  // The reader needs only the registry record and the Digital Library text;
  // a document without parsed text falls back to the summary version.
  if (view === 'reader') {
    const [mandate, organs, reader, linked] = await Promise.all([
      getMandateBySymbol(documentSymbol, ppbVersion),
      getAllOrgans(),
      getReaderData(documentSymbol),
      getLinkedReports(),
    ])
    if (!mandate) notFound()
    // The five answers: who asks (body, agenda item), who implements (the
    // offices that cite it in the budget), the latest linked report.
    const key = symbolKey(documentSymbol)
    const latest = linked.reports.find((report) =>
      report.mandates.some((m) => symbolKey(m.symbol) === key)
    )
    const docs = mandate.agenda_document_symbols ?? []
    const numbers = mandate.agenda_item_numbers ?? []
    const titles = mandate.agenda_item_titles ?? []
    const answers: ReaderAnswers = {
      body: mandate.body
        ? {
            code: mandate.body,
            label: bodyName(mandate.body, bodyNames(organs)),
            href: bodyHref(mandate.body),
          }
        : null,
      agenda: numbers.map((item, i) => ({
        label: `Item ${item}${titles[i] ? `: ${titles[i].replace(/\.$/, '')}` : ''}`,
        href: docs[i] ? agendaHref(docs[i], item) : null,
      })),
      offices: [...new Set(mandate.entities ?? [])].sort().map((code) => ({
        code,
        href: `/secretariat?${new URLSearchParams({ entity: code })}#mandates`,
      })),
      report: latest
        ? {
            symbol: latest.symbol,
            date: latest.date,
            href: `/secretariat/reports?${new URLSearchParams({ q: latest.symbol })}`,
            fromTitle:
              latest.mandates
                .find((m) => symbolKey(m.symbol) === key)
                ?.sources.every((s) => s === 'title') ?? false,
          }
        : null,
    }
    if (reader)
      return (
        <>
          <ReaderView
            data={reader}
            bodyLabel={
              mandate.body ? bodyName(mandate.body, bodyNames(organs)) : null
            }
            kindLabel={documentKind({
              type: mandate.type,
              full_document_symbol: mandate.full_document_symbol,
            })}
            pdfUrl={mandate.link ?? getDocumentPdfUrl(documentSymbol)}
            summaryHref={`${mandatePath(documentSymbol)}?view=summary`}
            answers={answers}
          />
          <ScrollToTop />
        </>
      )
  }

  const [mandate, entities, organs, paragraphs, series, related, sgReports] =
    await Promise.all([
      getMandateBySymbol(documentSymbol, ppbVersion),
      getAllEntities(),
      getAllOrgans(),
      getParagraphsBySymbol(documentSymbol),
      getResolutionSeries(documentSymbol),
      // Flagged-off sections are skipped entirely, so the detail page does not
      // pay for their queries.
      SHOW_RELATED_MANDATES ? getRelatedMandates(documentSymbol) : [],
      SHOW_MANDATED_SG_REPORTS ? getMandatedSgReports(documentSymbol) : null,
    ])

  if (!mandate) notFound()

  if (view === 'summary' || view === 'reader')
    return (
      <div className="pb-12">
        <MandateSummary
          mandate={mandate}
          organs={organs}
          titleAs="h1"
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
              {sgReports && (
                <Fold title="Reports of the Secretary-General">
                  <MandatedSgReportsBlock block={sgReports} />
                </Fold>
              )}
              {(mandate.subject_headings?.length ?? 0) + related.length > 0 && (
                <Fold
                  title={
                    related.length
                      ? 'Subjects and related mandates'
                      : 'Subjects'
                  }
                >
                  <MandateTopics
                    subjects={mandate.subject_headings ?? []}
                    related={related}
                  />
                </Fold>
              )}
              <Fold title="Full text" note="Show the full text">
                <ParagraphsSection
                  standalone
                  headingOffset={2}
                  paragraphs={paragraphs}
                  sourceUrl={mandate.link}
                  documentSymbol={documentSymbol}
                  isLoading={false}
                  error={null}
                  entities={entities}
                />
              </Fold>
            </>
          }
        />
        <ScrollToTop />
      </div>
    )

  return (
    <div className="pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd({
            '@context': 'https://schema.org',
            '@type': 'DigitalDocument',
            name: getMandateDisplayTitle(mandate),
            identifier: documentSymbol,
            url: `${SITE_URL}${mandatePath(documentSymbol)}`,
            sameAs: mandate.link,
            inLanguage: 'en',
            publisher: {
              '@type': 'Organization',
              name: 'United Nations',
              url: 'https://www.un.org',
            },
          }),
        }}
      />
      <MandateDetailHeader
        title={getMandateDisplayTitle(mandate)}
        symbol={mandate.full_document_symbol}
        link={mandate.link}
        className="mb-8 pr-12"
      />

      {/* Same section rhythm as the modal — see detailSectionListClassName's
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
        <ParagraphsSection
          standalone
          paragraphs={paragraphs}
          sourceUrl={mandate.link}
          documentSymbol={documentSymbol}
          isLoading={false}
          error={null}
          entities={entities}
        />
      </div>

      <ScrollToTop />
    </div>
  )
}
