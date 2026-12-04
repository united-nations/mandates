import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import {
  areaShortName,
  areaStyle,
  DisplayTitle,
  Eyebrow,
  LookScope,
  SectionTitle,
} from '@/components/look'
import { getCitingOffices } from '@/lib/data/mandate-summary'
import { documentKind, readableTitle } from '@/lib/readable-title'
import { officeBudgetPlace } from '@/lib/office-budget-place'
import type { Mandate, Organ } from '@/types'
import { AcrossSitesInline } from './AcrossSites'
import { bodyName, bodyNames } from './bodies'
import styles from './redesign.module.css'

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString('en')} ${count === 1 ? one : many}`

/** A folded section: closed by default, one line when closed, with the
 * look's chevron. */
export function Fold({
  title,
  note,
  children,
}: {
  title: string
  note?: string
  children: ReactNode
}) {
  return (
    <details className="group border-t py-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus)] [&::-webkit-details-marker]:hidden">
        <span className="text-xl font-semibold tracking-tight">{title}</span>
        <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
          <span className="group-open:hidden">{note ?? 'Show'}</span>
          <span className="hidden group-open:inline">Hide</span>
          <ChevronDown
            aria-hidden
            className="size-4 transition-transform duration-150 group-open:rotate-180"
          />
        </span>
      </summary>
      {/* The fold title names the section; the inner question heading
          stays for screen readers, its hint and help marks stay visible. */}
      <div className="mt-5 [&_h2]:sr-only">{children}</div>
    </details>
  )
}

/** A title as DisplayTitle parts: the part before the first colon or
 * bracket is the bold lead ("Transforming our world:" + " the 2030
 * Agenda …"); a title without one is all lead. */
export function titleParts(title: string) {
  const match = title.match(/^(.{8,90}?(?::|(?=\s\[)))(\s.+)$/)
  return match ? { lead: match[1], rest: match[2] } : { lead: title, rest: '' }
}

/** The source's agenda items: titles with their number only where the
 * numbers are the body's own and pair one to one with the titles. Security
 * Council entries carry the Digital Library's yearly index numbers ([138],
 * [140]), not agenda item numbers, so they are left out there. */
function agendaItems(mandate: Mandate) {
  const titles = (mandate.agenda_item_titles ?? [])
    .map((title) => title?.trim().replace(/[.,;:]+$/, ''))
    .filter((title): title is string => Boolean(title))
  const numbers = (mandate.agenda_item_numbers ?? []).map((number) =>
    (number ?? '').replace(/[[\]]/g, '').trim()
  )
  const paired =
    mandate.body !== 'SC' &&
    !mandate.full_document_symbol.startsWith('S/') &&
    numbers.length === titles.length
  return titles.map((title, index) => ({
    title,
    number: paired && /^\d/.test(numbers[index]) ? numbers[index] : '',
  }))
}

/** "Summary first" detail of one mandate: what it is, who adopted it, which
 * offices cite it and in which subprogrammes, with the three facets; the
 * longer parts (history, subjects, reports, full text) are folded below.
 * Used by the full page (`titleAs="h1"`) and by the modal, whose sheet
 * header already carries the title (`titleAs={null}`). */
export async function MandateSummary({
  mandate,
  organs,
  titleAs,
  folds,
}: {
  mandate: Mandate
  organs: Organ[]
  /** "h1" on the full page; null in the modal (the sheet has the title). */
  titleAs: 'h1' | null
  /** Folded sections, already rendered by the route. */
  folds: ReactNode
}) {
  const names = bodyNames(organs)
  const { offices, year } = await getCitingOffices(mandate)
  const agenda = agendaItems(mandate)
  const subprogrammes = offices.reduce(
    (sum, office) => sum + office.subprogrammes.length + office.unlinked.length,
    0
  )
  const kind = documentKind({
    type: mandate.type,
    full_document_symbol: mandate.full_document_symbol,
  })
  const title = titleParts(readableTitle(mandate))
  return (
    <LookScope className="pb-16">
      {titleAs === 'h1' && (
        <header>
          <Eyebrow>
            {kind} · {mandate.full_document_symbol}
          </Eyebrow>
          <DisplayTitle
            as="h1"
            lead={title.lead}
            className="mt-3 max-w-4xl text-pretty"
          >
            {title.rest}
          </DisplayTitle>
        </header>
      )}

      <section
        aria-label="Summary"
        className={`${styles.example} ${titleAs === 'h1' ? 'mt-6' : ''} grid gap-6 sm:grid-cols-3`}
        // In the side panel the body is already warm: a white card there.
        style={titleAs === 'h1' ? undefined : { background: 'white' }}
      >
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Adopted by
          </p>
          <p className="mt-2 text-lg leading-snug">
            {mandate.body ? bodyName(mandate.body, names) : 'Not recorded'}
            {mandate.year ? `, ${mandate.year}` : ''}
          </p>
          {agenda.length > 0 && (
            <p className={`${styles.muted} mt-1 text-sm`}>
              {agenda[0].number
                ? `Agenda item ${agenda[0].number}: `
                : 'Agenda: '}
              {agenda[0].title}
              {agenda.length > 1 ? ` and ${agenda.length - 1} more` : ''}
            </p>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {year ? `In the ${year} budget` : 'In the budget'}
          </p>
          <p className="mt-2 text-lg leading-snug">
            {offices.length
              ? `Cited by ${plural(offices.length, 'office')}`
              : 'Not cited by any office'}
          </p>
          {subprogrammes > 0 && (
            <p className={`${styles.muted} mt-1 text-sm`}>
              In {plural(subprogrammes, 'subprogramme')}
            </p>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            The document
          </p>
          <p className="mt-2 text-lg leading-snug">
            {mandate.link ? (
              <a href={mandate.link} className={styles.link}>
                Read the full text
                <ArrowUpRight aria-hidden className="ms-0.5 inline size-4" />
              </a>
            ) : (
              'No source file'
            )}
          </p>
          <p className={`${styles.muted} mt-1 text-sm`}>
            Official PDF on the UN Official Document System
          </p>
        </div>
      </section>

      {offices.length > 0 && (
        <section aria-labelledby="citing-offices" className="mt-14">
          <SectionTitle
            id="citing-offices"
            light=", and where to see their work"
          >
            Who cites it
          </SectionTitle>
          <p className={`${styles.prose} mt-3 max-w-3xl`}>
            A mandate does not have money or results of its own. The offices and
            subprogrammes that cite it do: follow them to their resources on
            Open UN and their results on UN Results. Where no subprogramme is
            named, the office cites it for its work as a whole.
          </p>
          <ul className="mt-8 grid items-start gap-x-12 md:grid-cols-2">
            {offices.map((office) => (
              <li
                key={office.code}
                style={areaStyle(office.area)}
                className="border-t py-6"
              >
                <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-[var(--area-ink)] uppercase">
                  <span className={styles.dot} aria-hidden />
                  {office.office ? areaShortName(office.area) : 'Office'}
                </p>
                <h3 className="mt-2 text-xl leading-snug font-semibold text-pretty">
                  {office.name}
                </h3>
                <p className={`${styles.muted} mt-1 text-sm`}>
                  {[
                    office.code !== office.name ? office.code : null,
                    office.office ? officeBudgetPlace(office.office) : null,
                    ...office.otherStreams,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {office.office && (
                  <div className="mt-3">
                    <AcrossSitesInline
                      count={office.office.count}
                      links={office.office.links}
                      amounts={false}
                      mandatesLabel={plural(office.office.count, 'mandate')}
                    />
                  </div>
                )}
                {(office.subprogrammes.length > 0 ||
                  office.unlinked.length > 0) && (
                  <ul className="mt-4 grid gap-4">
                    {office.subprogrammes.map((programme) => (
                      <li key={programme.id}>
                        <p className="text-[0.9375rem] leading-snug">
                          {programme.number !== null && (
                            <span className="font-semibold">
                              Subprogramme {programme.number}
                              {programme.title ? ': ' : ''}
                            </span>
                          )}
                          {programme.title}
                        </p>
                        <div className="mt-1">
                          <AcrossSitesInline
                            count={programme.count}
                            links={programme.links}
                            amounts={false}
                          />
                        </div>
                      </li>
                    ))}
                    {office.unlinked.map((label) => (
                      <li key={label} className="text-[0.9375rem]">
                        {label}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-14 border-b">{folds}</div>
      <p className={`${styles.muted} mt-6 text-sm`}>
        <Link href="/secretariat" className={styles.link}>
          Back to the Secretariat overview
        </Link>
      </p>
    </LookScope>
  )
}
