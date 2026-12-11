import { DocumentSymbol } from '@/components/DocumentSymbol'
import { pairAgendaItems } from '@/components/MandateMetadata'
import { bodyName, bodyNames } from '@/components/redesign/bodies'
import { getMandatedSgReports } from '@/lib/data/mandated-sg-reports'
import { getMandateBySymbol, getResolutionSeries } from '@/lib/data/mandates'
import { getAllEntities } from '@/lib/data/entities'
import { getAllOrgans } from '@/lib/data/organs'
import { getParagraphsBySymbol } from '@/lib/data/paragraphs'
import { explainerTexts } from '@/lib/en_text_contents'
import { buildResolutionCitationTree } from '@/lib/resolution-citation-tree'
import { mandatePath } from '@/lib/seo'
import { getMandateDisplayTitle } from '@/lib/utils'
import { ExampleCarousel } from './ExampleCarousel'

/** `more`: the sidebar has more than this line (lists, text, links). */
type Section = { heading: string; summary: string; more: boolean }

const list = (items: string[], max: number) =>
  items.length > max
    ? `${items.slice(0, max).join(', ')} and ${items.length - max} more`
    : items.join(', ')

/**
 * A few documents as an outline of their sidebar: every section heading of
 * the sidebar (the same questions, in the same order) with one line of what
 * the section holds for that document. The preview has no links of its own;
 * the whole panel opens the real sidebar.
 */
export async function SidebarExamples({
  symbols,
  budgetVersion,
  ppbVersion,
}: {
  symbols: readonly string[]
  /** The budget version of the table, so the citations match it. */
  budgetVersion: string
  /** The `ppb_version` of the page URL, kept on the links. */
  ppbVersion?: string
}) {
  const [organs, allEntities] = await Promise.all([
    getAllOrgans(),
    getAllEntities(),
  ])
  const names = bodyNames(organs)
  const slides = await Promise.all(
    symbols.map(async (symbol) => {
      const [mandate, series, reports, paragraphs] = await Promise.all([
        getMandateBySymbol(symbol, budgetVersion),
        getResolutionSeries(symbol),
        getMandatedSgReports(symbol),
        getParagraphsBySymbol(symbol),
      ])
      if (!mandate)
        throw new Error(`Sidebar examples: ${symbol} is not in the registry`)
      const text = explainerTexts.mandateDetail
      // The same entities as the sidebar's "Who cites…" (CitationCounts).
      const entities = buildResolutionCitationTree(
        mandate,
        allEntities
      ).tree.map((e) => e.entity)
      // The same count and heading as the sidebar's reports block.
      const reportCount =
        reports?.source === 'union'
          ? reports.data.reports.length
          : reports?.source === 'catalogue_notes'
            ? reports.reports.length
            : reports?.source === 'page_one' &&
                reports.data.acceptedRunId !== null
              ? reports.data.reports.length
              : 0
      const reportsHeading =
        reports?.source === 'page_one'
          ? text.sgReportsPageOne.title
          : text.sgReportsUnion.title
      const firstOperative = paragraphs.find(
        (p) => p.paragraph_type === 'operative'
      )
      const subjects = mandate.subject_headings ?? []
      // Only agenda items with a title, as in the sidebar.
      const agendaItem = pairAgendaItems(
        mandate.agenda_item_numbers,
        mandate.agenda_item_titles
      )[0]
      const sections: (Section | null)[] = [
        {
          heading: 'Who adopted this document and its mandates?',
          more: true,
          summary: [
            bodyName(mandate.body, names),
            mandate.year,
            agendaItem
              ? `agenda item ${agendaItem.number ? `${agendaItem.number}: ` : ''}${agendaItem.label}`
              : null,
          ]
            .filter(Boolean)
            .join(', '),
        },
        // The sidebar leaves this section out when there is no series.
        series
          ? {
              heading: series.is_collection
                ? 'What else is in this group?'
                : 'What other versions does this mandate have?',
              more: series.series_count > 1,
              summary:
                series.series_count > 1
                  ? `${series.series_count} documents${
                      series.first_year && series.last_year
                        ? `, ${series.first_year}–${series.last_year}`
                        : ''
                    }`
                  : 'None in the registry',
            }
          : null,
        {
          heading: text.citationCounts.title,
          more: entities.length > 0,
          summary: entities.length
            ? `${entities.length} ${entities.length === 1 ? 'entity' : 'entities'}: ${list(entities, 5)}`
            : 'Not cited in the budget',
        },
        {
          heading: reportsHeading,
          more: reportCount > 0,
          summary: reportCount
            ? `${reportCount} ${reportCount === 1 ? 'report' : 'reports'}`
            : 'None linked',
        },
        {
          heading: 'What subjects does this mandate have?',
          more: subjects.length > 0,
          summary: subjects.length ? list(subjects, 3) : 'None',
        },
        {
          heading: 'What’s in this document?',
          more: paragraphs.length > 0,
          summary: firstOperative
            ? `${firstOperative.prefix ?? ''} ${firstOperative.text}`.trim()
            : `${paragraphs.length} paragraphs`,
        },
      ]
      const title = getMandateDisplayTitle(mandate)
      return {
        symbol: mandate.full_document_symbol,
        title,
        href: `${mandatePath(mandate.full_document_symbol)}${
          ppbVersion
            ? `?${new URLSearchParams({ ppb_version: ppbVersion })}`
            : ''
        }`,
        body: (
          <>
            <header className="border-b px-5 pt-5 pb-4">
              <p className="text-lg leading-snug font-semibold">{title}</p>
              <DocumentSymbol className="mt-1 inline-flex">
                {mandate.full_document_symbol}
              </DocumentSymbol>
            </header>
            <dl className="divide-y px-5">
              {sections
                .filter((x) => x !== null)
                .map((section) => (
                  <div key={section.heading} className="py-3">
                    {/* Each section is cut to one line, with a "more" mark:
                        the sidebar has all of it. */}
                    <dt className="flex items-baseline justify-between gap-3 font-semibold">
                      {section.heading}
                      {section.more && (
                        <span className="shrink-0 text-sm font-medium text-un-blue-text">
                          more ›
                        </span>
                      )}
                    </dt>
                    <dd className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                      {section.summary}
                    </dd>
                  </div>
                ))}
            </dl>
          </>
        ),
      }
    })
  )
  return <ExampleCarousel slides={slides} />
}
