import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { FamiliarView } from '@/components/familiar/FamiliarView'
import { withRequestQueryCache } from '@/lib/db/request-query-cache'
import { getHomeLayout } from '@/lib/home-layout-server'

export const metadata: Metadata = {
  title: 'How is it implemented?',
  robots: { index: false, follow: true },
}

/** The "How is it implemented?" tab of the tabs layout. In the scrolling layout the
 * same section is part of the home. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const layout = await getHomeLayout(params)
  if (layout === 'scroll') {
    const version = params.ppb_version
    redirect(
      `/secretariat${typeof version === 'string' ? `?${new URLSearchParams({ ppb_version: version })}` : ''}#how`
    )
  }
  return withRequestQueryCache(async () => (
    <FamiliarView params={params} layout="tabs" tab="how" />
  ))
}
