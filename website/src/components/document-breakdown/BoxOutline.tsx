'use client'

import {
  emphasisOf,
  isBold,
  isDark,
  SELECTED_NAME,
  ToggleButton,
  toggleLabel,
  type ChartActions,
} from '@/components/document-breakdown/ChartParts'
import {
  besideCount,
  boxName,
  countText,
  divisionOf,
} from '@/lib/document-breakdown/sentences'
import {
  isOpen,
  partsShown,
  type View,
} from '@/lib/document-breakdown/view-state'
import { views } from '@/lib/document-breakdown/words'
import { cn } from '@/lib/utils'

export function BoxOutline({
  view,
  onSelect,
  onToggle,
}: ChartActions & { view: View }) {
  return (
    <ul aria-label={views[view.tree.key].title} className="@container">
      <OutlineRow view={view} box={0} onSelect={onSelect} onToggle={onToggle} />
    </ul>
  )
}

function OutlineRow({
  view,
  box,
  onSelect,
  onToggle,
}: ChartActions & { view: View; box: number }) {
  const { tree, state, counts } = view
  const { documents, cited } = counts[box]
  const beside = besideCount(view, box)
  const parts = partsShown(view, box)
  const open = isOpen(view, box)
  const emphasis = emphasisOf(view, box)
  const chosen = emphasis === 'chosen'
  return (
    <li>
      <div
        className={cn(
          'flex items-start gap-2.5 py-1.5 transition-opacity duration-200',
          emphasis === 'faded' && 'opacity-45'
        )}
      >
        {box > 0 && parts.length > 0 ? (
          <span className="pt-px">
            <ToggleButton
              box={box}
              label={toggleLabel(view, box, open)}
              open={open}
              marked={state.lastToggled === box}
              onToggle={onToggle}
            />
          </span>
        ) : (
          box > 0 && <span className="w-4.5 shrink-0" />
        )}
        <button
          type="button"
          data-select={box}
          aria-pressed={chosen}
          onClick={() => onSelect(box)}
          className={cn(
            'min-w-0 flex-1 cursor-pointer rounded-sm text-left text-sm focus-visible:ring-2 focus-visible:ring-un-black focus-visible:ring-offset-4 focus-visible:outline-none',
            chosen && SELECTED_NAME
          )}
        >
          <span
            className={cn(
              'block leading-snug text-pretty',
              isBold(view, box) && 'font-bold'
            )}
          >
            {boxName(view, box)}
          </span>
          <span className="block tabular-nums">
            <span className={isBold(view, box) ? 'font-bold' : 'font-medium'}>
              {countText(view, box)}
            </span>
            {beside && <span> · {beside}</span>}
          </span>
          <span
            aria-hidden
            className="mt-1 flex h-2 min-w-px overflow-hidden rounded-xs forced-color-adjust-none"
            style={{
              width: `calc((100cqw - 5rem) * ${documents / counts[0].documents})`,
            }}
          >
            <span
              className="bg-un-blue"
              style={{ width: `${(cited / documents) * 100}%` }}
            />
            <span
              className={cn(
                'flex-1',
                isDark(emphasis) ? 'bg-neutral-text' : 'bg-neutral-control/65'
              )}
            />
          </span>
        </button>
      </div>
      {open && (
        <div
          className={cn(
            'border-l-[1.5px] border-neutral-control/65 pl-3',
            box > 0 && 'ml-2'
          )}
        >
          <p className="pt-1.5 text-[0.8125rem] font-bold">
            {divisionOf(tree, box)}
          </p>
          <ul>
            {parts.map((part) => (
              <OutlineRow
                key={part}
                view={view}
                box={part}
                onSelect={onSelect}
                onToggle={onToggle}
              />
            ))}
          </ul>
        </div>
      )}
    </li>
  )
}
