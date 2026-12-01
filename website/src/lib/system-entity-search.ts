export interface SystemEntitySearchFields {
  code: string
  name: string
  bodyNames: readonly string[]
}

function normalize(value: string) {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('en')
    .trim()
}

/** Entity lookup only: resource titles, URLs, contacts and notes are excluded. */
export function matchesSystemEntity(
  entity: SystemEntitySearchFields,
  query: string
) {
  const term = normalize(query)
  return (
    !term ||
    [entity.code, entity.name, ...entity.bodyNames].some((value) =>
      normalize(value).includes(term)
    )
  )
}
