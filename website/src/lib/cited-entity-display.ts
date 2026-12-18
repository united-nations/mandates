/**
 * How a citing entity code is shown. The registry files the mandates of the
 * resident coordinator system (A/81/6, Sect. 1: "Resident coordinator
 * system") under DCO, the office that manages the system
 * (data/references/entity_names.tsv). Every DCO citation is one of the
 * system, so the chip shows the budget unit. Filters, links and the entity
 * page keep the code DCO.
 */
const CITED_ENTITY_DISPLAY: Record<string, { code: string; name: string }> = {
  DCO: { code: 'RCS', name: 'Resident coordinator system' },
}

export function citedEntityDisplay(entity: string, entityLong?: string | null) {
  const shown = CITED_ENTITY_DISPLAY[entity]
  return shown ?? { code: entity, name: entityLong ?? null }
}
