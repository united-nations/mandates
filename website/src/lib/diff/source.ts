/**
 * Server side of the comparison and the reader: one document from the
 * Digital Library (metadata + parsed English paragraphs), its previous
 * version, and the diff of a pair. Read-only queries.
 */
import 'server-only'

import { cache } from 'react'
import { queryMany, queryOne } from '@/lib/db/query'
import { getDocumentTextMetrics } from '@/lib/data/text-metrics'
import { diffParagraphs, type DiffResult } from '#lib/diff/core/index'
import {
  fromDigitalLibrary,
  type AnchoredParagraph,
  type DlParagraphRow,
} from '#lib/diff/from-dl'

export interface LoadedDocument {
  /** The symbol as the Digital Library prints it ("S/RES/2771 (2025)"). */
  symbol: string
  normalized: string
  recid: number
  title: string
  /** ISO date of publication in the Digital Library (not the adoption). */
  published: string | null
  /** Adoption date as printed in the document ("7 July 2025"), or null. */
  adopted: string | null
  /** The sentence the adoption date was taken from. */
  adoptedSource: string | null
  body: string | null
  /** documents.vote_summary, e.g. "Adopted 32-0-15, 31st meeting". */
  vote: string | null
  paragraphs: AnchoredParagraph[]
  /** Footnotes in document order (not compared). */
  notes: string[]
}

/** Upper case, no whitespace: the app-wide join key. */
export const normalizeSymbol = (symbol: string) =>
  symbol.replace(/\s+/g, '').toUpperCase()

/** Candidate normalised symbols for what a person typed. */
export function symbolCandidates(input: string): string[] {
  const s = normalizeSymbol(input.trim())
  if (!s) return []
  const out = [s]
  if (/^\d+\/\d+[A-Z]?$/.test(s)) out.push(`A/RES/${s}`)
  if (/^(RES)?\d+\/\d+$/.test(s)) out.push(`A/RES/${s.replace(/^RES/, '')}`)
  return [...new Set(out)]
}

interface DocumentRow {
  recid: number
  document_symbol: string
  symbol_normalized: string
  title: string | null
  display_title: string | null
  date_publication: string | null
  un_body: string | null
  vote_summary: string | null
}

const ADOPTED = /adopted by the .+? on (\d{1,2} [A-Z][a-z]+ \d{4})/i

const MAX_DOCS = 200
const TTL_MS = 60 * 60 * 1000
const docCache = new Map<string, { at: number; doc: Promise<LoadedDocument | null> }>()

async function readDocument(normalized: string): Promise<LoadedDocument | null> {
  let row = await queryOne<DocumentRow>(
    `/* trace:compare.document */
     SELECT recid, document_symbol, symbol_normalized, title, display_title,
            date_publication::text AS date_publication, un_body, vote_summary
     FROM digitallibrary.documents
     WHERE symbol_normalized = $1
     ORDER BY recid DESC
     LIMIT 1`,
    [normalized]
  )
  // "S/RES/2771" without the year.
  if (!row && /^S\/RES\/\d+$/.test(normalized)) {
    row = await queryOne<DocumentRow>(
      `SELECT recid, document_symbol, symbol_normalized, title, display_title,
              date_publication::text AS date_publication, un_body, vote_summary
       FROM digitallibrary.documents
       WHERE symbol_normalized LIKE $1 || '(%'
       ORDER BY recid DESC LIMIT 1`,
      [normalized]
    )
  }
  if (!row) return null
  const rows = await queryMany<DlParagraphRow>(
    `/* trace:compare.paragraphs */
     SELECT dp.position, dp.type, dp.subtype, dp.section, dp.annex_index,
            dp.paragraph_type, dp.level, dp.prefix, dp.text, dp.lead_verb,
            dp.assignee_class
     FROM digitallibrary.document_paragraphs dp
     JOIN digitallibrary.document_files files
       ON files.symbol_normalized = dp.symbol_normalized
      AND files.lang = dp.lang AND files.status = 'parsed'
     WHERE dp.symbol_normalized = $1 AND dp.lang = 'en'
     ORDER BY dp.position`,
    [row.symbol_normalized]
  )
  const adoptedLine =
    rows.find((r) => r.type === 'frontmatter' && ADOPTED.test(r.text))?.text ?? null
  return {
    symbol: row.document_symbol,
    normalized: row.symbol_normalized,
    recid: row.recid,
    title: row.display_title || row.title || row.document_symbol,
    published: row.date_publication,
    adopted: adoptedLine?.match(ADOPTED)?.[1] ?? null,
    adoptedSource: adoptedLine,
    body: row.un_body,
    vote: row.vote_summary,
    paragraphs: fromDigitalLibrary(rows),
    notes: rows.filter((r) => r.type === 'footnote' && r.text?.trim()).map((r) => r.text.trim()),
  }
}

/** One document, cached in memory for an hour (texts change only on a
 * reparse). Null when the Digital Library has no such symbol. */
export const loadDocument = cache(async (input: string): Promise<LoadedDocument | null> => {
  for (const normalized of symbolCandidates(input)) {
    const hit = docCache.get(normalized)
    let doc: Promise<LoadedDocument | null>
    if (hit && Date.now() - hit.at < TTL_MS) doc = hit.doc
    else {
      doc = readDocument(normalized)
      docCache.set(normalized, { at: Date.now(), doc })
      doc.catch(() => docCache.delete(normalized))
      if (docCache.size > MAX_DOCS) docCache.delete(docCache.keys().next().value!)
    }
    const loaded = await doc
    if (loaded) return loaded
  }
  return null
})

export interface SeriesNeighbours {
  /** The previous version when the series order is certain (text metrics). */
  previous: string | null
  /** Why there is no previous version, when there is none. */
  reason: string | null
  /** The similarity the data pipeline stored (token-levenshtein-v1). */
  pipelineSimilarity: number | null
  /** The newer version that supersedes this one (resolution_series). */
  next: string | null
  /** Other members of the series, newest first. */
  members: { symbol: string; year: number | null }[]
}

/** The previous and next versions of a document (digitallibrary.resolution_series). */
export const getNeighbours = cache(async (doc: { recid: number }): Promise<SeriesNeighbours> => {
  const me = await queryOne<{ document_symbol: string; superseded_by: string | null; series_key: string; un_body: string; doc_type: string }>(
    `/* trace:compare.series */
     SELECT document_symbol, superseded_by, series_key, un_body, doc_type
     FROM digitallibrary.resolution_series WHERE recid = $1 LIMIT 1`,
    [doc.recid]
  )
  if (!me) return { previous: null, reason: 'not_in_series', pipelineSimilarity: null, next: null, members: [] }
  const [metrics, members] = await Promise.all([
    getDocumentTextMetrics([me.document_symbol]),
    queryMany<{ document_symbol: string; year: number | null }>(
      `SELECT rs.document_symbol, rs.year
       FROM digitallibrary.resolution_series rs
       LEFT JOIN digitallibrary.documents d ON d.recid = rs.recid
       WHERE rs.series_key = $1 AND rs.un_body = $2 AND rs.doc_type = $3
       ORDER BY d.date_publication DESC NULLS LAST, rs.document_symbol DESC
       LIMIT 40`,
      [me.series_key, me.un_body, me.doc_type]
    ),
  ])
  const m = metrics.get(me.document_symbol)
  return {
    previous: m?.previous_document_symbol ?? null,
    reason: m?.previous_document_symbol ? null : (m?.comparison_unavailable_reason ?? 'not_in_series'),
    pipelineSimilarity: m?.similarity_to_previous ?? null,
    next: me.superseded_by,
    members: members
      .filter((r) => r.document_symbol !== me.document_symbol)
      .map((r) => ({ symbol: r.document_symbol, year: r.year })),
  }
})

export interface Comparison {
  a: DocumentMeta
  b: DocumentMeta
  /** Anchors and labels per prepared paragraph, aligned with result.a / result.b. */
  labelsA: { id: string; label: string }[]
  labelsB: { id: string; label: string }[]
  result: DiffResult
  ms: number
}

export type DocumentMeta = Omit<LoadedDocument, 'paragraphs' | 'notes'>

const meta = (doc: LoadedDocument): DocumentMeta => ({
  symbol: doc.symbol,
  normalized: doc.normalized,
  recid: doc.recid,
  title: doc.title,
  published: doc.published,
  adopted: doc.adopted,
  adoptedSource: doc.adoptedSource,
  body: doc.body,
  vote: doc.vote,
})

/** The diff of two loaded documents, with the labels the views print. */
export function compareDocuments(a: LoadedDocument, b: LoadedDocument): Comparison {
  const t = performance.now()
  const result = diffParagraphs(a.paragraphs, b.paragraphs)
  const ms = performance.now() - t
  const byId = (list: AnchoredParagraph[]) => new Map(list.map((p) => [p.id, p]))
  const ia = byId(a.paragraphs)
  const ib = byId(b.paragraphs)
  return {
    a: meta(a),
    b: meta(b),
    labelsA: result.a.map((p) => ({ id: p.id, label: ia.get(p.id)?.label ?? '' })),
    labelsB: result.b.map((p) => ({ id: p.id, label: ib.get(p.id)?.label ?? '' })),
    result,
    ms,
  }
}
