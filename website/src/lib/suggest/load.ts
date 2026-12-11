/**
 * Builds the autocomplete index once per server process from read-only
 * queries (no new table, index or migration), and keeps it for six hours.
 * A failed build is not kept: the route returns the error and the next
 * request tries again.
 */

import 'server-only'
import { queryMany } from '../db/query'
import { mandateMembershipSql, versionPredicateSql } from '../mandate-membership'
import { plainTitle } from '../plain-title'
import { reportTitle } from '../report-title'
import { validAgendaRow, type MirroredAgendaRow } from '../agenda-tree'
import { AGENDA_MIRROR_SQL } from '../data/agenda-items'
import { getLinkedReports } from '../data/linked-reports'
import { scAgendaSnapshots } from '../sc-agenda-snapshot'
import { scHeadingDisplayTitle } from '../sc-agenda'
import hrcSnapshot from '../data/hrc-agenda-snapshot.json' with { type: 'json' }
import { normalizeAgendaItem } from '#lib/agenda-scope-client'
import {
  buildSuggestIndex,
  type SuggestDocument,
  type SuggestEntry,
  type SuggestIndex,
} from '#lib/suggest/search-index'
import { BIG_FOUR_BODIES, bodyHref, subjectLabel } from '#lib/suggest/links'

const plural = (count: number, word: string) =>
  `${count.toLocaleString('en')} ${word}${count === 1 ? '' : 's'}`

async function build(): Promise<SuggestIndex> {
  const started = Date.now()
  const [documents, organs, offices, subjects, mirror, reports] =
    await Promise.all([
      queryMany<{
        symbol: string
        title: string | null
        description: string | null
        body: string | null
        year: number | null
        cited: boolean
      }>(
        `/* trace:suggest.documents */
        WITH cited AS MATERIALIZED (
          SELECT DISTINCT c.ppb_full_document_symbol AS sym
          FROM ppb2026.source_document_citations c
          WHERE ${versionPredicateSql('c', 'NULL::text')}
        )
        SELECT d.ppb_full_document_symbol AS symbol, d.display_title AS title,
               d.ppb_description AS description, NULLIF(d.ppb_body, '') AS body,
               d.ppb_year AS year,
               d.ppb_full_document_symbol IN (SELECT sym FROM cited) AS cited
        FROM public.unified_documents d
        WHERE ${mandateMembershipSql('d')}`
      ),
      queryMany<{ short: string; long: string; documents: string }>(
        `/* trace:suggest.bodies */
        SELECT o.short, o.long, COUNT(d.ppb_full_document_symbol)::text AS documents
        FROM ppb2026.organs o
        LEFT JOIN public.unified_documents d
          ON d.ppb_body = o.short AND ${mandateMembershipSql('d')}
        GROUP BY o.short, o.long, o.sort_order
        ORDER BY o.sort_order`
      ),
      queryMany<{ entity: string; name: string | null; documents: string }>(
        `/* trace:suggest.offices */
        SELECT c.entity, s.entity_long AS name,
               COUNT(DISTINCT c.ppb_full_document_symbol)::text AS documents
        FROM ppb2026.source_document_citations c
        LEFT JOIN systemchart.entities s ON s.entity = c.entity
        WHERE c.entity <> '' AND ${versionPredicateSql('c', 'NULL::text')}
        GROUP BY c.entity, s.entity_long`
      ),
      queryMany<{ subject: string; documents: string }>(
        `/* trace:suggest.subjects */
        SELECT TRIM(s) AS subject, COUNT(*)::text AS documents
        FROM public.unified_documents d
        CROSS JOIN LATERAL UNNEST(d.subjects) s
        WHERE TRIM(s) <> '' AND ${mandateMembershipSql('d')}
        GROUP BY TRIM(s)`
      ),
      queryMany<MirroredAgendaRow>(AGENDA_MIRROR_SQL),
      getLinkedReports(),
    ])

  const bodyNames = Object.fromEntries(organs.map((o) => [o.short, o.long]))
  const entries: SuggestEntry[] = []

  for (const organ of organs) {
    const count = Number(organ.documents)
    entries.push({
      kind: 'body',
      label: organ.long,
      sub: `${organ.short} · ${plural(count, 'document')}${BIG_FOUR_BODIES.includes(organ.short) ? ' · agenda and mandates' : ''}`,
      href: bodyHref(organ.short),
      codes: [organ.short],
      keys: organ.short,
      weight: count,
    })
  }

  for (const office of offices) {
    const count = Number(office.documents)
    entries.push({
      kind: 'office',
      label: office.name ?? office.entity,
      sub: `${office.entity} · cites ${plural(count, 'mandate')} in the budget`,
      // The shared programme page; it keeps the prototype version.
      href: `/programme?${new URLSearchParams({ entity: office.entity })}`,
      codes: [office.entity],
      keys: office.entity,
      weight: count,
    })
  }

  for (const subject of subjects) {
    const count = Number(subject.documents)
    entries.push({
      kind: 'subject',
      label: subjectLabel(subject.subject),
      sub: `Subject · ${plural(count, 'document')}`,
      href: `/secretariat?${new URLSearchParams({ view: 'current', subject: subject.subject })}`,
      weight: count,
    })
  }

  // Agenda items: one entry per body and title, at its latest session.
  const agenda = new Map<string, SuggestEntry>()
  const addAgenda = (
    key: string,
    entry: SuggestEntry,
    order: number,
    orders: Map<string, number>
  ) => {
    if ((orders.get(key) ?? -Infinity) >= order) return
    orders.set(key, order)
    agenda.set(key, entry)
  }
  const orders = new Map<string, number>()
  for (const row of mirror) {
    if (!validAgendaRow(row) || !row.title || !row.agenda_item) continue
    const token = normalizeAgendaItem(row.agenda_item)
    if (!token) continue
    const body = row.igov_body
    const session = row.igov_session
    const label = row.title.trim().replace(/\.$/, '')
    addAgenda(
      `${body}|${label.toLowerCase()}`,
      {
        kind: 'agenda',
        label,
        sub: `${bodyNames[body] ?? body} · item ${row.agenda_item.trim()}, ${body === 'GA' ? `session ${session}` : session}`,
        href: `/bodies/${body}?session=${session}#item-${token}`,
        weight: Number(session) > 1000 ? Number(session) - 1945 : Number(session),
      },
      Number(session),
      orders
    )
  }
  const hrcLatest = [...hrcSnapshot.sessions]
    .map((source) => source.session)
    .sort((a, b) => Number(b) - Number(a))[0]
  for (const item of hrcSnapshot.items)
    agenda.set(`HRC|${item.item}`, {
      kind: 'agenda',
      label: item.title,
      sub: `Human Rights Council · item ${item.item}`,
      href: `/bodies/HRC?session=${hrcLatest}#item-${item.item}`,
      weight: 50,
    })
  const scYear = [...scAgendaSnapshots]
    .filter((snapshot) => snapshot.coverage !== 'partial')
    .sort((a, b) => Number(b.year) - Number(a.year))[0]
  if (scYear)
    for (const heading of scYear.headings)
      agenda.set(`SC|${heading.id}`, {
        kind: 'agenda',
        label: scHeadingDisplayTitle(heading.title),
        sub: `Security Council · agenda ${scYear.year}`,
        href: `/bodies/SC?session=${scYear.year}#item-${encodeURIComponent(heading.id)}`,
        weight: heading.meetings.length,
      })
  entries.push(...agenda.values())

  for (const report of reports.reports)
    entries.push({
      kind: 'report',
      label: reportTitle(report.title).title,
      sub: [report.symbol, report.year].filter(Boolean).join(' · '),
      href: `/secretariat/reports?${new URLSearchParams({ q: report.symbol })}`,
      codes: [report.symbol],
      keys: report.symbol,
      weight: report.year ?? 0,
    })

  const index = buildSuggestIndex({
    documents: documents.map(
      (row): SuggestDocument => ({
        symbol: row.symbol,
        // The one title normaliser of the round-8 pages.
        title: plainTitle(row.title || row.description, row.symbol),
        body: row.body,
        year: row.year,
        cited: row.cited,
      })
    ),
    entries,
    bodyNames,
  })
  console.warn(
    `Suggest index: ${index.docs.length} documents, ${entries.length} other entries in ${Date.now() - started} ms`
  )
  return index
}

const TTL_MS = 6 * 60 * 60 * 1000
/** The cached index survives hot reload; a change to its shape bumps this. */
const KEY = '__suggestIndexV4'
const store = globalThis as unknown as Record<
  string,
  { promise: Promise<SuggestIndex>; at: number } | undefined
>

export function getSuggestIndex(): Promise<SuggestIndex> {
  const current = store[KEY]
  if (current && Date.now() - current.at < TTL_MS) return current.promise
  const promise = build()
  store[KEY] = { promise, at: Date.now() }
  promise.catch(() => {
    if (store[KEY]?.promise === promise) store[KEY] = undefined
  })
  return promise
}
