/**
 * The shared programme page on the Mandate Registry (host "mandates"):
 * the snapshot, the link builders and the lookups. The shared files are in
 * src/components/look/ (ProgrammePage.tsx, programme-backbone.ts, sites.ts,
 * programme.module.css), copied unchanged from UN Results; see
 * PROGRAMME-README.md there. Server code only: the snapshot is 600 kB.
 */

import backboneJson from '@/data/programme-backbone.json'
import {
  backboneLinks,
  type BackboneEntity,
  type BackboneSubprogramme,
  type ProgrammeBackbone,
} from '@/components/look/programme-backbone'
import { SISTER_SITES } from '@/lib/sister-sites'

export const backbone = backboneJson as unknown as ProgrammeBackbone

/** This site's links stay on the site (origin ""); Open UN and UN Results
 * run on their draft hosts (lib/sister-sites.ts). This site has no
 * trailing slashes (`/programme/` answers with a 308), so its own paths
 * drop the slash before the query. */
export const mandatesProgrammeLinks = backboneLinks({
  mandates: '',
  open: SISTER_SITES.open,
  results: SISTER_SITES.results,
  local: (path) => path.replace(/\/\?/, '?'),
})

/** The record of `?entity=&sp=` (entity case-insensitive), or null. */
export function findProgramme(entityParam: string, spParam: string) {
  const entity = backbone.entities[entityParam.trim().toUpperCase()]
  if (!entity) return null
  const sp = spParam.trim().toUpperCase()
  if (!sp) return { entity, subprogramme: null }
  const subprogramme = backbone.subprogrammes[`${entity.key}:${sp}`]
  return subprogramme ? { entity, subprogramme } : null
}

export function entitySubprogrammes(entity: BackboneEntity) {
  return entity.subprogrammes.map((key) => {
    const record = backbone.subprogrammes[key]
    if (!record) throw new Error(`Backbone: no subprogramme ${key}`)
    return record
  })
}

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/**
 * The programme page of an office or a subprogramme of the registry's
 * budget tree, or undefined when the snapshot has no record for it. A
 * subprogramme matches by entity, section and number; where the entity has
 * two subprogrammes of one number, the title decides. No guess otherwise.
 */
export function programmeHref(
  code: string,
  subprogramme?: { section: string; number: number | null; title: string }
) {
  const entity = backbone.entities[code.trim().toUpperCase()]
  if (!entity) return undefined
  if (!subprogramme) return mandatesProgrammeLinks.programme(entity.key)
  const { section, number, title } = subprogramme
  if (number === null) return undefined
  const candidates = entitySubprogrammes(entity).filter(
    (record: BackboneSubprogramme) =>
      record.section.toUpperCase() === section.toUpperCase() &&
      record.number === number
  )
  const record =
    candidates.length === 1
      ? candidates[0]
      : candidates.find(
          (candidate) => normalize(candidate.title) === normalize(title)
        )
  return record
    ? mandatesProgrammeLinks.programme(entity.key, record.sp)
    : undefined
}
