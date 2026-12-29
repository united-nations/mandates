'use client'

import { memo, type KeyboardEvent, type MouseEvent } from 'react'
import { isWithin } from '@/lib/document-breakdown/breakdown'
import { wordsFor } from '@/lib/document-breakdown/sentences'
import type { View } from '@/lib/document-breakdown/view-state'
import { viewSettings } from '@/lib/document-breakdown/views'
import { page } from '@/lib/document-breakdown/words'
import { cn } from '@/lib/utils'

export interface ChartActions {
  onSelect: (box: number | null) => void
  onToggle: (box: number) => void
}

export type Emphasis = 'plain' | 'chosen' | 'inside' | 'faded'

export function emphasisOf({ tree, state }: View, box: number): Emphasis {
  const { selected } = state
  if (selected === null) return 'plain'
  if (selected === box) return 'chosen'
  if (isWithin(tree, box, selected)) return 'inside'
  return isWithin(tree, selected, box) ? 'plain' : 'faded'
}

export const isDark = (emphasis: Emphasis) =>
  emphasis === 'chosen' || emphasis === 'inside'

export const UNCITED_BAR =
  'fill-[color-mix(in_srgb,var(--color-neutral-control)_65%,var(--color-un-white))]'

export const SELECTED_FILL =
  'fill-[color-mix(in_srgb,var(--color-neutral-control)_55%,var(--color-un-white))]'

export const SELECTED_NAME =
  'rounded-xs bg-neutral-border shadow-[0_0_0_4px_var(--color-neutral-border)]'

export const isBold = ({ tree }: View, box: number) =>
  viewSettings[tree.key].bold.includes(tree.boxes[box].meaning)

export const toggleLabel = ({ tree }: View, box: number, open: boolean) =>
  `${open ? page.close : page.open} ${wordsFor(tree, box).label}`

export const pressable = (act: () => void) => ({
  role: 'button',
  tabIndex: 0,
  onClick: (event: MouseEvent) => {
    event.stopPropagation()
    act()
  },
  onKeyDown: (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    event.stopPropagation()
    act()
  },
})

export function SvgToggle({
  box,
  label,
  open,
  marked,
  x,
  y,
  onToggle,
}: {
  box: number
  label: string
  open: boolean
  marked: boolean
  x: number
  y: number
  onToggle: (box: number) => void
}) {
  return (
    <g
      {...pressable(() => onToggle(box))}
      aria-expanded={open}
      aria-label={label}
      data-toggle={box}
      transform={`translate(${x} ${y})`}
      className="group/toggle cursor-pointer outline-none"
    >
      <rect
        x={-3}
        y={-3}
        width={24}
        height={24}
        rx={5}
        strokeWidth={2}
        className="fill-transparent group-focus-visible/toggle:stroke-un-black"
      />
      <rect
        x={0.5}
        y={0.5}
        width={17}
        height={17}
        rx={4}
        strokeWidth={marked ? 2.5 : 1}
        className={cn(
          open
            ? 'fill-neutral-text'
            : 'fill-un-white group-hover/toggle:fill-neutral-border',
          marked ? 'stroke-un-black' : 'stroke-neutral-text'
        )}
      />
      <path
        d={open ? 'M5 9H13' : 'M5 9H13M9 5V13'}
        strokeWidth={1.6}
        className={open ? 'stroke-un-white' : 'stroke-un-black'}
      />
    </g>
  )
}

export function ToggleButton({
  box,
  label,
  open,
  marked,
  onToggle,
}: {
  box: number
  label: string
  open: boolean
  marked: boolean
  onToggle: (box: number) => void
}) {
  return (
    <button
      type="button"
      data-toggle={box}
      aria-expanded={open}
      aria-label={label}
      onClick={() => onToggle(box)}
      className={cn(
        'relative inline-flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-neutral-text align-[-3px] after:absolute after:-inset-2 focus-visible:ring-2 focus-visible:ring-un-black focus-visible:ring-offset-2 focus-visible:outline-none',
        open
          ? 'bg-neutral-text text-un-white'
          : 'bg-un-white text-un-black hover:bg-neutral-border',
        marked && 'border-un-black ring-1 ring-un-black'
      )}
    >
      <svg aria-hidden viewBox="0 0 18 18" className="size-4.5 shrink-0">
        <path
          d={open ? 'M5 9H13' : 'M5 9H13M9 5V13'}
          strokeWidth={1.6}
          stroke="currentColor"
        />
      </svg>
    </button>
  )
}

export const SvgLabel = memo(function SvgLabel({
  lines,
  count,
  beside,
  bold,
  strongName,
  size = 14,
  line = 18,
  onOneLine,
  besideBelow,
  division,
  divisionBelow,
  halo,
}: {
  lines: string
  count: string
  beside: string
  bold: boolean
  strongName?: boolean
  size?: number
  line?: number
  onOneLine: boolean
  besideBelow?: boolean
  division?: string
  divisionBelow?: boolean
  halo?: boolean
}) {
  const names = lines.split('\n')
  const baseline = (row: number) => 14 + row * line
  const weight = bold ? 'font-bold' : 'font-medium'
  return (
    <text
      fontSize={size}
      className={cn(
        'fill-foreground',
        halo && 'stroke-un-white stroke-4 [paint-order:stroke]'
      )}
      strokeLinejoin="round"
    >
      {names.map((name, row) => (
        <tspan
          key={row}
          x={0}
          y={baseline(row)}
          className={cn(
            'group-hover/box:underline',
            strongName || bold ? weight : undefined
          )}
        >
          {name}
        </tspan>
      ))}
      <tspan
        className={weight}
        {...(onOneLine ? { dx: 10 } : { x: 0, y: baseline(names.length) })}
      >
        {count}
      </tspan>
      {beside && (
        <tspan
          {...(besideBelow ? { x: 0, y: baseline(names.length + 1) } : {})}
        >
          {besideBelow ? beside : ` · ${beside}`}
        </tspan>
      )}
      {division && (
        <tspan
          className="fill-muted-foreground"
          {...(divisionBelow ? { x: 0, y: baseline(1) } : {})}
        >
          {divisionBelow ? division : ` · ${division}`}
        </tspan>
      )}
    </text>
  )
})
