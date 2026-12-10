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

export const mandateVersions = {
  options: [
    {
      id: 'reader',
      label: 'Reader',
      description:
        'The text first: adoption date and vote, numbered paragraphs with links, cited documents as links, report requests marked, and what changed since the previous version.',
    },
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
  defaultId: 'reader',
} as const satisfies VersionSet

export const systemVersions = {
  options: [
    {
      id: 'current',
      label: 'Current',
      description:
        'The two pages as they are today: Contacts and Resources, as tables.',
    },
    {
      id: 'directory',
      label: 'Organization directory',
      description:
        'One page, grouped as on UN Results: each organization opens a panel with its governing bodies, founding texts, plans, finances and results pages, contacts and links to Open UN and UN Results.',
    },
  ],
  defaultId: 'directory',
} as const satisfies VersionSet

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
