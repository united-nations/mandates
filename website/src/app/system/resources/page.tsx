import { SystemResourcesExplorer } from '@/components/SystemResourcesExplorer'
import { SystemResourceEditorial } from '@/components/SystemResourceEditorial'
import {
  entities,
  systemBodyNames,
} from '@/components/SystemResourceDraftParts'
import { UnSystemRegistryLegend } from '@/components/UnSystemRegistryCell'
import { SHOW_MANDATE_REGISTRY_RATING } from '@/lib/feature-flags'
import type { UnSystemGrouping } from '@/types'
import type { Metadata } from 'next'

export const metadata: Metadata = {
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

export default function UnSystemPage() {
  return (
    <div className="pb-16" data-system-resources>
      {SHOW_MANDATE_REGISTRY_RATING && (
        <div className="mx-auto max-w-6xl px-6 pt-6 pb-8 md:px-12 lg:px-16">
          <UnSystemRegistryLegend />
        </div>
      )}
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
            })),
        }))}
      />
      <div>
        {/* Keep the existing scope and legal disclaimers below the cards. */}
        <div className="mx-auto max-w-6xl px-6 md:px-12 lg:px-16">
          <p className="mb-3 max-w-3xl text-sm leading-relaxed italic">
            This page presents a selected overview of UN system organizations.
            Governing bodies, contacts and links are taken from each
            organization&apos;s own website and official documents, and may not
            be exhaustive. For updates and corrections, please reach out using
            the feedback button on this page.
          </p>
          <p className="max-w-3xl text-sm leading-relaxed italic">
            This draft overview is for informational purposes only and
            exhaustiveness is not guaranteed. The relevant rules of the
            organization concerned should be consulted in order to establish the
            legal status, functions and reporting lines of each entity listed.
          </p>
        </div>
      </div>
    </div>
  )
}
