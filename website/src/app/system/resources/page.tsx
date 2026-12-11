import { SystemDirectory } from '@/components/system-directory/SystemDirectory'
import { LookScope } from '@/components/look'
import { systemMetadata } from '../metadata'

export const metadata = systemMetadata

export default function Page() {
  return (
    <LookScope>
      <SystemDirectory />
    </LookScope>
  )
}
