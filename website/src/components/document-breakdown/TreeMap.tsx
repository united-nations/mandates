'use client'

import { ChevronRight } from 'lucide-react'
import { useMemo } from 'react'
import {
  emphasisOf,
  isBold,
  isDark,
  pressable,
  SELECTED_FILL,
  SELECTED_NAME,
  SvgLabel,
  SvgToggle,
  ToggleButton,
  toggleLabel,
  type ChartActions,
} from '@/components/document-breakdown/ChartParts'
import type { ChartSpace } from '@/components/document-breakdown/use-chart-space'
import {
  useMovement,
  type PlanScene,
} from '@/components/document-breakdown/use-movement'
import { lineage } from '@/lib/document-breakdown/breakdown'
import {
  atRest,
  frameAt,
  planMove,
  treeMapMotion,
  type Frame,
} from '@/lib/document-breakdown/movement'
import {
  besideCount,
  boxName,
  countText,
  describe,
  divisionInLine,
} from '@/lib/document-breakdown/sentences'
import {
  layoutTreeMap,
  type TreeMapBox,
} from '@/lib/document-breakdown/tree-map-layout'
import { partsShown, type View } from '@/lib/document-breakdown/view-state'
import { page, views } from '@/lib/document-breakdown/words'
import { cn } from '@/lib/utils'

export const TREE_MAP_FRAME = 10

const LINK =
  'cursor-pointer rounded-sm hover:underline focus-visible:ring-2 focus-visible:ring-un-black focus-visible:outline-none'

type Scene = Frame<TreeMapBox>

export function TreeMap({
  view,
  layoutView,
  space,
  onSelect,
  onToggle,
  onGoTo,
}: ChartActions & {
  view: View
  layoutView: View
  space: ChartSpace
  onGoTo: (box: number) => void
}) {
  const { tree, state } = view
  const width = space.width - TREE_MAP_FRAME
  const layout = useMemo(
    () => layoutTreeMap(layoutView, width, space.measure),
    [layoutView, width, space]
  )
  const target = useMemo(() => atRest(layout.boxes), [layout])
  const plan: PlanScene<Scene> = (shown, next) => {
    const move = planMove(
      shown,
      new Map([...next].map(([n, { box }]) => [n, box])),
      (box) => tree.boxes[box].parent,
      treeMapMotion
    )
    return (time) => frameAt(move, time, treeMapMotion)
  }
  const scene = useMovement(target, space, plan)

  return (
    <div>
      <div
        data-card-area={layout.root}
        className="border-[1.5px] border-neutral-control/65 px-[3.5px] pb-[3.5px]"
      >
        <Trail
          view={view}
          root={layout.root}
          onSelect={onSelect}
          onToggle={onToggle}
          onGoTo={onGoTo}
        />
        <svg
          role="group"
          aria-label={views[tree.key].title}
          width={width}
          height={layout.height}
          viewBox={`0 0 ${width} ${layout.height}`}
          className="block"
          onClick={() => state.selected !== null && onSelect(null)}
        >
          {[...scene.values()].map(({ box, seen, ink }) => (
            <Tile
              key={box.box}
              view={view}
              box={box}
              seen={seen}
              ink={ink}
              onSelect={onSelect}
              onToggle={onToggle}
            />
          ))}
        </svg>
      </div>
      <BoxesNamedBelow
        view={view}
        heading={page.tooSmallToLabel}
        boxes={layout.unlabelled}
        onSelect={onSelect}
        onToggle={onToggle}
      />
      <BoxesNamedBelow
        view={view}
        heading={page.tooSmallToOpen}
        boxes={layout.tooSmallToOpen}
        onSelect={onSelect}
        onToggle={onToggle}
      />
    </div>
  )
}

function Tile({
  view,
  box,
  seen,
  ink,
  onSelect,
  onToggle,
}: ChartActions & {
  view: View
  box: TreeMapBox
  seen: number
  ink: number
}) {
  const { x, y, width, height, cited, label, open, hasButton } = box
  const n = box.box
  const emphasis = emphasisOf(view, n)
  const chosen = emphasis === 'chosen'
  const blue = height * cited
  return (
    <g data-box={n} data-card-area={n} opacity={seen}>
      <g
        className={cn(
          'transition-opacity duration-200',
          emphasis === 'faded' && 'opacity-35'
        )}
      >
        <g
          {...pressable(() => onSelect(n))}
          aria-pressed={view.state.selected === n}
          aria-label={`${boxName(view, n)}. ${describe(view, n).main}`}
          data-select={n}
          className="group/box cursor-pointer outline-none"
        >
          {!open && (
            <>
              <rect
                x={x}
                y={y}
                width={width}
                height={Math.max(0, height - blue)}
                className={cn(
                  'transition-[fill] duration-200',
                  isDark(emphasis) ? SELECTED_FILL : 'fill-neutral-border'
                )}
              />
              <rect
                x={x}
                y={y + height - blue}
                width={width}
                height={blue}
                className="fill-un-blue"
              />
            </>
          )}
          <rect
            x={x + 0.75}
            y={y + 0.75}
            width={Math.max(0, width - 1.5)}
            height={Math.max(0, height - 1.5)}
            strokeWidth={chosen || open ? 1.5 : 1}
            className={cn(
              'transition-[fill,stroke] duration-200',
              chosen
                ? 'stroke-neutral-text'
                : isDark(emphasis)
                  ? 'stroke-neutral-control'
                  : 'stroke-neutral-control/65',
              open
                ? chosen
                  ? 'fill-neutral-border'
                  : 'fill-un-white'
                : 'fill-transparent'
            )}
          />
          <rect
            x={x + 2.5}
            y={y + 2.5}
            width={Math.max(0, width - 5)}
            height={Math.max(0, height - 5)}
            strokeWidth={5}
            className="fill-transparent group-focus-visible/box:stroke-un-white"
          />
          <rect
            x={x + 2.5}
            y={y + 2.5}
            width={Math.max(0, width - 5)}
            height={Math.max(0, height - 5)}
            strokeWidth={2}
            className="fill-transparent group-focus-visible/box:stroke-un-black"
          />
          {label && (
            <g
              transform={`translate(${x + label.left} ${y + label.top - 1})`}
              opacity={ink}
            >
              <SvgLabel
                lines={label.lines.join('\n')}
                count={countText(view, n)}
                beside={label.beside}
                bold={isBold(view, n)}
                strongName
                size={label.size}
                line={label.line}
                onOneLine={label.onOneLine}
                besideBelow={label.besideBelow}
                division={label.division}
                divisionBelow={label.divisionBelow}
              />
            </g>
          )}
        </g>
        {hasButton && label && (
          <SvgToggle
            box={n}
            label={toggleLabel(view, n, open)}
            open={open}
            marked={view.state.lastToggled === n}
            x={x + 7}
            y={y + Math.min(6, label.top)}
            onToggle={onToggle}
          />
        )}
      </g>
    </g>
  )
}

function Trail({
  view,
  root,
  onSelect,
  onToggle,
  onGoTo,
}: ChartActions & {
  view: View
  root: number
  onGoTo: (box: number) => void
}) {
  const { tree, state } = view
  const beside = besideCount(view, root)
  return (
    <div className="flex min-h-8.5 flex-wrap items-center gap-x-2 gap-y-0.5 px-1.5 py-1 text-sm">
      {lineage(tree, root)
        .slice(0, -1)
        .map((box) => (
          <span key={box} className="inline-flex items-center gap-1">
            <button
              type="button"
              data-box={box}
              data-card-area={`trail-${box}`}
              onClick={() => onGoTo(box)}
              className={cn(LINK, 'text-un-blue-text')}
            >
              {boxName(view, box)}
            </button>
            <ChevronRight
              aria-hidden
              className="size-3.5 text-muted-foreground"
            />
          </span>
        ))}
      {root > 0 && (
        <ToggleButton
          key={`toggle ${root}`}
          box={root}
          label={toggleLabel(view, root, true)}
          open
          marked={state.lastToggled === root}
          onToggle={onToggle}
        />
      )}
      <button
        key={root}
        type="button"
        data-box={root}
        data-select={root}
        aria-pressed={state.selected === root}
        onClick={() => onSelect(root)}
        className={cn(
          LINK,
          'font-medium',
          state.selected === root && SELECTED_NAME
        )}
      >
        {boxName(view, root)}
      </button>
      <span className="font-medium">
        {countText(view, root)}
        {beside && <span className="font-normal"> · {beside}</span>}
      </span>
      <span className="text-muted-foreground">
        · {divisionInLine(tree, root)}
      </span>
    </div>
  )
}

function BoxesNamedBelow({
  view,
  heading,
  boxes,
  onSelect,
  onToggle,
}: ChartActions & { view: View; heading: string; boxes: number[] }) {
  if (boxes.length === 0) return null
  const { state } = view
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
      {heading}
      {boxes.map((box) => (
        <span key={box} className="inline-flex items-center gap-1.5">
          <button
            type="button"
            data-box={box}
            data-select={box}
            data-card-area={`below-${box}`}
            aria-pressed={state.selected === box}
            onClick={() => onSelect(box)}
            className={cn(
              LINK,
              'text-left text-foreground',
              state.selected === box && SELECTED_NAME
            )}
          >
            {boxName(view, box)}, {countText(view, box)}
          </button>
          {partsShown(view, box).length > 0 && (
            <ToggleButton
              box={box}
              label={toggleLabel(view, box, false)}
              open={false}
              marked={state.lastToggled === box}
              onToggle={onToggle}
            />
          )}
        </span>
      ))}
    </p>
  )
}
