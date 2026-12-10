import { CitationCounts } from '@/components/CitationCounts'
import { DocumentSymbol } from '@/components/DocumentSymbol'
import { MandateMetadata } from '@/components/MandateMetadata'
import { getAllEntities } from '@/lib/data/entities'
import { getMandateBySymbol } from '@/lib/data/mandates'
import { getAllOrgans } from '@/lib/data/organs'
import { mandatePath } from '@/lib/seo'
import { getMandateDisplayTitle } from '@/lib/utils'
import { ExampleCarousel } from './ExampleCarousel'

/**
 * A few documents as the reader sees them in the sidebar of the table: the
 * same header, details and citations, cut short. A click opens the real
 * sidebar.
 */
export async function SidebarExamples({
  symbols,
  budgetVersion,
}: {
  symbols: readonly string[]
  budgetVersion?: string
}) {
  const [mandates, entities, organs] = await Promise.all([
    Promise.all(symbols.map((symbol) => getMandateBySymbol(symbol))),
    getAllEntities(),
    getAllOrgans(),
  ])
  const slides = mandates.map((mandate, i) => {
    if (!mandate)
      throw new Error(`Sidebar examples: ${symbols[i]} is not in the registry`)
    const title = getMandateDisplayTitle(mandate)
    return {
      symbol: mandate.full_document_symbol,
      title,
      href: mandatePath(mandate.full_document_symbol),
      body: (
        <>
          <header className="border-b px-5 pt-5 pb-4">
            <h3 className="text-lg leading-snug font-semibold">{title}</h3>
            <DocumentSymbol className="mt-1 inline-flex">
              {mandate.full_document_symbol}
            </DocumentSymbol>
          </header>
          <div className="space-y-6 px-5 py-5">
            <MandateMetadata mandate={mandate} organs={organs} />
            <CitationCounts
              mandate={mandate}
              entities={entities}
              budgetVersion={budgetVersion}
            />
          </div>
        </>
      ),
    }
  })
  return <ExampleCarousel slides={slides} />
}
