import type { CSSProperties } from 'react'
import Link from 'next/link'
import { DisplayTitle, Eyebrow, SectionTitle } from '@/components/look'
import home from '@/components/look/home.module.css'
import {
  getBudgetVersions,
  getDefaultVersionSlug,
} from '@/lib/data/budget-documents'
import { getAllOrgans } from '@/lib/data/organs'
import { getBodyOverview, type BodyOverview } from '@/lib/data/programme-bodies'
import { readableTitle } from '@/lib/readable-title'
import { mandatePath } from '@/lib/seo'
import { bodyName, bodyNames, instrumentNote, type BodyNames } from './bodies'
import { WhatIsAMandate } from './WhatIsAMandate'
import styles from './redesign.module.css'

const container = 'mx-auto max-w-6xl px-4 sm:px-6 md:px-12 lg:px-16'

/** The four bodies with agenda-item pages on this site, shown first. */
const PRINCIPAL = ['GA', 'SC', 'ECOSOC', 'HRC'] as const

/** The Search first version with the body (and office) chosen. */
const explorer = (params: Record<string, string>) =>
  `/secretariat?${new URLSearchParams({ view: 'search', ...params })}`

/** Adoption decades of one body's cited documents, on the decade range
 * shared by all four strips, with the count above each bar. */
function TimeStrip({
  body,
  range,
}: {
  body: BodyOverview
  range: { first: number; last: number; max: number }
}) {
  if (!body.decades.length) return null
  const all = Array.from(
    { length: (range.last - range.first) / 10 + 1 },
    (_, index) => range.first + index * 10
  )
  const counts = new Map(
    body.decades.map((entry) => [entry.decade, entry.count])
  )
  const peak = body.decades.reduce((a, b) => (b.count > a.count ? b : a))
  const dated = body.decades.reduce((sum, entry) => sum + entry.count, 0)
  return (
    <figure>
      <div
        className={styles.strip}
        role="img"
        aria-label={`${dated.toLocaleString('en')} with a year: adopted from the ${body.decades[0].decade}s to the ${body.decades.at(-1)!.decade}s, most in the ${peak.decade}s (${peak.count}).`}
      >
        {all.map((decade) => {
          const count = counts.get(decade) ?? 0
          return (
            <span key={decade} title={`${decade}s: ${count}`}>
              {count > 0 && <small>{count}</small>}
              <i
                style={
                  {
                    '--share': count ? Math.max(count / range.max, 0.04) : 0,
                  } as CSSProperties
                }
              />
            </span>
          )
        })}
      </div>
      <figcaption className={styles.stripAxis}>
        <span>{range.first}s</span>
        <span>Year adopted, by decade</span>
        <span>{range.last}s</span>
      </figcaption>
    </figure>
  )
}

function PrincipalBody({
  body,
  names,
  year,
  range,
}: {
  body: BodyOverview
  names: BodyNames
  year: number
  range: { first: number; last: number; max: number }
}) {
  const code = body.body!
  return (
    <section
      aria-labelledby={`body-${code}`}
      className="grid gap-8 border-t pt-10 lg:grid-cols-12 lg:gap-12"
    >
      <header className="lg:col-span-4">
        <SectionTitle as="h2" id={`body-${code}`}>
          {bodyName(code, names)}
        </SectionTitle>
        <p className={`${home.figure} mt-6`}>
          {body.documents.toLocaleString('en')}
        </p>
        <p className={`${styles.muted} mt-2 text-sm`}>
          of its decisions are cited in the budget documents for {year}, by{' '}
          {body.offices} {body.offices === 1 ? 'office' : 'offices'}.
        </p>
        <div className="mt-6">
          <TimeStrip body={body} range={range} />
        </div>
        <p className="mt-6 grid gap-1 text-sm">
          <Link href={explorer({ organ: code })} className={styles.link}>
            All {body.documents.toLocaleString('en')} documents
          </Link>
          <Link
            href={`/secretariat/agenda-items?agenda_body=${code}`}
            className={styles.link}
          >
            Its agenda items
          </Link>
        </p>
      </header>
      <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8">
        <div>
          <h3 className="text-base font-semibold">The offices it tasks most</h3>
          <ol className={`${styles.bodies} mt-4`}>
            {body.topOffices.map((office) => (
              <li key={office.entity}>
                <Link
                  href={explorer({ organ: code, entity: office.entity })}
                  className="hover:underline"
                >
                  {office.entityLong ?? office.entity}
                </Link>
                <span className={styles.number}>{office.count}</span>
                <span className={styles.bar} aria-hidden>
                  <span
                    style={{
                      width: `${(office.count / body.topOffices[0].count) * 100}%`,
                    }}
                  />
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="text-base font-semibold">Most recent</h3>
          <ul className="mt-4 grid gap-4">
            {body.recent.map((document) => (
              <li key={document.symbol}>
                <Link
                  href={mandatePath(document.symbol)}
                  className="leading-snug font-light hover:underline"
                >
                  {readableTitle({ display_title: document.title })}
                </Link>
                <p className={`${styles.muted} mt-1 text-xs`}>
                  {document.symbol}
                  {document.year ? ` · ${document.year}` : ''} · cited by{' '}
                  {document.offices}{' '}
                  {document.offices === 1 ? 'office' : 'offices'}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/** Version "By mandating body": start from who asks. */
export async function ByBodyView() {
  const [overview, organs, versions] = await Promise.all([
    getBodyOverview(),
    getAllOrgans(),
    getBudgetVersions(),
  ])
  const names = bodyNames(organs)
  const slug = getDefaultVersionSlug(versions)
  const year =
    versions.find((version) => version.slug === slug)?.ppb_year ?? Number.NaN
  const principal = PRINCIPAL.map((code) =>
    overview.find((body) => body.body === code)
  ).filter((body): body is BodyOverview => Boolean(body))
  const others = overview.filter(
    (body) => body.body && !PRINCIPAL.some((code) => code === body.body)
  )
  const unrecorded = overview.find((body) => !body.body)?.documents ?? 0
  const decades = principal.flatMap((body) => body.decades)
  const range = {
    first: Math.min(...decades.map((entry) => entry.decade)),
    last: Math.max(...decades.map((entry) => entry.decade)),
    max: Math.max(...decades.map((entry) => entry.count)),
  }
  const total = overview.reduce((sum, body) => sum + body.documents, 0)
  const principalShare = Math.round(
    (principal.reduce((sum, body) => sum + body.documents, 0) / total) * 100
  )
  return (
    <div className={`${styles.page} ${container} pt-10 sm:pt-14`}>
      <section aria-labelledby="page-title" className="max-w-4xl">
        <Eyebrow>UN Mandate Registry · UN Secretariat</Eyebrow>
        <DisplayTitle
          as="h1"
          id="page-title"
          size="hero"
          lead="Who asks"
          className="mt-4"
        >
          {' '}
          the UN Secretariat to act
        </DisplayTitle>
        <p className={`${home.lead} mt-8 max-w-2xl`}>
          {total.toLocaleString('en')} decisions of UN bodies are cited in the
          budget documents for {year}. {principalShare} per cent of them come
          from four bodies: the General Assembly, the Security Council, the
          Economic and Social Council and the Human Rights Council.
        </p>
      </section>

      <div className="mt-16 grid gap-16 sm:mt-20">
        {principal.map((body) => (
          <PrincipalBody
            key={body.body}
            body={body}
            names={names}
            year={year}
            range={range}
          />
        ))}
      </div>

      <section aria-labelledby="other-bodies" className="mt-20 border-t pt-10">
        <SectionTitle id="other-bodies" light=", commissions and texts">
          Other bodies
        </SectionTitle>
        <ul className={`${styles.rows} mt-8`}>
          {others.map((body) => (
            <li
              key={body.body ?? 'none'}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 py-4"
            >
              <span>
                <Link
                  href={explorer({ organ: body.body! })}
                  className="font-semibold hover:underline"
                >
                  {bodyName(body.body, names)}
                </Link>
                {instrumentNote(body.body) && (
                  <span className={`${styles.muted} text-sm`}>
                    {' '}
                    ({instrumentNote(body.body)})
                  </span>
                )}
              </span>
              <span
                className={`${styles.number} row-span-2 self-center text-2xl font-light`}
              >
                {body.documents.toLocaleString('en')}
              </span>
              <span className={`${styles.muted} text-sm`}>
                {body.topOffices[0]
                  ? `Mostly for ${body.topOffices[0].entityLong ?? body.topOffices[0].entity}`
                  : 'Cited without an office'}
                {body.offices > 1
                  ? ` and ${body.offices - 1} other ${body.offices === 2 ? 'office' : 'offices'}`
                  : ''}
              </span>
            </li>
          ))}
        </ul>
        {unrecorded > 0 && (
          <p className={`${styles.muted} mt-6 text-sm`}>
            For {unrecorded.toLocaleString('en')} of the cited documents, the
            source names no body.
          </p>
        )}
      </section>

      <div className="mt-24">
        <WhatIsAMandate names={names} budgetYear={year} />
      </div>
    </div>
  )
}
