import 'server-only'
import { isMandatingBody } from '@/components/redesign/bodies'
import { CHAMBER_ORDER } from '@/components/redesign/chambers'
import {
  directoryFigures,
  directoryGroups,
} from '@/components/system-directory/model'
import { priorityAreas } from '@/components/look'
import { groupId } from '@/lib/system-directory'
import { getFocalPointDirectorySummary } from '@/lib/data/focal-points'
import { getLinkedReports } from '@/lib/data/linked-reports'
import { getMandates } from '@/lib/data/mandates'
import { getAllOrgans } from '@/lib/data/organs'
import { getBodyFigures, getRegistryFigures } from '@/lib/data/questions-home'
import { getSecretariatProgrammes } from '@/lib/data/secretariat-programmes'

/** Rows of the documents table on the landing page. */
export const LANDING_ROWS = 5

/** Everything the two landing pages show, read once. */
export async function getLandingData() {
  const [figures, bodies, programmes, reports, organs, focal, top] =
    await Promise.all([
      getRegistryFigures(),
      getBodyFigures(),
      getSecretariatProgrammes(),
      getLinkedReports(),
      getAllOrgans(),
      getFocalPointDirectorySummary(),
      // The table's default order: cited by the most entities first.
      getMandates({ limit: String(LANDING_ROWS) }, {}),
    ])
  const mandatingBodies = bodies.filter(
    (b) => b.documents > 0 && isMandatingBody(b.short)
  )
  const offices = programmes.areas.flatMap((area) =>
    area.offices.filter((o) => o.count > 0)
  )
  const areas = priorityAreas.map((area) => ({
    ...area,
    entities: new Set(
      programmes.areas
        .find((a) => a.name === area.name)
        ?.offices.filter((o) => o.count > 0)
        .map((o) => o.code) ?? []
    ).size,
  }))
  const groups = directoryGroups()
  const system = directoryFigures(groups)
  const focalEntities = new Set(
    focal.designations.map((d) => d.entity.code ?? d.entity.name ?? '')
  )
  const bodyCounts = Object.fromEntries(
    bodies.map((b) => [b.short, b.documents])
  )
  return {
    figures,
    budgetYear: programmes.budgetVersion.ppb_year,
    counts: {
      documents: figures.documents,
      cited: figures.cited,
      bodies: mandatingBodies.length,
      entities: new Set(offices.map((o) => o.code)).size,
      reports: reports.reports.length,
      organizations: system.organizations,
      focalPoints: focal.designations.length,
      focalEntities: focalEntities.size,
    },
    chambers: CHAMBER_ORDER.map((code) => ({
      code,
      documents: bodyCounts[code] ?? 0,
    })),
    systemGroups: groups.map((g) => ({
      name: g.name,
      href: `/system/resources#${groupId(g.key)}`,
      count: g.orgs.length,
    })),
    areas,
    organs,
    top: top.mandates.slice(0, LANDING_ROWS),
    latestReports: reports.reports.slice(0, 3),
  }
}

export type LandingData = Awaited<ReturnType<typeof getLandingData>>
