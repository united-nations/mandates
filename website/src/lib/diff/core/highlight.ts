/**
 * Word-level highlight between two versions of one paragraph.
 *
 * Tokens are whole words, single punctuation marks or whitespace runs, so
 * a highlight never splits a word: "~~seventy-seventh~~
 * **seventy-eighth**", never "seventy-**eigh**th". The result is a list of
 * segments, not in-band markup, so "*" or "~" in the text cannot break it.
 */

import { displayTokens, isMinorToken, type DisplayToken } from '#lib/diff/core/text'
import type { Segment } from '#lib/diff/core/types'

type Op = 'equal' | 'insert' | 'delete'

/** LCS backtrack over display tokens: one op per token. */
function tokenOps(a: DisplayToken[], b: DisplayToken[]): { op: Op; token: DisplayToken }[] {
  const n = a.length
  const m = b.length
  // Trim the common head and tail first: most rewordings touch a few words.
  let head = 0
  while (head < n && head < m && a[head].key === b[head].key) head++
  let tail = 0
  while (
    tail < n - head &&
    tail < m - head &&
    a[n - 1 - tail].key === b[m - 1 - tail].key
  )
    tail++
  const ai = a.slice(head, n - tail)
  const bi = b.slice(head, m - tail)
  const rows = ai.length
  const cols = bi.length
  const table = new Uint16Array((rows + 1) * (cols + 1))
  const w = cols + 1
  for (let i = rows - 1; i >= 0; i--) {
    for (let j = cols - 1; j >= 0; j--) {
      table[i * w + j] =
        ai[i].key === bi[j].key
          ? table[(i + 1) * w + j + 1] + 1
          : Math.max(table[(i + 1) * w + j], table[i * w + j + 1])
    }
  }
  const out: { op: Op; token: DisplayToken }[] = []
  for (let k = 0; k < head; k++) out.push({ op: 'equal', token: b[k] })
  let i = 0
  let j = 0
  while (i < rows || j < cols) {
    if (i < rows && j < cols && ai[i].key === bi[j].key) {
      out.push({ op: 'equal', token: bi[j] })
      i++
      j++
    } else if (j < cols && (i >= rows || table[i * w + j + 1] >= table[(i + 1) * w + j])) {
      out.push({ op: 'insert', token: bi[j] })
      j++
    } else {
      out.push({ op: 'delete', token: ai[i] })
      i++
    }
  }
  for (let k = m - tail; k < m; k++) out.push({ op: 'equal', token: b[k] })
  return out
}

/** Runs of equal ops. */
function runs(ops: { op: Op; token: DisplayToken }[]) {
  const out: { op: Op; tokens: DisplayToken[] }[] = []
  for (const { op, token } of ops) {
    const last = out[out.length - 1]
    if (last && last.op === op) last.tokens.push(token)
    else out.push({ op, tokens: [token] })
  }
  return out
}

/**
 * Highlight `before` → `after`. Small equal runs between two changes (up to
 * two words, e.g. "of the", or just a space) are folded into the change, so a phrase that
 * was rewritten reads as one deletion and one insertion. Within a change,
 * the deletion comes first.
 */
export function highlightWords(before: string, after: string) {
  const a = displayTokens(before)
  const b = displayTokens(after)
  const raw = runs(tokenOps(a, b))

  // Semantic clean-up: a short equal run between changes joins the change.
  for (let k = 1; k < raw.length - 1; k++) {
    const run = raw[k]
    if (run.op !== 'equal' || raw[k - 1].op === 'equal' || raw[k + 1].op === 'equal') continue
    const solid = run.tokens.filter((t) => !t.isSpace)
    const chars = solid.reduce((sum, t) => sum + t.key.length, 0)
    if (solid.length <= 2 && chars <= 8) run.op = 'delete+insert' as Op
  }

  // Collect change blocks (between equal runs) as one deletion + one insertion.
  const segments: Segment[] = []
  let del = ''
  let ins = ''
  let wordsAdded = 0
  let wordsRemoved = 0
  let minor = true
  const flush = () => {
    if (del) segments.push({ op: 'delete', text: del })
    if (ins) segments.push({ op: 'insert', text: ins })
    del = ''
    ins = ''
  }
  for (const run of raw) {
    const text = run.tokens.map((t) => t.text).join('')
    if (run.op === 'equal') {
      flush()
      const last = segments[segments.length - 1]
      if (last?.op === 'equal') last.text += text
      else segments.push({ op: 'equal', text })
      continue
    }
    const realOp = run.op as string
    if (realOp === 'delete' || realOp === 'delete+insert') {
      del += text
      if (realOp === 'delete') {
        wordsRemoved += run.tokens.filter((t) => t.isWord).length
        if (!run.tokens.every(isMinorToken)) minor = false
      }
    }
    if (realOp === 'insert' || realOp === 'delete+insert') {
      ins += text
      if (realOp === 'insert') {
        wordsAdded += run.tokens.filter((t) => t.isWord).length
        if (!run.tokens.every(isMinorToken)) minor = false
      }
    }
  }
  flush()
  const changed = segments.some((s) => s.op !== 'equal')
  return { segments, wordsAdded, wordsRemoved, minor: changed && minor }
}
