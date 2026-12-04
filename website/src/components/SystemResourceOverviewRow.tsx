import { SystemResourceEditorial } from '@/components/SystemResourceEditorial'
import { SystemResourceOverviewEntry } from '@/components/SystemResourceOverviewEntry'
import { resourceSections } from '@/components/SystemResourceDraftParts'
import { explainerTexts } from '@/lib/en_text_contents'
import type { UnSystemEntity } from '@/types'

function OverviewCell({ count, label }: { count: number; label: string }) {
  const text = explainerTexts.systemResources.overview
  return (
    <td className="px-3 py-3 text-center align-middle">
      {count ? (
        <span
          role="img"
          aria-label={`${label} — ${count} ${count === 1 ? text.entry : text.entries}`}
          className="inline-flex max-w-24 flex-wrap justify-center gap-0.5 text-xs text-un-blue-text"
        >
          {Array.from({ length: count }, (_, index) => (
            <span key={index} aria-hidden="true">
              ●
            </span>
          ))}
        </span>
      ) : (
        <span className="text-muted-foreground/40">
          <span aria-hidden="true">—</span>
          <span className="sr-only">{text.noEntries}</span>
        </span>
      )}
    </td>
  )
}

/** Counts and card links use the same section helper, including multipurpose links. */
export function SystemResourceOverviewRow({
  entity,
}: {
  entity: UnSystemEntity
}) {
  const text = explainerTexts.systemResources
  const sections = resourceSections(entity)
  const relationship =
    entity.code === 'UNCDF' || entity.code === 'UNV'
      ? text.undpRelationships[entity.code]
      : undefined
  return (
    <SystemResourceOverviewEntry
      code={entity.code}
      name={entity.name}
      relationship={relationship}
      card={<SystemResourceEditorial entity={entity} embedded />}
    >
      <OverviewCell
        count={entity.governingBodies.length}
        label={text.governingBodies}
      />
      {sections
        .filter((section) => section.id !== 'other')
        .map((section) => (
          <OverviewCell
            key={section.id}
            count={section.items.length}
            label={section.label}
          />
        ))}
    </SystemResourceOverviewEntry>
  )
}
