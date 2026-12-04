import { SystemResourcesExplorer } from '@/components/SystemResourcesExplorer'
import { SystemResourceOverviewRow } from '@/components/SystemResourceOverviewRow'
import { SystemResourceEditorial } from '@/components/SystemResourceEditorial'
import {
  entities,
  systemBodyNames,
} from '@/components/SystemResourceDraftParts'
import type { UnSystemGrouping } from '@/types'
import type { Metadata } from 'next'
import { SystemVersion } from '@/components/versions/SystemVersion'
import { selectVersion, systemVersions } from '@/components/versions/registry'
import { systemMetadata } from '../metadata'

const currentMetadata: Metadata = {
  title: 'UN System View',
  description:
    'An overview of the governing bodies of UN system entities — funds, programmes, specialized agencies, related organizations and others — with the resources each publishes on its mandates, documents, finances and results.',
}

const sections: { grouping: UnSystemGrouping; title: string }[] = [
  { grouping: 'secretariat', title: 'UN Secretariat' },
  { grouping: 'specialized-agency', title: 'Specialized Agencies' },
  { grouping: 'fund-programme', title: 'Funds and Programmes' },
  { grouping: 'related-organization', title: 'Related Organizations' },
  { grouping: 'research-training', title: 'Research and Training' },
  { grouping: 'other-entity', title: 'Other Entities' },
  { grouping: 'regional-commission', title: 'Regional Commissions' },
  { grouping: 'other-ecosoc-body', title: 'Other ECOSOC Bodies' },
]

function UnSystemPage() {
  return (
    <div className="pb-16" data-system-resources>
      <div className="mx-auto max-w-6xl px-6 pt-6 md:px-12 lg:px-16">
        <aside
          role="note"
          className="space-y-2 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm leading-relaxed text-muted-foreground"
        >
          <p className="max-w-3xl">
            This selected overview of UN system organizations is for
            informational purposes only. Governing bodies, contacts and links
            are taken from each organization&apos;s own website and official
            documents and may not be exhaustive. Consult the relevant
            organization&apos;s rules to establish each entity&apos;s legal
            status, functions and reporting lines. For updates and corrections,
            please use the feedback button on this page.
          </p>
        </aside>
      </div>
      <SystemResourcesExplorer
        groups={sections.map(({ grouping, title }) => ({
          id: `system-group-${grouping}`,
          title,
          entities: entities
            .filter((entity) => entity.grouping === grouping)
            .map((entity) => ({
              code: entity.code,
              name: entity.name,
              bodyNames: systemBodyNames(entity),
              card: <SystemResourceEditorial entity={entity} />,
              overviewRow: <SystemResourceOverviewRow entity={entity} />,
            })),
        }))}
      />
    </div>
  )
}

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const view = selectVersion(systemVersions, (await searchParams).view)
  return view === 'current' ? currentMetadata : systemMetadata
}

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function Page({ searchParams }: PageProps) {
  return (
    <SystemVersion
      view={(await searchParams).view}
      pathname="/system/resources"
      current={<UnSystemPage />}
    />
  )
}
