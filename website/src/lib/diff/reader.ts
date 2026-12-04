/**
 * Data for the resolution reader (/mandate/…, "Reader" version): the text
 * with anchors, the diff against the previous version, the cited symbols
 * that exist, and the reports that state which paragraph asked for them.
 * Read-only.
 */
import 'server-only'

import { cache } from 'react'
import { queryMany } from '@/lib/db/query'
import type { ChangeClass, DiffSummary } from '#lib/diff/core/types'
import { findCitations } from '#lib/diff/citations'
import {
  compareDocuments,
  getNeighbours,
  loadDocument,
  type LoadedDocument,
  type SeriesNeighbours,
} from '#lib/diff/source'

export interface ReaderReport {
  recid: number
  symbols: string[]
  title: string | null
  date: string | null
  /** The pinpoint as the report states it ("paragraph 13"). */
  pinpoint: string
}

export interface ReaderData {
  doc: LoadedDocument
  neighbours: SeriesNeighbours
  /** Against the previous version; null when there is none for certain. */
  compare: {
    previous: string
    summary: DiffSummary
    /** Change class per paragraph anchor of this document. */
    classes: Record<string, ChangeClass>
    /** The older anchor label per paragraph, when it moved, was renumbered
     * or was split off a longer older paragraph. */
    was: Record<string, string>
  } | null
  /** Cited symbols that exist in the Digital Library: normalised → printed. */
  cited: Record<string, string>
  /** Reports that name a paragraph of this document on their first page. */
  reports: Record<string, ReaderReport[]>
}

/** "paragraph 13", "paragraphs 3 and 4", "paragraphs 5 to 7" → [13] … */
export function pinpointNumbers(text: string): number[] {
  const out: number[] = []
  for (const m of text.matchAll(/(\d+)\s*(?:to|-|–)\s*(\d+)|(\d+)/g)) {
    if (m[3]) out.push(Number(m[3]))
    else for (let k = Number(m[1]); k <= Number(m[2]) && k - Number(m[1]) < 50; k++) out.push(k)
  }
  return out
}

async function existingSymbols(normalized: string[]): Promise<Record<string, string>> {
  if (!normalized.length) return {}
  const rows = await queryMany<{ symbol_normalized: string; document_symbol: string }>(
    `/* trace:reader.cited-symbols */
     SELECT DISTINCT ON (symbol_normalized) symbol_normalized, document_symbol
     FROM digitallibrary.documents
     WHERE symbol_normalized = ANY($1::text[])
     ORDER BY symbol_normalized, recid DESC`,
    [normalized]
  )
  return Object.fromEntries(rows.map((r) => [r.symbol_normalized, r.document_symbol]))
}

async function pinpointedReports(doc: LoadedDocument): Promise<Record<string, ReaderReport[]>> {
  const rows = await queryMany<{
    report_recid: number
    report_symbols: string[]
    title: string | null
    date: string | null
    target_part_text: string
  }>(
    `/* trace:reader.report-pinpoints */
     WITH run AS (
       SELECT run_id FROM mandates.sg_report_page_one_run_acceptances
       ORDER BY accepted_at DESC, acceptance_id DESC LIMIT 1
     )
     SELECT DISTINCT l.report_recid, o.report_symbols, d.title,
            d.date_publication::text AS date, l.target_part_text
     FROM mandates.sg_report_page_one_links l
     JOIN run ON run.run_id = l.run_id
     JOIN mandates.sg_report_page_one_outcomes o
       ON o.run_id = l.run_id AND o.report_recid = l.report_recid
     LEFT JOIN digitallibrary.documents d ON d.recid = l.report_recid
     WHERE l.cited_canonical = $1
       AND l.citation_role IN ('mandating', 'mandating_founding', 'mandating_most_recent')
       AND l.target_part_kind IN ('paragraph', 'paragraphs')
       AND cardinality(o.report_symbols) > 0
     ORDER BY date DESC NULLS LAST`,
    [doc.normalized]
  )
  const out: Record<string, ReaderReport[]> = {}
  const anchors = new Set(doc.paragraphs.map((p) => p.id))
  for (const row of rows) {
    for (const n of pinpointNumbers(row.target_part_text)) {
      const id = `op-${n}`
      if (!anchors.has(id)) continue
      const list = (out[id] ??= [])
      if (list.some((r) => r.recid === row.report_recid)) continue
      list.push({
        recid: row.report_recid,
        symbols: row.report_symbols,
        title: row.title,
        date: row.date,
        pinpoint: row.target_part_text,
      })
    }
  }
  return out
}

export const getReaderData = cache(async (symbol: string): Promise<ReaderData | null> => {
  const doc = await loadDocument(symbol)
  if (!doc || !doc.paragraphs.length) return null
  const neighbours = await getNeighbours(doc)

  const wanted = new Set<string>()
  for (const text of [...doc.paragraphs.map((p) => p.text), ...doc.notes]) {
    for (const c of findCitations(text, doc.symbol)) wanted.add(c.normalized)
  }

  const [previous, cited, reports] = await Promise.all([
    neighbours.previous ? loadDocument(neighbours.previous) : null,
    existingSymbols([...wanted]),
    pinpointedReports(doc),
  ])

  let compare: ReaderData['compare'] = null
  if (previous && previous.paragraphs.length) {
    const c = compareDocuments(previous, doc)
    const classes: Record<string, ChangeClass> = {}
    const was: Record<string, string> = {}
    for (const row of c.result.rows) {
      if (row.b === null) continue
      const id = c.labelsB[row.b].id
      classes[id] = row.cls
      if (row.a !== null && (row.renumbered || row.cls === 'moved')) was[id] = c.labelsA[row.a].label
      if (row.cls === 'split' && row.splitFrom !== null) was[id] = c.labelsA[row.splitFrom].label
    }
    compare = { previous: previous.symbol, summary: c.result.summary, classes, was }
  }
  return { doc, neighbours, compare, cited, reports }
})
