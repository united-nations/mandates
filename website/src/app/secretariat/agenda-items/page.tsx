import { explainerTexts } from '@/lib/en_text_contents'
import { AgendaItemsView } from '@/components/AgendaItemsView'
import { getHomeLayout } from '@/lib/home-layout-server'
import { SecretariatHeader } from '@/components/familiar/SecretariatHeader'
import { getProgressiveAgendaPageData } from '@/lib/data/agenda-items'

export const metadata = {
  title: explainerTexts.pageTitles.agendas,
}

export default async function AgendaItemsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const layout = await getHomeLayout(params)
  const body =
    params.agenda_body === 'SC'
      ? 'SC'
      : params.agenda_body === 'HRC'
        ? 'HRC'
        : params.agenda_body === 'ECOSOC'
          ? 'ECOSOC'
          : 'GA'
  const requested =
    typeof params.agenda_session === 'string'
      ? params.agenda_session
      : undefined
  const { data, mainCounts, relatedCounts } =
    await getProgressiveAgendaPageData(body, requested)
  return (
    <>
      <SecretariatHeader
        layout={layout}
        pathname="/secretariat/agenda-items"
        params={params}
      />
      <section className="mx-auto max-w-6xl px-6 pb-10 md:px-12 lg:px-16">
        {/* A link asked for a session the agenda data does not have: say so,
          do not switch sessions without a word. */}
        {requested && data.status === 'ready' && data.session !== requested && (
          <p
            role="status"
            className="mb-4 rounded-md border bg-accent px-4 py-3 text-sm"
          >
            Session {requested} is not in the agenda data. This page shows
            session {data.session}.
          </p>
        )}
        <AgendaItemsView
          key={`${data.body}/${data.status === 'ready' ? data.session : ''}`}
          data={data}
          showBodyPicker={layout === 'scroll'}
          mainCounts={mainCounts}
          relatedCounts={relatedCounts}
        />
      </section>
    </>
  )
}
