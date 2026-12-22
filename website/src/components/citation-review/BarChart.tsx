import {
  formatShare,
  type Bar,
  type BarGroups,
  type BarRow,
  type Mark,
} from '@/lib/citation-review/chart'
import { sum } from '@/lib/citation-review/figures'
import { typography } from '@/lib/typography'
import { cn } from '@/lib/utils'

const MARK_CLASS: Record<Mark, string> = {
  counted: 'bg-un-blue-text',
  related:
    'bg-[repeating-linear-gradient(135deg,var(--color-un-blue-text)_0_2px,var(--color-un-white)_2px_5px)]',
  unknown: 'border border-neutral-control bg-neutral-border',
}

/**
 * Horizontal bars, one or more to a row. Labels sit beside the bars where the
 * chart's own box is wide enough and above them where it is not.
 */
export function BarChart({ groups, apart = [], ...chart }: BarGroups) {
  const { columns, legend } = chart
  return (
    <div className="@container">
      {legend && (
        <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          {legend.map(({ mark, label }) => (
            <li key={mark} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className={cn(
                  'size-3 shrink-0 rounded-xs forced-color-adjust-none',
                  mark === 'related' && 'border border-un-blue-text',
                  MARK_CLASS[mark]
                )}
              />
              {label}
            </li>
          ))}
        </ul>
      )}
      {columns && (
        <div
          aria-hidden
          className={cn(
            rowClass(chart),
            'mb-3 hidden border-b border-border pb-2 text-xs font-medium text-muted-foreground @xl:grid @xl:items-end'
          )}
        >
          <span />
          {columns.map((column) => (
            <span key={column}>{column}</span>
          ))}
        </div>
      )}
      {groups.map(({ heading, rows }, index) => (
        <div key={heading ?? index} className={index > 0 ? 'mt-5' : undefined}>
          {heading && (
            <p className={`mb-1.5 text-balance ${typography.tableHeader}`}>
              {heading}
            </p>
          )}
          <Rows rows={rows} chart={chart} />
        </div>
      ))}
      {apart.length > 0 && (
        <div className="mt-3 border-t border-dashed border-neutral-control/60 pt-3">
          <Rows rows={apart} chart={chart} />
        </div>
      )}
    </div>
  )
}

type ChartLayout = Pick<BarGroups, 'columns' | 'legend' | 'framed'>

const rowClass = ({ columns, framed }: ChartLayout) =>
  cn(
    'grid gap-x-4 gap-y-1',
    framed
      ? '@xl:grid-cols-[8rem_1fr]'
      : '@xl:grid-cols-[min(40%,22.5rem)_1fr]',
    columns && 'gap-x-8 gap-y-1.5 @xl:grid-cols-[8rem_1fr_1fr]'
  )

function Rows({ rows, chart }: { rows: BarRow[]; chart: ChartLayout }) {
  const { columns, legend, framed } = chart
  return (
    <ul className="space-y-3 @xl:space-y-1.5">
      {rows.map(({ label, bars }) => (
        <li
          key={label}
          className={cn(rowClass(chart), 'text-sm @xl:items-center')}
        >
          <span className="leading-snug text-balance">{label}</span>
          {bars.map((bar, index) => (
            <div key={index}>
              {columns && (
                <span className="text-xs text-muted-foreground @xl:sr-only">
                  {columns[index]}
                </span>
              )}
              <BarWithValue bar={bar} framed={framed} />
              {legend && (
                <span className="sr-only">
                  {bar.parts
                    .map(
                      ({ mark, value }) =>
                        `${legend.find((entry) => entry.mark === mark)?.label}: ${formatShare(value, bar.fullLength)}`
                    )
                    .join(', ')}
                </span>
              )}
            </div>
          ))}
        </li>
      ))}
    </ul>
  )
}

/** Room for the value after the longest bar. */
const VALUE_WIDTH = '6rem'

function BarWithValue({ bar, framed }: { bar: Bar; framed?: boolean }) {
  const { parts, fullLength, value, share } = bar
  const drawn = sum(parts.map((part) => part.value))
  const width = `calc((100% - ${VALUE_WIDTH}) * ${drawn / fullLength})`
  return (
    <div className="flex items-center gap-2">
      <div
        aria-hidden
        className={cn(
          'flex h-4.5 min-w-0.5 overflow-hidden rounded-xs forced-color-adjust-none',
          framed && 'flex-1 border border-neutral-control'
        )}
        style={framed ? undefined : { width }}
      >
        {parts
          .filter((part) => part.value > 0)
          .map((part) => (
            <span
              key={part.mark}
              className={MARK_CLASS[part.mark]}
              style={{
                width: `${(part.value / (framed ? fullLength : drawn)) * 100}%`,
              }}
            />
          ))}
      </div>
      <span
        className={cn(
          'whitespace-nowrap tabular-nums',
          framed && 'w-9 shrink-0 text-right'
        )}
      >
        {value}
        {share && (
          <span className="ml-0.5 text-muted-foreground"> {share}</span>
        )}
      </span>
    </div>
  )
}
