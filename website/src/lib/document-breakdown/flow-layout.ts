import {
  besideCount,
  boxName,
  countText,
  divisionOf,
} from '#lib/document-breakdown/sentences'
import {
  SEPARATOR,
  wrapText,
  type Measure,
} from '#lib/document-breakdown/text-measure'
import {
  isOpen,
  partsShown,
  type View,
} from '#lib/document-breakdown/view-state'
import { viewSettings } from '#lib/document-breakdown/views'

export const FLOW = {
  bar: 12,
  gap: 10,
  gapAfterOpen: 24,
  height: 300,
  line: 18,
  heading: 26,
  button: 24,
  widestColumn: 380,
  narrowest: 880,
}

export interface FlowBox {
  box: number
  x: number
  y: number
  height: number
  cited: number
  fromX: number
  fromY: number
  parentY: number
  lines: string[]
  onOneLine: boolean
  besideBelow: boolean
  rows: number
  indent: number
  right: number
  hasButton: boolean
  open: boolean
}

export interface FlowHeading {
  box: number
  text: string
  x: number
  y: number
  end: number
}

export interface FlowLayout {
  width: number
  height: number
  boxes: Map<number, FlowBox>
  headings: FlowHeading[]
}

function columnsOf({ tree }: View, width: number) {
  const { lastColumnWidths: last } = viewSettings[tree.key]
  const first = Math.max(...tree.depths) + 1 - last.length
  const rest = width - last.reduce((sum, column) => sum + column, 0)
  const widths = [
    ...Array<number>(first).fill(Math.min(FLOW.widestColumn, rest / first)),
    ...last,
  ]
  return widths.map((column, depth) => ({
    width: column,
    left: widths.slice(0, depth).reduce((sum, before) => sum + before, 0),
  }))
}

export function layoutFlow(
  view: View,
  width: number,
  measure: Measure
): FlowLayout {
  const { tree, counts } = view
  const columns = columnsOf(view, width)
  const scale = FLOW.height / counts[0].documents
  const boxes = new Map<number, FlowBox>()
  const headings: FlowHeading[] = []

  const fitOnOneLine = (parts: number[], depth: number) =>
    parts.every((part) => {
      const label = `${boxName(view, part)}  ${countText(view, part)}${SEPARATOR}${besideCount(view, part)}`
      return (
        tree.parts[part].length === 0 &&
        columns[depth].left + FLOW.bar + 18 + measure(label) + 14 <= width
      )
    })

  function place(box: number, depth: number, top: number, onOneLine: boolean) {
    const height = counts[box].documents * scale
    const column = columns[depth]
    const hasButton = box > 0 && partsShown(view, box).length > 0
    const indent = FLOW.bar + 8 + (hasButton ? FLOW.button : 0)
    const name = boxName(view, box)
    const lines = onOneLine
      ? [name]
      : wrapText(name, column.width - indent - 14, measure)
    const beside = besideCount(view, box)
    const toNextBar =
      (columns[depth + 1]?.left ?? width) - column.left - indent - 2
    const besideBelow =
      !onOneLine &&
      beside !== '' &&
      measure(countText(view, box) + SEPARATOR + beside) > toNextBar
    const rows = onOneLine ? 1 : lines.length + (besideBelow ? 2 : 1)
    const slot = Math.max(height, rows * FLOW.line)
    const placed: FlowBox = {
      box,
      x: column.left,
      y: top + (slot - height) / 2,
      height,
      cited: counts[box].cited * scale,
      fromX: column.left,
      fromY: top,
      parentY: top,
      lines,
      onOneLine,
      besideBelow,
      rows,
      indent,
      right: onOneLine ? width : column.left + column.width,
      hasButton,
      open: isOpen(view, box),
    }
    boxes.set(box, placed)
    if (!placed.open) return slot

    const parts = partsShown(view, box)
    const oneLineEach = fitOnOneLine(parts, depth + 1)
    let next = top + FLOW.heading
    let fromY = placed.y
    let end = next
    parts.forEach((part, index) => {
      const used = place(part, depth + 1, next, oneLineEach)
      const inside = boxes.get(part)!
      Object.assign(inside, {
        fromX: placed.x + FLOW.bar,
        fromY,
        parentY: placed.y,
      })
      fromY += inside.height
      end = inside.y + inside.height
      next += used
      if (index < parts.length - 1)
        next += inside.open ? FLOW.gapAfterOpen : FLOW.gap
    })
    headings.push({
      box,
      text: divisionOf(tree, box),
      x: columns[depth + 1].left,
      y: top + 14,
      end,
    })
    return Math.max(slot, next - top)
  }

  const height = place(0, 0, 2, false) + 8
  return { width, height, boxes, headings }
}
