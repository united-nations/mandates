/* Pure helpers of the UN System directory (the new version of /system).
 * Grouping, names and Goal colours mirror the Organizations page of Results
 * (results/src/components/system-orgs/model.ts), so that the two sites read
 * as one. Keep them in step with Results. */

/** The groups of the Results Organizations page, in its order (the UN
 * System Chart grouping of Open UN's organization taxonomy). */
export const SYSTEM_GROUPS = [
  {
    key: 'UN Secretariat',
    name: 'UN Secretariat and peacekeeping',
    color: '#0a6fb0',
    description:
      'The departments and offices of the UN Secretariat and the five regional commissions. Peacekeeping operations and political missions are part of the Secretariat, so they are in its card; their mandates are on the Secretariat side of this site. The General Assembly, the Security Council and ECOSOC give most of their mandates.',
  },
  {
    key: 'Funds and Programmes',
    name: 'Funds and Programmes',
    color: '#1f7a4c',
    description:
      'Most were set up by the General Assembly. Each has an executive board or assembly that approves its plans and budget.',
  },
  {
    key: 'Research and Training',
    name: 'Research and Training',
    color: '#b03a5b',
    description:
      'Institutes for research and training, set up by the General Assembly or ECOSOC, each with its own board or council.',
  },
  {
    key: 'Specialized Agencies',
    name: 'Specialized Agencies',
    color: '#8a3b8f',
    description:
      'Separate organizations with their own constitution, members and governing bodies, linked to the UN by agreement.',
  },
  {
    key: 'Related Organizations',
    name: 'Related Organizations',
    color: '#a86400',
    description:
      'Separate organizations, most set up by their own treaty, that work with the UN under a cooperation agreement.',
  },
  {
    key: 'Other Entities',
    name: 'Other Entities',
    color: '#4b6475',
    description:
      'Other UN bodies with their own governing arrangements, for example UNHCR, UNOPS and UN Women.',
  },
] as const

export type SystemGroupKey = (typeof SYSTEM_GROUPS)[number]['key']

/** This registry's own grouping, used only where the UN System Chart has no
 * grouping for an organization (World Bank). */
const fallbackGroups: Record<string, SystemGroupKey> = {
  secretariat: 'UN Secretariat',
  'regional-commission': 'UN Secretariat',
  'fund-programme': 'Funds and Programmes',
  'research-training': 'Research and Training',
  'specialized-agency': 'Specialized Agencies',
  'related-organization': 'Related Organizations',
  'other-entity': 'Other Entities',
  'other-ecosoc-body': 'Other Entities',
}

/** The group of an organization: the UN System Chart grouping (as on
 * Results and Open UN). The regional commissions are part of the UN
 * Secretariat; Results shows no card for them, so they join its group. */
export function groupKeyFor(
  chartGrouping: string | null | undefined,
  registryGrouping: string
): SystemGroupKey {
  if (chartGrouping === 'Regional Commissions') return 'UN Secretariat'
  const direct = SYSTEM_GROUPS.find((group) => group.key === chartGrouping)
  if (direct) return direct.key
  const fallback = fallbackGroups[registryGrouping]
  if (!fallback)
    throw new Error(
      `No UN System group for chart grouping "${chartGrouping}" / registry grouping "${registryGrouping}"`
    )
  return fallback
}

/* Official SDG colours; 0 = "Other mandated work" (CEB Non-SDG, X00). */
export const goalColors: Record<number, string> = {
  1: '#e5243b',
  2: '#dda63a',
  3: '#4c9f38',
  4: '#c5192d',
  5: '#ff3a21',
  6: '#26bde2',
  7: '#fcc30b',
  8: '#a21942',
  9: '#fd6925',
  10: '#dd1367',
  11: '#fd9d24',
  12: '#bf8b2e',
  13: '#3f7e44',
  14: '#0a97d9',
  15: '#56c02b',
  16: '#00689d',
  17: '#19486a',
  0: '#625f5a',
}
export const nonGoalName = 'Other mandated work'
export const goalShortNames: Record<number, string> = {
  1: 'No poverty',
  2: 'Zero hunger',
  3: 'Good health',
  4: 'Education',
  5: 'Gender equality',
  6: 'Clean water',
  7: 'Clean energy',
  8: 'Decent work',
  9: 'Industry',
  10: 'Reduced inequalities',
  11: 'Sustainable cities',
  12: 'Responsible consumption',
  13: 'Climate action',
  14: 'Life below water',
  15: 'Life on land',
  16: 'Peace and justice',
  17: 'Partnerships',
  0: nonGoalName,
}

/* Plain names of Results (plainNames in its model.ts). */
const plainNames: Record<string, string> = {
  UNHCR: 'UN Refugee Agency',
  UNRWA: 'UN agency for Palestine refugees',
  UNESCO: 'UN agency for education, science and culture',
  'UN Women': 'UN agency for gender equality',
  CTBTO: 'Nuclear-Test-Ban Treaty Organization',
  UNAIDS: 'Joint UN Programme on HIV/AIDS',
  UNICRI: 'UN crime and justice research institute',
  OPCW: 'Organisation for the Prohibition of Chemical Weapons',
  UNOPS: 'UN Office for Project Services',
  'UN-Habitat': 'UN Human Settlements Programme',
  // Results: "Departments and offices" (peacekeeping has its own card
  // there); here one entry covers missions and peacekeeping as well.
  'UN Secretariat': 'Departments, offices, missions and peacekeeping',
}
export const plainName = (code: string, name: string) =>
  plainNames[code] ?? name.replace(/^United Nations\b/, 'UN').replace(/'/g, '’')

/** Acronym monogram of the cards (Results' monogram()). */
export function monogram(code: string) {
  if (code === 'UN Secretariat') return 'UN'
  return code.length <= 6
    ? code
    : code
        .split(/[\s-]+/)
        .map((word) => word[0])
        .join('')
        .toUpperCase()
}

/** A link of this site in the source data ("/secretariat?entity=ECA"),
 * opened at the documents table of the home, filtered by entity. */
export function registryHref(url: string) {
  if (!url.startsWith('/')) return null
  return url.includes('?') ? `${url}#mandates` : url
}

export type OrganLink = { label: string | null; href: string; text: string }

/** One line of a markdown-like contact field of public/data/organ_contacts
 * .json: "- Label: <https://…>", "- [text](url)", an e-mail address, or
 * plain text (then `href` is empty). Where a source URL holds two URLs run
 * together, the first is kept. */
export function parseOrganLine(raw: string): OrganLink | null {
  const line = raw.replace(/^[-•*]\s*/, '').trim()
  if (!line) return null
  const firstUrl = (url: string) => url.split(/(?<=.)(?=https?:\/\/)/)[0].trim()
  const markdown = line.match(/\[([^\]]+)\]\(([^)]+)\)/)
  const angle = line.match(/<([^>]+)>/)
  const email = line.match(/[\w.%+-]+@[\w.-]+\.[a-z]{2,}/i)
  const target = markdown?.[2] ?? angle?.[1] ?? null
  const start = markdown?.index ?? angle?.index ?? email?.index ?? line.length
  const label = line.slice(0, start).replace(/:\s*$/, '').trim() || null
  if (target) {
    const href = target.startsWith('mailto:') ? target : firstUrl(target)
    const text = href.startsWith('mailto:')
      ? href.slice('mailto:'.length)
      : href
          .replace(/^https?:\/\//, '')
          .replace(/^www\d*\./, '')
          .replace(/\/$/, '')
    return { label, href, text }
  }
  if (email) return { label, href: `mailto:${email[0]}`, text: email[0] }
  return { label: null, href: '', text: line }
}

export const parseOrganField = (raw: string) =>
  raw
    .split('\n')
    .map(parseOrganLine)
    .filter((item): item is OrganLink => item !== null)

/** Accent- and case-free search text. */
export const searchText = (parts: string[]) =>
  parts
    .join(' ')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/* Colour helpers of Results (inkOn, toneStyle in its model.ts). */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((index) => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** White on the fill when it reaches 4.5:1, else near-black. */
export const inkOn = (hex: string) =>
  1.05 / (luminance(hex) + 0.05) >= 4.5 ? '#ffffff' : '#1b1a18'

/** Custom properties of an identity colour: mark, tints, AA ink, text on
 * fill. */
export function toneStyle(color: string) {
  return {
    '--tone': color,
    '--tone-ink': `color-mix(in oklab, ${color} 72%, black)`,
    '--tone-tint': `color-mix(in oklab, ${color} 10%, white)`,
    '--tone-tint-strong': `color-mix(in oklab, ${color} 22%, white)`,
    '--tone-on': inkOn(color),
  } as Record<string, string>
}

/** Neutral identity for organizations that are not on Results. */
export const neutralTone = '#625f5a'

/** The anchor of a group on /system/resources. */
export const groupId = (key: string) =>
  `group-${key.toLowerCase().replace(/\W+/g, '-')}`
