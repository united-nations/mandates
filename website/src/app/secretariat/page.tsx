import type { Metadata } from 'next'

import { withRequestQueryCache } from '@/lib/db/request-query-cache'
import { explainerTexts } from '@/lib/en_text_contents'
import { FILTER_PARAMS, parseSearchParams } from '@/lib/filter-constants'

import { FamiliarView } from '@/components/familiar/FamiliarView'
import { LookScope } from '@/components/look'
import { ByAreaView } from '@/components/redesign/ByAreaView'
import { ByBodyView } from '@/components/redesign/ByBodyView'
import { QuestionsView } from '@/components/redesign/QuestionsView'
import { SearchFirstView } from '@/components/redesign/SearchFirstView'
import { selectSecretariatVersion } from '@/components/versions/registry'

import { loadSecretariatPageData } from './page-data'
import { SecretariatPageView } from './page-view'

const baseMetadata: Metadata = {
  title: explainerTexts.pageTitles.sources,
  description: explainerTexts.mainHeader.shortDescriptionPlain,
}

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const params = await searchParams
  const hasQuery = Object.entries(params).some(
    ([key, value]) =>
      (key === 'mode' ||
        FILTER_PARAMS.some((parameter) => parameter === key)) &&
      value !== undefined &&
      value !== ''
  )
  // The "Questions" home has its own title (the list keeps "Mandate sources").
  const questions = selectSecretariatVersion(params) === 'questions'
  return {
    ...baseMetadata,
    ...(questions
      ? {
          title:
            'UN Mandate Registry — what the UN is asked to do, and who asks',
        }
      : {}),
    ...(hasQuery
      ? { robots: { index: false, follow: true } }
      : { alternates: { canonical: '/secretariat' } }),
  }
}

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** Loads the page inside one SQL-deduplication scope. */
export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams
  const view = selectSecretariatVersion(params)
  if (view === 'familiar')
    return withRequestQueryCache(async () => <FamiliarView params={params} />)
  if (view !== 'current')
    return withRequestQueryCache(async () => (
      <LookScope>
        {view === 'questions' && <QuestionsView />}
        {view === 'by-area' && <ByAreaView />}
        {view === 'by-body' && <ByBodyView />}
        {view === 'search' && <SearchFirstView params={params} />}
      </LookScope>
    ))
  return withRequestQueryCache(async () => {
    const data = await loadSecretariatPageData(parseSearchParams(params))
    return <SecretariatPageView data={data} />
  })
}
