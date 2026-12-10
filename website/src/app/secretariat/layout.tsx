import { Suspense } from 'react'

import { ExplainerText } from '@/components/ExplainerText'
import { SecretariatNavigation } from '@/components/SecretariatNavigation'
import { explainerTexts } from '@/lib/en_text_contents'
import { SecretariatNavigationServer } from './navigation'
import { SecretariatChrome } from '@/components/versions/SecretariatChrome'
import { SubpageHeader } from '@/components/familiar/SubpageHeader'

export default function SecretariatLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const chrome = (
    <>
      <section className="mx-auto max-w-6xl px-6 pt-8 pb-6 md:px-12 lg:px-16">
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground">
          {explainerTexts.mainHeader.headline}
        </h1>
        <ExplainerText />
      </section>
      <Suspense fallback={<SecretariatNavigation />}>
        <SecretariatNavigationServer />
      </Suspense>
    </>
  )
  return (
    <>
      {/* The fallback keeps the shared heading wherever the URL is not yet
          known (prerendering); SecretariatChrome reads it. */}
      <Suspense fallback={chrome}>
        <SecretariatChrome subpage={<SubpageHeader />}>
          {chrome}
        </SecretariatChrome>
      </Suspense>
      {children}
    </>
  )
}
