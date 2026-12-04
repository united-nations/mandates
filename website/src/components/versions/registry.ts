/* Prototype versions of the redesign, chosen with `?view=<id>` (the Results
 * pattern: results/src/components/variants/registry.tsx). The current page
 * stays reachable as "Current"; the default is the recommended new version. */

export type VersionOption = {
  id: string
  label: string
  /** One sentence on the idea; the tooltip of the switch. */
  description: string
}

export type VersionSet = {
  options: readonly VersionOption[]
  defaultId: string
}

export const secretariatVersions = {
  options: [
    {
      id: 'current',
      label: 'Current',
      description:
        'The page as it is today: counts, filters and the table of all documents.',
    },
    {
      id: 'by-area',
      label: 'By priority area',
      description:
        'Start from the nine priority areas, then offices and their subprogrammes, each with its mandates, bodies, resources and results.',
    },
    {
      id: 'by-body',
      label: 'By mandating body',
      description:
        'Start from who asks: the General Assembly, the Security Council, ECOSOC, the Human Rights Council and others.',
    },
    {
      id: 'search',
      label: 'Search first',
      description:
        'One search and one sentence filter, with readable result cards. The full table is one click away.',
    },
  ],
  defaultId: 'by-area',
} as const satisfies VersionSet

export const mandateVersions = {
  options: [
    {
      id: 'current',
      label: 'Current',
      description: 'The detail page as it is today.',
    },
    {
      id: 'summary',
      label: 'Summary first',
      description:
        'A short summary on top: what it is, who adopted it, which offices cite it and where to find their resources and results.',
    },
  ],
  defaultId: 'summary',
} as const satisfies VersionSet

export type SecretariatVersionId =
  (typeof secretariatVersions.options)[number]['id']
export type MandateVersionId = (typeof mandateVersions.options)[number]['id']

/** The version a `?view=` value selects; the default for unknown values. */
export function selectVersion<S extends VersionSet>(
  set: S,
  view: string | string[] | null | undefined
): S['options'][number]['id'] {
  const value = Array.isArray(view) ? view[0] : view
  return (
    set.options.find((option) => option.id === value) ?? {
      id: set.defaultId,
    }
  ).id
}
