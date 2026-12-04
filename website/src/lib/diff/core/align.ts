/**
 * Paragraph alignment.
 *
 * 1. Similarity matrix over word tokens (2·LCS/(n+m)), with a bag-of-words
 *    upper bound so most unrelated pairs cost no LCS at all.
 * 2. Global monotone alignment: identical unique paragraphs become anchors
 *    (patience diff), then a dynamic programme (Needleman–Wunsch with zero
 *    gap cost) in each gap maximises the summed match score. Unlike a greedy
 *    forward scan, one early jump cannot push a run of identical paragraphs
 *    into "removed" + "added".
 * 3. Move detection on what is left: the best out-of-order pairs above a
 *    higher threshold, greedily by score.
 */

import { isMinorWord, normalizeText, words } from '#lib/diff/core/text'
import {
  bagOf,
  bagOverlap,
  dice,
  lcsLength,
  Vocabulary,
  type TokenIds,
} from '#lib/diff/core/similarity'
import type { DiffOptions, PreparedParagraph } from '#lib/diff/core/types'

export interface PairScore {
  /** 2·LCS/(n+m). */
  similarity: number
  /** max(similarity, containment discounted): what decides a match. */
  effective: number
  common: number
}

export interface Alignment {
  /** In-place pairs [a, b], increasing in both. */
  pairs: [number, number][]
  /** Out-of-order pairs [a, b]. */
  moves: [number, number][]
  /** Split pieces [a, b]: b is free (otherwise "added") and most of its
   * words come from the longer older paragraph a, which became two or more
   * newer paragraphs. */
  splits: [number, number][]
  score: (a: number, b: number, floor?: number) => PairScore
}

export const DEFAULTS: Required<DiffOptions> = {
  alignThreshold: 0.5,
  moveThreshold: 0.75,
  minMoveWords: 5,
  gapThreshold: 0.4,
  splitThreshold: 0.6,
}

/** Rescales an effective similarity to a DP score, so one identical pair
 * (1.0) outweighs two weak ones (0.5 + 0.55 → 0.17 + 0.25). */
const FLOOR = 0.4
const dpScore = (effective: number) => (effective - FLOOR) / (1 - FLOOR)

export function align(
  a: PreparedParagraph[],
  b: PreparedParagraph[],
  options: DiffOptions = {}
): Alignment {
  const opt = { ...DEFAULTS, ...options }
  const vocab = new Vocabulary()
  const ta: TokenIds[] = a.map((p) => vocab.encode(words(p.text)))
  const tb: TokenIds[] = b.map((p) => vocab.encode(words(p.text)))
  const ba = ta.map(bagOf)
  const bb = tb.map(bagOf)
  const n = a.length
  const m = b.length
  const minWords = opt.minMoveWords
  const lowest = Math.min(opt.alignThreshold, opt.moveThreshold)

  // Exact text matches are free.
  const na = a.map((p) => normalizeText(p.text))
  const nb = b.map((p) => normalizeText(p.text))
  const exact = new Map<string, number[]>()
  nb.forEach((text, j) => {
    const list = exact.get(text)
    if (list) list.push(j)
    else exact.set(text, [j])
  })

  // Shape: the words with numbers, ordinals and months folded, so
  // "Resolution 2723 (2024)" and "Resolution 2771 (2025)" pair up.
  const shape = (tokens: string[]) => tokens.map((w) => (isMinorWord(w) ? '#' : w)).join(' ')
  const sa = a.map((p) => shape(words(p.text)))
  const sb = b.map((p) => shape(words(p.text)))

  const cache = new Map<number, PairScore>()
  const bounds = new Map<number, number>()
  const NONE: PairScore = { similarity: 0, effective: 0, common: 0 }
  /** The pair score; NONE when even the bag-of-words bound is below `floor`. */
  const score = (i: number, j: number, floor = lowest): PairScore => {
    const key = i * m + j
    const hit = cache.get(key)
    if (hit) return hit
    const x = ta[i]
    const y = tb[j]
    const short = Math.min(x.length, y.length)
    let result: PairScore
    if (na[i] === nb[j]) {
      result = { similarity: 1, effective: 1, common: x.length }
    } else {
      let bound = bounds.get(key)
      if (bound === undefined) {
        const overlap = bagOverlap(ba[i], bb[j])
        bound = Math.max(
          dice(overlap, x.length, y.length),
          short >= minWords ? (0.85 * overlap) / short : 0,
          sa[i] === sb[j] ? 0.9 : 0
        )
        bounds.set(key, bound)
      }
      if (bound < floor) return NONE
      const common = lcsLength(x, y)
      const similarity = dice(common, x.length, y.length)
      const containment = short >= minWords ? (0.85 * common) / short : 0
      const sameShape = sa[i] === sb[j] ? 0.9 : 0
      result = { similarity, effective: Math.max(similarity, containment, sameShape), common }
    }
    cache.set(key, result)
    return result
  }

  // Anchors first (patience diff): paragraphs whose text occurs exactly
  // once in each version, kept where they form an increasing run. They cut
  // the alignment into small gaps, so the DP below stays cheap.
  const countA = new Map<string, number>()
  const countB = new Map<string, number>()
  for (const t of na) countA.set(t, (countA.get(t) ?? 0) + 1)
  for (const t of nb) countB.set(t, (countB.get(t) ?? 0) + 1)
  const unique: [number, number][] = []
  na.forEach((t, i) => {
    if (countA.get(t) !== 1 || countB.get(t) !== 1) return
    const j = exact.get(t)![0]
    if (a[i].kind === b[j].kind && a[i].group === b[j].group) unique.push([i, j])
  })
  const anchorPairs = increasingRun(unique)

  // Global monotone alignment inside each gap. Paragraphs of different
  // kinds or groups do not align in place (a preambular paragraph that
  // became operative is a move).
  const pairs: [number, number][] = []
  const fences: [number, number][] = [[-1, -1], ...anchorPairs, [n, m]]
  for (let k = 1; k < fences.length; k++) {
    const gapA = range(fences[k - 1][0] + 1, fences[k][0])
    const gapB = range(fences[k - 1][1] + 1, fences[k][1])
    if (gapA.length && gapB.length) {
      for (const [x, y] of monotone(gapA.length, gapB.length, (x, y) => {
        const i = gapA[x]
        const j = gapB[y]
        if (a[i].kind !== b[j].kind || a[i].group !== b[j].group) return 0
        const s = score(i, j).effective
        return s >= opt.alignThreshold ? dpScore(s) : 0
      }))
        pairs.push([gapA[x], gapB[y]])
    }
    if (k < fences.length - 1) pairs.push(fences[k])
  }

  // Moves: out-of-order pairs among the rest, best first.
  const freeA = new Set<number>(a.keys())
  const freeB = new Set<number>(b.keys())
  for (const [i, j] of pairs) {
    freeA.delete(i)
    freeB.delete(j)
  }
  const candidates: [number, number, number][] = []
  for (const i of freeA) {
    // Identical text first (cheap), then the rest.
    for (const j of exact.get(na[i]) ?? []) {
      if (freeB.has(j)) candidates.push([2, i, j])
    }
  }
  for (const i of freeA) {
    if (a[i].words < minWords) continue
    for (const j of freeB) {
      if (b[j].words < minWords || na[i] === nb[j]) continue
      const s = score(i, j).effective
      if (s >= opt.moveThreshold) candidates.push([s, i, j])
    }
  }
  candidates.sort((p, q) => q[0] - p[0] || p[1] - q[1] || p[2] - q[2])
  const moves: [number, number][] = []
  for (const [, i, j] of candidates) {
    if (!freeA.has(i) || !freeB.has(j)) continue
    if (a[i].words < minWords && na[i] !== nb[j]) continue
    moves.push([i, j])
    freeA.delete(i)
    freeB.delete(j)
  }
  // Gap fill: in each gap between in-place pairs, the paragraphs that are
  // still free are paired in order when they share enough words (a heavy
  // rewrite of the paragraph in the same place, not a new one): similarity
  // ≥ gapThreshold, or ≥ gapThreshold/2 when the first three words agree.
  const lead = (tokens: TokenIds) => Array.from(tokens.subarray(0, 3)).join(',')
  const weak = (i: number, j: number) => {
    if (a[i].kind !== b[j].kind || a[i].group !== b[j].group) return 0
    // Plain word similarity here: containment is too lenient for pairs
    // that the global alignment did not want.
    const s = score(i, j, opt.gapThreshold / 2).similarity
    if (s >= opt.gapThreshold) return s
    if (s >= opt.gapThreshold / 2 && ta[i].length >= 3 && lead(ta[i]) === lead(tb[j])) return s
    return 0
  }
  const anchors: [number, number][] = [[-1, -1], ...pairs, [n, m]]
  const extra: [number, number][] = []
  for (let k = 1; k < anchors.length; k++) {
    const gapA = range(anchors[k - 1][0] + 1, anchors[k][0]).filter((i) => freeA.has(i))
    const gapB = range(anchors[k - 1][1] + 1, anchors[k][1]).filter((j) => freeB.has(j))
    if (!gapA.length || !gapB.length) continue
    for (const [x, y] of monotone(gapA.length, gapB.length, (x, y) => weak(gapA[x], gapB[y]))) {
      extra.push([gapA[x], gapB[y]])
      freeA.delete(gapA[x])
      freeB.delete(gapB[y])
    }
  }
  if (extra.length) {
    pairs.push(...extra)
    pairs.sort((p, q) => p[0] - q[0])
  }

  // Splits (1 → n): a free newer paragraph whose words, in order, mostly
  // come from one clearly longer older paragraph. Cheap: the bag-of-words
  // bound skips almost every pair before an LCS is computed.
  const pieceOf = (i: number, j: number) => {
    const y = tb[j].length
    if (y < minWords || ta[i].length < 1.5 * y) return 0
    if (bagOverlap(ba[i], bb[j]) / y < opt.splitThreshold) return 0
    const share = lcsLength(ta[i], tb[j]) / y
    return share >= opt.splitThreshold ? share : 0
  }
  const candidatesSplit = new Map<number, [number, number][]>() // a → [b, share]
  for (const j of freeB) {
    let best = -1
    let bestShare = 0
    for (let i = 0; i < n; i++) {
      const share = pieceOf(i, j)
      if (share > bestShare) {
        best = i
        bestShare = share
      }
    }
    if (best >= 0) {
      const list = candidatesSplit.get(best) ?? []
      list.push([j, bestShare])
      candidatesSplit.set(best, list)
    }
  }
  const partner = new Map<number, number>() // a → its paired or moved b
  for (const [i, j] of [...pairs, ...moves]) partner.set(i, j)
  const splits: [number, number][] = []
  for (const [i, pieces] of candidatesSplit) {
    // A split needs two or more newer paragraphs from the same older one:
    // the free pieces plus the paired partner when it is a piece as well.
    const p = partner.get(i)
    const partnerIsPiece = p !== undefined && lcsLength(ta[i], tb[p]) / Math.max(1, tb[p].length) >= opt.splitThreshold
    if (pieces.length + (partnerIsPiece ? 1 : 0) < 2) continue
    for (const [j] of pieces) {
      splits.push([i, j])
      freeB.delete(j)
    }
  }
  splits.sort((p, q) => p[1] - q[1])
  return { pairs, moves, splits, score }
}

/** Longest run of pairs increasing in both a and b (pairs sorted by a). */
function increasingRun(pairs: [number, number][]): [number, number][] {
  if (!pairs.length) return []
  const tails: number[] = [] // index into pairs of the last element of a run of length k+1
  const back = new Int32Array(pairs.length).fill(-1)
  for (let k = 0; k < pairs.length; k++) {
    const y = pairs[k][1]
    let lo = 0
    let hi = tails.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (pairs[tails[mid]][1] < y) lo = mid + 1
      else hi = mid
    }
    if (lo > 0) back[k] = tails[lo - 1]
    tails[lo] = k
  }
  const out: [number, number][] = []
  for (let k = tails[tails.length - 1]; k >= 0; k = back[k]) out.push(pairs[k])
  return out.reverse()
}

function range(from: number, to: number) {
  const out: number[] = []
  for (let k = from; k < to; k++) out.push(k)
  return out
}

/** Small monotone alignment maximising the summed weight (weights > 0). */
function monotone(n: number, m: number, weight: (x: number, y: number) => number) {
  const W = m + 1
  const dp = new Float64Array((n + 1) * W)
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const w = weight(i - 1, j - 1)
      dp[i * W + j] = Math.max(dp[(i - 1) * W + j], dp[i * W + j - 1], w > 0 ? dp[(i - 1) * W + j - 1] + w : 0)
    }
  const out: [number, number][] = []
  for (let i = n, j = m; i > 0 && j > 0; ) {
    const w = weight(i - 1, j - 1)
    if (w > 0 && dp[i * W + j] === dp[(i - 1) * W + j - 1] + w) {
      out.push([i - 1, j - 1])
      i--
      j--
    } else if (dp[i * W + j] === dp[(i - 1) * W + j]) i--
    else j--
  }
  return out.reverse()
}
