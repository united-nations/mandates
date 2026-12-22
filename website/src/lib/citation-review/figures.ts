/** One cell of `review_figures`. `value` is a Postgres numeric, read as text. */
export interface FigureCell {
  analytic_name: string
  row_key: string
  column_key: string
  value: string
}

export interface Count {
  label: string
  value: number
}

export interface Figures {
  /**
   * A one-column analytic: its counts by row key, in the order of `rows`,
   * which gives each row key its label. Throws unless the analytic holds
   * exactly these rows and this column.
   */
  column<Row extends string>(
    analytic: string,
    column: string,
    rows: Record<Row, string>
  ): Record<Row, Count>
  /** The same for an analytic of several columns. */
  table<Row extends string, Column extends string>(
    analytic: string,
    columns: readonly Column[],
    rows: Record<Row, string>
  ): Record<Row, { label: string; values: Record<Column, number> }>
}

function toNumber({ value, ...cell }: FigureCell): number {
  if (!/^\d+(\.\d+)?$/.test(value))
    throw new Error(
      `Citation review: ${cellName(cell)} is not a number: ${value}`
    )
  return Number(value)
}

function cellName(cell: Omit<FigureCell, 'value'>) {
  return `${cell.analytic_name} / ${cell.row_key} / ${cell.column_key}`
}

export function readFigures(cells: readonly FigureCell[]): Figures {
  const values = new Map<string, number>()
  for (const cell of cells) {
    const name = cellName(cell)
    if (values.has(name))
      throw new Error(`Citation review: duplicate cell ${name}`)
    values.set(name, toNumber(cell))
  }

  const table: Figures['table'] = (analytic, columns, rows) => {
    const rowKeys = Object.keys(rows) as (keyof typeof rows)[]
    const expected = new Set(
      rowKeys.flatMap((row_key) =>
        columns.map((column_key) =>
          cellName({ analytic_name: analytic, row_key, column_key })
        )
      )
    )
    const found = cells
      .filter((cell) => cell.analytic_name === analytic)
      .map(cellName)
    const missing = [...expected].filter((name) => !values.has(name))
    const unexpected = found.filter((name) => !expected.has(name))
    if (missing.length || unexpected.length)
      throw new Error(
        `Citation review: missing cells [${missing.join(', ')}], unexpected cells [${unexpected.join(', ')}]`
      )

    const read = (row_key: string, column_key: string) =>
      values.get(cellName({ analytic_name: analytic, row_key, column_key }))!
    return Object.fromEntries(
      rowKeys.map((row) => [
        row,
        {
          label: rows[row],
          values: Object.fromEntries(
            columns.map((column) => [column, read(row, column)])
          ),
        },
      ])
    ) as ReturnType<Figures['table']>
  }

  const column: Figures['column'] = (analytic, name, rows) =>
    Object.fromEntries(
      Object.entries(table<string, string>(analytic, [name], rows)).map(
        ([key, row]) => [key, { label: row.label, value: row.values[name] }]
      )
    ) as ReturnType<Figures['column']>

  return { column, table }
}

export function sum(counts: Iterable<Count | number>): number {
  let total = 0
  for (const count of counts)
    total += typeof count === 'number' ? count : count.value
  return total
}

/** Throws where two analytics that count the same thing disagree. */
export function assertSame(what: string, a: number, b: number) {
  if (a !== b) throw new Error(`Citation review: ${what}: ${a} and ${b} differ`)
}
