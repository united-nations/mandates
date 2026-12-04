'use client'

import { memo } from 'react'
import type { DiffRow } from '#lib/diff/core/types'
import { srcAttrs } from '@/components/compare/src-attrs'
import { CLASS_META } from './classes'
import styles from './compare.module.css'

/** One tick per paragraph, coloured by change class; the box shows what is
 * on screen. Vertical beside the text; a horizontal strip on phones (CSS). */
export const MiniMap = memo(function MiniMap({
  rows,
  labels,
  visible,
  onJump,
}: {
  rows: DiffRow[]
  labels: string[]
  visible: [number, number]
  onJump: (row: number) => void
}) {
  const n = Math.max(rows.length, 1)
  return (
    <div
      className={styles.ticks}
      style={{ '--vp-a': visible[0] / n, '--vp-b': (visible[1] + 1) / n } as React.CSSProperties}
      {...srcAttrs('data', 'src/lib/diff rows', 'One tick per paragraph row, coloured by change class')}
    >
      {rows.map((row, k) => (
        <button
          key={k}
          type="button"
          tabIndex={-1}
          className={styles.tick}
          data-cls={row.cls}
          title={`${labels[k]} · ${CLASS_META[row.cls].label}`}
          aria-label={`${labels[k]}, ${CLASS_META[row.cls].label}`}
          onClick={() => onJump(k)}
        />
      ))}
      <span className={styles.viewport} aria-hidden />
    </div>
  )
})
