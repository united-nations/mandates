import { explainerTexts } from '@/lib/en_text_contents'
import type {
  UnSystemEntity,
  UnSystemResource,
  UnSystemResourceCategory,
} from '@/types'

const text = explainerTexts.systemResources

export const GOVERNING_BODIES_SECTION = {
  label: text.governingBodies,
  description: text.categoryDescriptions.governingBodies,
}

export const RESOURCE_SECTIONS: {
  id: UnSystemResourceCategory
  label: string
  description: string
}[] = [
  {
    id: 'treaties',
    label: text.treaties,
    description: text.categoryDescriptions.treaties,
  },
  {
    id: 'mandates',
    label: text.documents,
    description: text.categoryDescriptions.mandates,
  },
  {
    id: 'strategic-plan',
    label: text.strategicPlan,
    description: text.categoryDescriptions.strategicPlan,
  },
  {
    id: 'budget',
    label: text.budget,
    description: text.categoryDescriptions.budget,
  },
  {
    id: 'results-framework',
    label: text.resultsFramework,
    description: text.categoryDescriptions.resultsFramework,
  },
  {
    id: 'results',
    label: text.results,
    description: text.categoryDescriptions.results,
  },
  {
    id: 'annual-report',
    label: text.annualReport,
    description: text.categoryDescriptions.annualReport,
  },
]

type ResourceItem = { resource: UnSystemResource }

/** Keep category cells stable; show multifunctional links in every applicable cell. */
export function getEntityResourceSections(entity: UnSystemEntity) {
  const groups: {
    id: UnSystemResourceCategory | 'other'
    label: string
    description: string
    items: ResourceItem[]
  }[] = [
    ...RESOURCE_SECTIONS.map((section) => ({ ...section, items: [] })),
    {
      id: 'other',
      label: text.additional,
      description: text.categoryDescriptions.additional,
      items: [],
    },
  ]
  for (const resource of entity.resources) {
    const item: ResourceItem = { resource }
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
