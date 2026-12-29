'use client'

import { useMemo } from 'react'
import {
  emphasisOf,
  isBold,
  isDark,
  pressable,
  SELECTED_FILL,
  SvgLabel,
  SvgToggle,
  toggleLabel,
  UNCITED_BAR,
  type ChartActions,
  type Emphasis,
} from '@/components/document-breakdown/ChartParts'
import type { ChartSpace } from '@/components/document-breakdown/use-chart-space'
import {
  useMovement,
  type PlanScene,
} from '@/components/document-breakdown/use-movement'
import {
  FLOW,
  layoutFlow,
  type FlowBox,
  type FlowHeading,
} from '@/lib/document-breakdown/flow-layout'
import {
  atRest,
  easeInOut,
  flowMotion,
  frameAt,
  headingMotion,
  planMove,
  type Frame,
} from '@/lib/document-breakdown/movement'
import {
  besideCount,
  boxName,
  countText,
  describe,
} from '@/lib/document-breakdown/sentences'
import { SEPARATOR } from '@/lib/document-breakdown/text-measure'
import type { View } from '@/lib/document-breakdown/view-state'
import { views } from '@/lib/document-breakdown/words'
import { cn } from '@/lib/utils'

interface FlowScene {
  height: number
  boxes: Frame<FlowBox>
  headings: Frame<FlowHeading>
}

const THIN = 2
const HAIRLINE = 1.25

const fadeOf = (emphasis: Emphasis) =>
  cn(
    'transition-[opacity,fill] duration-200',
    emphasis === 'faded' && 'opacity-35'
  )

export function FlowChart({
  view,
  layoutView,
  space,
  onSelect,
  onToggle,
}: ChartActions & { view: View; layoutView: View; space: ChartSpace }) {
  const { tree, state } = view
  const target = useMemo((): FlowScene => {
    const layout = layoutFlow(layoutView, space.width, space.measure)
    return {
      height: layout.height,
      boxes: atRest(layout.boxes),
      headings: atRest(
        new Map(layout.headings.map((heading) => [heading.box, heading]))
      ),
    }
  }, [layoutView, space])
  const plan: PlanScene<FlowScene> = (shown, next) => {
    const boxesOf = <B,>(frame: Frame<B>) =>
      new Map([...frame].map(([n, { box }]) => [n, box]))
    const parentOf = (box: number) => tree.boxes[box].parent
    const boxes = planMove(
      shown.boxes,
      boxesOf(next.boxes),
      parentOf,
      flowMotion
    )
    const headings = planMove(
      shown.headings,
      boxesOf(next.headings),
      parentOf,
      headingMotion
    )
    return (time) => ({
      height: shown.height + (next.height - shown.height) * easeInOut(time),
      boxes: frameAt(boxes, time, flowMotion),
      headings: frameAt(headings, time, headingMotion),
    })
  }
  const { height, boxes, headings } = useMovement(target, space, plan)
  const drawn = [...boxes.values()].sort((a, b) => a.box.box - b.box.box)

  return (
    <svg
      role="group"
      aria-label={views[tree.key].title}
      width={space.width}
      height={height}
      viewBox={`0 0 ${space.width} ${height}`}
      className="block overflow-visible"
      onClick={() => state.selected !== null && onSelect(null)}
    >
      {[...headings.values()].map(({ box: { box, x, y, end }, ink, seen }) => (
        <path
          key={box}
          d={`M${x + 0.75} ${y + 5}V${end}`}
          strokeWidth={1.5}
          opacity={Math.min(ink, seen)}
          className={cn(
            'stroke-neutral-control',
            fadeOf(emphasisOf(view, box))
          )}
        />
      ))}
      {drawn.map(({ box, seen }) => (
        <Ribbon
          key={box.box}
          box={box}
          seen={seen}
          emphasis={emphasisOf(view, box.box)}
          onSelect={onSelect}
        />
      ))}
      {drawn.map(({ box, seen }) => (
        <Bar
          key={box.box}
          box={box}
          seen={seen}
          emphasis={emphasisOf(view, box.box)}
          onSelect={onSelect}
        />
      ))}
      {drawn.map(({ box, seen, ink }) => {
        const n = box.box
        const top = -(box.rows * FLOW.line) / 2
        const count = countText(view, n)
        const beside = besideCount(view, n)
        const figures = box.besideBelow
          ? Math.max(space.measure(count), space.measure(beside))
          : space.measure(beside ? count + SEPARATOR + beside : count)
        const names = box.lines.map((line) => space.measure(line))
        const wide = box.onOneLine
          ? names[0] + 10 + figures
          : Math.max(...names, figures)
        return (
          <g
            key={n}
            data-box={n}
            data-card-area={n}
            opacity={seen}
            transform={`translate(${box.x} ${box.y + box.height / 2})`}
          >
            <g className={fadeOf(emphasisOf(view, n))}>
              <g
                {...pressable(() => onSelect(n))}
                aria-pressed={state.selected === n}
                aria-label={`${boxName(view, n)}. ${describe(view, n).main}`}
                data-select={n}
                className="group/box cursor-pointer outline-none"
              >
                <rect
                  x={-2}
                  y={top - 3}
                  width={box.indent + wide + 8}
                  height={box.rows * FLOW.line + 6}
                  rx={3}
                  strokeWidth={2}
                  className="fill-transparent group-focus-visible/box:stroke-un-black"
                />
                <g transform={`translate(${box.indent} ${top})`} opacity={ink}>
                  <SvgLabel
                    lines={box.lines.join('\n')}
                    count={count}
                    beside={beside}
                    bold={isBold(view, n)}
                    onOneLine={box.onOneLine}
                    besideBelow={box.besideBelow}
                    halo
                  />
                </g>
              </g>
              {box.hasButton && (
                <SvgToggle
                  box={n}
                  label={toggleLabel(view, n, box.open)}
                  open={box.open}
                  marked={state.lastToggled === n}
                  x={FLOW.bar + 7}
                  y={top + 1}
                  onToggle={onToggle}
                />
              )}
            </g>
          </g>
        )
      })}
      {[...headings.values()].map(({ box: { box, x, y, text }, ink, seen }) => (
        <g key={box} opacity={Math.min(ink, seen)}>
          <text
            x={x}
            y={y}
            fontSize={13}
            strokeLinejoin="round"
            className={cn(
              'fill-foreground stroke-un-white stroke-4 font-bold [paint-order:stroke]',
              fadeOf(emphasisOf(view, box))
            )}
          >
            {text}
          </text>
        </g>
      ))}
    </svg>
  )
}

interface PartProps {
  box: FlowBox
  seen: number
  emphasis: Emphasis
  onSelect: ChartActions['onSelect']
}

function partsOf({ height, cited }: FlowBox) {
  const thin = height < THIN
  const blue = thin ? cited * 2 > height : cited > 0
  return { thin, blue, grey: thin ? !blue : height - cited > 0 }
}

function Ribbon({ box, seen, emphasis, onSelect }: PartProps) {
  const { x, y, height, cited, fromX, fromY } = box
  if (x - fromX < 0.5) return null
  const { thin, blue, grey } = partsOf(box)
  const middle = (fromX + x) / 2
  const curve = (from: number, to: number, size: number) =>
    `M${fromX} ${from}C${middle} ${from} ${middle} ${to} ${x} ${to}V${to + size}C${middle} ${to + size} ${middle} ${from + size} ${fromX} ${from + size}Z`
  const from = thin ? 0 : cited
  return (
    <g
      data-box={box.box}
      data-ribbon={box.box}
      opacity={seen}
      className="cursor-pointer"
      onClick={(event) => {
        event.stopPropagation()
        onSelect(box.box)
      }}
    >
      {grey && (
        <path
          d={curve(fromY + from, y + from, thin ? HAIRLINE : height - cited)}
          className={cn(
            fadeOf(emphasis),
            isDark(emphasis)
              ? SELECTED_FILL
              : thin
                ? 'fill-neutral-control/75'
                : 'fill-neutral-border'
          )}
        />
      )}
      {blue && (
        <path
          d={curve(fromY, y, thin ? HAIRLINE : Math.max(HAIRLINE, cited))}
          className={cn(
            fadeOf(emphasis),
            isDark(emphasis) || thin ? 'fill-un-blue/75' : 'fill-un-blue/45'
          )}
        />
      )}
    </g>
  )
}

function Bar({ box, seen, emphasis, onSelect }: PartProps) {
  const { x, y, height, cited } = box
  const { thin, blue, grey } = partsOf(box)
  const from = thin ? 0 : cited
  return (
    <g
      data-box={box.box}
      data-card-area={box.box}
      data-bar={box.box}
      opacity={seen}
      className="cursor-pointer"
      onClick={(event) => {
        event.stopPropagation()
        onSelect(box.box)
      }}
    >
      {grey && (
        <rect
          x={x}
          y={y + from}
          width={FLOW.bar}
          height={Math.max(thin ? 1 : 0, height - from)}
          className={cn(
            fadeOf(emphasis),
            isDark(emphasis) ? 'fill-neutral-text' : UNCITED_BAR
          )}
        />
      )}
      {blue && (
        <rect
          x={x}
          y={y}
          width={FLOW.bar}
          height={Math.max(1, cited)}
          className={cn(fadeOf(emphasis), 'fill-un-blue')}
        />
      )}
    </g>
  )
}
