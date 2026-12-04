import styles from './questions.module.css'
import { src } from './src-attrs'

/** The reporting pattern of a report series: one tick per year, filled
 * when the series has a report that year, dark for the year of this
 * report. The series is calculated from titles (lib/report-series.ts). */
export function ReportStrip({
  years,
  year,
  from,
  to,
}: {
  years: number[]
  year: number | null
  from: number
  to: number
}) {
  const span = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  const inRange = years.filter((y) => y >= from && y <= to)
  const label = inRange.length
    ? `Reports of this series in ${inRange.join(', ')} (years ${from} to ${to})`
    : `No report of this series from ${from} to ${to}`
  return (
    <span
      className={styles.strip}
      role="img"
      aria-label={label}
      title={label}
      {...src(
        'data',
        'digitallibrary.documents.date_publication of linked SG reports',
        'Series calculated from report titles and symbol family (lib/report-series.ts)'
      )}
    >
      {span.map((y) => (
        <i
          key={y}
          data-on={years.includes(y) || undefined}
          data-this={y === year || undefined}
        />
      ))}
    </span>
  )
}
