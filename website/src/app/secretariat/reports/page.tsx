import type { Metadata } from 'next'
import { SecretariatHeader } from '@/components/familiar/SecretariatHeader'
import { getHomeLayout } from '@/lib/home-layout-server'
import Link from 'next/link'
import { X } from 'lucide-react'
import { FilterForm } from '@/components/familiar/FilterForm'
import { LookScope } from '@/components/look'
import body from '@/components/redesign/body.module.css'
import questions from '@/components/redesign/questions.module.css'
import { ReportStrip } from '@/components/redesign/ReportStrip'
import { src } from '@/components/redesign/src-attrs'
import {
  getLinkedReports,
  getReportCoverage,
  type LinkedReport,
} from '@/lib/data/linked-reports'
import { getAllOrgans } from '@/lib/data/organs'
import { queryMany } from '@/lib/db/query'
import { foldWords } from '@/lib/suggest/normalize'
import { canonicalSymbol } from '@/lib/suggest/normalize'
import { mandatePath } from '@/lib/seo'
import { reportTitle } from '@/lib/report-title'

export const metadata: Metadata = {
  title: 'Reports of the Secretary-General linked to mandates',
  description:
    'Reports of the Secretary-General, each linked to the documents it responds to, by body, entity and year.',
}

type Params = Record<string, string | string[] | undefined>
const one = (params: Params, key: string) => {
  const value = params[key]
  return ((Array.isArray(value) ? value[0] : value) ?? '').trim()
}
const n = (value: number) => value.toLocaleString('en')
const PAGE_SIZE = 50
const BODIES = ['GA', 'SC', 'ECOSOC', 'HRC'] as const

const officialDocument = (symbol: string) =>
  `https://docs.un.org/en/${symbol.replace(/\s+/g, '')}`
const formatDate = (iso: string | null) =>
  iso
    ? new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : 'No date'

/** An agenda item and its sub-items ("68" also matches "68a"). */
const itemMatches = (item: string, wanted: string) =>
  item === wanted ||
  (item.startsWith(wanted) && /^[a-z]+$/.test(item.slice(wanted.length)))

async function officeNames(codes: string[]) {
  const rows = await queryMany<{ entity: string; name: string | null }>(
    `/* trace:reports.office-names */
    SELECT entity, entity_long AS name FROM systemchart.entities WHERE entity = ANY($1)`,
    [codes]
  )
  return new Map(rows.map((row) => [row.entity, row.name ?? row.entity]))
}

/** "How is it implemented?": the reports of the Secretary-General that are
 * linked to a mandate of the registry, with filters. */
export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<Params>
}) {
  const params = await searchParams
  const layout = await getHomeLayout(params)
  const filters = {
    q: one(params, 'q'),
    body: one(params, 'body'),
    office: one(params, 'office'),
    year: one(params, 'year'),
    agenda: one(params, 'agenda').toUpperCase(),
    item: one(params, 'item').toLowerCase(),
    series: one(params, 'series') === '1',
  }
  const page = Math.max(1, Number.parseInt(one(params, 'page') || '1', 10) || 1)
  const [data, coverage, organs] = await Promise.all([
    getLinkedReports(),
    getReportCoverage(),
    getAllOrgans(),
  ])
  const bodyNames = Object.fromEntries(organs.map((o) => [o.short, o.long]))
  const officeCodes = [
    ...new Set(
      data.reports.flatMap((r) => r.mandates.flatMap((m) => m.offices))
    ),
  ]
  const names = await officeNames(officeCodes)
  // Sorted by the name the list shows, not by the code.
  const allOffices = officeCodes.sort((a, b) =>
    (names.get(a) ?? a).localeCompare(names.get(b) ?? b)
  )
  const years = [
    ...new Set(data.reports.flatMap((r) => (r.year ? [r.year] : []))),
  ].sort((a, b) => b - a)

  const words = foldWords(filters.q)
  const symbolQuery = canonicalSymbol(filters.q)
  let rows: LinkedReport[] = data.reports.filter((report) => {
    if (filters.body && !report.mandates.some((m) => m.body === filters.body))
      return false
    if (
      filters.office &&
      !report.mandates.some((m) => m.offices.includes(filters.office))
    )
      return false
    if (filters.year && String(report.year) !== filters.year) return false
    if (
      filters.agenda &&
      !report.agenda.some(
        (ref) =>
          ref.doc === filters.agenda &&
          (!filters.item || itemMatches(ref.item, filters.item))
      )
    )
      return false
    if (filters.q) {
      const symbolHit =
        symbolQuery && canonicalSymbol(report.symbol).startsWith(symbolQuery)
      const text = foldWords(
        `${report.title} ${report.mandates.map((m) => m.symbol).join(' ')}`
      )
      const wordsHit = words.every((w) => text.some((t) => t.startsWith(w)))
      if (!symbolHit && !wordsHit) return false
    }
    return true
  })
  const matched = rows.length
  if (filters.series) {
    const seen = new Set<string>()
    rows = rows.filter((report) => {
      if (seen.has(report.seriesKey)) return false
      seen.add(report.seriesKey)
      return true
    })
  }
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const thisYear = new Date().getUTCFullYear()

  const hrefWith = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams()
    for (const [key, value] of Object.entries(params))
      if (typeof value === 'string' && value && key !== 'page')
        next.set(key, value)
    for (const [key, value] of Object.entries(changes))
      if (value) next.set(key, value)
      else next.delete(key)
    const query = next.toString()
    return `/secretariat/reports${query ? `?${query}` : ''}`
  }
  const chips = [
    filters.agenda && {
      label: `Agenda ${filters.agenda}${filters.item ? `, item ${filters.item}` : ''}`,
      href: hrefWith({ agenda: null, item: null }),
    },
  ].filter(Boolean) as { label: string; href: string }[]

  return (
    <>
      <SecretariatHeader
        layout={layout}
        pathname="/secretariat/reports"
        params={params}
      />
      <LookScope>
        <div className={`${questions.container} pt-2 pb-24`}>
          <p className="text-base">
            <strong className="font-semibold">{n(data.reports.length)}</strong>{' '}
            reports, linked to {n(data.mandateCount)} documents.
          </p>

          <details
            className={`${questions.note} mt-3 max-w-4xl`}
            {...src(
              'data',
              'mandates.sg_report_to_mandate_link_runs; mandates.sg_report_page_one_runs',
              'Run dates and counts read from the run tables'
            )}
          >
            <summary className="cursor-pointer font-semibold text-foreground">
              What this list covers, and what not
            </summary>
            A report is here when its entry in the UN Digital Library names a
            document of this registry (entries read up to{' '}
            {formatDate(coverage.notes.finishedAt)}:{' '}
            {n(coverage.notes.reportsRead)} reports;{' '}
            {n(coverage.notes.notesUnparsed)} catalogue notes held a citation we
            could not match)
            {coverage.pageOne && (
              <>
                , or when its first page names the resolution (
                {n(coverage.pageOne.population)} first pages read,{' '}
                {n(coverage.pageOne.linked)} with a resolution, checked on{' '}
                {formatDate(coverage.pageOne.acceptedAt)})
              </>
            )}
            . Where the title of a report names a resolution, we also link it;
            these links are marked “from the title”. Reports issued after these
            dates, reports that name no resolution, and reports not by the
            Secretary-General are missing. “Entity” is an entity that cites the
            mandate in the budget, not always the entity that wrote the report.
            Series are calculated from the titles, and only count the reports on
            this site.
          </details>

          <FilterForm
            action="/secretariat/reports"
            method="get"
            className={`${body.filters} mt-6`}
            aria-label="Filter the reports"
          >
            <label>
              Symbol or words
              <input
                name="q"
                defaultValue={filters.q}
                placeholder="A/80/94, Haiti, A/RES/79/248"
              />
            </label>
            <label>
              Asked for by
              <select name="body" defaultValue={filters.body}>
                <option value="">All bodies</option>
                {BODIES.map((code) => (
                  <option key={code} value={code}>
                    {bodyNames[code] ?? code}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Entity citing the mandate
              <select name="office" defaultValue={filters.office}>
                <option value="">All entities</option>
                {allOffices.map((code) => (
                  <option key={code} value={code}>
                    {names.get(code) ?? code} ({code})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Year
              <select name="year" defaultValue={filters.year}>
                <option value="">All years</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">Search</button>
            <label className={body.check}>
              <input
                type="checkbox"
                name="series"
                value="1"
                defaultChecked={filters.series}
              />
              Latest report of each series only
            </label>
            {filters.agenda && (
              <input type="hidden" name="agenda" value={filters.agenda} />
            )}
            {filters.item && (
              <input type="hidden" name="item" value={filters.item} />
            )}
          </FilterForm>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <p
              className="text-sm"
              role="status"
              {...src('data', 'filtered in memory')}
            >
              <strong>{n(matched)}</strong>{' '}
              {matched === 1 ? 'report' : 'reports'}
              {filters.series && `, ${n(rows.length)} series`}
            </p>
            {chips.length > 0 && (
              <div className={body.chips}>
                {chips.map((chip) => (
                  <Link
                    key={chip.label}
                    href={chip.href}
                    aria-label={`Remove filter: ${chip.label}`}
                  >
                    {chip.label} <X aria-hidden className="size-3.5" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <ol className={`${body.reportRows} mt-4`}>
            {shown.map((report) => {
              const seriesYears = data.seriesYears.get(report.seriesKey) ?? []
              const size = data.seriesSize.get(report.seriesKey) ?? 1
              return (
                <li key={report.recid} className={body.reportRow}>
                  <p className={body.reportSymbol}>
                    <a
                      href={officialDocument(report.symbol)}
                      {...src(
                        'data',
                        'digitallibrary.documents.document_symbol'
                      )}
                    >
                      {report.symbol}
                    </a>
                    <span
                      className={body.reportDate}
                      {...src(
                        'data',
                        'digitallibrary.documents.date_publication'
                      )}
                    >
                      {formatDate(report.date)}
                    </span>
                  </p>
                  <div>
                    <p
                      className={body.reportTitle}
                      {...src(
                        'data',
                        'digitallibrary.documents.title',
                        `Data transformation: subject first, kind apart (src/lib/report-title.ts). Raw: ${report.title}`
                      )}
                    >
                      {reportTitle(report.title).title}
                      {reportTitle(report.title).kind === 'Note' && (
                        <span className="text-muted-foreground"> (note)</span>
                      )}
                    </p>
                    <p
                      className={body.reportMandates}
                      {...src(
                        'data',
                        'catalogue notes ∪ page-one links; public.unified_documents'
                      )}
                    >
                      Linked to{' '}
                      {report.mandates.slice(0, 4).map((mandate, i) => (
                        <span key={mandate.symbol}>
                          {i > 0 && ', '}
                          <Link href={mandatePath(mandate.symbol)}>
                            {mandate.symbol}
                          </Link>
                          {mandate.sources.includes('title') && (
                            <span
                              className="text-muted-foreground"
                              {...src(
                                'data',
                                'src/lib/report-title.ts resolutionsInTitle',
                                'Derived: the report title names this resolution; no catalogue or first-page link'
                              )}
                            >
                              {' '}
                              (from the title)
                            </span>
                          )}
                        </span>
                      ))}
                      {report.mandates.length > 4 &&
                        ` and ${report.mandates.length - 4} more`}
                    </p>
                  </div>
                  <div className={body.reportSeries}>
                    <ReportStrip
                      years={seriesYears}
                      year={report.year}
                      from={thisYear - 11}
                      to={thisYear}
                    />
                    <span
                      {...src(
                        'data',
                        'calculated series (lib/report-series.ts)'
                      )}
                    >
                      {size > 1
                        ? `${n(size)} reports of this series on this site, ${seriesYears[0]}–${seriesYears.at(-1)}`
                        : 'No other report with this title on this site'}
                    </span>
                  </div>
                </li>
              )
            })}
          </ol>
          {!shown.length && (
            <p className="mt-6 text-muted-foreground">
              No linked report matches these filters.
            </p>
          )}
          {pages > 1 && (
            <nav aria-label="Pages" className={body.pager}>
              <span>
                Page {page} of {pages}
              </span>
              <span className="flex gap-2">
                {page > 1 && (
                  <Link href={hrefWith({ page: String(page - 1) })}>
                    Previous
                  </Link>
                )}
                {page < pages && (
                  <Link href={hrefWith({ page: String(page + 1) })}>Next</Link>
                )}
              </span>
            </nav>
          )}
        </div>
      </LookScope>
    </>
  )
}
