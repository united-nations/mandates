import type { CSSProperties } from 'react'
import './tokens.css'
import data from './priority-areas.json'

/* The nine priority areas of the Secretariat, as on the Results site
 * (results/src/components/look/area.ts): the same full names, short names,
 * data colours, order and chapter photos. See priority-areas.json for the
 * source of the photos and their credits. */

export type PriorityArea = (typeof data.areas)[number]

/** The nine areas in the order of the Secretary-General's annual report. */
export const priorityAreas: readonly PriorityArea[] = data.areas

/** Name used for offices without a main priority area (as on Results). */
export const otherAreaName = 'Other work'
/** Warm neutral of "Other work" (Results otherAreaColor). */
export const otherAreaColor = '#625f5a'

export function priorityArea(name: string | null | undefined) {
  return priorityAreas.find((area) => area.name === name)
}

export function areaColor(name: string | null | undefined) {
  return priorityArea(name)?.color ?? otherAreaColor
}

export function areaShortName(name: string | null | undefined) {
  return priorityArea(name)?.shortName ?? otherAreaName
}

/** URL-safe id of an area: the slug of its short name ("peace-and-security"). */
export function areaSlug(name: string | null | undefined) {
  return areaShortName(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export type AreaStyle = CSSProperties & {
  '--area': string
  '--area-tint': string
  '--area-tint-strong': string
  '--area-ink': string
  '--area-strong': string
}

/** CSS custom properties of an area, all derived from its data colour (as in
 * Results): `--area` for marks, `--area-tint` (12 %) and `--area-tint-strong`
 * (22 %) for surfaces, `--area-ink` (78 % + black) for text on white and on
 * the tints, `--area-strong` (84 % + black) for fills with white text. */
export function areaStyle(name: string | null | undefined): AreaStyle {
  const color = areaColor(name)
  return {
    '--area': color,
    '--area-tint': `color-mix(in oklab, ${color} 12%, white)`,
    '--area-tint-strong': `color-mix(in oklab, ${color} 22%, white)`,
    '--area-ink': `color-mix(in oklab, ${color} 78%, black)`,
    '--area-strong': `color-mix(in oklab, ${color} 84%, black)`,
  }
}
