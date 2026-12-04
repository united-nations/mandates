'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import type { ReactNode } from 'react'
import { PrototypeBar } from './PrototypeBar'
import { secretariatVersions, selectVersion } from './registry'

/** On /secretariat: the prototype switch, and the shared heading and count
 * cards only for the "Current" version (the new versions bring their own
 * heading). Other Secretariat pages keep the layout unchanged. */
export function SecretariatChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const params = useSearchParams()
  if (pathname !== '/secretariat') return children
  const active = selectVersion(secretariatVersions, params.get('view'))
  return (
    <>
      <PrototypeBar
        set={secretariatVersions}
        active={active}
        pathname={pathname}
      />
      {active === 'current' && children}
    </>
  )
}
