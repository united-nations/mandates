'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { PrototypeBar } from './PrototypeBar'
import { mandateVersions, selectVersion } from './registry'

/** On the full /mandate page: the prototype switch as the full-width band
 * under the site header (as SecretariatChrome on /secretariat). The modal
 * over a list has no switch. */
export function MandateChrome({ modalOpen }: { modalOpen: boolean }) {
  const pathname = usePathname()
  const params = useSearchParams()
  if (modalOpen || !pathname.startsWith('/mandate/')) return null
  return (
    <PrototypeBar
      set={mandateVersions}
      active={selectVersion(mandateVersions, params.get('view'))}
      pathname={pathname}
    />
  )
}
