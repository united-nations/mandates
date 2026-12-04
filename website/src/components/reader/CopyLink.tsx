'use client'

import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import styles from './reader.module.css'

/** Copies the page URL with #anchor (for citing "OP 5"). */
export function CopyLink({ anchor, label }: { anchor: string; label: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className={styles.copy}
      data-done={done ? '' : undefined}
      aria-label={`Copy a link to ${label}`}
      title={`Copy a link to ${label}`}
      data-src-kind="agent"
      data-src-from="reader CopyLink"
      onClick={async () => {
        const url = new URL(window.location.href)
        url.hash = anchor
        window.history.replaceState(window.history.state, '', url)
        await navigator.clipboard.writeText(url.toString())
        setDone(true)
        window.setTimeout(() => setDone(false), 1500)
      }}
    >
      {done ? <Check aria-hidden className="size-4" /> : <Link2 aria-hidden className="size-4" />}
    </button>
  )
}
