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
}

export const CLASS_ORDER: ChangeClass[] = ['unchanged', 'reworded', 'added', 'removed', 'moved']

/** 0.997 → ">99%" (never "100%" when something changed), 0.004 → "<1%". */
export const percent = (share: number) => {
  if (share < 1 && share >= 0.995) return '>99%'
  if (share > 0 && share < 0.005) return '<1%'
  return `${Math.round(share * 100)}%`
}

/** "79% unchanged · 29 reworded · 21 new · 8 removed · 2 moved" */
export function summaryLine(summary: DiffSummary) {
  const parts = [`${percent(summary.unchangedShare)} unchanged`]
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
