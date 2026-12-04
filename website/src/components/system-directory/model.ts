/* Data of the UN System directory, prepared on the server: one entry per
 * organization of this registry (data/un-system-airtable.json), with the
 * Results and Open UN links from the build-time snapshot
 * (scripts/prepare-system-links.mjs). Plain objects only, so that the client
 * explorer gets no data files in its bundle. */
import unSystemData from '@/data/un-system-airtable.json'
import linkSnapshot from '@/data/system-links.json'
import organContacts from '../../../public/data/organ_contacts.json'
import { RESOURCE_SECTIONS } from '@/lib/system-resource-categories'
import { openOrganizationUrl, resultsOrganizationUrl } from '@/lib/sister-sites'
import {
  goalColors,
  groupKeyFor,
  monogram,
  parseOrganField,
  plainName,
  registryHref,
  searchText,
  SYSTEM_GROUPS,
  type OrganLink,
  type SystemGroupKey,
} from '@/lib/system-directory'
import type {
  UnSystemBody,
  UnSystemContact,
  UnSystemData,
  UnSystemEntity,
} from '@/types'

const data = unSystemData as UnSystemData
type LinkEntry = {
  systemGrouping: string | null
  results: {
    category: string
    primaryGoal: number
    goals: [number, number][]
  } | null
  open: { expenditure: number } | null
}
// JSON imports widen tuples to number[][]; the script writes pairs.
const links = linkSnapshot.organizations as unknown as Record<string, LinkEntry>
export const linkYear = linkSnapshot.year

export type Contact = {
  label: string
  href: string
  /** E-mail address or host, shown as the link text. */
  text: string
  email: boolean
  scope?: string
}
export type Body = {
  name: string
  url?: string
  /** The link is a shared page of all the organization's bodies. */
  overview: boolean
  details: string[]
  contacts: Contact[]
}
export type Resource = {
  name: string
  url: string
  host: string
  /** Categories of the resource (Strategic plan, Finances, …). */
  kinds: string[]
}
export type DirectoryOrg = {
  code: string
  title: string
  plainName: string
  officialName: string
  monogram: string
  homepage: string
  group: SystemGroupKey
  regionalCommission: boolean
  /** Colour of its largest Goal on Results; null when not on Results. */
  color: string | null
  goals: [number, number][]
  bodies: Body[]
  note: string | null
  contacts: Contact[]
  /** Treaties, constitutions and decision collections. */
  mandateSources: Resource[]
  /** Plans, finances, results and reports. */
  resources: Resource[]
  links: {
    mandates?: string
    results?: string
    open?: { href: string; expenditure: number; year: number }
  }
  search: string
}

const host = (url: string) => new URL(url).hostname.replace(/^www\d*\./, '')

function contact(entry: UnSystemContact): Contact {
  const href = entry.email ? `mailto:${entry.email}` : entry.url
  if (!href) throw new Error(`Contact without address: ${entry.label}`)
  return {
    label: entry.label ?? (entry.email ? 'E-mail' : 'Contact page'),
    href,
    text: entry.email ?? host(href),
    email: Boolean(entry.email),
    scope: publicScope(entry.scope),
  }
}

/** The scope note of a contact, for readers: its first sentence, without
 * the curators' working notes ("… is not established", "unconfirmed"). */
export function publicScope(scope: string | undefined) {
  const first = scope?.trim().match(/^.*?\.(?=\s|$)/)?.[0] ?? scope?.trim()
  if (!first || !/\s/.test(first)) return undefined
  if (/unresolved|unconfirmed|not established/i.test(first)) return undefined
  return first.charAt(0).toUpperCase() + first.slice(1)
}

const bodyOf = (entry: UnSystemEntity['governingBodies'][number]) =>
  'ref' in entry ? data.bodies[entry.ref] : entry

function body(entry: UnSystemBody): Body {
  return {
    name: entry.name,
    url: entry.url,
    overview: entry.overview === true,
    details: [entry.role, entry.note]
      .filter((text): text is string => Boolean(text))
      .filter((text) => !text.startsWith('Official URL is a shared')),
    contacts: (entry.contacts ?? []).map(contact),
  }
}

const mandateKinds = new Set(['treaties', 'mandates'])
const kindLabel = new Map(
  RESOURCE_SECTIONS.map((section) => [section.id, section.label])
)
const kindOrder = RESOURCE_SECTIONS.map((section) => section.id) as string[]

function resourcesOf(entity: UnSystemEntity) {
  const mandateSources: Resource[] = []
  const resources: Resource[] = []
  let mandates: string | undefined
  for (const item of entity.resources) {
    const categories = item.resourceType?.categories
    if (!categories)
      throw new Error(`Missing resource classification: ${item.url}`)
    const internal = registryHref(item.url)
    if (internal) {
      mandates = internal
      continue
    }
    const sorted = [...categories].sort(
      (a, b) => kindOrder.indexOf(a) - kindOrder.indexOf(b)
    )
    const resource: Resource = {
      name: item.name,
      url: item.url,
      host: host(item.url),
      kinds: sorted.map((id) => kindLabel.get(id) ?? id),
    }
    if (sorted.some((id) => mandateKinds.has(id))) mandateSources.push(resource)
    else resources.push(resource)
  }
  const firstKind = (resource: Resource) =>
    RESOURCE_SECTIONS.find((section) => section.label === resource.kinds[0])
      ?.id ?? 'other'
  const byKind = (a: Resource, b: Resource) =>
    kindOrder.indexOf(firstKind(a)) - kindOrder.indexOf(firstKind(b))
  return {
    mandateSources: mandateSources.sort(byKind),
    resources: resources.sort(byKind),
    mandates,
  }
}

function entry(entity: UnSystemEntity): DirectoryOrg {
  const link = links[entity.code]
  if (!link)
    throw new Error(
      `${entity.code} is missing in src/data/system-links.json; run scripts/prepare-system-links.mjs`
    )
  const { mandateSources, resources, mandates } = resourcesOf(entity)
  const bodies = entity.governingBodies.map(bodyOf).map(body)
  const name = plainName(entity.code, entity.name)
  return {
    code: entity.code,
    title: entity.code,
    plainName: name,
    officialName: entity.name,
    monogram: monogram(entity.code),
    homepage: entity.homepage,
    group: groupKeyFor(link.systemGrouping, entity.grouping),
    regionalCommission: entity.grouping === 'regional-commission',
    color: link.results ? goalColors[link.results.primaryGoal] : null,
    goals: link.results?.goals ?? [],
    bodies,
    note: entity.note,
    contacts: (entity.contacts ?? []).map(contact),
    mandateSources,
    resources,
    links: {
      mandates,
      results: link.results ? resultsOrganizationUrl(entity.code) : undefined,
      open: link.open
        ? {
            href: openOrganizationUrl(entity.code, linkYear),
            expenditure: link.open.expenditure,
            year: linkYear,
          }
        : undefined,
    },
    search: searchText([
      entity.code,
      entity.name,
      name,
      ...bodies.map((item) => item.name),
    ]),
  }
}

export function directoryGroups() {
  const orgs = data.organizations.map(entry)
  return SYSTEM_GROUPS.map((group) => ({
    ...group,
    // Regional commissions after the rest of their group; else by code.
    orgs: orgs
      .filter((org) => org.group === group.key)
      .sort(
        (a, b) =>
          Number(a.regionalCommission) - Number(b.regionalCommission) ||
          a.code.localeCompare(b.code, 'en')
      ),
  }))
}

export type DirectoryGroup = ReturnType<typeof directoryGroups>[number]

type OrganRow = {
  entity: string | null
  governing_bodies: string
  intergov_bodies_link: string
  secretariats: string
  order: string | null
}

export type PrincipalOrgan = {
  name: string
  pages: OrganLink[]
  contacts: OrganLink[]
}

/** The principal organs of the Charter with their official page and
 * secretariat contact (the rows without an entity in organ_contacts.json). */
export function principalOrgans(): PrincipalOrgan[] {
  return (organContacts as OrganRow[])
    .filter((row) => !row.entity)
    .sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99))
    .map((row) => ({
      name: row.governing_bodies.trim(),
      pages: parseOrganField(row.intergov_bodies_link),
      contacts: parseOrganField(row.secretariats),
    }))
}

/** Counts for the page head, from the same data. */
export function directoryFigures(groups: DirectoryGroup[]) {
  const orgs = groups.flatMap((group) => group.orgs)
  return {
    organizations: orgs.length,
    resources: orgs.reduce(
      (sum, org) => sum + org.mandateSources.length + org.resources.length,
      0
    ),
    matched: {
      results: orgs.filter((org) => org.links.results).length,
      open: orgs.filter((org) => org.links.open).length,
    },
    unmatched: orgs
      .filter((org) => !org.links.results && !org.links.open)
      .map((org) => org.code),
  }
}
