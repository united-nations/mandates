import type { Organ } from '@/types'

export type BodyNames = Record<string, string>

/** Short code -> plain long name ("GA" -> "General Assembly"). */
export function bodyNames(organs: Organ[]): BodyNames {
  return Object.fromEntries(organs.map((organ) => [organ.short, organ.long]))
}

/** Plain name of a mandating body; documents without one say so. */
export function bodyName(short: string | null, names: BodyNames) {
  if (!short) return 'No body recorded'
  if (short === 'Other') return 'Other UN bodies'
  return names[short] ?? short
}

/** "General Assembly (80), Security Council (30) and 2 more". */
export function bodySummary(
  bodies: { body: string | null; count: number }[],
  names: BodyNames,
  limit = 2
) {
  const named = bodies.filter((entry) => entry.body)
  const shown = named
    .slice(0, limit)
    .map((entry) => `${bodyName(entry.body, names)} (${entry.count})`)
  const rest = named.length - shown.length
  if (!shown.length) return ''
  return rest > 0
    ? `${shown.join(', ')} and ${rest} more`
    : shown.length > 1
      ? `${shown.slice(0, -1).join(', ')} and ${shown.at(-1)}`
      : shown[0]
}

/** Entries of ppb2026.organs that are listed apart from the mandating
 * bodies and not counted as bodies (Charter, UNCLOS, WTO, the catch-all
 * group). The page names them without a note on what they are. */
const NOT_BODIES = new Set(['Charter', 'UNCLOS', 'WTO', 'Other'])

/** True for real mandating bodies (not texts, not WTO, not "Other"). */
export const isMandatingBody = (short: string | null) =>
  !!short && !NOT_BODIES.has(short)
