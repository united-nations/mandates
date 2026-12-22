'use client'

import { SearchInput } from '@un-eosg/ui/components/search-input'
import { SegmentedControl } from '@un-eosg/ui/components/segmented-control'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  startTransition,
  useEffect,
  useOptimistic,
  useRef,
  useState,
} from 'react'

const TYPING_PAUSE_MS = 300

/** The choice of list and the symbol searched for, both kept in the URL. */
export function DocumentListControls({
  label,
  options,
  list,
  searchLabel,
  symbol,
}: {
  label: string
  options: { value: string; label: string }[]
  list: string
  searchLabel: string
  symbol: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const inputRef = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)
  // What was last asked for, until the page shows it.
  const [view, setView] = useOptimistic({ list, symbol })
  // What is being typed, until it is searched for.
  const [typed, setTyped] = useState<string>()
  const text = typed ?? view.symbol

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const show = (next: { list: string; symbol: string }) => {
    window.clearTimeout(timer.current)
    setTyped(undefined)
    const params = new URLSearchParams(searchParams.toString())
    params.set('list', next.list)
    if (next.symbol) params.set('symbol', next.symbol)
    else params.delete('symbol')
    params.delete('page')
    startTransition(() => {
      setView(next)
      router.replace(`${pathname}?${params}`, { scroll: false })
    })
  }
  const search = (value: string) => {
    setTyped(value)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(
      () => show({ list: view.list, symbol: value }),
      TYPING_PAUSE_MS
    )
  }

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <SegmentedControl
        label={label}
        options={options}
        value={view.list}
        onValueChange={(value) => show({ list: value, symbol: text })}
      />
      <div className="w-full sm:w-64">
        <SearchInput
          ref={inputRef}
          aria-label={searchLabel}
          placeholder={searchLabel}
          className="focus-visible:ring-2 focus-visible:ring-un-blue"
          value={text}
          onChange={(event) => search(event.target.value)}
          showClear
          onClear={() => {
            show({ list: view.list, symbol: '' })
            inputRef.current?.focus()
          }}
        />
      </div>
    </div>
  )
}
