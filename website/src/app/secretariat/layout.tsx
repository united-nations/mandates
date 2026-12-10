import { Suspense } from 'react'

import { SecretariatChrome } from '@/components/versions/SecretariatChrome'
import { SubpageHeader } from '@/components/familiar/SubpageHeader'

export default function SecretariatLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Suspense fallback={null}>
        <SecretariatChrome subpage={<SubpageHeader />} />
      </Suspense>
      {children}
    </>
  )
}
