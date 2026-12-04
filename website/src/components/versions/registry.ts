import { FILTER_PARAMS } from '@/lib/filter-constants'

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
      id: 'questions',
      label: 'Questions',
      description:
        'One search first, then four questions: what the UN is asked to do, who asks, who implements and how (reports), and a tool to compare two versions of a text.',
    },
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
  defaultId: 'questions',
} as const satisfies VersionSet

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

/** Query keys of the "Current" explorer (its filters, `mode`). Links from
 * other pages and sites (subject tags, UN Results, saved searches) use them
 * without `view`; such a URL must keep opening the explorer it was made for. */
const CURRENT_EXPLORER_KEYS: readonly string[] = [...FILTER_PARAMS, 'mode']

type ParamSource = Record<string, string | string[] | undefined> | URLSearchParams

/** The /secretariat version for a URL: `?view=` when given; otherwise
 * "Current" when the URL carries an explorer filter, else the default. */
export function selectSecretariatVersion(params: ParamSource) {
  const read = (key: string) =>
    params instanceof URLSearchParams ? params.get(key) : params[key]
  const view = read('view')
  const value = Array.isArray(view) ? view[0] : view
  if (!value) {
    const legacy = CURRENT_EXPLORER_KEYS.some((key) => {
      const entry = read(key)
      return (Array.isArray(entry) ? entry[0] : entry)?.length
    })
    if (legacy) return 'current' as const
  }
  return selectVersion(secretariatVersions, value)
}
