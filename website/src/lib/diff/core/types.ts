/**
 * Types of the paragraph diff. Pure data, no runtime code: this folder is
 * written so it can move into `undifferent/core` unchanged (see
 * upstream-notes in the round-8 scratchpad).
 */

/** The part of a resolution a paragraph belongs to. */
export type ParagraphKind = 'preambular' | 'operative' | 'other'

/** One input paragraph, in document order. */
export interface DiffParagraph {
  /** Stable id from the source (database row id, line number). */
  id: string
  kind: ParagraphKind
  /** The paragraph number as printed ("5.", "(a)"). When it is missing and
   * the text starts with a number, prepare() takes it from the text. */
  number?: string | null
  text: string
  /** Nesting level (1 = paragraph, 2 = sub-paragraph). */
  level?: number | null
  /** A free label of the document part ("Annex", "Annex II"); null for the
   * main text. Paragraphs of different groups are not aligned in place. */
  group?: string | null
}

/** A paragraph after prepare(): numbering out of the text, whitespace
 * collapsed, mastheads and vote lists removed. */
export interface PreparedParagraph {
  id: string
  kind: ParagraphKind
  number: string | null
  text: string
  level: number | null
  group: string | null
  /** Word count (letters and digits only). */
  words: number
}

/** "split": a newer paragraph that is mostly text from a longer older
 * paragraph, which became several paragraphs (1 → n). */
export type ChangeClass = 'unchanged' | 'reworded' | 'added' | 'removed' | 'moved' | 'split'

/** A run of text in a word-level highlight. Segments never split a word. */
export interface Segment {
  op: 'equal' | 'insert' | 'delete'
  text: string
}

export interface DiffRow {
  cls: ChangeClass
  /** Index into result.a, or null for an added or split paragraph. */
  a: number | null
  /** Index into result.b, or null for a removed paragraph. */
  b: number | null
  /** Word similarity 0..1 (1 = same words). 0 for added and removed. */
  similarity: number
  /** Word-level highlight for reworded and moved-and-reworded rows. */
  segments: Segment[] | null
  /** The paragraph number changed (for example 12. → 13.). */
  renumbered: boolean
  /** Only numbers, dates, session ordinals or punctuation changed. */
  minor: boolean
  /** For moved rows: the wording also changed. */
  alsoReworded: boolean
  wordsAdded: number
  wordsRemoved: number
  /** For split rows: the older paragraph (index into result.a) that this
   * paragraph was split from. That older paragraph keeps its own row
   * (reworded, moved or removed). Null for all other rows. */
  splitFrom: number | null
}

export type ClassCounts = Record<ChangeClass, number>

export interface DiffSummary {
  paragraphsA: number
  paragraphsB: number
  counts: ClassCounts
  /** Counts per part: the kind of the newer paragraph (older if removed). */
  byKind: Record<ParagraphKind, ClassCounts>
  /** Reworded rows where only numbers, dates or punctuation changed. */
  minorRewordings: number
  wordsA: number
  wordsB: number
  /** Words that stay, in aligned, moved and split paragraphs (at most the
   * word count of the shorter version). */
  wordsKept: number
  wordsAdded: number
  wordsRemoved: number
  /** 2·kept / (wordsA + wordsB): counts insertions and deletions alike. */
  unchangedShare: number
}

export interface DiffResult {
  /** Change it when the output for the same input changes (cache keys). */
  algorithm: string
  a: PreparedParagraph[]
  b: PreparedParagraph[]
  rows: DiffRow[]
  summary: DiffSummary
}

export interface DiffOptions {
  /** Minimum effective similarity to align two paragraphs in place. */
  alignThreshold?: number
  /** Minimum effective similarity to call an out-of-order pair "moved". */
  moveThreshold?: number
  /** Minimum words of the shorter paragraph for a move or a containment match. */
  minMoveWords?: number
  /** Minimum similarity to pair the leftovers of one gap in place. */
  gapThreshold?: number
  /** Minimum share of a new paragraph's words (in order) found in one
   * longer older paragraph to call it a split piece of that paragraph. */
  splitThreshold?: number
}
