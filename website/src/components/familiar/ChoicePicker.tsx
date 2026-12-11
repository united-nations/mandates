'use client'

import { Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export type ChoiceOption = { value: string; label: string }
export type ChoiceGroup = { label: string; options: ChoiceOption[] }

/** Lists longer than this get a search field. */
const SEARCH_FROM = 9

/**
 * One choice from a list, in the look of the design system (a popover with
 * a list, a search field for long lists, groups and a check on the chosen
 * option), in place of a native `<select>`. `variant="inline"` is a word
 * in a sentence (underlined, the chosen value in the link colour);
 * `variant="field"` is a control in a toolbar.
 */
export function ChoicePicker({
  label,
  any,
  value,
  groups,
  onChange,
  display,
  variant = 'inline',
  className,
}: {
  /** The accessible name of the control ("Mandating body"). */
  label: string
  /** The text for no choice ("any body"). */
  any: string
  value: string
  groups: ChoiceGroup[]
  onChange: (value: string | undefined) => void
  /** The text of a value that is not in the list (set by a link). */
  display?: (value: string) => string
  variant?: 'inline' | 'field'
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const options = groups.flatMap((group) => group.options)
  const chosen = options.find((option) => option.value === value)
  const text = value ? (chosen?.label ?? display?.(value) ?? value) : any
  const choose = (next: string | undefined) => {
    onChange(next)
    setOpen(false)
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${label}: ${text}`}
          data-chosen={value ? '' : undefined}
          className={cn(
            'inline-flex max-w-full cursor-pointer items-center gap-1 align-baseline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-un-blue',
            variant === 'inline'
              ? 'border-b border-muted-foreground px-0.5 leading-tight font-semibold text-foreground hover:border-foreground data-[chosen]:border-b-2 data-[chosen]:border-un-blue data-[chosen]:text-un-blue-text'
              : 'h-9 rounded-md border bg-white px-3 text-sm hover:bg-accent data-[chosen]:border-un-blue data-[chosen]:text-un-blue-text',
            className
          )}
        >
          <span className="truncate">{text}</span>
          <ChevronDown aria-hidden className="size-3.5 shrink-0 opacity-60" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-0">
        <Command>
          {options.length >= SEARCH_FROM && (
            <CommandInput placeholder={`Search ${label.toLowerCase()}`} />
          )}
          <CommandList className="max-h-80">
            <CommandEmpty>Nothing found.</CommandEmpty>
            <CommandGroup>
              <ChoiceItem
                label={any}
                selected={!value}
                onSelect={() => choose(undefined)}
              />
            </CommandGroup>
            {groups.map((group, index) => (
              <CommandGroup
                key={group.label || index}
                heading={group.label || undefined}
              >
                {group.options.map((option) => (
                  <ChoiceItem
                    key={option.value}
                    label={option.label}
                    selected={option.value === value}
                    onSelect={() => choose(option.value)}
                  />
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

function ChoiceItem({
  label,
  selected,
  onSelect,
}: {
  label: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <CommandItem
      value={label}
      onSelect={onSelect}
      className="cursor-pointer gap-2"
    >
      <Check
        aria-hidden
        className={cn(
          'size-4 shrink-0',
          selected ? 'opacity-100' : 'opacity-0'
        )}
      />
      <span className={cn('min-w-0', selected && 'font-semibold')}>
        {label}
      </span>
    </CommandItem>
  )
}
