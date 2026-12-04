'use client'

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { ArrowDown, ArrowUp, ChevronRight, Columns2, ListFilter, Rows3 } from 'lucide-react'
import { PillToggle } from '@/components/look/PillToggle'
import { Src } from '@/components/look/SourceOverlay'
import { srcAttrs } from '@/components/compare/src-attrs'
import type { ChangeClass, DiffRow, ParagraphKind, Segment } from '#lib/diff/core/types'
import type { Comparison } from '@/lib/diff/source'
import { CLASS_META, CLASS_ORDER, percent } from './classes'
import { MiniMap } from './MiniMap'
import styles from './compare.module.css'

export type CompareViewMode = 'side' | 'inline' | 'changes'

const VIEWS: { value: CompareViewMode; label: string; icon: typeof Columns2 }[] = [
  { value: 'side', label: 'Side by side', icon: Columns2 },
  { value: 'inline', label: 'Inline', icon: Rows3 },
  { value: 'changes', label: 'Changes only', icon: ListFilter },
]

const PART_NAMES: Record<ParagraphKind, string> = {
  preambular: 'Preamble',
  operative: 'Operative part',
  other: '',
}

function Segments({ segments, side }: { segments: Segment[]; side: 'a' | 'b' | 'both' }) {
  return (
    <>
      {segments.map((s, k) => {
        if (s.op === 'equal') return <Fragment key={k}>{s.text}</Fragment>
        if (s.op === 'delete')
          return side === 'b' ? null : (
            <del key={k} aria-label={`removed: ${s.text}`}>
              {s.text}
            </del>
          )
        return side === 'a' ? null : (
          <ins key={k} aria-label={`added: ${s.text}`}>
            {s.text}
          </ins>
        )
      })}
    </>
  )
}

/** The id a row is reachable by: the newer anchor, else the older one. */
const NARROW = '(max-width: 47.99rem)'
function subscribeNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const isNarrow = () => window.matchMedia(NARROW).matches

const rowId = (c: Comparison, row: DiffRow) =>
  row.b !== null ? `b-${c.labelsB[row.b].id}` : `a-${c.labelsA[row.a!].id}`

export function CompareView({
  comparison,
  initialView,
}: {
  comparison: Comparison
  /** From ?view=; null = not chosen (narrow screens then read inline). */
  initialView: CompareViewMode | null
}) {
  const c = comparison
  const { rows } = c.result
  const { summary } = c.result
  const [view, setView] = useState<CompareViewMode>(initialView ?? 'side')
  const [auto, setAuto] = useState(initialView === null)
  const [current, setCurrent] = useState<number | null>(null)
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set())
  const [visible, setVisible] = useState<[number, number]>([0, 0])
  const rowRefs = useRef<(HTMLElement | null)[]>([])

  const setRowRef = useCallback(
    (k: number) => (el: HTMLDivElement | null) => {
      rowRefs.current[k] = el
    },
    []
  )

  const changes = useMemo(
    () => rows.flatMap((row, k) => (row.cls === 'unchanged' ? [] : [k])),
    [rows]
  )

  // On a phone with no explicit choice, read inline (CSS already shows the
  // inline text before hydration; this keeps the toggle in step).
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrow, () => false)
  const shown: CompareViewMode = auto && narrow && view === 'side' ? 'inline' : view

  const chooseView = useCallback((next: CompareViewMode) => {
    setView(next)
    setAuto(false)
    const url = new URL(window.location.href)
    url.searchParams.set('view', next)
    window.history.replaceState(window.history.state, '', url)
  }, [])

  /** Part of the document each row belongs to, for headings. */
  const partOf = useCallback(
    (row: DiffRow) => {
      const p = row.b !== null ? c.result.b[row.b] : c.result.a[row.a!]
      if (p.group) return p.group
      if (p.kind !== 'other') return PART_NAMES[p.kind]
      return null
    },
    [c]
  )

  // Unchanged runs fold in "Changes only".
  const runOf = useMemo(() => {
    const out = new Int32Array(rows.length).fill(-1)
    let start = -1
    rows.forEach((row, k) => {
      if (row.cls === 'unchanged') {
        if (start < 0) start = k
        out[k] = start
      } else start = -1
    })
    return out
  }, [rows])

  const scrollToRow = useCallback(
    (k: number, behavior: ScrollBehavior = 'smooth') => {
      if (shown === 'changes' && rows[k].cls === 'unchanged') {
        setExpanded((prev) => new Set(prev).add(runOf[k]))
      }
      setCurrent(k)
      requestAnimationFrame(() => {
        rowRefs.current[k]?.scrollIntoView({ behavior, block: 'center' })
        const url = new URL(window.location.href)
        url.hash = rowId(c, rows[k])
        window.history.replaceState(window.history.state, '', url)
      })
    },
    [c, rows, runOf, shown]
  )

  const step = useCallback(
    (dir: 1 | -1) => {
      if (!changes.length) return
      // From the current change when it is on screen, else from the screen.
      let from = current
      const el = from !== null ? rowRefs.current[from] : null
      const box = el?.getBoundingClientRect()
      if (!box || box.bottom < 0 || box.top > window.innerHeight) {
        from = dir === 1 ? visible[0] - 1 : visible[1] + 1
      }
      const next =
        dir === 1
          ? changes.find((k) => k > (from ?? -1))
          : [...changes].reverse().find((k) => k < (from ?? rows.length))
      if (next !== undefined) scrollToRow(next)
    },
    [changes, current, rows.length, scrollToRow, visible]
  )

  // Keyboard: j / k next and previous change; 1 2 3 views.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return
      if (event.key === 'j') step(1)
      else if (event.key === 'k') step(-1)
      else if (event.key === '1') chooseView('side')
      else if (event.key === '2') chooseView('inline')
      else if (event.key === '3') chooseView('changes')
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [chooseView, step])

  // Which rows are on screen, for the mini-map's viewport box.
  useEffect(() => {
    const onScreen = new Set<number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const k = Number((entry.target as HTMLElement).dataset.row)
          if (entry.isIntersecting) onScreen.add(k)
          else onScreen.delete(k)
        }
        if (onScreen.size) {
          const list = [...onScreen]
          setVisible([Math.min(...list), Math.max(...list)])
        }
      },
      { rootMargin: '-56px 0px 0px 0px' }
    )
    rowRefs.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [shown, expanded, rows.length])

  // Open the row named in the hash (a shared link).
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) return
    const k = rows.findIndex((row) => rowId(c, row) === id)
    if (k < 0) return
    const timer = window.setTimeout(() => scrollToRow(k, 'auto'), 0)
    return () => window.clearTimeout(timer)
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const tickLabels = useMemo(
    () => rows.map((row) => (row.b !== null ? c.labelsB[row.b].label : c.labelsA[row.a!].label)),
    [c, rows]
  )
  const changeIndex = current !== null ? changes.indexOf(current) : -1
  const labelA = (row: DiffRow) => (row.a !== null ? c.labelsA[row.a].label : '')
  const labelB = (row: DiffRow) => (row.b !== null ? c.labelsB[row.b].label : '')
  const quoteA = (row: DiffRow) => `${c.a.symbol} ${labelA(row)}`
  const quoteB = (row: DiffRow) => `${c.b.symbol} ${labelB(row)}`

  const tag = (row: DiffRow) => {
    if (row.cls === 'unchanged') return null
    let text: string = CLASS_META[row.cls].label
    if (row.cls === 'moved') text = `Moved from ${labelA(row) || 'elsewhere'}${row.alsoReworded ? ', reworded' : ''}`
    return (
      <span className={styles.tag} {...srcAttrs('data', 'src/lib/diff (diffParagraphs)', `Class "${row.cls}", word similarity ${row.similarity.toFixed(2)}`)}>
        {text}
        {row.minor && <span className={styles.minor}>&nbsp;· only numbers or dates</span>}
      </span>
    )
  }

  const inlineText = (row: DiffRow) => {
    if (row.segments) return <Segments segments={row.segments} side="both" />
    if (row.cls === 'removed') return <del>{c.result.a[row.a!].text}</del>
    if (row.cls === 'added') return <ins>{c.result.b[row.b!].text}</ins>
    return c.result.b[row.b!].text
  }

  const inlineLabel = (row: DiffRow) => {
    const b = labelB(row)
    const a = labelA(row)
    return (
      <>
        <span>{b || a}</span>
        {b && a && a !== b && <s title={`${a} in ${c.a.symbol}`}>{a}</s>}
        {tag(row)}
      </>
    )
  }

  const renderRow = (row: DiffRow, k: number): ReactNode => {
    const common = {
      id: rowId(c, row),
      ref: setRowRef(k),
      className: styles.row,
      'data-row': k,
      'data-cls': row.cls,
      'data-level': (row.b !== null ? c.result.b[row.b] : c.result.a[row.a!]).level ?? 1,
      'data-current': current === k ? '' : undefined,
    }
    if (shown === 'side') {
      return (
        <div key={k} {...common} data-view="side" data-auto={auto ? '' : undefined}>
          {row.a !== null ? (
            <div className={styles.cell}>
              <div className={styles.label}>
                <span>{labelA(row)}</span>
                {row.b === null && tag(row)}
              </div>
              <p className={styles.text} {...srcAttrs('quote', quoteA(row), 'Paragraph text from digitallibrary.document_paragraphs; highlights computed by src/lib/diff')}>
                {row.segments ? <Segments segments={row.segments} side="a" /> : c.result.a[row.a].text}
              </p>
            </div>
          ) : (
            <div className={styles.cell} data-empty="" aria-label="Not in the older version" />
          )}
          {row.b !== null ? (
            <div className={styles.cell}>
              <div className={styles.label}>
                <span>{labelB(row)}</span>
                {tag(row)}
              </div>
              <p className={styles.text} {...srcAttrs('quote', quoteB(row), 'Paragraph text from digitallibrary.document_paragraphs; highlights computed by src/lib/diff')}>
                {row.segments ? <Segments segments={row.segments} side="b" /> : c.result.b[row.b].text}
              </p>
            </div>
          ) : (
            <div className={styles.cell} data-empty="" aria-label="Not in the newer version" />
          )}
          {auto && (
            <div className={styles.inlineCell}>
              <div className={styles.label}>{inlineLabel(row)}</div>
              <p className={styles.text} {...srcAttrs('quote', quoteB(row))}>
                {inlineText(row)}
              </p>
            </div>
          )}
        </div>
      )
    }
    return (
      <div key={k} {...common} data-view={shown}>
        <div>
          <div className={styles.label}>{inlineLabel(row)}</div>
          <p className={styles.text} {...srcAttrs('quote', row.b !== null ? quoteB(row) : quoteA(row), 'Paragraph text from digitallibrary.document_paragraphs; highlights computed by src/lib/diff')}>
            {inlineText(row)}
          </p>
        </div>
      </div>
    )
  }

  // Build the list with part headings and, in "Changes only", folds.
  const body: ReactNode[] = []
  let part: string | null | undefined
  for (let k = 0; k < rows.length; k++) {
    const row = rows[k]
    const p = partOf(row)
    if (p && p !== part) {
      body.push(
        <h2 key={`h${k}`} className={styles.partHeading} {...srcAttrs('data', 'document_paragraphs.paragraph_type / annex_index')}>
          {p}
        </h2>
      )
    }
    if (p) part = p
    if (shown === 'changes' && row.cls === 'unchanged' && !expanded.has(runOf[k])) {
      if (runOf[k] === k) {
        let end = k
        while (end + 1 < rows.length && runOf[end + 1] === k) end++
        const first = labelB(rows[k])
        const last = labelB(rows[end])
        const n = end - k + 1
        body.push(
          <button
            key={`f${k}`}
            type="button"
            className={styles.fold}
            onClick={() => setExpanded((prev) => new Set(prev).add(k))}
            {...srcAttrs('agent', 'CompareView fold')}
          >
            <ChevronRight aria-hidden className="size-4" />
            {n} unchanged paragraph{n === 1 ? '' : 's'}
            {first && <span>· {first === last ? first : `${first} – ${last}`}</span>}
          </button>
        )
      }
      continue
    }
    body.push(renderRow(row, k))
  }

  const parts = (['preambular', 'operative'] as const).filter(
    (kind) => CLASS_ORDER.some((cls) => summary.byKind[kind][cls] > 0)
  )
  const firstOf = (cls: ChangeClass) => rows.findIndex((row) => row.cls === cls)

  return (
    <div>
      <section className={styles.summary} aria-label="Summary of the changes">
        <div className={styles.share} {...srcAttrs('data', 'src/lib/diff summary.unchangedShare', `2 × words kept / (words in ${c.a.symbol} + words in ${c.b.symbol}) = 2 × ${summary.wordsKept} / (${summary.wordsA} + ${summary.wordsB})`)}>
          <span className={styles.shareNumber}>{percent(summary.unchangedShare)}</span>
          <span className={styles.shareLabel}>of the wording is unchanged</span>
        </div>
        <div className={styles.chips} role="list">
          {CLASS_ORDER.map((cls) => {
            const n = summary.counts[cls]
            return (
              <button
                key={cls}
                type="button"
                role="listitem"
                className={styles.chipButton}
                data-cls={cls}
                disabled={!n || cls === 'unchanged'}
                onClick={() => n && scrollToRow(firstOf(cls))}
                title={`${CLASS_META[cls].meaning}${n && cls !== 'unchanged' ? ' Click to go to the first one.' : ''}`}
                {...srcAttrs('data', 'src/lib/diff summary.counts', `Paragraphs of class "${cls}"`)}
              >
                <span className={styles.dot} aria-hidden />
                <b>{n}</b> {CLASS_META[cls].label.toLowerCase()}
                {cls === 'reworded' && summary.minorRewordings > 0 && (
                  <span className={styles.minor}>({summary.minorRewordings} only numbers or dates)</span>
                )}
              </button>
            )
          })}
        </div>
        {parts.length > 0 && (
          <div className={styles.parts}>
            {parts.map((kind) => {
              const counts = summary.byKind[kind]
              const total = CLASS_ORDER.reduce((s, cls) => s + counts[cls], 0)
              return (
                <Fragment key={kind}>
                  <span>{PART_NAMES[kind]}</span>
                  <span className={styles.bar} role="img" aria-label={`${PART_NAMES[kind]}: ${CLASS_ORDER.map((cls) => `${counts[cls]} ${CLASS_META[cls].label.toLowerCase()}`).join(', ')}`} {...srcAttrs('data', `src/lib/diff summary.byKind.${kind}`)}>
                    {CLASS_ORDER.map((cls) =>
                      counts[cls] ? <span key={cls} data-cls={cls} style={{ flexGrow: counts[cls] }} /> : null
                    )}
                  </span>
                  <span {...srcAttrs('data', `src/lib/diff summary.byKind.${kind}`)}>
                    {total - counts.unchanged} of {total} changed
                  </span>
                </Fragment>
              )
            })}
          </div>
        )}
        <p className={styles.meaning}>
          <Src kind="agent" from="CompareView summary legend">
            Compared paragraph by paragraph, {c.a.symbol} → {c.b.symbol}.{' '}
            {CLASS_ORDER.map((cls) => (
              <Fragment key={cls}>
                <b>{CLASS_META[cls].label}:</b> {CLASS_META[cls].meaning.toLowerCase()}{' '}
              </Fragment>
            ))}
            Paragraph numbers, mastheads, footnotes and vote lists are not compared.
          </Src>
        </p>
      </section>

      <div className={styles.toolbar}>
        <PillToggle
          label="View"
          value={shown}
          onChange={chooseView}
          options={VIEWS.map(({ value, label, icon }) => ({ value, label, icon }))}
        />
        <div className={styles.nav}>
          <button type="button" className={styles.navButton} onClick={() => step(-1)} aria-label="Previous change">
            <ArrowUp aria-hidden className="size-4" />
            <kbd className={`${styles.key} ${styles.navHint}`}>k</kbd>
          </button>
          <span aria-live="polite" {...srcAttrs('data', 'src/lib/diff rows')}>
            {changes.length === 0
              ? 'No changes'
              : changeIndex >= 0
                ? `Change ${changeIndex + 1} of ${changes.length}`
                : `${changes.length} changes`}
          </span>
          <button type="button" className={styles.navButton} onClick={() => step(1)} aria-label="Next change">
            <ArrowDown aria-hidden className="size-4" />
            <kbd className={`${styles.key} ${styles.navHint}`}>j</kbd>
          </button>
        </div>
        <div className={styles.miniStrip}>
          <MiniMap rows={rows} labels={tickLabels} visible={visible} onJump={scrollToRow} />
        </div>
      </div>

      <div className={styles.body}>
        <div>
          {shown === 'side' && (
            <div className={styles.columns} data-auto={auto ? '' : undefined}>
              <span {...srcAttrs('data', 'digitallibrary.documents.document_symbol')}>Older · {c.a.symbol}</span>
              <span {...srcAttrs('data', 'digitallibrary.documents.document_symbol')}>Newer · {c.b.symbol}</span>
            </div>
          )}
          {rows.length ? body : <p className={styles.empty}>Neither document has paragraphs to compare.</p>}
        </div>
        <div className={styles.minimap}>
          <MiniMap rows={rows} labels={tickLabels} visible={visible} onJump={scrollToRow} />
          <p className={styles.minimapLabel} {...srcAttrs('agent', 'CompareView')}>map</p>
        </div>
      </div>
    </div>
  )
}
