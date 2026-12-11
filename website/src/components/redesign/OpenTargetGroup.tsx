'use client'

import { useEffect } from 'react'

/** Opens the closed `<details>` groups that hold the row the URL points to
 * (`#item-…`), so a link to an agenda item shows it, then scrolls to it. */
export function OpenTargetGroup() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      if (!id) return
      const target = document.getElementById(id)
      if (!target) return
      for (let node = target.parentElement; node; node = node.parentElement)
        if (node instanceof HTMLDetailsElement) node.open = true
      target.scrollIntoView({ block: 'start' })
    }
    open()
    window.addEventListener('hashchange', open)
    return () => window.removeEventListener('hashchange', open)
  }, [])
  return null
}
