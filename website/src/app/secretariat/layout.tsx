import { Suspense } from 'react'

import { SecretariatChrome } from '@/components/versions/SecretariatChrome'
import { SubpageHeader } from '@/components/familiar/SubpageHeader'
import { getHomeLayout } from '@/lib/home-layout-server'

export default async function SecretariatLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // The cookie only: a layout has no search params. The chrome reads
  // `?home=` itself.
  const layout = await getHomeLayout()
  return (
    <>
      <Suspense fallback={null}>
        <SecretariatChrome subpage={<SubpageHeader />} initialLayout={layout} />
      </Suspense>
      {children}
    </>
  )
}
