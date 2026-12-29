import {
  FLOW,
  type FlowBox,
  type FlowHeading,
} from '#lib/document-breakdown/flow-layout'
import type { TreeMapBox } from '#lib/document-breakdown/tree-map-layout'

export interface Drawn<B> {
  box: B
  seen: number
  ink: number
}

export type Frame<B> = Map<number, Drawn<B>>

export interface MotionRules<B> {
  numbers: (keyof B)[]
  look: (box: B) => string
  enter: (box: B, parent: B | undefined) => B
  leave: (box: B, parent: B | undefined) => B
}

interface Step<B> {
  from: Drawn<B>
  to: Drawn<B>
}

export type Move<B> = Map<number, Step<B>>

export const atRest = <B>(boxes: ReadonlyMap<number, B>): Frame<B> =>
  new Map([...boxes].map(([n, box]) => [n, { box, seen: 1, ink: 1 }]))

export function planMove<B>(
  shown: Frame<B>,
  target: ReadonlyMap<number, B>,
  parentOf: (box: number) => number | null,
  rules: MotionRules<B>
): Move<B> {
  const move: Move<B> = new Map()
  for (const [n, { box, seen }] of shown) {
    if (target.has(n)) continue
    const parent = target.get(parentOf(n) ?? -1)
    move.set(n, {
      from: { box, seen, ink: 1 },
      to: { box: rules.leave(box, parent), seen: 0, ink: 0 },
    })
  }
  for (const [n, box] of target) {
    const before = shown.get(n)
    const kept = before && rules.look(before.box) === rules.look(box)
    move.set(n, {
      from: {
        box: before?.box ?? rules.enter(box, shown.get(parentOf(n) ?? -1)?.box),
        seen: before?.seen ?? 0,
        ink: kept ? 1 : 0,
      },
      to: { box, seen: 1, ink: 1 },
    })
  }
  return move
}

export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2

const mix = (from: number, to: number, t: number) => from + (to - from) * t

export function frameAt<B>(
  move: Move<B>,
  time: number,
  { numbers }: MotionRules<B>
): Frame<B> {
  const t = easeInOut(time)
  return new Map(
    [...move].map(([n, { from, to }]) => {
      const box = { ...to.box }
      for (const key of numbers)
        box[key] = mix(
          from.box[key] as number,
          to.box[key] as number,
          t
        ) as B[typeof key]
      const ink =
        from.ink === to.ink
          ? 1
          : Math.max(0, to.ink > 0 ? 2 * time - 1 : 1 - 2 * time)
      return [n, { box, seen: mix(from.seen, to.seen, t), ink }]
    })
  )
}

const flowSeed = (box: FlowBox, parent: FlowBox | undefined): FlowBox => {
  if (!parent) return box
  const fromY = box.fromY + parent.y - box.parentY
  return { ...box, x: parent.x + FLOW.bar, y: fromY, fromY }
}

export const flowMotion: MotionRules<FlowBox> = {
  numbers: ['x', 'y', 'height', 'cited', 'fromX', 'fromY'],
  look: ({ lines, indent, onOneLine, besideBelow }) =>
    [...lines, indent, onOneLine, besideBelow].join(),
  enter: flowSeed,
  leave: flowSeed,
}

const treeMapSeed = (
  box: TreeMapBox,
  parent: TreeMapBox | undefined
): TreeMapBox => {
  if (!parent) return box
  const across = parent.width / box.home.width
  const down = parent.height / box.home.height
  return {
    ...box,
    x: parent.x + (box.x - box.home.x) * across,
    y: parent.y + (box.y - box.home.y) * down,
    width: box.width * across,
    height: box.height * down,
  }
}

export const treeMapMotion: MotionRules<TreeMapBox> = {
  numbers: ['x', 'y', 'width', 'height', 'cited'],
  look: ({ label }) =>
    label
      ? [
          ...label.lines,
          label.left,
          label.top,
          label.size,
          label.onOneLine,
        ].join()
      : '',
  enter: treeMapSeed,
  leave: treeMapSeed,
}

export const headingMotion: MotionRules<FlowHeading> = {
  numbers: ['x', 'y', 'end'],
  look: ({ text }) => text,
  enter: (heading) => heading,
  leave: (heading) => heading,
}
