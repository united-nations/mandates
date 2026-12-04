import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { areaShortName, areaStyle, Eyebrow, LookScope } from '@/components/look'
import { getCitingOffices } from '@/lib/data/mandate-summary'
import { readableTitle } from '@/lib/readable-title'
import type { Mandate, Organ } from '@/types'
import { AcrossSitesInline } from './AcrossSites'
import { bodyName, bodyNames } from './bodies'
import styles from './redesign.module.css'

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString('en')} ${count === 1 ? one : many}`

/** A folded section: closed by default, one line when closed. */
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
      <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)] [&::-webkit-details-marker]:hidden">
        <span className="text-lg font-semibold">{title}</span>
        <span className="text-sm text-[var(--link)]">
          <span className="group-open:hidden">{note ?? 'Show'}</span>
          <span className="hidden group-open:inline">Hide</span>
        </span>
      </summary>
      <div className="mt-5">{children}</div>
    </details>
  )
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
  const agenda = (mandate.agenda_item_titles ?? [])
    .map((title, index) => ({
      title: title?.trim().replace(/[.,;:]+$/, ''),
      number: (mandate.agenda_item_numbers?.[index] ?? '')
        .replace(/[[\]]/g, '')
        .trim(),
    }))
    .filter((item) => item.title)
  const subprogrammes = offices.reduce(
    (sum, office) => sum + office.subprogrammes.length + office.unlinked.length,
    0
  )
  const kind =
    mandate.type && mandate.type !== 'Unknown'
      ? mandate.type.replace(/s$/, '')
      : 'Document'
  return (
    <LookScope className="pb-16">
      <header>
        <Eyebrow>
          {kind} · {mandate.full_document_symbol}
        </Eyebrow>
        {titleAs === 'h1' && (
          <h1 className="mt-3 max-w-4xl text-3xl leading-tight font-light tracking-tight text-pretty sm:text-4xl">
            {readableTitle(mandate)}
          </h1>
        )}
      </header>

      <section
        aria-label="Summary"
        className={`${styles.example} mt-6 grid gap-6 sm:grid-cols-3`}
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
              Agenda item {agenda[0].number ? `${agenda[0].number}: ` : ''}
              {agenda[0].title}
              {agenda.length > 1 ? ` and ${agenda.length - 1} more` : ''}
            </p>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Cited in the budget{year ? ` for ${year}` : ''}
          </p>
          <p className="mt-2 text-lg leading-snug">
            {offices.length
              ? `By ${plural(offices.length, 'office')}`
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
          <h2 id="citing-offices" className="text-2xl font-bold tracking-tight">
            Who cites it
            <span className="font-light">, and where to see their work</span>
          </h2>
          <p className={`${styles.prose} mt-3 max-w-3xl`}>
            A mandate does not have money or results of its own. The offices and
            subprogrammes that cite it do: follow them to their resources on
            Open UN and their results on UN Results.
          </p>
          <ul className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {offices.map((office) => (
              <li key={office.code} style={areaStyle(office.area)}>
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
                    office.office
                      ? `Section ${office.office.section}: ${office.office.sectionTitle}`
                      : null,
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
                      mandatesLabel={`All ${office.office.count.toLocaleString('en')} mandates of this office`}
                    />
                  </div>
                )}
                {(office.subprogrammes.length > 0 ||
                  office.unlinked.length > 0 ||
                  office.general) && (
                  <ul className="mt-4 grid gap-4 border-t pt-4">
                    {office.general && (
                      <li className={`${styles.muted} text-sm`}>
                        Cited for the office as a whole.
                      </li>
                    )}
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
