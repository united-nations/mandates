/* Matches Mandate Registry offices and subprogrammes to Results ids, for the
 * "Across the sites" links. The inverse of
 * results/scripts/prepare-secretariat-mandates.mjs: the same normalisation,
 * the same alias table, exact matches only. Anything not matched exactly once
 * gets no link (never a wrong link). */

export type ResultsSnapshot = {
  edition: number
  aliases: Record<string, string[]>
  entities: {
    id: string
    code: string | null
    name: string
    names: string[]
    mainPriority: string | null
    sections: string[]
    subprogrammes: {
      id: string
      number: number
      name: string
      sections: string[]
    }[]
  }[]
}
export type ResultsEntity = ResultsSnapshot['entities'][number]

export const normalizeName = (value: string | null | undefined) =>
  String(value ?? '')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** "29A", "3 (Add.3)" -> "29A", "3". */
export const baseSection = (value: string) =>
  /^(\d+[A-Z]?)/i.exec(value)?.[1]?.toUpperCase()

const stripProgramme = (value: string) =>
  value.replace(/^Sub-?programme\s+\d+\s*[.:–—-]?\s*/i, '')

export function createResultsMatcher(snapshot: ResultsSnapshot) {
  const byKey = new Map<string, Set<ResultsEntity>>()
  for (const entity of snapshot.entities) {
    const keys = [
      entity.id,
      entity.code,
      entity.name,
      ...entity.names,
      ...(snapshot.aliases[entity.id] ?? []),
    ]
    for (const key of keys.map(normalizeName).filter(Boolean)) {
      const set = byKey.get(key) ?? new Set()
      set.add(entity)
      byKey.set(key, set)
    }
  }
  const unique = (key: string | null | undefined) => {
    const found = byKey.get(normalizeName(key))
    return found?.size === 1 ? [...found][0] : undefined
  }
  /** The Results office for a registry entity code (or its long name). */
  const entity = (code: string, longName?: string | null) =>
    unique(code) ?? (longName ? unique(longName) : undefined)
  /** The Results subprogramme id, when exactly one matches. */
  const subprogramme = (
    match: ResultsEntity,
    section: string,
    number: number,
    title: string
  ) => {
    const base = baseSection(section)
    const name = normalizeName(stripProgramme(title))
    const found = match.subprogrammes.filter(
      (programme) =>
        programme.number === number &&
        (!base || programme.sections.includes(base)) &&
        normalizeName(programme.name) === name
    )
    return found.length === 1 ? found[0] : undefined
  }
  return { entity, subprogramme }
}
