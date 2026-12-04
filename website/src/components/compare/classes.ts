import type { ChangeClass, DiffSummary } from '#lib/diff/core/types'

/** Names and plain meanings of the change classes, in display order. */
export const CLASS_META: Record<
  ChangeClass,
  { label: string; count: (n: number) => string; meaning: string }
> = {
  unchanged: {
    label: 'Unchanged',
    count: (n) => `${n} unchanged`,
    meaning: 'The same words in both versions.',
  },
  reworded: {
    label: 'Reworded',
    count: (n) => `${n} reworded`,
    meaning: 'The same paragraph, with some words changed.',
  },
  added: {
    label: 'New',
    count: (n) => `${n} new`,
    meaning: 'Only in the newer version.',
  },
  removed: {
    label: 'Removed',
    count: (n) => `${n} removed`,
    meaning: 'Only in the older version.',
  },
  moved: {
    label: 'Moved',
    count: (n) => `${n} moved`,
    meaning: 'The same paragraph at another place; it can also be reworded.',
  },
  split: {
    label: 'Split',
    count: (n) => `${n} split off`,
    meaning: 'Most of the words come from a longer older paragraph that became several paragraphs.',
  },
}

export const CLASS_ORDER: ChangeClass[] = ['unchanged', 'reworded', 'added', 'split', 'removed', 'moved']

/** The headline numbers, the same on /compare and in the Reader. A "row" is
 * one paragraph of the newer version, or one removed paragraph of the older
 * version: total = paragraphs in the newer version + removed paragraphs. */
export function changedOf(counts: Record<ChangeClass, number>) {
  const total = CLASS_ORDER.reduce((sum, cls) => sum + counts[cls], 0)
  return { changed: total - counts.unchanged, total, removed: counts.removed, newer: total - counts.removed }
}

/** "60 of 91 paragraphs changed; 79% of words kept" */
export function headline(summary: DiffSummary) {
  const { changed, total } = changedOf(summary.counts)
  return `${changed} of ${total} paragraphs changed; ${percent(summary.unchangedShare)} of words kept`
}

/** "91 = 83 paragraphs in the newer version + 8 removed" (empty when none removed). */
export function denominatorNote(counts: Record<ChangeClass, number>) {
  const { total, removed, newer } = changedOf(counts)
  return removed ? `${total} = ${newer} paragraphs in the newer version + ${removed} removed from the older one` : ''
}

/** 0.997 → ">99%" (never "100%" when something changed), 0.004 → "<1%". */
export const percent = (share: number) => {
  if (share < 1 && share >= 0.995) return '>99%'
  if (share > 0 && share < 0.005) return '<1%'
  return `${Math.round(share * 100)}%`
}

/** "60 of 91 paragraphs changed; 79% of words kept · 29 reworded · 18 new · …" */
export function summaryLine(summary: DiffSummary) {
  const parts = [headline(summary)]
  for (const cls of CLASS_ORDER.slice(1)) {
    if (summary.counts[cls]) parts.push(CLASS_META[cls].count(summary.counts[cls]))
  }
  return parts.join(' · ')
}

export function compareHref(a: string, b: string, view?: string) {
  const params = new URLSearchParams({ a, b })
  if (view) params.set('view', view)
  return `/compare?${params.toString()}`
}
