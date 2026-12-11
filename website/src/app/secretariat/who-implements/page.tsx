import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { FamiliarView } from '@/components/familiar/FamiliarView'
import { withRequestQueryCache } from '@/lib/db/request-query-cache'
import { getHomeLayout } from '@/lib/home-layout-server'

export const metadata: Metadata = {
  title: 'Who implements?',
  robots: { index: false, follow: true },
}

/** The "Who implements?" tab of the tabs layout. In the scrolling layout the
 * same section is part of the home. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const layout = await getHomeLayout(params)
  if (layout === 'scroll') {
    // Keep the layout, the budget version, an open entity panel and area.
    const kept = new URLSearchParams()
    for (const key of ['home', 'ppb_version', 'office', 'area']) {
      const value = params[key]
      if (typeof value === 'string') kept.set(key, value)
    }
    redirect(`/secretariat${kept.size ? `?${kept}` : ''}#who-implements`)
  }
  return withRequestQueryCache(async () => (
    <FamiliarView params={params} layout={layout} tab="who-implements" />
  ))
}
