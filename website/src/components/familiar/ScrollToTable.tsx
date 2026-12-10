'use client'

import { useEffect } from 'react'

/** A URL that already carries a filter, sort or page (a saved search, a
 * link from another page or site) opens at the table, not at the top of
 * the home. Runs once, on arrival; later filter changes keep their place. */
export function ScrollToTable({ targetId }: { targetId: string }) {
  useEffect(() => {
    if (window.location.hash) return
    document.getElementById(targetId)?.scrollIntoView({ block: 'start' })
  }, [targetId])
  return null
}
