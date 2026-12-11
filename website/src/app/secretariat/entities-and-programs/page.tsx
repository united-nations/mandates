import { connection } from 'next/server'
import { SecretariatHeader } from '@/components/familiar/SecretariatHeader'
import { getHomeLayout } from '@/lib/home-layout-server'
import { explainerTexts } from '@/lib/en_text_contents'
import { EntitiesProgrammesTable } from '@/components/EntitiesProgrammesTable'
import { getEntitiesProgrammesData } from '@/lib/data/entities-programmes'

export const metadata = {
  title: explainerTexts.pageTitles.entities,
}

export default async function EntitiesAndProgramsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await connection()
  const params = await searchParams
  const layout = await getHomeLayout(params)
  const { budgetVersion, rows, expenditures, clusters } =
    await getEntitiesProgrammesData()
  return (
    <>
      <SecretariatHeader
        layout={layout}
        pathname="/secretariat/entities-and-programs"
        params={params}
      />
      <section className="mx-auto max-w-6xl px-6 pb-10 md:px-12 lg:px-16">
        <EntitiesProgrammesTable
          key={budgetVersion.slug}
          rows={rows}
          expenditures={expenditures}
          budgetVersion={budgetVersion.slug}
          clusters={clusters}
        />
      </section>
    </>
  )
}
