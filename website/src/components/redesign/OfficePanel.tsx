'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { SidePanel } from '@/components/look/SidePanel'
import { areaColor, areaShortName, areaStyle } from '@/components/look/area'
import type { OfficeEntry } from '@/lib/data/secretariat-programmes'
import { officeBudgetPlace } from '@/lib/office-budget-place'
import { AcrossSites, AcrossSitesInline } from './AcrossSites'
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
  budgetYear,
  tablePath,
  showSpend = true,
}: {
  offices: OfficeEntry[]
  names: BodyNames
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
                    <span style={{ width: `${(office.count / max) * 100}%` }} />
                  </span>
                  {office.count.toLocaleString('en')}
                  <span className={styles.officeUnit} aria-hidden>
                    {' '}
                    documents
                  </span>
                  <span className="sr-only"> documents cited</span>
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
      <SidePanel
        open={open !== null}
        onOpenChange={(value) => !value && setOpen(null)}
        title={open?.name ?? ''}
        eyebrow={open ? areaShortName(open.area) : undefined}
        color={open ? areaColor(open.area) : undefined}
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
  budgetYear,
  tablePath,
}: {
  office: OfficeEntry
  names: BodyNames
  budgetYear: number
  tablePath?: string
}) {
  const bodies = office.bodies.filter((entry) => entry.body)
  const unrecorded = office.bodies.find((entry) => !entry.body)?.count ?? 0
  const max = Math.max(...bodies.map((entry) => entry.count))
  return (
    <div className="grid gap-10">
      <p className={styles.prose}>
        In the{' '}
        {office.stream === 'pko'
          ? 'peacekeeping budget'
          : `proposed programme budget for ${budgetYear}`}
        , this entity cites <strong>{plural(office.count, 'document')}</strong>:
        documents that ask it to do its work.
      </p>
      {tablePath && (
        <p className="-mt-6 text-sm">
          <Link
            href={`${tablePath}?${new URLSearchParams({ entity: office.code })}#mandates`}
            className={`${styles.link} font-semibold`}
          >
            Show these {plural(office.count, 'document')} in the table
            <ArrowRight aria-hidden className="ms-1 inline size-3.5" />
          </Link>
        </p>
      )}
      <AcrossSites count={office.count} links={office.links} />
      {office.links.programme && (
        <ProgrammeLink href={office.links.programme} />
      )}
      {bodies.length > 0 && (
        <section>
          <h3 className="text-base font-semibold">Who asks</h3>
          <ul className={`${styles.bodies} mt-4`}>
            {bodies.map((entry) => (
              <li key={entry.body ?? 'none'}>
                <span>{bodyName(entry.body, names)}</span>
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
              For {plural(unrecorded, 'mandate')}, the source names no body.
            </p>
          )}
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
                <h4 className="mt-1 text-[1.0625rem] leading-snug font-semibold">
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
                {programme.links.programme && (
                  <ProgrammeLink href={programme.links.programme} />
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}

/** The shared programme page of an office or subprogramme: mandates,
 * resources and results in one place. */
function ProgrammeLink({ href }: { href: string }) {
  return (
    <p className="mt-2 text-sm">
      <Link href={href} className={`${styles.link} font-semibold`}>
        Full programme page
        <ArrowRight aria-hidden className="ms-1 inline size-3.5" />
      </Link>
    </p>
  )
}
