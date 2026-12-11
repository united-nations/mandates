import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LayoutBand } from '@/components/familiar/LayoutBand'
import { LandingD } from '@/components/familiar/landing/LandingD'
import { LandingPage } from '@/components/familiar/landing/LandingPage'
import { getLandingData } from '@/components/familiar/landing/landing-data'
import {
  HOME_LAYOUT_PARAM,
  isLanding,
  parseHomeLayout,
} from '@/lib/home-layout'
import { getHomeLayout } from '@/lib/home-layout-server'

export const metadata: Metadata = {
  title: 'Mandate Registry',
  description:
    'Resolutions and decisions that give the UN its tasks: the bodies that adopted them, the entities that carry them out, and whom to contact.',
}

type Params = Record<string, string | string[] | undefined>

/** The landing page in the landing layouts (prototype); else the
 * Secretariat page stays the home. */
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Params>
}) {
  const params = await searchParams
  const layout = await getHomeLayout(params)
  const requested = parseHomeLayout(params[HOME_LAYOUT_PARAM])
  if (!isLanding(layout)) {
    redirect(
      requested
        ? `/secretariat?${new URLSearchParams({ [HOME_LAYOUT_PARAM]: requested })}`
        : '/secretariat'
    )
  }
  const landing =
    layout === 'landing-d' ? (
      <LandingD />
    ) : (
      <LandingPage data={await getLandingData()} />
    )
  return (
    <>
      <LayoutBand
        layout={layout}
        pathname="/"
        params={{}}
        remember={requested ?? undefined}
      />
      {landing}
    </>
  )
}
