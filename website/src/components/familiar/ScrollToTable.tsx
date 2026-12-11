'use client'

import { useEffect } from 'react'

/** A URL that already carries a filter, sort or page (a saved search, a
 * link from another page or site) opens at the table, not at the top of
 * the home. Always rendered, and `enabled` is read on the first mount only,
 * so later filter changes on the page do not jump to the table. */
export function ScrollToTable({
  targetId,
  enabled,
}: {
  targetId: string
  enabled: boolean
}) {
  useEffect(() => {
    if (!enabled || window.location.hash) return
    document.getElementById(targetId)?.scrollIntoView({ block: 'start' })
    // On arrival only: see above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}
