import {
  SystemEntityTitle,
  SystemGoverningBodies,
  SystemResourceLinks,
  resourceSections,
} from '@/components/SystemResourceDraftParts'
import { UnSystemEntityContacts } from '@/components/UnSystemEntityContacts'
import { SystemResourceCategoryLabel } from '@/components/SystemResourceCategoryLabel'
import { GOVERNING_BODIES_SECTION } from '@/lib/system-resource-categories'
import type { UnSystemEntity } from '@/types'

export function SystemResourceEditorial({
  entity,
  embedded = false,
}: {
  entity: UnSystemEntity
  embedded?: boolean
}) {
  const sections = resourceSections(entity).filter(
    (section) => section.items.length
  )
  return (
    <li
      className={
        embedded
          ? 'overflow-hidden bg-white'
          : 'overflow-hidden rounded-xl border border-border bg-white'
      }
    >
      <div className="border-b border-border bg-accent/25 px-6 py-5">
        <SystemEntityTitle entity={entity} large />
      </div>
      <div className="grid gap-7 p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="min-w-0 border-un-blue/20 md:border-r md:pr-6">
          <h4 className="mb-2 text-xs font-medium text-muted-foreground">
            <SystemResourceCategoryLabel {...GOVERNING_BODIES_SECTION} />
          </h4>
          <SystemGoverningBodies entity={entity} />
          <UnSystemEntityContacts contacts={entity.contacts} showInfo={false} />
        </div>
        <div className="grid min-w-0 content-start gap-x-7 gap-y-5 sm:grid-cols-2">
          {sections.map((section) => (
            <section key={section.id} className="min-w-0">
              <h4 className="mb-2 text-xs font-medium text-muted-foreground">
                <SystemResourceCategoryLabel
                  label={section.label}
                  description={section.description}
                />
              </h4>
              <SystemResourceLinks section={section} tone="plain" />
            </section>
          ))}
        </div>
      </div>
    </li>
  )
}
