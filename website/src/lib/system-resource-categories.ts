import { explainerTexts } from '@/lib/en_text_contents'
import type {
  UnSystemEntity,
  UnSystemRegistry,
  UnSystemResource,
  UnSystemResourceCategory,
} from '@/types'

const text = explainerTexts.systemResources

export const RESOURCE_SECTIONS: {
  id: UnSystemResourceCategory
  label: string
}[] = [
  { id: 'treaties', label: text.treaties },
  { id: 'mandates', label: text.documents },
  { id: 'strategic-plan', label: text.strategicPlan },
  { id: 'budget', label: text.budget },
  { id: 'results-framework', label: text.resultsFramework },
  { id: 'results', label: text.results },
  { id: 'annual-report', label: text.annualReport },
]

type ResourceItem =
  | { resource: UnSystemRegistry; registry: true }
  | { resource: UnSystemResource; registry: false }

/** Keep category cells stable; show multifunctional links in every applicable cell. */
export function getEntityResourceSections(entity: UnSystemEntity) {
  const groups: {
    id: UnSystemResourceCategory | 'other'
    label: string
    items: ResourceItem[]
  }[] = [
    ...RESOURCE_SECTIONS.map((section) => ({ ...section, items: [] })),
    { id: 'other', label: text.additional, items: [] },
  ]
  const items: (
    | { resource: UnSystemRegistry; registry: true }
    | { resource: UnSystemResource; registry: false }
  )[] = [
    ...entity.mandateRegistry.map((resource) => ({
      resource,
      registry: true as const,
    })),
    ...entity.resources.map((resource) => ({
      resource,
      registry: false as const,
    })),
  ]
  for (const item of items) {
    const classification = item.resource.resourceType
    if (!classification)
      throw new Error(`Missing resource classification: ${item.resource.url}`)
    const sections = RESOURCE_SECTIONS.filter((section) =>
      classification.categories.includes(section.id)
    )
    const targets = sections.length
      ? sections.map((section) => section.id)
      : ['other']
    for (const target of targets)
      groups.find((group) => group.id === target)!.items.push(item)
  }
  return groups.filter((group) => group.id !== 'other' || group.items.length)
}
