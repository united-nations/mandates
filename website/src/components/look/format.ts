const formatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

/** "2,466", "45%", "1.2M" (compact only from one million on). */
export function formatValue(value: number, percent = false) {
  if (percent) return `${formatter.format(value)}%`
  return Math.abs(value) >= 1_000_000
    ? compact.format(value)
    : formatter.format(value)
}

/** "2,466 pillars" style counts with a plural. */
export function countLabel(count: number, one: string, many = `${one}s`) {
  return `${formatter.format(count)} ${count === 1 ? one : many}`
}
