// Runs on Node's built-in test runner (`pnpm test`). The fixtures are real
// English paragraphs from digitallibrary.document_paragraphs (public UN
// documents), dumped once so the tests need no database.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import {
  diffParagraphs,
  highlightWords,
  prepare,
  type DiffResult,
} from '#lib/diff/core/index'
import { fromDigitalLibrary, type DlParagraphRow } from '#lib/diff/from-dl'

const fixture = (name: string) =>
  fromDigitalLibrary(
    JSON.parse(
      readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), 'utf8')
    ) as DlParagraphRow[]
  )

const HRC_A = fixture('A_HRC_RES_50_13')
const HRC_B = fixture('A_HRC_RES_59_7')
const GA_A = fixture('A_RES_77_29')
const GA_B = fixture('A_RES_78_120')
const SC_A = fixture('S_RES_2723_2024_')
const SC_B = fixture('S_RES_2771_2025_')

/** Every row's paragraph text is reproduced by its segments. */
function assertSegmentsRebuild(result: DiffResult) {
  for (const row of result.rows) {
    if (!row.segments) continue
    const before = row.segments.filter((s) => s.op !== 'insert').map((s) => s.text).join('')
    const after = row.segments.filter((s) => s.op !== 'delete').map((s) => s.text).join('')
    assert.equal(after, result.b[row.b!].text)
    // The equal runs carry the newer whitespace; compare words only.
    assert.deepEqual(before.split(/\s+/).filter(Boolean), result.a[row.a!].text.split(/\s+/).filter(Boolean))
  }
}

describe('diffParagraphs on real pairs', () => {
  it('HRC 50/13 → 59/7: no identical paragraph shows as removed and re-added', () => {
    const result = diffParagraphs(HRC_A, HRC_B)
    const { counts } = result.summary
    // The old greedy algorithm (undifferent 795df55) on the .doc lines gave
    // 33 identical / 28 modified / 28 removed / 44 added, with 15 removed
    // paragraphs that had a near-identical partner among the added ones.
    assert.deepEqual(counts, { unchanged: 33, reworded: 29, added: 18, removed: 8, moved: 2, split: 3 })
    const removed = result.rows.filter((r) => r.cls === 'removed').map((r) => result.a[r.a!].text)
    const added = new Set(result.rows.filter((r) => r.cls === 'added').map((r) => result.b[r.b!].text))
    for (const text of removed) assert.ok(!added.has(text), `removed and re-added: ${text.slice(0, 60)}`)
    // Every paragraph appears exactly once on each side.
    const seenA = result.rows.filter((r) => r.a !== null).map((r) => r.a)
    const seenB = result.rows.filter((r) => r.b !== null).map((r) => r.b)
    assert.equal(new Set(seenA).size, result.a.length)
    assert.equal(new Set(seenB).size, result.b.length)
    assertSegmentsRebuild(result)
  })

  it('HRC: the long "Extremely concerned" paragraph split into four shows as split, not new', () => {
    const result = diffParagraphs(HRC_A, HRC_B)
    const splits = result.rows.filter((r) => r.cls === 'split')
    assert.equal(splits.length, 3)
    const source = new Set(splits.map((r) => r.splitFrom))
    assert.equal(source.size, 1)
    const from = result.a[[...source][0]!]
    assert.match(from.text, /^Extremely concerned that, according to the World Health Organization/)
    assert.deepEqual(
      splits.map((r) => result.b[r.b!].text.slice(0, 30)),
      ['Extremely concerned that, acco', 'Extremely concerned also that ', 'Concerned also that non-commun']
    )
    // The fourth piece is the in-place partner of the older paragraph.
    const partner = result.rows.find((r) => r.a === [...source][0])
    assert.equal(partner?.cls, 'reworded')
    assert.ok(result.summary.wordsKept <= Math.min(result.summary.wordsA, result.summary.wordsB))
  })

  it('HRC: the paragraph that was extended stays one reworded row', () => {
    const result = diffParagraphs(HRC_A, HRC_B)
    const row = result.rows.find((r) => r.b !== null && result.b[r.b].text.startsWith('Concerned that tropical diseases'))
    assert.ok(row)
    assert.equal(row.cls, 'reworded')
  })

  it('GA 77/29 → 78/120: three reworded, nothing removed or added', () => {
    const result = diffParagraphs(GA_A, GA_B)
    assert.deepEqual(result.summary.counts, { unchanged: 145, reworded: 3, added: 0, removed: 0, moved: 0, split: 0 })
    // OP 83 "Reaffirms its decision…" → "Recalls its decision…, and in this
    // regard welcomes…" was one removed + one added row before.
    const op83 = result.rows.find((r) => r.b !== null && result.b[r.b].number === '83.')
    assert.equal(op83?.cls, 'reworded')
    assertSegmentsRebuild(result)
  })

  it('SC 2723 (2024) → 2771 (2025): the title pairs, numbers-only changes are minor', () => {
    const result = diffParagraphs(SC_A, SC_B)
    assert.deepEqual(result.summary.counts, { unchanged: 32, reworded: 23, added: 1, removed: 1, moved: 0, split: 0 })
    const title = result.rows.find((r) => r.b !== null && result.b[r.b].id === 'title')
    assert.equal(title?.cls, 'reworded')
    assert.equal(title?.minor, true)
    assert.equal(result.summary.minorRewordings, 6)
    assertSegmentsRebuild(result)
  })

  it('runs under 50 ms for each pair', () => {
    for (const [a, b] of [[HRC_A, HRC_B], [GA_A, GA_B], [SC_A, SC_B]]) {
      diffParagraphs(a, b) // warm up
      const t = performance.now()
      diffParagraphs(a, b)
      assert.ok(performance.now() - t < 50, `took ${(performance.now() - t).toFixed(1)} ms`)
    }
  })

  it('counts deletions in the unchanged share', () => {
    const same = diffParagraphs(HRC_A, HRC_A)
    assert.equal(same.summary.unchangedShare, 1)
    const half = diffParagraphs(HRC_A, HRC_A.slice(0, Math.floor(HRC_A.length / 2)))
    assert.ok(half.summary.unchangedShare < 0.75)
  })
})

describe('alignment behaviour', () => {
  const p = (id: string, text: string, kind: 'preambular' | 'operative' = 'operative', number?: string) => ({ id, kind, text, number })
  const long = (k: number) => `Requests the Secretary-General to submit a report on topic ${'alpha beta gamma delta epsilon'.split(' ')[k % 5]} number ${k} to the General Assembly at its next session`

  it('an inserted paragraph does not make the following ones "reworded"', () => {
    const a = [1, 2, 3].map((k) => p(`a${k}`, `${k}. ${long(k)}`))
    const b = [p('b0', `1. Welcomes the new thing that happened this year in the field`), ...[1, 2, 3].map((k) => p(`b${k}`, `${k + 1}. ${long(k)}`))]
    const result = diffParagraphs(a, b)
    assert.deepEqual(result.summary.counts, { unchanged: 3, reworded: 0, added: 1, removed: 0, moved: 0, split: 0 })
    assert.ok(result.rows.filter((r) => r.cls === 'unchanged').every((r) => r.renumbered))
  })

  it('detects a 1 → 2 split of a long paragraph', () => {
    const older = [
      p('pp-1', 'Recalling its earlier resolutions on the matter and the reports of the Secretary-General', 'preambular'),
      p('pp-2', 'Concerned that the drought affects millions of farmers in the region and that the floods of last year destroyed many schools and hospitals in the coastal provinces', 'preambular'),
    ]
    const newer = [
      p('pp-1', 'Recalling its earlier resolutions on the matter and the reports of the Secretary-General', 'preambular'),
      p('pp-2', 'Concerned that the drought affects millions of farmers in the region', 'preambular'),
      p('pp-3', 'Concerned also that the floods of last year destroyed many schools and hospitals in the coastal provinces', 'preambular'),
    ]
    const result = diffParagraphs(older, newer)
    assert.equal(result.summary.counts.split, 1)
    assert.equal(result.summary.counts.added, 0)
    const split = result.rows.find((r) => r.cls === 'split')!
    assert.equal(split.splitFrom, 1)
  })

  it('does not call a shortened paragraph alone a split', () => {
    const older = [
      p('op-1', 'Requests the Secretary-General to submit a report on the implementation of the present resolution to the General Assembly at its eightieth session, including recommendations on the way forward', 'operative'),
    ]
    const newer = [
      p('op-1', 'Requests the Secretary-General to submit a report on the implementation of the present resolution', 'operative'),
      p('op-2', 'Decides to remain seized of the matter and to consider it again next year', 'operative'),
    ]
    const result = diffParagraphs(older, newer)
    assert.equal(result.summary.counts.split, 0)
  })

  it('detects a moved paragraph', () => {
    const texts = ['Recalling the first thing that the body has done before now', 'Noting with concern the second matter of great importance today', 'Welcoming the third development in the region of interest', 'Stressing the fourth principle of the Charter of the United Nations']
    const a = texts.map((t, k) => p(`a${k}`, t, 'preambular'))
    const b = [texts[1], texts[2], texts[3], texts[0]].map((t, k) => p(`b${k}`, t, 'preambular'))
    const result = diffParagraphs(a, b)
    assert.equal(result.summary.counts.moved, 1)
    assert.equal(result.summary.counts.unchanged, 3)
  })

  it('does not align a preambular with an operative paragraph in place', () => {
    const text = 'Requests the Secretary-General to report on the implementation of the present resolution'
    const result = diffParagraphs([p('a', text, 'preambular')], [p('b', text, 'operative')])
    assert.equal(result.rows[0].cls, 'moved')
  })
})

describe('highlightWords', () => {
  it('never splits a word', () => {
    const h = highlightWords('at its seventy-eighth session, resolution 77/29.', 'at its seventy-ninth session, resolution 78/120.')
    assert.deepEqual(h.segments, [
      { op: 'equal', text: 'at its ' },
      { op: 'delete', text: 'seventy-eighth' },
      { op: 'insert', text: 'seventy-ninth' },
      { op: 'equal', text: ' session, resolution ' },
      { op: 'delete', text: '77/29' },
      { op: 'insert', text: '78/120' },
      { op: 'equal', text: '.' },
    ])
    assert.equal(h.minor, true)
  })

  it('folds a short equal run between two changes into one change', () => {
    const h = highlightWords('one two of three', 'uno dos of tres')
    assert.deepEqual(h.segments, [
      { op: 'delete', text: 'one two of three' },
      { op: 'insert', text: 'uno dos of tres' },
    ])
    assert.equal(h.minor, false)
  })

  it('puts segment boundaries only between words on each side', () => {
    const h = highlightWords('Reaffirms its decision to hold a midterm review in 2023;', 'Recalls its decision to hold a midterm review in 2023, and in this regard welcomes')
    for (const side of ['delete', 'insert'] as const) {
      const parts = h.segments.filter((s) => s.op !== side).map((s) => s.text)
      for (let k = 1; k < parts.length; k++) {
        const left = parts[k - 1].slice(-1)
        const right = parts[k][0]
        assert.ok(!(/[\p{L}\p{N}]/u.test(left) && /[\p{L}\p{N}]/u.test(right)), `split word at ${parts[k - 1]}|${parts[k]}`)
      }
    }
  })

  it('treats * and ~ as text', () => {
    const h = highlightWords('a * b ~ c', 'a ** b ~~ c')
    assert.equal(h.segments.filter((s) => s.op !== 'delete').map((s) => s.text).join(''), 'a ** b ~~ c')
  })
})

describe('prepare', () => {
  it('takes numbers out of the text and drops mastheads and vote lists', () => {
    const out = prepare([
      { id: '1', kind: 'other', text: 'Distr.: General 9 July 2025' },
      { id: '2', kind: 'other', text: 'In favour: Albania, Belgium' },
      { id: '3', kind: 'other', text: 'Fifty-ninth session' },
      { id: '4', kind: 'operative', text: '12. Requests the Secretary-General to report' },
      { id: '5', kind: 'operative', text: '(a) To promote research', number: '(a)' },
      { id: '6', kind: 'preambular', text: 'In favour of the motion, the Council recalls' },
    ])
    assert.deepEqual(out.map((p) => [p.id, p.number, p.text]), [
      ['4', '12.', 'Requests the Secretary-General to report'],
      ['5', '(a)', 'To promote research'],
      ['6', null, 'In favour of the motion, the Council recalls'],
    ])
  })
})

describe('fromDigitalLibrary anchors', () => {
  it('numbers preambular paragraphs and nests operative sub-paragraphs', () => {
    const ids = HRC_B.map((p) => p.id)
    assert.ok(ids.includes('pp-1'))
    assert.ok(ids.includes('op-6-a'))
    assert.equal(new Set(ids).size, ids.length)
    assert.equal(HRC_B.find((p) => p.id === 'op-6-a')?.label, 'OP 6 (a)')
  })
})
