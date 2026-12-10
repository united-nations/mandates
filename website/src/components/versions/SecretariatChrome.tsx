'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import { PrototypeBar } from './PrototypeBar'
import { secretariatVersions, selectSecretariatVersion } from './registry'

type ChromeState = { onHome: boolean; query: string }

/** On /secretariat: the prototype switch, and the shared heading and count
 * cards only for the "Current" version (the new versions bring their own
 * heading). The other Secretariat pages get the subpage header.
 *
 * While a mandate opens as a modal over the list (intercepting route),
 * usePathname and useSearchParams report the modal's /mandate/... URL. The
 * page underneath is still the last Secretariat URL, so the chrome keeps the
 * state it had for that URL. */
export function SecretariatChrome({
  children,
  subpage,
}: {
  children: ReactNode
  /** The header of the other Secretariat pages (back link and the four
   * questions). */
  subpage: ReactNode
}) {
  const pathname = usePathname()
  const params = useSearchParams()
  const current: ChromeState = {
    onHome: pathname === '/secretariat',
    query: params.toString(),
  }
  const overlay = pathname.startsWith('/mandate/')
  // The state of the last Secretariat URL (React's "adjust state while
  // rendering" pattern: updated only when that URL changes).
  const [kept, setKept] = useState(current)
  if (
    !overlay &&
    (kept.onHome !== current.onHome || kept.query !== current.query)
  )
    setKept(current)
  const state = overlay ? kept : current
  if (!state.onHome) return subpage
  const active = selectSecretariatVersion(new URLSearchParams(state.query))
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
