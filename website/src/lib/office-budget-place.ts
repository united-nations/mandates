import type { OfficeEntry } from '@/lib/data/secretariat-programmes'

/* Pure helpers for client and server components (the data module itself
 * is server-only). */

/** Where an office sits in the budget, in one line:
 * "Section 9: Economic and social affairs", "Peacekeeping budget 2026/27, missions". */
export const officeBudgetPlace = (office: OfficeEntry) =>
  office.stream === 'pko'
    ? office.sectionTitle
    : `Section ${office.section}: ${office.sectionTitle}`

/** The same, short: "Section 9", "Peacekeeping budget". */
export const officeBudgetPlaceShort = (office: OfficeEntry) =>
  office.stream === 'pko' ? 'Peacekeeping budget' : `Section ${office.section}`
