/**
 * The five answers for the Reader (who asks, who implements, latest report,
 * compare), built from the registry record. Pure: no database.
 */
import { normalizeAgendaItem } from '#lib/agenda-scope-client'

export type ReaderAnswers = {
  body: { code: string; label: string; href: string } | null
  agenda: { label: string; href: string | null }[]
  offices: { code: string; href: string }[]
  report: { symbol: string; date: string | null; href: string; fromTitle: boolean } | null
}

/** Agenda reference → the item on its body page, when the agenda is one of
 * the sessions the body pages show (A/80/251, E/2026/100, A/HRC/62/1). */
export function agendaHref(document: string, item: string): string | null {
  const token = normalizeAgendaItem(item)
  if (!token) return null
  const doc = document.normalize('NFKC').replace(/\s/g, '').toUpperCase()
  const ga = doc.match(/^A\/(\d{2})\/251$/)
  if (ga) return `/bodies/GA?session=${ga[1]}#item-${token}`
  const ecosoc = doc.match(/^E\/(\d{4})\/100$/)
  if (ecosoc) return `/bodies/ECOSOC?session=${ecosoc[1]}#item-${token}`
  const hrc = doc.match(/^A\/HRC\/(\d{2})\/1$/)
  if (hrc) return `/bodies/HRC?session=${hrc[1]}#item-${token}`
  return null
}
