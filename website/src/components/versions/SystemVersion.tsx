import type { ReactNode } from 'react'
import { LookScope } from '@/components/look'
import { SystemDirectory } from '@/components/system-directory/SystemDirectory'
import { CurrentSystemChrome } from './CurrentSystemChrome'
import { PrototypeBar } from './PrototypeBar'
import { selectVersion, systemVersions } from './registry'

/** /system/contacts and /system/resources: the prototype switch, then the
 * "Current" page in its old heading and tabs, or the directory (one page
 * under both paths). Rendered on the server from `?view=`. */
export function SystemVersion({
  view,
  pathname,
  current,
}: {
  view: string | string[] | undefined
  pathname: '/system/contacts' | '/system/resources'
  current: ReactNode
}) {
  const active = selectVersion(systemVersions, view)
  return (
    <>
      <PrototypeBar set={systemVersions} active={active} pathname={pathname} />
      {active === 'current' ? (
        <CurrentSystemChrome>{current}</CurrentSystemChrome>
      ) : (
        <LookScope>
          <SystemDirectory />
        </LookScope>
      )}
    </>
  )
}
