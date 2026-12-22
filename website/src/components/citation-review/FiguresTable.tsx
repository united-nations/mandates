import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatCount, type FigureTable } from '@/lib/citation-review/chart'
import { cn } from '@/lib/utils'

const LABEL_CELL =
  'h-auto py-1.5 pr-1 pl-0 align-baseline text-foreground sm:pr-3'
const VALUE_CELL =
  'h-auto py-1.5 pr-0 pl-3 text-right align-baseline tabular-nums'
const HEADING = 'align-bottom text-xs text-muted-foreground'

/** The figures behind a chart. */
export function FiguresTable({
  caption,
  table: { columns, rows, total },
}: {
  caption: string
  table: FigureTable
}) {
  const [labelColumn, ...valueColumns] = columns
  const many = valueColumns.length > 2
  const valueCell = cn(VALUE_CELL, many && 'max-sm:pl-1.5')
  const row = ([label, ...values]: (string | number)[], weight: string) => (
    <TableRow key={label}>
      <TableHead scope="row" className={cn(LABEL_CELL, weight)}>
        {label}
      </TableHead>
      {values.map((value, index) => (
        <TableCell key={index} className={cn(valueCell, weight)}>
          {typeof value === 'number' ? formatCount(value) : value}
        </TableCell>
      ))}
    </TableRow>
  )
  return (
    <div className={cn('border-y border-border', !many && 'max-w-2xl')}>
      <Table>
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead scope="col" className={cn(LABEL_CELL, HEADING)}>
              {labelColumn}
            </TableHead>
            {valueColumns.map((column) => (
              <TableHead
                key={column}
                scope="col"
                className={cn(valueCell, HEADING, 'sm:w-32')}
              >
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((cells) => row(cells, 'font-normal'))}
          {total && row(total, 'font-medium')}
        </TableBody>
      </Table>
    </div>
  )
}
