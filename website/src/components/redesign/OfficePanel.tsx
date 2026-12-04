'use client'

import { useState } from 'react'
import { SidePanel } from '@/components/look/SidePanel'
import { areaColor, areaShortName, areaStyle } from '@/components/look/area'
import type { OfficeEntry } from '@/lib/data/secretariat-programmes'
import { AcrossSites, AcrossSitesInline } from './AcrossSites'
import { bodyName, bodySummary, type BodyNames } from './bodies'
import styles from './redesign.module.css'

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString('en')} ${count === 1 ? one : many}`

/** The offices of one priority area as quiet rows; a row opens the office
 * in the side panel with its bodies, subprogrammes and the three facets. */
export function OfficeRows({
  offices,
  names,
  budgetYear,
}: {
  offices: OfficeEntry[]
  names: BodyNames
  budgetYear: number
}) {
  const [open, setOpen] = useState<OfficeEntry | null>(null)
  return (
    <>
      <ul className={styles.rows}>
        {offices.map((office) => (
          <li key={office.id}>
            <button
              type="button"
              className={styles.row}
              onClick={() => setOpen(office)}
              aria-haspopup="dialog"
            >
              <span className={styles.rowTitle}>{office.name}</span>
              <span className={styles.rowFigure}>
                {office.count.toLocaleString('en')}
                <small>{office.count === 1 ? 'mandate' : 'mandates'}</small>
              </span>
              <span className={styles.rowMeta}>
                {[
                  office.code !== office.name ? office.code : null,
                  `Section ${office.section}`,
                  office.subprogrammes.length
                    ? plural(office.subprogrammes.length, 'subprogramme')
                    : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                {office.bodies.length > 0 && (
                  <>
                    <br />
                    Asked by {bodySummary(office.bodies, names)}
                  </>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <SidePanel
        open={open !== null}
        onOpenChange={(value) => !value && setOpen(null)}
        title={open?.name ?? ''}
        eyebrow={open ? areaShortName(open.area) : undefined}
        color={open ? areaColor(open.area) : undefined}
        meta={
          open
            ? `${open.code} · Section ${open.section}: ${open.sectionTitle}`
            : undefined
        }
        style={open ? areaStyle(open.area) : undefined}
      >
        {open && (
          <OfficeDetail office={open} names={names} budgetYear={budgetYear} />
        )}
      </SidePanel>
    </>
  )
}

function OfficeDetail({
  office,
  names,
  budgetYear,
}: {
  office: OfficeEntry
  names: BodyNames
  budgetYear: number
}) {
  const total = office.bodies.reduce((sum, entry) => sum + entry.count, 0)
  return (
    <div className="grid gap-10">
      <p className={styles.prose}>
        In the proposed programme budget for {budgetYear}, this office cites{' '}
        <strong>{plural(office.count, 'mandate')}</strong>: the decisions of UN
        bodies that ask it to do its work.
      </p>
      <AcrossSites count={office.count} links={office.links} />
      {office.bodies.length > 0 && (
        <section>
          <h3 className="text-base font-semibold">Who asks</h3>
          <ul className={`${styles.bodies} mt-4`}>
            {office.bodies.map((entry) => (
              <li key={entry.body ?? 'none'}>
                <span>{bodyName(entry.body, names)}</span>
                <span className={styles.number}>{entry.count}</span>
                <span className={styles.bar} aria-hidden>
                  <span style={{ width: `${(entry.count / total) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {office.subprogrammes.length > 0 && (
        <section>
          <h3 className="text-base font-semibold">
            {plural(office.subprogrammes.length, 'subprogramme')}
          </h3>
          <p className={`${styles.muted} mt-1 text-sm`}>
            The parts of the office's programme. Mandates cited for the office
            as a whole are not repeated here.
          </p>
          <ol className={`${styles.subList} mt-4`}>
            {office.subprogrammes.map((programme) => (
              <li key={programme.id}>
                {programme.number !== null && (
                  <p className="text-xs font-semibold tracking-[0.12em] text-[var(--area-ink)] uppercase">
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
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}
