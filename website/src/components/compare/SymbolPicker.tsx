'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeftRight } from 'lucide-react'
import look from '@/components/look/look.module.css'
import { srcAttrs } from '@/components/compare/src-attrs'
import { compareHref } from './classes'
import styles from './compare.module.css'

export interface PickerSuggestion {
  symbol: string
  title?: string
  year?: number | null
  /** Group heading in the list ("Previous version", "Same series"). */
  group: string
}

interface Item {
  symbol: string
  title: string
  year: number | null
  group: string
}

/** One symbol field with a light autocomplete: the given suggestions when
 * empty or unchanged, symbol and title matches from /compare/suggest while
 * typing. */
function SymbolField({
  label,
  index,
  value,
  onChange,
  onPick,
  suggestions,
  meta,
}: {
  label: string
  index: string
  value: string
  onChange: (value: string) => void
  onPick: (value: string) => void
  suggestions: PickerSuggestion[]
  meta: ReactNode
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState(false)
  const [remote, setRemote] = useState<Item[]>([])
  const [active, setActive] = useState(0)
  const timer = useRef<number>(0)

  useEffect(() => {
    if (!typed || value.trim().length < 2) return
    window.clearTimeout(timer.current)
    const controller = new AbortController()
    timer.current = window.setTimeout(() => {
      fetch(`/compare/suggest?q=${encodeURIComponent(value)}`, { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error(`Suggestions failed: ${response.status}`)
          const data = (await response.json()) as { items: Omit<Item, 'group'>[] }
          setRemote(data.items.map((item) => ({ ...item, group: 'Documents with text' })))
          setActive(0)
        })
        .catch((error: unknown) => {
          // A newer keystroke aborted this request; anything else is a bug.
          if ((error as Error).name !== 'AbortError') throw error
        })
    }, 120)
    return () => {
      window.clearTimeout(timer.current)
      controller.abort()
    }
  }, [typed, value])

  const items: Item[] = typed
    ? value.trim().length < 2
      ? []
      : remote
    : suggestions.map((s) => ({ symbol: s.symbol, title: s.title ?? '', year: s.year ?? null, group: s.group }))
  const show = open && items.length > 0

  const pick = (item: Item) => {
    onChange(item.symbol)
    setTyped(false)
    setOpen(false)
    onPick(item.symbol)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      setOpen(true)
      setActive((k) => Math.min(k + 1, items.length - 1))
      event.preventDefault()
    } else if (event.key === 'ArrowUp') {
      setActive((k) => Math.max(k - 1, 0))
      event.preventDefault()
    } else if (event.key === 'Enter' && show && items[active]) {
      pick(items[active])
      event.preventDefault()
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className={styles.doc}>
      <label htmlFor={id} className={styles.docTag}>
        <i aria-hidden>{index}</i>
        {label}
      </label>
      <input
        id={id}
        className={styles.symbolInput}
        value={value}
        autoComplete="off"
        spellCheck={false}
        role="combobox"
        aria-expanded={show}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        placeholder="Symbol, e.g. A/RES/78/120"
        onChange={(event) => {
          onChange(event.target.value)
          setTyped(true)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={onKeyDown}
        {...srcAttrs('data', 'digitallibrary.documents.document_symbol')}
      />
      <div className={styles.docMeta}>{meta}</div>
      {show && (
        <div id={`${id}-list`} role="listbox" className={styles.listbox}>
          {items.map((item, k) => (
            <div key={`${item.group}-${item.symbol}`}>
              {(k === 0 || items[k - 1].group !== item.group) && (
                <div className={styles.optionGroup} {...srcAttrs('agent', 'SymbolPicker')}>{item.group}</div>
              )}
              <div
                role="option"
                aria-selected={k === active}
                className={styles.option}
                onMouseDown={(event) => {
                  event.preventDefault()
                  pick(item)
                }}
                onMouseEnter={() => setActive(k)}
                {...srcAttrs('data', 'digitallibrary.documents (symbol, title, date)')}
              >
                <b>
                  {item.symbol}
                  {item.year ? ` · ${item.year}` : ''}
                </b>
                {item.title && <span>{item.title}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/** The pair of documents: two symbol fields, swap, compare. Give it a key
 * of the pair so the fields reset on navigation. */
export function SymbolPicker({
  a,
  b,
  metaA,
  metaB,
  suggestionsA,
  suggestionsB,
  view,
}: {
  a: string
  b: string
  metaA?: ReactNode
  metaB?: ReactNode
  suggestionsA: PickerSuggestion[]
  suggestionsB: PickerSuggestion[]
  view?: string
}) {
  const router = useRouter()
  const [valueA, setValueA] = useState(a)
  const [valueB, setValueB] = useState(b)

  const go = (nextA: string, nextB: string) => {
    if (!nextB.trim()) return
    router.push(nextA.trim() ? compareHref(nextA.trim(), nextB.trim(), view) : `/compare?b=${encodeURIComponent(nextB.trim())}`)
  }
  const changed = valueA.trim() !== a || valueB.trim() !== b

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        go(valueA, valueB)
      }}
    >
      <div className={styles.pair}>
        <SymbolField
          label="Older version"
          index="A"
          value={valueA}
          onChange={setValueA}
          onPick={(symbol) => go(symbol, valueB)}
          suggestions={suggestionsA}
          meta={metaA}
        />
        <button
          type="button"
          className={styles.swap}
          aria-label="Swap the two documents"
          title="Swap"
          onClick={() => go(valueB, valueA)}
        >
          <ArrowLeftRight aria-hidden className="size-4" />
        </button>
        <SymbolField
          label="Newer version"
          index="B"
          value={valueB}
          onChange={setValueB}
          onPick={(symbol) => go(valueA, symbol)}
          suggestions={suggestionsB}
          meta={metaB}
        />
      </div>
      {(changed || !a || !b) && (
        <button type="submit" className={`${look.action} justify-self-start`} data-variant="primary">
          Compare
        </button>
      )}
    </form>
  )
}
