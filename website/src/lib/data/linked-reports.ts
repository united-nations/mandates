/**
 * Reports of the Secretary-General linked to the mandates of the registry,
 * as one in-memory list for the Reports view, the body pages and the
 * autocomplete (read-only).
 *
 * The links are the union the mandate pages show (MANDATED_SG_REPORTS_SOURCE
 * 'union'): the catalogue notes of the Digital Library
 * (mandates.sg_report_to_mandate_links, same sense allowlist and duplicate
 * exclusion as sg-report-links.ts) and the accepted run of the page-one
 * extractor (mandates.sg_report_page_one_links, same citation roles as
 * sg-report-page-one-links.ts). Only links to a registry page are kept.
 *
 * Never reads the sg_reports_survey schema (survey answers, confirmations,
 * internal entity lists): those are not public.
 */

import 'server-only'
import { queryMany } from '../db/query'
import { versionPredicateSql } from '../mandate-membership'
import { normalizeAgendaItem } from '#lib/agenda-scope-client'
import { reportBody, reportSeriesKey } from '#lib/report-series'

/** Same lists as sg-report-links.ts and sg-report-page-one-links.ts. */
const DISPLAY_ELIGIBLE_SENSES = [
  'direct_request',
  'founding_renewal',
  'additional_joint',
  'activities_carried_out',
]
const DISPLAY_EXCLUDED_REPORT_RECIDS = [494738, 3945711, 3968269, 4096508]
const PAGE_ONE_DISPLAYED_CITATION_ROLES = [
  'mandating',
  'mandating_founding',
  'mandating_most_recent',
]

export type LinkedMandate = {
  symbol: string
  body: string | null
  year: number | null
  title: string
  /** Offices that cite this mandate in the default budget version. */
  offices: string[]
  /** Which source links the report to it. */
  sources: ('notes' | 'page_one')[]
}

export type LinkedReport = {
  recid: number
  symbol: string
  title: string
  /** ISO date of publication (Digital Library), or null. */
  date: string | null
  year: number | null
  /** Body the report is addressed to, from its symbol (A/HRC -> HRC). */
  body: 'GA' | 'SC' | 'ECOSOC' | 'HRC' | 'Other'
  /** Agenda references of the catalogue record: agenda document and item. */
  agenda: { doc: string; item: string }[]
  mandates: LinkedMandate[]
  /** Reports with the same title pattern and symbol family. */
  seriesKey: string
}

export type LinkedReports = {
  reports: LinkedReport[]
  /** seriesKey -> publication years, ascending, distinct. */
  seriesYears: Map<string, number[]>
  /** seriesKey -> number of reports. */
  seriesSize: Map<string, number>
  mandateCount: number
  loadedAt: number
}

interface Row {
  recid: number
  document_symbol: string
  title: string | null
  date: string | null
  agenda_items: { doc?: string | null; item?: string | null }[] | null
  mandates: {
    s: string
    b: string | null
    y: number | null
    t: string | null
    e: string[] | null
    src: ('notes' | 'page_one')[]
  }[]
}

const SQL = `/* trace:redesign.linked-reports */
WITH run AS (
  SELECT a.run_id FROM mandates.sg_report_page_one_run_acceptances a
  ORDER BY a.accepted_at DESC, a.acceptance_id DESC LIMIT 1
),
links AS (
  SELECT l.report_recid, c AS symbol, 'notes' AS src
  FROM mandates.sg_report_to_mandate_links l
  CROSS JOIN LATERAL unnest(l.resolution_display_candidates) c
  WHERE l.citation_sense = ANY ($1) AND l.report_recid <> ALL ($2)
  UNION ALL
  SELECT l.report_recid, c, 'page_one'
  FROM mandates.sg_report_page_one_links l
  JOIN run ON run.run_id = l.run_id
  JOIN mandates.sg_report_page_one_outcomes o
    ON o.run_id = l.run_id AND o.report_recid = l.report_recid
  CROSS JOIN LATERAL unnest(l.cited_display_candidates) c
  WHERE l.citation_role = ANY ($3) AND cardinality(o.report_symbols) > 0
),
cites AS (
  SELECT c.ppb_full_document_symbol AS sym,
         array_agg(DISTINCT c.entity ORDER BY c.entity) FILTER (WHERE c.entity <> '') AS entities
  FROM ppb2026.source_document_citations c
  WHERE ${versionPredicateSql('c', 'NULL::text')}
  GROUP BY 1
),
per AS (
  SELECT l.report_recid, l.symbol, array_agg(DISTINCT l.src ORDER BY l.src) AS srcs
  FROM links l
  JOIN public.unified_documents u ON u.ppb_full_document_symbol = l.symbol
  GROUP BY 1, 2
)
SELECT d.recid, d.document_symbol, d.title, d.date_publication::text AS date,
       d.agenda_items,
       jsonb_agg(jsonb_build_object('s', p.symbol, 'b', u.ppb_body, 'y', u.ppb_year,
         't', u.display_title, 'e', c.entities, 'src', p.srcs)
         ORDER BY u.ppb_year DESC NULLS LAST, p.symbol) AS mandates
FROM per p
JOIN digitallibrary.documents d ON d.recid = p.report_recid
JOIN public.unified_documents u ON u.ppb_full_document_symbol = p.symbol
LEFT JOIN cites c ON c.sym = p.symbol
WHERE d.document_symbol IS NOT NULL AND d.document_symbol <> ''
GROUP BY d.recid, d.document_symbol, d.title, d.date_publication, d.agenda_items`

/** Normalised agenda document symbol ("A/80/251"), as agenda-scope.ts. */
const agendaDoc = (value: string) =>
  value.normalize('NFKC').replace(/\s/g, '').toUpperCase()

async function load(): Promise<LinkedReports> {
  const rows = await queryMany<Row>(SQL, [
    DISPLAY_ELIGIBLE_SENSES,
    DISPLAY_EXCLUDED_REPORT_RECIDS,
    PAGE_ONE_DISPLAYED_CITATION_ROLES,
  ])
  if (!rows.length) throw new Error('Linked SG reports: the query returned no rows')
  const reports: LinkedReport[] = rows.map((row) => {
    const year = row.date ? Number(row.date.slice(0, 4)) : null
    const title = (row.title ?? row.document_symbol).trim()
    return {
      recid: row.recid,
      symbol: row.document_symbol,
      title,
      date: row.date,
      year,
      body: reportBody(row.document_symbol),
      agenda: (row.agenda_items ?? []).flatMap((reference) => {
        const item = normalizeAgendaItem(reference.item ?? '')
        return reference.doc && item
          ? [{ doc: agendaDoc(reference.doc), item }]
          : []
      }),
      mandates: row.mandates.map((mandate) => ({
        symbol: mandate.s,
        body: mandate.b,
        year: mandate.y,
        title: mandate.t ?? mandate.s,
        offices: mandate.e ?? [],
        sources: mandate.src,
      })),
      seriesKey: reportSeriesKey(row.document_symbol, title),
    }
  })
  reports.sort(
    (a, b) =>
      (b.date ?? '').localeCompare(a.date ?? '') ||
      a.symbol.localeCompare(b.symbol)
  )
  const seriesYears = new Map<string, number[]>()
  const seriesSize = new Map<string, number>()
  for (const report of reports) {
    seriesSize.set(report.seriesKey, (seriesSize.get(report.seriesKey) ?? 0) + 1)
    if (report.year === null) continue
    const years = seriesYears.get(report.seriesKey) ?? []
    if (!years.includes(report.year)) years.push(report.year)
    seriesYears.set(report.seriesKey, years)
  }
  for (const years of seriesYears.values()) years.sort((a, b) => a - b)
  const mandates = new Set(
    reports.flatMap((report) => report.mandates.map((m) => m.symbol))
  )
  return {
    reports,
    seriesYears,
    seriesSize,
    mandateCount: mandates.size,
    loadedAt: Date.now(),
  }
}

/** Kept in memory (3-4 MB of rows: too large for the data cache) and
 * reloaded after six hours; survives hot reload. A failed load is not kept,
 * so the error reaches the page and the next request tries again. */
const TTL_MS = 6 * 60 * 60 * 1000
const store = globalThis as unknown as {
  __linkedReports?: { promise: Promise<LinkedReports>; at: number }
}

export function getLinkedReports(): Promise<LinkedReports> {
  const current = store.__linkedReports
  if (current && Date.now() - current.at < TTL_MS) return current.promise
  const promise = load()
  store.__linkedReports = { promise, at: Date.now() }
  promise.catch(() => {
    if (store.__linkedReports?.promise === promise)
      store.__linkedReports = undefined
  })
  return promise
}

export type ReportCoverage = {
  notes: { finishedAt: string; reportsRead: number; notesUnparsed: number }
  pageOne: {
    acceptedAt: string
    population: number
    linked: number
  } | null
}

/** When and on what the two link sources ran (their run tables). */
export async function getReportCoverage(): Promise<ReportCoverage> {
  const [notes] = await queryMany<{
    finished_at: string
    reports_parsed: number
    notes_unparsed: number
  }>(
    `/* trace:redesign.report-coverage.notes */
    SELECT finished_at::text, reports_parsed, notes_unparsed
    FROM mandates.sg_report_to_mandate_link_runs
    ORDER BY finished_at DESC LIMIT 1`
  )
  if (!notes) throw new Error('SG report links: no catalogue-notes run')
  const [pageOne] = await queryMany<{
    accepted_at: string
    population: string
    linked: string
  }>(
    `/* trace:redesign.report-coverage.page-one */
    SELECT a.accepted_at::text,
           COUNT(o.report_recid)::text AS population,
           COUNT(o.report_recid) FILTER (WHERE o.outcome = 'linked')::text AS linked
    FROM (SELECT * FROM mandates.sg_report_page_one_run_acceptances
          ORDER BY accepted_at DESC, acceptance_id DESC LIMIT 1) a
    JOIN mandates.sg_report_page_one_outcomes o ON o.run_id = a.run_id
    GROUP BY a.accepted_at`
  )
  return {
    notes: {
      finishedAt: notes.finished_at,
      reportsRead: notes.reports_parsed,
      notesUnparsed: notes.notes_unparsed,
    },
    pageOne: pageOne
      ? {
          acceptedAt: pageOne.accepted_at,
          population: Number(pageOne.population),
          linked: Number(pageOne.linked),
        }
      : null,
  }
}
