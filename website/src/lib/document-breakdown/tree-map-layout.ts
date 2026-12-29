import { lineage } from '#lib/document-breakdown/breakdown'
import {
  besideCount,
  boxName,
  countText,
  divisionInLine,
  wordsFor,
} from '#lib/document-breakdown/sentences'
import {
  LABEL_SIZE,
  SEPARATOR,
  wrapText,
  type Measure,
} from '#lib/document-breakdown/text-measure'
import {
  isOpen,
  partsShown,
  type View,
} from '#lib/document-breakdown/view-state'

export const TREE_MAP = {
  height: 500,
  gap: 3,
  padding: 4,
  line: 18,
  button: 24,
  narrowestFrame: 150,
  lowestFrame: 74,
  narrowest: 640,
}

export interface Rectangle {
  x: number
  y: number
  width: number
  height: number
}

export interface TileLabel {
  lines: string[]
  beside: string
  size: number
  line: number
  left: number
  top: number
  onOneLine: boolean
  besideBelow?: boolean
  division?: string
  divisionBelow?: boolean
}

export interface TreeMapBox extends Rectangle {
  box: number
  cited: number
  home: Rectangle
  strip: number
  hasButton: boolean
  open: boolean
  label: TileLabel | null
}

export interface TreeMapLayout {
  width: number
  height: number
  root: number
  boxes: Map<number, TreeMapBox>
  unlabelled: number[]
  tooSmallToOpen: number[]
}

interface Item {
  box: number
  value: number
}

export function squarify(items: Item[], area: Rectangle) {
  const total = items.reduce((sum, { value }) => sum + value, 0)
  let { x, y, width, height } = area
  let rest = items
    .map(({ box, value }) => ({
      box,
      size: (value / total) * width * height,
    }))
    .sort((a, b) => b.size - a.size)
  const tiles: (Rectangle & { box: number })[] = []
  const sizeOf = (row: typeof rest) =>
    row.reduce((sum, { size }) => sum + size, 0)

  while (rest.length > 0) {
    const side = Math.min(width, height)
    const longest = (row: typeof rest) => {
      const thickness = sizeOf(row) / side
      return Math.max(
        ...row.map(({ size }) => {
          const ratio = size / thickness ** 2
          return Math.max(ratio, 1 / ratio)
        })
      )
    }
    let count = 1
    while (
      count < rest.length &&
      longest(rest.slice(0, count + 1)) <= longest(rest.slice(0, count))
    )
      count++
    const row = rest.slice(0, count)
    const thickness = sizeOf(row) / side
    let along = 0
    for (const { box, size } of row) {
      const length = size / thickness
      tiles.push(
        width >= height
          ? { box, x, y: y + along, width: thickness, height: length }
          : { box, x: x + along, y, width: length, height: thickness }
      )
      along += length
    }
    if (width >= height) {
      x += thickness
      width -= thickness
    } else {
      y += thickness
      height -= thickness
    }
    rest = rest.slice(count)
  }
  return tiles
}

const SIZES = [
  { size: LABEL_SIZE, line: 18 },
  { size: 13, line: 18 },
  { size: 13, line: 16 },
]
const PLAIN_CORNERS = [
  [8, 6],
  [8, 3],
]
const BUTTON_CORNERS = [
  [8 + TREE_MAP.button, 6],
  [8 + TREE_MAP.button, 3],
  [8, 6 + TREE_MAP.button],
]

function fitLabel(
  view: View,
  box: number,
  { width, height }: Pick<Rectangle, 'width' | 'height'>,
  hasButton: boolean,
  measure: Measure
): TileLabel | null {
  const count = countText(view, box)
  const beside = besideCount(view, box)
  const { narrowLabel } = wordsFor(view.tree, box)
  const names = [boxName(view, box), ...(narrowLabel ? [narrowLabel] : [])]
  const corners = hasButton ? BUTTON_CORNERS : PLAIN_CORNERS
  for (const name of names)
    for (const { size, line } of SIZES)
      for (const [left, top] of corners) {
        const room = Math.min(width - left - 6, 260)
        const fits = (text: string) => measure(text, size) <= room
        const lines = wrapText(name, room, measure, size)
        if (!lines.every(fits)) continue
        const fitsHigh = (rows: number) => top + rows * line <= height
        for (const tail of beside ? [beside, ''] : ['']) {
          const label = {
            lines,
            beside: tail,
            size,
            line,
            left,
            top,
            onOneLine: false,
          }
          const figures = tail ? count + SEPARATOR + tail : count
          if (fits(figures) && fitsHigh(lines.length + 1)) return label
          if (tail && fits(count) && fits(tail) && fitsHigh(lines.length + 2))
            return { ...label, besideBelow: true }
          if (lines.length === 1 && fits(`${name}   ${figures}`) && fitsHigh(1))
            return { ...label, onOneLine: true }
        }
      }
  return null
}

function fitStrip(
  view: View,
  box: number,
  width: number,
  measure: Measure
): TileLabel | null {
  const left = 8 + TREE_MAP.button
  const room = width - left - 8
  const name = boxName(view, box)
  const beside = besideCount(view, box)
  const division = divisionInLine(view.tree, box)
  const first = `${name}   ${countText(view, box)}${beside && SEPARATOR + beside}`
  const label = {
    lines: [name],
    beside,
    size: LABEL_SIZE,
    line: TREE_MAP.line,
    left,
    top: 6,
    onOneLine: true,
  }
  if (measure(first + SEPARATOR + division) <= room)
    return { ...label, division }
  if (measure(first) > room) return null
  return measure(division) <= room
    ? { ...label, division, divisionBelow: true }
    : label
}

const rowsOf = ({ lines, onOneLine, besideBelow }: TileLabel) =>
  onOneLine ? 1 : lines.length + (besideBelow ? 2 : 1)

function frameFor(
  view: View,
  box: number,
  { width, height }: Rectangle,
  measure: Measure
) {
  const tall = { width, height: 5 * TREE_MAP.line }
  const wrapped = fitLabel(view, box, tall, true, measure)
  if (!wrapped || wrapped.left === 8 || wrapped.top !== 6) return null
  const inStrip = fitStrip(view, box, width, measure)
  const rows = inStrip ? (inStrip.divisionBelow ? 2 : 1) : rowsOf(wrapped)
  const strip = 10 + rows * TREE_MAP.line
  return width >= TREE_MAP.narrowestFrame &&
    height - strip >= TREE_MAP.lowestFrame
    ? { strip, label: inStrip ?? wrapped }
    : null
}

const insideOf = (frame: Rectangle, strip: number): Rectangle => ({
  x: frame.x + TREE_MAP.padding,
  y: frame.y + strip,
  width: frame.width - 2 * TREE_MAP.padding,
  height: frame.height - strip - TREE_MAP.padding,
})

export function layoutTreeMap(
  view: View,
  width: number,
  measure: Measure,
  root = view.state.mapRoot
): TreeMapLayout {
  const { counts } = view

  function place(outer: number, home: Rectangle): TreeMapBox[] {
    const items = partsShown(view, outer).map((box) => ({
      box,
      value: counts[box].documents,
    }))
    return squarify(items, home).flatMap(({ box, ...tile }) => {
      const hasButton = partsShown(view, box).length > 0
      const area = {
        x: tile.x + TREE_MAP.gap / 2,
        y: tile.y + TREE_MAP.gap / 2,
        width: Math.max(1, tile.width - TREE_MAP.gap),
        height: Math.max(1, tile.height - TREE_MAP.gap),
      }
      const closed: TreeMapBox = {
        ...area,
        box,
        home,
        cited: counts[box].cited / counts[box].documents,
        strip: 0,
        hasButton,
        open: false,
        label: null,
      }
      const frame = isOpen(view, box) && frameFor(view, box, area, measure)
      if (frame) {
        const inside = place(box, insideOf(area, frame.strip))
        const parts = partsShown(view, box)
        const named = inside.filter(
          (part) => part.label && parts.includes(part.box)
        )
        if (named.length * 2 >= parts.length)
          return [{ ...closed, ...frame, open: true }, ...inside]
      }
      return [
        { ...closed, label: fitLabel(view, box, area, hasButton, measure) },
      ]
    })
  }

  const area = { x: 0, y: 0, width, height: TREE_MAP.height }
  const placed = place(root, area)
  return {
    width,
    height: TREE_MAP.height,
    root,
    boxes: new Map(placed.map((box) => [box.box, box])),
    unlabelled: placed.filter(({ label }) => !label).map(({ box }) => box),
    tooSmallToOpen: placed
      .filter(({ box, label, open }) => label && !open && isOpen(view, box))
      .map(({ box }) => box),
  }
}

export function mapRootFor(
  view: View,
  box: number,
  width: number,
  measure: Measure,
  showing: 'box' | 'parts'
): number {
  const shows = (root: number) => {
    if (root === box) return showing === 'parts'
    const placed = layoutTreeMap(view, width, measure, root).boxes.get(box)
    return Boolean(placed && (showing === 'box' || placed.open))
  }
  const way = lineage(view.tree, box)
  const { mapRoot } = view.state
  if (way.includes(mapRoot) && shows(mapRoot)) return mapRoot
  return way.find(shows) ?? 0
}
