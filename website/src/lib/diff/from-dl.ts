/**
 * Digital Library paragraphs (digitallibrary.document_paragraphs) → diff
 * input, plus the paragraph anchors the reader and the comparison share
 * (#pp-3, #op-5, #op-6-a). Pure; the query is in source.ts.
 */

import type { DiffParagraph, ParagraphKind } from '#lib/diff/core/types'

/** The columns read from digitallibrary.document_paragraphs. */
export interface DlParagraphRow {
  position: number
  type: string
  subtype: string | null
  section: string | null
  annex_index: number | null
  paragraph_type: string | null
  level: number | null
  prefix: string | null
  text: string
  lead_verb?: string | null
  assignee_class?: string | null
}

/** A paragraph with its anchor and its short display label. */
export interface AnchoredParagraph extends DiffParagraph {
  /** Anchor id, unique in the document: "pp-3", "op-5", "op-6-a". */
  id: string
  /** Short label: "PP 3", "OP 5", "OP 6 (a)", "Annex ¶ 4", "Title". */
  label: string
  /** The source type (paragraph, heading, title, opening, table). */
  type: string
  position: number
  leadVerb: string | null
  assigneeClass: string | null
}

/** Types that carry content. Mastheads, signatures, vote records and
 * footnotes are left out of the comparison. */
const CONTENT_TYPES = new Set(['paragraph', 'heading', 'title', 'opening', 'table'])

const cleanPrefix = (prefix: string | null) =>
  (prefix ?? '').trim().replace(/^\(|\)$/g, '').replace(/\.$/, '').toLowerCase()

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

export function annexLabel(index: number | null, total: number) {
  if (index === null) return null
  return total > 1 ? `Annex ${ROMAN[index] ?? index}` : 'Annex'
}

/**
 * Maps rows (in position order) to anchored diff paragraphs. Numbering:
 * preambular paragraphs are counted (they carry no printed number),
 * operative paragraphs use their printed prefix, sub-paragraphs nest under
 * the last paragraph of the level above.
 */
export function fromDigitalLibrary(rows: DlParagraphRow[]): AnchoredParagraph[] {
  const annexes = new Set(rows.map((r) => r.annex_index).filter((x) => x !== null))
  const out: AnchoredParagraph[] = []
  const used = new Set<string>()
  const unique = (id: string) => {
    let candidate = id
    for (let k = 2; used.has(candidate); k++) candidate = `${id}-${k}`
    used.add(candidate)
    return candidate
  }
  let pp = 0
  let headings = 0
  const annexCount = new Map<number, number>()
  // Path of numbers per level for the current operative / annex paragraph.
  let path: string[] = []
  let ppPath: string[] = []

  for (const row of rows) {
    if (!CONTENT_TYPES.has(row.type)) continue
    const text = row.text?.trim()
    if (!text) continue
    const group = annexLabel(row.annex_index, annexes.size)
    const level = Math.max(1, row.level ?? 1)
    const prefix = cleanPrefix(row.prefix)
    let kind: ParagraphKind = 'other'
    let id: string
    let label: string

    if (row.type === 'title') {
      id = 'title'
      label = 'Title'
    } else if (row.type === 'opening') {
      id = 'opening'
      label = 'Opening'
    } else if (row.type === 'heading') {
      headings++
      id = `h-${headings}`
      label = 'Heading'
    } else if (row.annex_index !== null) {
      const k = (annexCount.get(row.annex_index) ?? 0) + 1
      annexCount.set(row.annex_index, k)
      kind = row.paragraph_type === 'operative' || row.paragraph_type === 'preambular' ? row.paragraph_type : 'other'
      const base = `annex${annexes.size > 1 ? row.annex_index : ''}`
      if (prefix) {
        path = [...path.slice(0, level - 1), prefix]
        id = `${base}-${path.join('-')}`
        label = `${group} ${path[0]}${path.slice(1).map((p) => ` (${p})`).join('')}`
      } else {
        id = `${base}-p${k}`
        label = `${group} ¶ ${k}`
      }
    } else if (row.paragraph_type === 'preambular') {
      kind = 'preambular'
      if (level <= 1) {
        pp++
        ppPath = [String(pp)]
      } else {
        ppPath = [...ppPath.slice(0, level - 1), prefix || String(level)]
      }
      id = `pp-${ppPath.join('-')}`
      label = `PP ${ppPath[0]}${ppPath.slice(1).map((p) => ` (${p})`).join('')}`
    } else if (row.paragraph_type === 'operative') {
      kind = 'operative'
      const part = prefix || `u${row.position}`
      path = [...path.slice(0, level - 1), part]
      id = `op-${path.join('-')}`
      label = `OP ${path[0]}${path.slice(1).map((p) => ` (${p})`).join('')}`
    } else {
      id = `p-${row.position}`
      label = '¶'
    }

    out.push({
      id: unique(id),
      label,
      kind,
      number: row.prefix?.trim() || null,
      text,
      level,
      group,
      type: row.type,
      position: row.position,
      leadVerb: row.lead_verb ?? null,
      assigneeClass: row.assignee_class ?? null,
    })
  }
  return out
}
