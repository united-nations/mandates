import { SystemResourceReview } from '@/components/SystemResourceReview'
import { explainerTexts } from '@/lib/en_text_contents'
import { UnSystemBodyLine } from '@/components/UnSystemBodyLine'
import {
  UnSystemRegistryDots,
  UnSystemRegistryLink,
} from '@/components/UnSystemRegistryCell'
import unSystemData from '@/data/un-system-airtable.json'
import { SHOW_MANDATE_REGISTRY_RATING } from '@/lib/feature-flags'
import { getEntityResourceSections } from '@/lib/system-resource-categories'
import type { UnSystemData, UnSystemEntity } from '@/types'

const data = unSystemData as UnSystemData
export const entities = data.organizations
export const resourceSections = getEntityResourceSections
export function systemBodyNames(entity: UnSystemEntity) {
  return entity.governingBodies.map(
    (entry) => ('ref' in entry ? data.bodies[entry.ref] : entry).name
  )
}

export function SystemEntityTitle({
  entity,
  large = false,
}: {
  entity: UnSystemEntity
  large?: boolean
}) {
  return (
    <div className="min-w-0">
      <h3
        className={
          large
            ? 'text-lg font-semibold tracking-tight'
            : 'text-base font-semibold'
        }
      >
        <a
          href={entity.homepage}
          target="_blank"
          rel="noopener noreferrer"
          className="text-un-blue-text transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {entity.code}
        </a>
      </h3>
      {entity.name !== entity.code && (
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {entity.name}
        </p>
      )}
      {SHOW_MANDATE_REGISTRY_RATING && (
        <div className="mt-2">
          <UnSystemRegistryDots
            registries={entity.mandateRegistry}
            note={entity.registryNote}
            showInfo={false}
          />
        </div>
      )}
    </div>
  )
}

export function SystemGoverningBodies({ entity }: { entity: UnSystemEntity }) {
  return (
    <ul className="space-y-2 text-sm leading-relaxed text-foreground">
      {entity.governingBodies
        .map((entry) => ('ref' in entry ? data.bodies[entry.ref] : entry))
        .map((body) => (
          <UnSystemBodyLine key={body.name} body={body} showInfo={false} />
        ))}
    </ul>
  )
}

export function SystemResourceLinks({
  section,
  tone = 'plain',
}: {
  section: ReturnType<typeof resourceSections>[number]
  tone?: 'blue' | 'plain' | 'soft'
}) {
  const common =
    'min-w-0 max-w-full break-words [&_a]:max-w-full [&_a]:whitespace-normal [&_a]:rounded-md [&_a]:text-sm [&_a]:leading-snug [&_a]:focus-visible:ring-2 [&_a]:focus-visible:ring-ring [&_a]:focus-visible:ring-offset-2 [&_a]:focus-visible:outline-none'
  const appearance =
    tone === 'blue'
      ? '[&_a]:inline-flex [&_a]:bg-un-blue [&_a]:px-3 [&_a]:py-2 [&_a]:text-white [&_a]:hover:brightness-95'
      : tone === 'soft'
        ? '[&_a]:inline-flex [&_a]:border [&_a]:border-un-blue/15 [&_a]:bg-accent/60 [&_a]:px-2.5 [&_a]:py-1.5 [&_a]:text-un-blue-text [&_a]:hover:bg-accent'
        : '[&_a]:inline [&_a]:py-1 [&_a]:text-un-blue-text [&_a]:hover:underline'
  return section.items.length ? (
    <ul className="flex flex-wrap items-start gap-1.5">
      {section.items.map((item) => {
        const review =
          item.resource.resourceType?.reviewByCategory?.[section.id]
        const needsReview = review?.status === 'needs-review'
        const reviewAppearance =
          'rounded-md bg-amber-50 px-2 py-1 ring-1 ring-inset ring-amber-200 [&_a]:inline [&_a]:py-1 [&_a]:text-amber-900 [&_a]:hover:underline'
        return (
          <li
            key={item.resource.url}
            className={`${common} ${needsReview ? reviewAppearance : appearance}`}
          >
            <SystemResourceReview
              name={item.resource.name}
              review={review}
              showInfo={false}
            >
              {item.registry ? (
                <UnSystemRegistryLink
                  registry={item.resource}
                  showInfo={false}
                />
              ) : (
                <a
                  href={item.resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    needsReview
                      ? `${item.resource.name} — ${explainerTexts.systemResources.needsReview}`
                      : undefined
                  }
                >
                  {item.resource.name}
                </a>
              )}
            </SystemResourceReview>
          </li>
        )
      })}
    </ul>
  ) : (
    <span className="text-xs text-muted-foreground/40">—</span>
  )
}
