/**
 * Paragraph diff for resolutions and decisions.
 *
 *   const result = diffParagraphs(older, newer)
 *
 * Input: ordered paragraphs { id, kind, number, text, level, group }.
 * Output: rows in reading order of the newer version (removed paragraphs at
 * their old place, before the additions of the same gap), each with a class
 * (unchanged | reworded | added | removed | moved), a word-level highlight
 * and summary numbers. Pure TypeScript, no dependencies, deterministic.
 */

import { align, DEFAULTS } from '#lib/diff/core/align'
import { highlightWords } from '#lib/diff/core/highlight'
import { normalizeText, prepare } from '#lib/diff/core/text'
import type {
  ChangeClass,
  ClassCounts,
  DiffOptions,
  DiffParagraph,
  DiffResult,
  DiffRow,
  ParagraphKind,
  PreparedParagraph,
} from '#lib/diff/core/types'

export * from '#lib/diff/core/types'
export { prepare, normalizeText, splitNumber, words, isBoilerplate } from '#lib/diff/core/text'
export { highlightWords } from '#lib/diff/core/highlight'

export const ALGORITHM = 'mandates-paragraph-diff/2 (word LCS, global DP, moves, splits)'

const zero = (): ClassCounts => ({ unchanged: 0, reworded: 0, added: 0, removed: 0, moved: 0, split: 0 })

const sameNumber = (x: string | null, y: string | null) =>
  (x ?? '').replace(/[.\s]/g, '') === (y ?? '').replace(/[.\s]/g, '')

function pairRow(
  a: PreparedParagraph[],
  b: PreparedParagraph[],
  i: number,
  j: number,
  similarity: number,
  moved: boolean
): DiffRow {
  const pa = a[i]
  const pb = b[j]
  const renumbered = !sameNumber(pa.number, pb.number)
  if (pa.text === pb.text || normalizeText(pa.text) === normalizeText(pb.text)) {
    return {
      cls: moved ? 'moved' : 'unchanged',
      a: i,
      b: j,
      similarity: 1,
      segments: null,
      renumbered,
      minor: false,
      alsoReworded: false,
      wordsAdded: 0,
      wordsRemoved: 0,
      splitFrom: null,
    }
  }
  const h = highlightWords(pa.text, pb.text)
  return {
    cls: moved ? 'moved' : 'reworded',
    a: i,
    b: j,
    similarity,
    segments: h.segments,
    renumbered,
    minor: h.minor,
    alsoReworded: moved,
    wordsAdded: h.wordsAdded,
    wordsRemoved: h.wordsRemoved,
    splitFrom: null,
  }
}

const loneRow = (cls: 'added' | 'removed', index: number, words: number): DiffRow => ({
  cls,
  a: cls === 'removed' ? index : null,
  b: cls === 'added' ? index : null,
  similarity: 0,
  segments: null,
  renumbered: false,
  minor: false,
  alsoReworded: false,
  wordsAdded: cls === 'added' ? words : 0,
  wordsRemoved: cls === 'removed' ? words : 0,
  splitFrom: null,
})

/** A newer paragraph that is a piece of the longer older paragraph `from`.
 * `common` = words in order shared with that paragraph. */
const splitRow = (index: number, from: number, words: number, common: number): DiffRow => ({
  cls: 'split',
  a: null,
  b: index,
  similarity: 0,
  segments: null,
  renumbered: false,
  minor: false,
  alsoReworded: false,
  wordsAdded: words - common,
  wordsRemoved: 0,
  splitFrom: from,
})

/** Diff already prepared paragraphs (see prepare()). */
export function diffPrepared(
  a: PreparedParagraph[],
  b: PreparedParagraph[],
  options: DiffOptions = {}
): DiffResult {
  const { pairs, moves, splits, score } = align(a, b, { ...DEFAULTS, ...options })

  const movedFrom = new Map<number, number>() // b → a
  const movedA = new Set<number>()
  for (const [i, j] of moves) {
    movedFrom.set(j, i)
    movedA.add(i)
  }
  const pairedA = new Set(pairs.map(([i]) => i))
  const splitFrom = new Map<number, number>(splits.map(([i, j]) => [j, i])) // b → a
  const splitCommon = new Map<number, number>()

  // Reading order: walk the gaps between in-place pairs. In each gap, the
  // removed paragraphs (at their old place) come before the new ones.
  const rows: DiffRow[] = []
  let nextA = 0
  let nextB = 0
  const emitGap = (endA: number, endB: number) => {
    for (; nextA < endA; nextA++) {
      if (!pairedA.has(nextA) && !movedA.has(nextA)) rows.push(loneRow('removed', nextA, a[nextA].words))
    }
    for (; nextB < endB; nextB++) {
      const from = movedFrom.get(nextB)
      const source = splitFrom.get(nextB)
      if (from !== undefined) rows.push(pairRow(a, b, from, nextB, score(from, nextB).similarity, true))
      else if (source !== undefined) {
        const common = Math.min(b[nextB].words, score(source, nextB, 0).common)
        splitCommon.set(nextB, common)
        rows.push(splitRow(nextB, source, b[nextB].words, common))
      } else rows.push(loneRow('added', nextB, b[nextB].words))
    }
  }
  for (const [i, j] of pairs) {
    emitGap(i, j)
    rows.push(pairRow(a, b, i, j, score(i, j).similarity, false))
    nextA = i + 1
    nextB = j + 1
  }
  emitGap(a.length, b.length)

  // Summary.
  const counts = zero()
  const byKind: Record<ParagraphKind, ClassCounts> = {
    preambular: zero(),
    operative: zero(),
    other: zero(),
  }
  let minorRewordings = 0
  let wordsKept = 0
  let wordsAdded = 0
  let wordsRemoved = 0
  for (const row of rows) {
    counts[row.cls]++
    const kind = (row.b !== null ? b[row.b] : a[row.a!]).kind
    byKind[kind][row.cls]++
    if (row.cls === 'reworded' && row.minor) minorRewordings++
    wordsAdded += row.wordsAdded
    wordsRemoved += row.wordsRemoved
    if (row.a !== null && row.b !== null) {
      wordsKept += row.segments ? score(row.a, row.b).common : b[row.b].words
    }
    if (row.cls === 'split') wordsKept += splitCommon.get(row.b!) ?? 0
  }
  const wordsA = a.reduce((sum, p) => sum + p.words, 0)
  const wordsB = b.reduce((sum, p) => sum + p.words, 0)
  // Pieces of one split paragraph can share words with its paired row.
  wordsKept = Math.min(wordsKept, wordsA, wordsB)
  return {
    algorithm: ALGORITHM,
    a,
    b,
    rows,
    summary: {
      paragraphsA: a.length,
      paragraphsB: b.length,
      counts,
      byKind,
      minorRewordings,
      wordsA,
      wordsB,
      wordsKept,
      wordsAdded,
      wordsRemoved,
      unchangedShare: wordsA + wordsB === 0 ? 1 : (2 * wordsKept) / (wordsA + wordsB),
    },
  }
}

/** Diff two documents given as ordered paragraphs. */
export function diffParagraphs(
  older: DiffParagraph[],
  newer: DiffParagraph[],
  options: DiffOptions = {}
): DiffResult {
  return diffPrepared(prepare(older), prepare(newer), options)
}

/** True for classes that count as a change (for navigation). */
export const isChange = (cls: ChangeClass) => cls !== 'unchanged'
