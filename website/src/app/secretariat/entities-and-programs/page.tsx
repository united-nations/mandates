import { connection } from 'next/server'
import { explainerTexts } from '@/lib/en_text_contents'
import { EntitiesProgrammesTable } from '@/components/EntitiesProgrammesTable'
import { getEntitiesProgrammesData } from '@/lib/data/entities-programmes'
import {
  PROGRAMME_RESULTS_VERSION,
  programmeResults,
  type ProgrammeResultsMap,
} from '@/lib/programme-results'

export const metadata = {
  title: explainerTexts.pageTitles.entities,
}

export default async function EntitiesAndProgramsPage() {
  await connection()
  const { budgetVersion, rows, expenditures, clusters } =
    await getEntitiesProgrammesData()
  const results: ProgrammeResultsMap | null =
    budgetVersion.slug === PROGRAMME_RESULTS_VERSION
      ? Object.fromEntries(
          rows.flatMap((row) => {
            const value = programmeResults(row.id, budgetVersion.slug)
            return value ? [[row.id, value]] : []
          })
        )
      : null
  return (
    <section className="mx-auto max-w-6xl px-2 pt-4 pb-10 sm:px-6 md:px-12 lg:px-16">
      <EntitiesProgrammesTable
        key={budgetVersion.slug}
        rows={rows}
        expenditures={expenditures}
        results={results}
        budgetVersion={budgetVersion.slug}
        clusters={clusters}
      />
    </section>
  )
}
