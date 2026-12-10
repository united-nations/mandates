import type { CSSProperties } from 'react'
import { Suspense } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronRight } from 'lucide-react'

import { MandateExplorerServer } from '@/app/_mandateExplorerServer'
import { loadSecretariatPageData } from '@/app/secretariat/page-data'
import { FurtherResources } from '@/app/secretariat/FurtherResources'
import { LoadingSkeleton } from '@/components/LoadingSkeleton'
import { OpenSharedMandate } from '@/components/OpenSharedMandate'
import {
  LookScope,
  areaShortName,
  areaStyle,
  priorityAreas,
} from '@/components/look'
import {
  bodyName,
  bodyNames,
  instrumentNote,
  isMandatingBody,
} from '@/components/redesign/bodies'
import { ChamberCards } from '@/components/redesign/ChamberCards'
import { CHAMBER_ORDER } from '@/components/redesign/chambers'
import { CompareBand } from '@/components/redesign/CompareBand'
import { ExampleSheet } from '@/components/redesign/ExampleSheet'
import { HomeSearchField } from '@/components/search/HomeSearchField'
import { OfficeRows } from '@/components/redesign/OfficePanel'
import { ReportStrip } from '@/components/redesign/ReportStrip'
import q from '@/components/redesign/questions.module.css'
import { getAllOrgans } from '@/lib/data/organs'
import { getCitationTotals } from '@/lib/data/programme-bodies'
import {
  getBodyFigures,
  getComparePairs,
  getExampleDocument,
  getRegistryFigures,
  getSubjectDomainCounts,
} from '@/lib/data/questions-home'
import { getLinkedReports } from '@/lib/data/linked-reports'
import { getSecretariatProgrammes } from '@/lib/data/secretariat-programmes'
import { explainerTexts } from '@/lib/en_text_contents'
import {
  CONTROL_PARAMS,
  FILTER_PARAMS,
  SUBJECT_DOMAIN_LABELS,
  parseSearchParams,
} from '@/lib/filter-constants'
import { formatBudgetUsd } from '@/lib/format-budget'
import { reportTitle } from '@/lib/report-title'
import { mandatePath } from '@/lib/seo'
import { BIG_FOUR_BODIES } from '@/lib/suggest/links'
import { getSuggestIndex } from '@/lib/suggest/load'
import type { ApiResponse } from '@/types'

import styles from './familiar.module.css'
import { QuestionNav } from './QuestionNav'
import { ScrollToTable } from './ScrollToTable'
import { SentenceFilter, type SentenceGroup } from './SentenceFilter'
import { SortToggle } from './SortToggle'

type Params = Record<string, string | string[] | undefined>

/** Rows of the short table on the home; "Show all" opens the full table
 * (`?table=all`) in the same place. */
const SHORT_TABLE_ROWS = 10

/** The example document: one real resolution that answers all the
 * questions (a request to the Secretary-General, offices that cite it, a
 * linked report, a previous version). */
const EXAMPLE_SYMBOL = 'A/RES/80/137'
const COMPARE_EXAMPLES = [
  'A/RES/80/138',
  'S/RES/2743 (2024)',
  'A/HRC/RES/59/15',
]

/** The subject domains of the library thesaurus, in four plain groups
 * (as the "Search first" version). */
const SUBJECT_GROUPS = [
  { label: 'Peace, law and the UN', codes: ['01', '18'] },
  {
    label: 'Economy and development',
    codes: ['02', '04', '05', '06', '07', '12', '16'],
  },
  { label: 'Environment and places', codes: ['03', '09', '17'] },
  { label: 'People and society', codes: ['08', '10', '11', '13', '14', '15'] },
] as const

const QUESTIONS = [
  { number: '1', label: 'What is the UN asked to do?', href: '#what' },
  { number: '2', label: 'Who asks?', href: '#who-asks' },
  { number: '3', label: 'Who implements?', href: '#who-implements' },
  { number: '4', label: 'How is it implemented?', href: '#how' },
  { number: '⇄', label: 'Compare two versions', href: '#compare' },
]

const n = (value: number) => value.toLocaleString('en')
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value
const officialDocument = (symbol: string) =>
  `https://docs.un.org/en/${symbol.replace(/\s+/g, '')}`
const formatDate = (iso: string | null) =>
  iso
    ? new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : ''

/**
 * Version "Familiar" of /secretariat: the look and the four questions of
 * the "Questions" version, with the table of the current site in question
 * 1, right under the search. The table shows ten rows; "Show all" opens the
 * full table (filters, pagination, export) in place. A URL with filters
 * (any old link or bookmark) opens the page at the table.
 */
export async function FamiliarView({ params }: { params: Params }) {
  // Build the search index while the page renders (see QuestionsView).
  void getSuggestIndex()
  const filters = parseSearchParams(params)
  // The full table: asked for, or a link to a page of it (old bookmarks).
  const expanded =
    first(params.table) === 'all' ||
    !!first(params.page) ||
    !!first(params.limit)
  const atTable = [...FILTER_PARAMS, ...CONTROL_PARAMS, 'mode', 'table'].some(
    (key) => first(params[key])
  )
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    const v = first(value)
    if (v) query.set(key, v)
  }
  /** A link that shows only one body, entity or subject in the table. It
   * keeps how the table is shown (full or short, order, budget year). */
  const tableHref = (key: string, value: string) => {
    const next = new URLSearchParams({ [key]: value })
    for (const kept of ['table', 'sort_by', 'ppb_version']) {
      const v = query.get(kept)
      if (v) next.set(kept, v)
    }
    return `/secretariat?${next}#mandates`
  }
  const withTable = (all: boolean) => {
    const next = new URLSearchParams(query)
    next.delete('page')
    next.delete('limit')
    if (all) next.set('table', 'all')
    else next.delete('table')
    const text = next.toString()
    return `/secretariat${text ? `?${text}` : ''}#mandates`
  }

  const [
    pageData,
    figures,
    bodies,
    domains,
    programmes,
    organs,
    totals,
    reports,
    example,
    pairs,
    examplePairs,
  ] = await Promise.all([
    loadSecretariatPageData(
      expanded
        ? filters
        : { ...filters, page: '1', limit: String(SHORT_TABLE_ROWS) }
    ),
    getRegistryFigures(),
    getBodyFigures(),
    getSubjectDomainCounts(),
    getSecretariatProgrammes(),
    getAllOrgans(),
    getCitationTotals(),
    getLinkedReports(),
    getExampleDocument(EXAMPLE_SYMBOL),
    getComparePairs(COMPARE_EXAMPLES),
    getComparePairs([EXAMPLE_SYMBOL]),
  ])
  if (!example)
    throw new Error(`Familiar home: example ${EXAMPLE_SYMBOL} not found`)
  if (!pairs.length)
    throw new Error('Familiar home: no example pair has a previous version')
  const names = bodyNames(organs)
  const year = programmes.budgetVersion.ppb_year
  const counts = Object.fromEntries(bodies.map((b) => [b.short, b.documents]))
  const mandatingBodies = bodies.filter(
    (b) => b.documents > 0 && isMandatingBody(b.short)
  )
  const otherBodies = mandatingBodies.filter(
    (b) => !BIG_FOUR_BODIES.includes(b.short)
  )
  // Texts, WTO and the catch-all "Other": cited, but not mandating bodies.
  const notBodies = bodies.filter(
    (b) => b.documents > 0 && !isMandatingBody(b.short)
  )
  const bigFourShare = Math.round(
    (BIG_FOUR_BODIES.reduce((sum, code) => sum + (counts[code] ?? 0), 0) /
      figures.documents) *
      100
  )
  const exampleReport =
    reports.reports.find((report) =>
      report.mandates.some((m) => m.symbol === example.symbol)
    ) ?? null
  const latestReports = reports.reports.slice(0, 5)
  const thisYear = new Date().getUTCFullYear()
  // Subject areas, largest first; "Geographical descriptors" is a facet of
  // the thesaurus (places), not a subject.
  const subjects = domains
    .filter((d) => !/geograph/i.test(SUBJECT_DOMAIN_LABELS[d.code] ?? ''))
    .sort((a, b) => b.documents - a.documents)
  const maxDomain = Math.max(...subjects.map((d) => d.documents))
  const areas = programmes.areas.filter((area) => area.offices.length > 0)
  const entityCodes = new Set(
    programmes.areas.flatMap((a) => a.offices.map((o) => o.code))
  )

  // The sentence: bodies (the four main bodies first), entities by
  // priority area, subjects in four groups, years.
  const sentenceBodies = mandatingBodies
    .map((body) => ({ value: body.short, label: bodyName(body.short, names) }))
    .toSorted((a, b) => {
      const rank = (code: string) =>
        BIG_FOUR_BODIES.includes(code) ? BIG_FOUR_BODIES.indexOf(code) : 99
      return rank(a.value) - rank(b.value) || a.label.localeCompare(b.label)
    })
  const areaOfEntity = new Map<string, string | null>()
  const entityNames = new Map<string, string>()
  for (const area of programmes.areas)
    for (const office of area.offices) {
      areaOfEntity.set(office.code, area.name)
      entityNames.set(office.code, office.name)
    }
  const entityGroups: SentenceGroup[] = [
    ...priorityAreas.map((a) => a.name),
    null,
  ]
    .map((name) => ({
      label: name ? areaShortName(name) : 'Other entities',
      options: [...areaOfEntity]
        .filter(([, area]) => area === name)
        .map(([code]) => ({
          value: code,
          label: shortEntityLabel(code, entityNames.get(code)),
        }))
        .toSorted((a, b) => a.label.localeCompare(b.label)),
    }))
    .filter((group) => group.options.length > 0)
  const subjectGroups: SentenceGroup[] = SUBJECT_GROUPS.map((group) => ({
    label: group.label,
    options: group.codes
      .map((code) => ({
        value: code,
        label: SUBJECT_DOMAIN_LABELS[code].toLowerCase(),
      }))
      .toSorted((a, b) => a.label.localeCompare(b.label)),
  }))
  // The current year, then every five years back to 1950.
  const years = [
    figures.lastYear,
    ...Array.from({ length: 16 }, (_, i) => 2025 - i * 5),
  ].filter((value, i, all) => all.indexOf(value) === i)

  return (
    <LookScope className="pb-24">
      <OpenSharedMandate />
      <ScrollToTable targetId="mandates" enabled={atTable} />

      {/* ---------------- Title, intro, search (as on OpenUN) ---------------- */}
      <section aria-labelledby="page-title" className={`${q.container} pt-8`}>
        <h1 id="page-title" className={styles.h1}>
          {explainerTexts.mainHeader.headline}
        </h1>
        <p className={styles.intro}>
          {explainerTexts.mainHeader.shortDescriptionPlain}{' '}
          <a href="#what-is-a-mandate" className={styles.inlineLink}>
            What is a mandate?
          </a>
        </p>
        <HomeSearchField query={filters.keyword} className="mt-6" />
      </section>

      {/* The questions of the page, under the site header while scrolling. */}
      <div className={styles.stickyNav}>
        <div className={q.container}>
          <QuestionNav items={QUESTIONS} label="Questions on this page" />
        </div>
      </div>

      {/* ---------------- 1. What: the table ---------------- */}
      <section
        id="what"
        aria-labelledby="what-title"
        className={`${styles.section} pt-6`}
      >
        <div id="mandates" className={styles.section}>
          <div className={q.container}>
            <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
              <h2 id="what-title" className={styles.h2}>
                <span className={styles.number} aria-hidden>
                  1
                </span>
                What is the UN asked to do?
              </h2>
              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                <SortToggle />
                {expanded && (
                  <Link
                    href={withTable(false)}
                    scroll={false}
                    className={styles.more}
                  >
                    Show fewer
                  </Link>
                )}
              </div>
            </div>
            <div className="mt-1">
              <SentenceFilter
                bodies={sentenceBodies}
                entities={entityGroups}
                subjects={subjectGroups}
                years={years}
                citedLabel={`cited in the budget for ${pageData.active.version?.ppb_year ?? year}`}
              />
            </div>
          </div>
          <div className="pt-3">
            <Suspense
              fallback={
                <div className={q.container}>
                  <LoadingSkeleton variant="list" count={SHORT_TABLE_ROWS} />
                </div>
              }
            >
              <MandateExplorerServer
                filters={pageData.filters}
                dataPromise={pageData.dataPromise}
                versions={pageData.versions}
                activeVersionSlug={pageData.active.slug}
                compactFooter={
                  expanded ? undefined : (
                    <ShortTableFooter
                      dataPromise={pageData.dataPromise}
                      href={withTable(true)}
                    />
                  )
                }
              />
            </Suspense>
            {expanded && (
              <p className={`${q.container} mt-4`}>
                <Link
                  href={withTable(false)}

                  className={styles.more}
                >
                  Show fewer: the first {SHORT_TABLE_ROWS} documents
                </Link>
              </p>
            )}
          </div>
        </div>

        {/* The documents by subject: each bar filters the table. */}
        <div className={`${q.container} mt-12`}>
          <div className={styles.split}>
            <div>
              <h3 className={styles.h3}>By subject</h3>
              <p className={styles.note}>
                Subject areas of the UN library thesaurus, largest first. A
                document with subjects in several areas counts in each. Places
                are not a subject and are left out.
              </p>
              <Link
                href="/secretariat/analytics"
                className={`${styles.more} mt-4`}
              >
                All documents in charts{' '}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
            <ul className={`${q.bars} mt-0`}>
              {subjects.map((domain) => (
                <li key={domain.code}>
                  <Link href={tableHref('subject_domain', domain.code)}>
                    <span>
                      {SUBJECT_DOMAIN_LABELS[domain.code] ?? domain.code}
                    </span>
                    <span className={q.bar} aria-hidden>
                      <span
                        style={{
                          width: `${(domain.documents / maxDomain) * 100}%`,
                        }}
                      />
                    </span>
                    <span className={q.barValue}>{n(domain.documents)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className={q.container}>
        {/* ---------------- What is a mandate: the registry in numbers ---------------- */}
        <section
          id="what-is-a-mandate"
          aria-labelledby="what-is-a-mandate-title"
          className={`${styles.section} ${q.question} mt-14`}
        >
          <header className={`${q.questionHead} ${styles.headBelowNav}`}>
            <h2 id="what-is-a-mandate-title" className={styles.h2}>
              What is a mandate?
            </h2>
            <p className={`${styles.body} mt-3`}>
              {explainerTexts.mainHeader.whatIsAMandate}
            </p>
            <Link href="/about" className={`${styles.more} mt-4`}>
              How the registry is made{' '}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </header>
          <div>
            <dl className={styles.figuresRow}>
              <div>
                <dt>mandate documents</dt>
                <dd>{n(figures.documents)}</dd>
              </div>
              <div>
                <dt>mandating bodies</dt>
                <dd>{mandatingBodies.length}</dd>
              </div>
              <div>
                <dt>years of decisions</dt>
                <dd>
                  {figures.firstYear}–{figures.lastYear}
                </dd>
              </div>
              <div>
                <dt>cited in the budget for {year}</dt>
                <dd>{n(figures.cited)}</dd>
              </div>
              <div>
                <dt>linked reports</dt>
                <dd>{n(reports.reports.length)}</dd>
              </div>
            </dl>
            <figure aria-labelledby="example-caption" className="mt-10">
              <figcaption id="example-caption" className={`${styles.h3} mb-3`}>
                Example: one document and its answers
              </figcaption>
              <ExampleSheet
                titleAs="h3"
                numbered={false}
                example={example}
                names={names}
                budgetYear={year}
                report={exampleReport}
                previous={examplePairs[0]?.older.symbol ?? null}
                officeHref={(code) => tableHref('entity', code)}
                askerHref={(code) => tableHref('organ', code)}
              />
            </figure>
          </div>
        </section>
      </div>

      <div className={q.container}>
        {/* ---------------- 2. Who asks ---------------- */}
        <section
          id="who-asks"
          aria-labelledby="who-asks-title"
          className={`${styles.section} ${q.question} mt-14`}
        >
          <header className={`${q.questionHead} ${styles.headBelowNav}`}>
            <h2 id="who-asks-title" className={styles.h2}>
              <span className={styles.number} aria-hidden>
                2
              </span>
              Who asks?
            </h2>
            <p className={`${styles.body} mt-3`}>
              Four bodies adopt {bigFourShare} per cent of the documents: the
              General Assembly, the Security Council, the Economic and Social
              Council and the Human Rights Council. Open one to see its agenda
              and the mandates under each item.
            </p>
            <Link
              href="/secretariat/agenda-items"
              className={`${styles.more} mt-6`}
            >
              All agenda items, with related items in other bodies{' '}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </header>
          <div>
            <ChamberCards
              codes={CHAMBER_ORDER}
              counts={counts}
              href={(code) =>
                `/secretariat/agenda-items?${new URLSearchParams({ agenda_body: code })}`
              }
            />
            <h3 className={`${styles.h3} mt-10`}>
              Other bodies and commissions
            </h3>
            <ul className={q.otherBodies}>
              {otherBodies.map((body) => (
                <li key={body.short}>
                  <Link href={tableHref('organ', body.short)}>
                    {bodyName(body.short, names)}
                  </Link>
                  <span>{n(body.documents)}</span>
                </li>
              ))}
            </ul>
            {notBodies.length > 0 && (
              <>
                <h3 className={`${styles.h3} mt-8`}>
                  Also cited, but not bodies
                </h3>
                <ul className={q.otherBodies}>
                  {notBodies.map((body) => (
                    <li key={body.short}>
                      <Link href={tableHref('organ', body.short)}>
                        {bodyName(body.short, names)}
                        {instrumentNote(body.short) && (
                          <span> ({instrumentNote(body.short)})</span>
                        )}
                      </Link>
                      <span>{n(body.documents)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        {/* ---------------- 3. Who implements ---------------- */}
        <section
          id="who-implements"
          aria-labelledby="who-implements-title"
          className={`${styles.section} ${q.question} mt-14`}
        >
          <header className={`${q.questionHead} ${styles.headBelowNav}`}>
            <h2 id="who-implements-title" className={styles.h2}>
              <span className={styles.number} aria-hidden>
                3
              </span>
              Who implements?
            </h2>
            <p className={`${styles.body} mt-3`}>
              The entities of the Secretariat name the mandates behind their
              work in the proposed programme budget. Here they are by priority
              area; open an entity to see who asks it and its subprogrammes.
            </p>
            <dl className={q.figures}>
              <div>
                <dt>
                  of the {n(figures.cited)} documents cited in the budget for{' '}
                  {year} name the entity that cites them
                </dt>
                <dd>{n(totals.byOffices)}</dd>
              </div>
              <div>
                <dt>entities: departments, offices and missions</dt>
                <dd>{n(entityCodes.size)}</dd>
              </div>
            </dl>
            <Link
              href="/secretariat/entities-and-programs"
              className={`${styles.more} mt-6`}
            >
              Browse by budget structure{' '}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </header>
          <div>
            <div className={q.areas}>
              {areas.map((area) => {
                const codes = new Set(area.offices.map((o) => o.code))
                const spent = area.offices.reduce(
                  (sum, o) => sum + (o.links.resources?.amount ?? 0),
                  0
                )
                return (
                  <details
                    key={area.name ?? 'other'}
                    className={q.area}
                    style={areaStyle(area.name) as CSSProperties}
                  >
                    <summary>
                      <span className={q.areaDot} aria-hidden />
                      <span className={q.areaName}>
                        {areaShortName(area.name)}
                      </span>
                      <span className={q.areaMeta}>
                        {codes.size} {codes.size === 1 ? 'entity' : 'entities'}
                        {spent > 0 &&
                          ` · ${formatBudgetUsd(spent)} spent in 2025`}
                      </span>
                      <ChevronRight aria-hidden className={q.chevron} />
                    </summary>
                    <div className={q.areaBody}>
                      <OfficeRows
                        offices={area.offices.filter((o) => o.stream === 'ppb')}
                        names={names}
                        budgetYear={year}
                        tablePath="/secretariat"
                      />
                      {area.offices.some((o) => o.stream === 'pko') && (
                        <>
                          <h4 className="mt-6 text-sm font-semibold">
                            Peacekeeping missions and support offices
                          </h4>
                          <OfficeRows
                            offices={area.offices.filter(
                              (o) => o.stream === 'pko'
                            )}
                            names={names}
                            budgetYear={year}
                            tablePath="/secretariat"
                          />
                        </>
                      )}
                    </div>
                  </details>
                )
              })}
            </div>
            <p className={`${q.note} mt-4`}>
              Spent: expenditure of the entities of the programme budget in
              2025, from all sources, from the UN Transparency Portal.
              Peacekeeping is not included.
            </p>
            <Link
              href="/secretariat?view=by-area"
              className={`${styles.more} mt-6`}
            >
              All entities by priority area, with photos and figures{' '}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </section>

        {/* ---------------- 4. How ---------------- */}
        <section
          id="how"
          aria-labelledby="how-title"
          className={`${styles.section} ${q.question} mt-14`}
        >
          <header className={`${q.questionHead} ${styles.headBelowNav}`}>
            <h2 id="how-title" className={styles.h2}>
              <span className={styles.number} aria-hidden>
                4
              </span>
              How is it implemented?
            </h2>
            <p className={`${styles.body} mt-3`}>
              Many mandates ask the Secretary-General to report back. The
              reports say what was done. Each report below is linked to the
              resolution that asked for it.
            </p>
            <dl className={q.figures}>
              <div>
                <dt>reports of the Secretary-General linked to a mandate</dt>
                <dd>{n(reports.reports.length)}</dd>
              </div>
              <div>
                <dt>documents with at least one linked report</dt>
                <dd>{n(reports.mandateCount)}</dd>
              </div>
            </dl>
          </header>
          <div>
            <h3 className={styles.h3}>Latest linked reports</h3>
            <ul className={q.docList}>
              {latestReports.map((report) => {
                const seriesYears =
                  reports.seriesYears.get(report.seriesKey) ?? []
                return (
                  <li key={report.recid}>
                    <a
                      href={officialDocument(report.symbol)}
                      className={q.docTitle}
                    >
                      {reportTitle(report.title).title}
                    </a>
                    <p className={q.docMeta}>
                      <span className={q.symbol}>{report.symbol}</span> ·{' '}
                      {formatDate(report.date)} · asked for by{' '}
                      {report.mandates.slice(0, 2).map((mandate, i) => (
                        <span key={mandate.symbol}>
                          {i > 0 && ', '}
                          <Link
                            href={mandatePath(mandate.symbol)}
                            className="underline underline-offset-2"
                          >
                            {mandate.symbol}
                          </Link>
                        </span>
                      ))}
                      {report.mandates.length > 2 &&
                        ` and ${report.mandates.length - 2} more`}
                    </p>
                    <p className={`${q.docMeta} flex items-center gap-2`}>
                      <ReportStrip
                        years={seriesYears}
                        year={report.year}
                        from={thisYear - 11}
                        to={thisYear}
                      />
                      <span>
                        {seriesYears.length > 1
                          ? `${seriesYears.length} years with a report of this series on this site`
                          : 'the only report of this series on this site'}
                      </span>
                    </p>
                  </li>
                )
              })}
            </ul>
            <p className={`${q.note} mt-6`}>
              <strong>Not complete.</strong> Links come from the library
              catalogue notes and from the first page of the reports. Reports
              issued after the last run, and reports that do not name a
              resolution, are not linked yet.
            </p>
            <Link href="/reports" className={`${styles.more} mt-6`}>
              All linked reports, by body, entity and year{' '}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </section>

        <CompareBand pairs={pairs} names={names} className="mt-14" />
      </div>

      <div className="mt-14">
        <FurtherResources />
      </div>
    </LookScope>
  )
}

/** Under the short table: how many documents match, and the full table. */
async function ShortTableFooter({
  dataPromise,
  href,
}: {
  dataPromise: Promise<ApiResponse>
  href: string
}) {
  const { pagination } = await dataPromise
  const total = pagination.totalItems
  if (total <= SHORT_TABLE_ROWS)
    return (
      <p className={styles.tableFooter}>
        {total === 1 ? 'One document.' : `${n(total)} documents.`}
      </p>
    )
  return (
    <p className={styles.tableFooter}>
      <span>
        The first {SHORT_TABLE_ROWS} of {n(total)} documents.
      </span>
      <Link href={href} scroll={false} className={styles.more}>
        Show all {n(total)} documents: filters, pages, columns, download{' '}
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </p>
  )
}

/** "DESA — Department of Economic and Social Affairs", cut to a length
 * that fits a line of the sentence on a phone. */
function shortEntityLabel(code: string, name: string | undefined) {
  if (!name || name === code) return code
  const label = `${code} — ${name}`
  return label.length > 64
    ? `${label.slice(0, 62).replace(/\s+\S*$/, '')} …`
    : label
}
