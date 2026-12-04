'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import type { ChangeClass } from '#lib/diff/core/types'
import { srcAttrs } from '@/components/compare/src-attrs'
import styles from './reader.module.css'

export interface MapItem {
  id: string
  label: string
  part: 'pre' | 'op' | 'annex' | 'other'
  cls: ChangeClass | null
  report: boolean
}

const PART_LEGEND = [
  ['pre', 'Preamble'],
  ['op', 'Operative part'],
  ['annex', 'Annex'],
] as const

const CHANGE_LEGEND = [
  ['unchanged', 'Unchanged'],
  ['reworded', 'Reworded'],
  ['added', 'New'],
  ['split', 'Split'],
  ['moved', 'Moved'],
] as const

/** A compact map of the document: one tick per paragraph, by part or by
 * change since the previous version; the box shows what is on screen. */
export function ReaderMap({ items, previous }: { items: MapItem[]; previous: string | null }) {
  const [mode, setMode] = useState<'parts' | 'changes'>('parts')
  const [vp, setVp] = useState<[number, number]>([0, 0])

  useEffect(() => {
    const onScreen = new Set<number>()
    const index = new Map(items.map((item, k) => [item.id, k]))
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const k = index.get(entry.target.id)
        if (k === undefined) continue
        if (entry.isIntersecting) onScreen.add(k)
        else onScreen.delete(k)
      }
      if (onScreen.size) setVp([Math.min(...onScreen), Math.max(...onScreen)])
    })
    for (const item of items) {
      const el = document.getElementById(item.id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [items])

  const n = Math.max(items.length, 1)
  const legend = mode === 'parts' ? PART_LEGEND : CHANGE_LEGEND
  return (
    <>
      <div
        className={styles.map}
        data-mode={mode}
        style={{ '--vp-a': vp[0] / n, '--vp-b': (vp[1] + 1) / n } as CSSProperties}
        {...srcAttrs('data', 'digitallibrary.document_paragraphs', mode === 'parts' ? 'One tick per paragraph, by part' : `One tick per paragraph, by change since ${previous} (src/lib/diff)`)}
      >
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            tabIndex={-1}
            className={styles.mapTick}
            data-part={item.part}
            data-cls={item.cls ?? undefined}
            data-report={item.report ? '' : undefined}
            title={`${item.label}${item.report ? ' · requests a report' : ''}`}
            aria-label={item.label}
          />
        ))}
        <span className={styles.mapViewport} aria-hidden />
      </div>
      <div className={styles.legend} {...srcAttrs('agent', 'ReaderMap legend')}>
        {legend.map(([key, label]) => (
          <span key={key}>
            <i data-cls={mode === 'changes' ? key : undefined} style={mode === 'parts' ? ({ '--tick': `var(--part-${key === 'pre' ? 'pre' : key === 'op' ? 'op' : 'annex'})` } as CSSProperties) : undefined} />
            {label}
          </span>
        ))}
        <span>
          <i style={{ background: 'var(--color-un-blue, #009edb)' }} />
          Requests a report
        </span>
      </div>
      {previous && (
        <button
          type="button"
          className={styles.mapToggle}
          onClick={() => setMode(mode === 'parts' ? 'changes' : 'parts')}
          {...srcAttrs('agent', 'ReaderMap')}
        >
          {mode === 'parts' ? `Colour by change since ${previous}` : 'Colour by part'}
        </button>
      )}
    </>
  )
}
