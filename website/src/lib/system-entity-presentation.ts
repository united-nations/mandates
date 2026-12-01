type EntityPresentation<T> =
  { kind: 'entity'; entity: T } | { kind: 'undp-associates'; entities: T[] }

const associatedCodes = ['UNCDF', 'UNV'] as const

/** Preserve the supplied order except for the two distinct UNDP associates. */
export function buildSystemEntityPresentation<T extends { code: string }>(
  entities: readonly T[]
): EntityPresentation<T>[] {
  const associates = associatedCodes.flatMap((code) =>
    entities.filter((entity) => entity.code === code)
  )
  const entries: EntityPresentation<T>[] = entities
    .filter((entity) => !associates.includes(entity))
    .map((entity) => ({ kind: 'entity', entity }))
  if (!associates.length) return entries
  const parentIndex = entries.findIndex(
    (entry) => entry.kind === 'entity' && entry.entity.code === 'UNDP'
  )
  const insertionIndex =
    parentIndex >= 0
      ? parentIndex + 1
      : entities.findIndex((entity) => associates.includes(entity))
  entries.splice(insertionIndex, 0, {
    kind: 'undp-associates',
    entities: associates,
  })
  return entries
}
