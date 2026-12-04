/**
 * Word-level similarity between paragraphs.
 *
 * similarity = 2·LCS / (n + m) over word tokens: the share of words that
 * stay, counting insertions and deletions alike (the "indel" ratio). Two
 * unrelated paragraphs score near 0 (the old character Levenshtein ratio
 * gave about 0.5), one changed word in twenty scores 0.95.
 *
 * containment = LCS / min(n, m): high when one paragraph is the other plus
 * an extension ("…in 2023;" → "…in 2023, and in this regard welcomes…").
 */

export type TokenIds = Int32Array

/** Maps words to integer ids shared by both documents. */
export class Vocabulary {
  private ids = new Map<string, number>()
  encode(tokens: string[]): TokenIds {
    const out = new Int32Array(tokens.length)
    for (let i = 0; i < tokens.length; i++) {
      let id = this.ids.get(tokens[i])
      if (id === undefined) {
        id = this.ids.size
        this.ids.set(tokens[i], id)
      }
      out[i] = id
    }
    return out
  }
}

/** Length of the longest common subsequence of two id arrays. O(n·m) time,
 * O(m) memory. */
export function lcsLength(a: TokenIds, b: TokenIds): number {
  const n = a.length
  const m = b.length
  if (!n || !m) return 0
  let prev = new Uint16Array(m + 1)
  let cur = new Uint16Array(m + 1)
  for (let i = 1; i <= n; i++) {
    const ai = a[i - 1]
    cur[0] = 0
    for (let j = 1; j <= m; j++) {
      if (ai === b[j - 1]) cur[j] = prev[j - 1] + 1
      else cur[j] = prev[j] > cur[j - 1] ? prev[j] : cur[j - 1]
    }
    const t = prev
    prev = cur
    cur = t
  }
  return prev[m]
}

/** Counts per token id, for the cheap upper bound of the LCS. */
export function bagOf(ids: TokenIds): Map<number, number> {
  const bag = new Map<number, number>()
  for (const id of ids) bag.set(id, (bag.get(id) ?? 0) + 1)
  return bag
}

/** Multiset intersection size: an upper bound of the LCS length. */
export function bagOverlap(a: Map<number, number>, b: Map<number, number>) {
  const [small, large] = a.size <= b.size ? [a, b] : [b, a]
  let k = 0
  for (const [id, count] of small) {
    const other = large.get(id)
    if (other) k += count < other ? count : other
  }
  return k
}

export function dice(common: number, n: number, m: number) {
  return n + m === 0 ? 1 : (2 * common) / (n + m)
}
