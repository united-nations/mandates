import { assertSame, sum, type Count } from '#lib/citation-review/figures'

/** A chart and its words, ready to draw: plain data, with no database keys. */
export interface ReviewChart {
  title: string
  line?: string
  /** Shown behind the information icon beside the title. */
  info?: string
  bars: BarGroups
  table: FigureTable
}

/** `counted` is solid, `related` hatched, `unknown` grey with an outline. */
export type Mark = 'counted' | 'related' | 'unknown'

export interface Bar {
  parts: { value: number; mark: Mark }[]
  /** The value a full-length bar stands for. */
  fullLength: number
  value: string
  share?: string
}

export interface BarRow {
  label: string
  /** One bar, or one for each of the chart's `columns`. */
  bars: Bar[]
}

export interface BarGroups {
  columns?: string[]
  /** Outline the full length of each bar, which is then read as a share of it. */
  framed?: boolean
  legend?: { mark: Mark; label: string }[]
  groups: { heading?: string; rows: BarRow[] }[]
  /** Rows set apart below a rule, such as those with nothing recorded. */
  apart?: BarRow[]
}

export interface FigureTable {
  columns: string[]
  rows: (string | number)[][]
  total?: (string | number)[]
}

export const formatCount = (value: number) => value.toLocaleString('en-GB')

export function formatShare(part: number, whole: number) {
  if (!(whole > 0))
    throw new Error(`Citation review: no share of ${whole} can be shown`)
  const percent = (part / whole) * 100
  return part > 0 && percent < 0.5 ? '<1%' : `${Math.round(percent)}%`
}

/**
 * Bars of counts on one scale, each with its share of the total, and the same
 * counts as a table. `tableRows` words or orders the table's rows differently.
 */
export function countChart({
  total,
  groups,
  unknown = [],
  columns,
  tableRows,
}: {
  total: Count
  groups: { heading?: string; rows: Count[] }[]
  unknown?: Count[]
  columns: [label: string, count: string, share: string]
  tableRows?: Count[]
}): Pick<ReviewChart, 'bars' | 'table'> {
  const counts = [...groups.flatMap((group) => group.rows), ...unknown]
  const rows = tableRows ?? counts
  assertSame(total.label, total.value, sum(counts))
  assertSame(total.label, total.value, sum(rows))
  const fullLength = Math.max(...counts.map((count) => count.value))
  const toRow =
    (mark: Mark) =>
    ({ label, value }: Count): BarRow => ({
      label,
      bars: [
        {
          parts: [{ value, mark }],
          fullLength,
          value: formatCount(value),
          share: formatShare(value, total.value),
        },
      ],
    })
  return {
    bars: {
      groups: groups.map((group) => ({
        heading: group.heading,
        rows: group.rows.map(toRow('counted')),
      })),
      apart: unknown.map(toRow('unknown')),
    },
    table: {
      columns,
      rows: rows.map(({ label, value }) => [
        label,
        value,
        formatShare(value, total.value),
      ]),
      total: [total.label, total.value, '100%'],
    },
  }
}

/** A bar drawn as a share of `whole`. */
export function shareBar(parts: Bar['parts'], whole: number): Bar {
  return {
    parts,
    fullLength: whole,
    value: formatShare(sum(parts.map((part) => part.value)), whole),
  }
}
