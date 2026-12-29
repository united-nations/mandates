export interface Edges {
  left: number
  top: number
  right: number
  bottom: number
}

interface Size {
  width: number
  height: number
}

interface Point {
  x: number
  y: number
}

const GAP = 10

const between = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(value, high))

export function placeCard(
  box: Edges,
  { width, height }: Size,
  pointer: Point,
  free: Edges
): Point | null {
  if (height > free.bottom - free.top) return null
  const x = between(pointer.x - 40, free.left, free.right - width)
  const y = between(pointer.y - 24, free.top, free.bottom - height)
  if (box.right + GAP + width <= free.right) return { x: box.right + GAP, y }
  if (box.left - GAP - width >= free.left)
    return { x: box.left - GAP - width, y }
  if (box.bottom + GAP + height <= free.bottom)
    return { x, y: box.bottom + GAP }
  if (box.top - GAP - height >= free.top)
    return { x, y: box.top - GAP - height }
  return null
}
