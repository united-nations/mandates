'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import { PrototypeBar } from './PrototypeBar'
import { secretariatVersions, selectVersion } from './registry'

type ChromeState = { onHome: boolean; view: string | null }

/** On /secretariat: the prototype switch, and the shared heading and count
 * cards only for the "Current" version (the new versions bring their own
 * heading). Other Secretariat pages keep the layout unchanged.
 *
 * While a mandate opens as a modal over the list (intercepting route),
 * usePathname and useSearchParams report the modal's /mandate/... URL. The
 * page underneath is still the last Secretariat URL, so the chrome keeps the
 * state it had for that URL. */
export function SecretariatChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const params = useSearchParams()
  const current: ChromeState = {
    onHome: pathname === '/secretariat',
    view: params.get('view'),
  }
  const overlay = pathname.startsWith('/mandate/')
  // The state of the last Secretariat URL (React's "adjust state while
  // rendering" pattern: updated only when that URL changes).
  const [kept, setKept] = useState(current)
  if (
    !overlay &&
    (kept.onHome !== current.onHome || kept.view !== current.view)
  )
    setKept(current)
  const state = overlay ? kept : current
  if (!state.onHome) return children
  const active = selectVersion(secretariatVersions, state.view)
  return (
    <>
      <PrototypeBar
        set={secretariatVersions}
        active={active}
        pathname="/secretariat"
      />
      {active === 'current' && children}
    </>
  )
}
