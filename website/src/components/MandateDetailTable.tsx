/** Shared content widths; the descriptive title receives all remaining space. */
export const mandateDetailTableClassName =
  'w-full min-w-[44rem] table-fixed border-y border-border text-left text-sm text-foreground'

export const mandateDetailTableHeaderClassName =
  'text-xs font-medium text-muted-foreground'

export const mandateDetailTableCellClassName =
  'min-w-0 py-1 pr-3 pl-0 align-baseline'

export function MandateDetailTableColumns() {
  return (
    <colgroup>
      <col className="w-16" />
      <col className="w-40" />
      <col />
      <col className="w-24" />
      <col className="w-40" />
    </colgroup>
  )
}
