'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { SidePanel } from '@/components/look/SidePanel'
import { areaShortName, areaStyle } from '@/components/look/area'
import type { OfficeEntry } from '@/lib/data/secretariat-programmes'
import { officeBudgetPlace } from '@/lib/office-budget-place'
import { AcrossSitesInline } from './AcrossSites'
import { EXPENDITURE_YEAR } from '@/lib/entity-expenditure'
import { formatBudgetUsd } from '@/lib/format-budget'
import { bodyName, bodySummary, type BodyNames } from './bodies'
import { bodyColor } from './body-colors'
import styles from './redesign.module.css'

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString('en')} ${count === 1 ? one : many}`

/** The offices of one priority area as quiet rows; a row opens the office
 * in the side panel with its bodies, subprogrammes and the three facets. */
export function OfficeRows({
  offices,
  names,
  entityNames,
  budgetYear,
  tablePath,
  showSpend = true,
}: {
  offices: OfficeEntry[]
  names: BodyNames
  /** Names of all entities, for the cross-citations. */
  entityNames: Record<string, string>
  budgetYear: number
  /** False: no expenditure column (peacekeeping, where no entity matches). */
  showSpend?: boolean
  /** The page with the documents table (the home): the panel links to the
   * office's documents there. */
  tablePath?: string
}) {
  // The open office is in the URL (`?office=DESA`), so a panel can be
  // shared. Native history updates keep useSearchParams in step without a
  // server round trip.
  const pathname = usePathname()
  const params = useSearchParams()
  const open =
    offices.find((office) => office.code === params.get('office')) ?? null
  const setOpen = (office: OfficeEntry | null) => {
    const next = new URLSearchParams(params.toString())
    if (office) next.set('office', office.code)
    else next.delete('office')
    const query = next.toString()
    window.history.replaceState(
      null,
      '',
      `${pathname}${query ? `?${query}` : ''}`
    )
  }
  // Most documents cited first: the order the number column shows.
  const sorted = offices.toSorted((x, y) => y.count - x.count)
  const max = Math.max(1, ...offices.map((office) => office.count))
  return (
    <>
      <div className={styles.officeFrame}>
        <div
          className={styles.officeHead}
          data-no-spend={showSpend ? undefined : ''}
          aria-hidden
        >
          <span>Entity</span>
          <span>Documents cited</span>
          {showSpend && <span>Expenditure {EXPENDITURE_YEAR}</span>}
        </div>
        <ul
          className={styles.officeRows}
          data-no-spend={showSpend ? undefined : ''}
        >
          {sorted.map((office) => {
            const amount = office.links.resources?.amount
            return (
              <li key={office.id}>
                <button
                  type="button"
                  className={styles.officeRow}
                  onClick={() => setOpen(office)}
                  aria-haspopup="dialog"
                >
                  <span className={styles.officeCode}>{office.code}</span>
                  <span className={styles.officeName}>
                    {office.code !== office.name ? office.name : ''}
                  </span>
                  <span className={styles.officeCount}>
                    <span className={styles.officeBar} aria-hidden>
                      <span
                        style={{ width: `${(office.count / max) * 100}%` }}
                      />
                    </span>
                    {office.count.toLocaleString('en')}
                    <span className={styles.officeUnit} aria-hidden>
                      {' '}
                      {office.count === 1 ? 'document' : 'documents'}
                    </span>
                    <span className="sr-only"> cited</span>
                  </span>
                  {showSpend && (
                    <span className={styles.officeSpend}>
                      {amount ? formatBudgetUsd(amount) : '—'}
                      <span className="sr-only">
                        {amount
                          ? ` expenditure in ${EXPENDITURE_YEAR}`
                          : ' no expenditure figure'}
                      </span>
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <SidePanel
        open={open !== null}
        onOpenChange={(value) => !value && setOpen(null)}
        title={open?.name ?? ''}
        eyebrow={open ? areaShortName(open.area) : undefined}
        expand={
          open?.links.programme
            ? {
                href: open.links.programme,
                label: 'Open the programme page',
              }
            : undefined
        }
        description="The entity: the documents it cites, who asks, cross-citations, resources, results and contacts."
        meta={
          open
            ? [
                open.code !== open.name ? open.code : null,
                officeBudgetPlace(open),
                open.otherSections.length
                  ? `also Section ${open.otherSections.join(', ')}, with no mandate cited`
                  : null,
              ]
                .filter(Boolean)
                .join(' · ')
            : undefined
        }
        style={open ? areaStyle(open.area) : undefined}
      >
        {open && (
          <OfficeDetail
            office={open}
            names={names}
            entityNames={entityNames}
            budgetYear={budgetYear}
            tablePath={tablePath}
          />
        )}
      </SidePanel>
    </>
  )
}

function OfficeDetail({
  office,
  names,
  entityNames,
  budgetYear,
  tablePath,
}: {
  office: OfficeEntry
  names: BodyNames
  entityNames: Record<string, string>
  budgetYear: number
  tablePath?: string
}) {
  const bodies = office.bodies.filter((entry) => entry.body)
  const unrecorded = office.bodies.find((entry) => !entry.body)?.count ?? 0
  const max = Math.max(...bodies.map((entry) => entry.count))
  const budget =
    office.stream === 'pko'
      ? 'the peacekeeping budget'
      : `the proposed programme budget for ${budgetYear}`
  const tableHref = (extra: Record<string, string> = {}) =>
    `${tablePath}?${new URLSearchParams({ entity: office.code, ...extra })}#mandates`
  const cross = office.crossCitations
  const amount = office.links.resources
  // Sections in the order and with the names of the programme page.
  return (
    <div className="grid gap-10">
      <section>
        <h3 className="text-base font-semibold">Mandates</h3>
        <p className={`${styles.prose} mt-2`}>
          <strong>{plural(office.count, 'document')}</strong> cited for its work
          in {budget}.
        </p>
        {tablePath && (
          <p className="mt-2 text-sm">
            <Link href={tableHref()} className={`${styles.link} font-semibold`}>
              Show these {plural(office.count, 'document')} in the table
              <ArrowRight aria-hidden className="ms-1 inline size-3.5" />
            </Link>
          </p>
        )}
        {bodies.length > 0 && (
          <>
            <h4 className="mt-6 text-base font-semibold">Who asks</h4>
            <ul className={`${styles.bodies} mt-3`}>
              {bodies.map((entry) => (
                <li key={entry.body ?? 'none'}>
                  <span>
                    {tablePath && entry.body ? (
                      <Link
                        href={tableHref({ organ: entry.body })}
                        className={styles.link}
                      >
                        {bodyName(entry.body, names)}
                      </Link>
                    ) : (
                      bodyName(entry.body, names)
                    )}
                  </span>
                  <span className={styles.number}>{entry.count}</span>
                  <span className={styles.bar} aria-hidden>
                    <span
                      style={{
                        width: `${(entry.count / max) * 100}%`,
                        background: bodyColor(entry.body),
                      }}
                    />
                  </span>
                </li>
              ))}
            </ul>
            {unrecorded > 0 && (
              <p className={`${styles.muted} mt-3 text-sm`}>
                For {plural(unrecorded, 'document')}, the source names no body.
              </p>
            )}
          </>
        )}
      </section>

      <section>
        <h3 className="text-base font-semibold">Reports</h3>
        <p className="mt-2 text-sm">
          <Link
            href={`/secretariat/reports?${new URLSearchParams({ office: office.code })}`}
            className={`${styles.link} font-semibold`}
          >
            Reports of the Secretary-General on its documents
            <ArrowRight aria-hidden className="ms-1 inline size-3.5" />
          </Link>
        </p>
      </section>

      {cross && (
        <section>
          <h3 className="text-base font-semibold">Cross-citations</h3>
          <p className={`${styles.muted} mt-1 text-sm`}>
            Of the {plural(office.count, 'document')} of {office.code},{' '}
            {cross.onlyHere.toLocaleString('en')}{' '}
            {cross.onlyHere === 1 ? 'is' : 'are'} cited by no other entity in
            this budget.
            {cross.others.length > 0 &&
              ' These entities cite the most of the same documents:'}
          </p>
          {cross.others.length > 0 && (
            <ul className={`${styles.bodies} mt-3`}>
              {cross.others.map((other) => (
                <li key={other.code}>
                  <span>
                    {tablePath ? (
                      <Link
                        href={tableHref({ crossCitingEntity: other.code })}
                        className={styles.link}
                        aria-label={`${other.code}: ${plural(other.shared, 'document')} cited by both ${office.code} and ${other.code}, in the table`}
                      >
                        {other.code}
                      </Link>
                    ) : (
                      other.code
                    )}
                    {entityNames[other.code] &&
                      entityNames[other.code] !== other.code && (
                        <span className={`${styles.muted} ms-1.5`}>
                          {entityNames[other.code]}
                        </span>
                      )}
                  </span>
                  <span className={styles.number}>
                    {other.shared}
                    <span className="sr-only"> shared documents</span>
                  </span>
                  <span className={styles.bar} aria-hidden>
                    <span
                      style={{
                        width: `${(other.shared / Math.max(1, office.count)) * 100}%`,
                        background:
                          'color-mix(in oklab, var(--foreground) 35%, transparent)',
                      }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {amount && (
        <section>
          <h3 className="text-base font-semibold">Resources</h3>
          <p className={`${styles.prose} mt-2`}>
            <strong>{formatBudgetUsd(amount.amount)}</strong> expenditure in{' '}
            {EXPENDITURE_YEAR}, all funding sources.{' '}
            <a href={amount.href} className={styles.link}>
              Open UN
              <ArrowUpRight aria-hidden className="ms-0.5 inline size-3.5" />
            </a>
          </p>
        </section>
      )}

      {office.links.results && (
        <section>
          <h3 className="text-base font-semibold">Results</h3>
          <p className="mt-2 text-sm">
            <a href={office.links.results} className={styles.link}>
              What {office.code} reports it achieved, on UN Results
              <ArrowUpRight aria-hidden className="ms-0.5 inline size-3.5" />
            </a>
          </p>
        </section>
      )}

      {office.focalPoints > 0 && (
        <section>
          <h3 className="text-base font-semibold">Contacts</h3>
          <p className="mt-2 text-sm">
            <Link
              href={`/focal-points/directory?${new URLSearchParams({ q: office.code })}`}
              className={styles.link}
            >
              {plural(office.focalPoints, 'focal point')} of {office.code}
              <ArrowRight aria-hidden className="ms-0.5 inline size-3.5" />
            </Link>
            <span className={styles.muted}>
              {' '}
              help Member States with its mandates.
            </span>
          </p>
        </section>
      )}

      {office.subprogrammes.length > 0 && (
        <section>
          <h3 className="text-base font-semibold">
            {plural(office.subprogrammes.length, 'subprogramme')}
          </h3>
          <p className={`${styles.muted} mt-1 text-sm`}>
            The parts of the entity's programme. Documents cited for the entity
            as a whole are not repeated here.
          </p>
          <ol className={`${styles.subList} mt-4`}>
            {office.subprogrammes.map((programme) => (
              <li key={programme.id}>
                {programme.number !== null && (
                  <p className="text-sm font-semibold text-[var(--area-ink)]">
                    Subprogramme {programme.number}
                  </p>
                )}
                <h4 className="mt-1 text-base leading-snug font-semibold">
                  {programme.title || 'No title in the budget'}
                </h4>
                {programme.bodies.length > 0 && (
                  <p className={`${styles.muted} mt-1 text-sm`}>
                    Asked by {bodySummary(programme.bodies, names, 3)}
                  </p>
                )}
                <div className="mt-2">
                  <AcrossSitesInline
                    count={programme.count}
                    links={programme.links}
                  />
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {office.links.programme && (
        <p className="border-t pt-6">
          <Link
            href={office.links.programme}
            className={`${styles.link} font-semibold`}
          >
            {office.code} programme page: all documents, resources and results
            <ArrowRight aria-hidden className="ms-1 inline size-3.5" />
          </Link>
        </p>
      )}
    </div>
  )
}
