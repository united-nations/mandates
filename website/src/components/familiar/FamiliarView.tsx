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
  areaSlug,
  areaStyle,
  priorityAreas,
} from '@/components/look'
import {
  bodyName,
  bodyNames,
  isMandatingBody,
} from '@/components/redesign/bodies'
import { ChamberCards } from '@/components/redesign/ChamberCards'
import { CHAMBER_ORDER } from '@/components/redesign/chambers'
import { CompareBand } from '@/components/redesign/CompareBand'
import { HomeSearchField } from '@/components/search/HomeSearchField'
import { OfficeRows } from '@/components/redesign/OfficePanel'
import { ReportStrip } from '@/components/redesign/ReportStrip'
import q from '@/components/redesign/questions.module.css'
import { getAllOrgans } from '@/lib/data/organs'
import { getCitationTotals } from '@/lib/data/programme-bodies'
import {
  getBodyFigures,
  getComparePairs,
  getRegistryFigures,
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
import { reportTitle } from '@/lib/report-title'
import { mandatePath } from '@/lib/seo'
import { BIG_FOUR_BODIES } from '@/lib/suggest/links'
import { getSuggestIndex } from '@/lib/suggest/load'

import styles from './familiar.module.css'
import { Row, Rows } from './RowTable'
import { ScrollSpyNav } from './ScrollSpyNav'
import { SecretariatHeader } from './SecretariatHeader'
import { SidebarExamples } from './SidebarExamples'
import { SortToggle } from './SortToggle'
import { EXPENDITURE_YEAR } from '@/lib/entity-expenditure'
import { ScrollToTable } from './ScrollToTable'
import { isLanding, type HomeLayout } from '@/lib/home-layout'
import { SentenceFilter, type SentenceGroup } from './SentenceFilter'

type Params = Record<string, string | string[] | undefined>

/** Rows of the short table on the home; "Show all" opens the full table
 * (`?table=all`) in the same place. */
/** Rows on a page of the table (the reader can choose more). */
const TABLE_ROWS = 10

/** The example document: one real resolution that answers all the
 * questions (a request to the Secretary-General, offices that cite it, a
 * linked report, a previous version). */
const EXAMPLE_SYMBOL = 'A/RES/80/137'
/** Documents to page through in the sidebar example, one per main body
 * where we can. */
const SIDEBAR_EXAMPLES = [
  EXAMPLE_SYMBOL,
  'S/RES/1325(2000)',
  'A/HRC/RES/59/15',
  'A/RES/80/138',
] as const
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

/** The sections of the page, for the "On this page" bar. */
const QUESTIONS = [
  { number: '1', label: 'What is the UN asked to do?', href: '#what' },
  { number: '2', label: 'Who asks?', href: '#who-asks' },
  { number: '3', label: 'Who implements?', href: '#who-implements' },
  { number: '4', label: 'How is it implemented?', href: '#how' },
  { number: '', label: 'Compare versions', href: '#compare' },
]

/** The page of each tab (the tabs layout). */
const TAB_PATHS: Record<HomeTab, string> = {
  what: '/secretariat',
  'who-asks': '/secretariat/who-asks',
  'who-implements': '/secretariat/who-implements',
  how: '/secretariat/how',
  compare: '/secretariat/compare-versions',
}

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
export type HomeTab = 'what' | 'who-asks' | 'who-implements' | 'how' | 'compare'

export async function FamiliarView({
  params,
  layout,
  tab = 'what',
}: {
  params: Params
  /** "scroll": every section on one page; "tabs": only `tab` (the title,
   * search and tabs are in the Secretariat layout). */
  layout: HomeLayout
  tab?: HomeTab
}) {
  const shows = (section: HomeTab) => layout === 'scroll' || tab === section
  // Landing layouts: the page title and intro are in the section header.
  const landing = isLanding(layout)
  // In the tabs layout a section has no top rule: the tabs are above it.
  const firstStyle: CSSProperties | undefined =
    layout !== 'scroll'
      ? { borderTop: 0, paddingTop: 0, marginTop: 0 }
      : undefined
  // Build the search index while the page renders (see QuestionsView).
  void getSuggestIndex()
  const filters = parseSearchParams(params)
  const atTable = [...FILTER_PARAMS, ...CONTROL_PARAMS, 'mode'].some((key) =>
    first(params[key])
  )
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    const v = first(value)
    if (v) query.set(key, v)
  }
  /** A link that shows only one body, entity or subject in the table. It
   * keeps how the table is shown (order, rows, budget year). */
  const tableHref = (key: string, value: string) => {
    const next = new URLSearchParams({ [key]: value })
    for (const kept of ['sort_by', 'limit', 'ppb_version']) {
      const v = query.get(kept)
      if (v) next.set(kept, v)
    }
    return `/secretariat?${next}#mandates`
  }

  const [
    pageData,
    figures,
    bodies,
    programmes,
    organs,
    totals,
    reports,
    pairs,
  ] = await Promise.all([
    shows('what')
      ? loadSecretariatPageData({
          ...filters,
          limit: first(params.limit) ?? String(TABLE_ROWS),
        })
      : null,
    getRegistryFigures(),
    getBodyFigures(),
    getSecretariatProgrammes(),
    getAllOrgans(),
    getCitationTotals(),
    shows('how') ? getLinkedReports() : null,
    shows('compare') ? getComparePairs(COMPARE_EXAMPLES) : null,
  ])
  if (pairs && !pairs.length)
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
  const latestReports = reports?.reports.slice(0, 5) ?? []
  const thisYear = new Date().getUTCFullYear()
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
  const entityNameRecord = Object.fromEntries(entityNames)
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

  const sentence = (
    <SentenceFilter
      bodies={sentenceBodies}
      entities={entityGroups}
      subjects={subjectGroups}
      years={years}
      citedLabel={`cited in the ${pageData?.active.version?.ppb_year ?? year} budget documents`}
    />
  )

  return (
    <>
      <SecretariatHeader
        layout={layout}
        pathname={TAB_PATHS[tab]}
        params={params}
      />
      <LookScope className="pb-24">
        <OpenSharedMandate />
        <ScrollToTable targetId="mandates" enabled={atTable} />

        {layout === 'scroll' && (
          <>
            {/* ---------------- Title, intro, search (as on OpenUN) ---------------- */}
            <section
              aria-labelledby="page-title"
              className={`${q.container} pt-8`}
            >
              <h1 id="page-title" className={styles.h1}>
                {explainerTexts.mainHeader.headline}
              </h1>
              {/* Two lines, one per sentence (one flowing paragraph on phones). */}
              <p className={styles.intro}>
                {explainerTexts.mainHeader.introLines.map((line, i) => (
                  <span key={i} className="sm:block">
                    {line}{' '}
                  </span>
                ))}
              </p>
              <HomeSearchField query={filters.keyword} className="mt-6" />
            </section>

            {/* "On this page": appears once question 1 has scrolled away. */}
            <ScrollSpyNav
              items={QUESTIONS}
              label="On this page"
              showAfter="what-title"
            />
          </>
        )}

        {/* ---------------- 1. What: the table ---------------- */}
        {pageData && (
          <section
            id="what"
            aria-labelledby="what-title"
            className={`${styles.section} mt-14`}
            style={firstStyle}
          >
            {/* The same rule and spacing as questions 2–4; the table below
            takes the full width. */}
            <header className={q.container}>
              <div className="border-t pt-10" style={firstStyle}>
                <h2 id="what-title" className={landing ? 'sr-only' : styles.h2}>
                  <span className={styles.number} aria-hidden>
                    1
                  </span>
                  What is the UN asked to do?
                </h2>
                <p className={`${styles.body} mt-3 max-w-3xl`} hidden={landing}>
                  All documents in the registry. Choose a body, entity, subject
                  or year, or search; open a document to see who adopted it, who
                  cites it and what it says.
                </p>
              </div>
            </header>
            <div id="mandates" className={`${styles.section} mt-6`}>
              <Suspense
                fallback={
                  <div className={q.container}>
                    <div className="mb-4 space-y-3">
                      {sentence}
                      <div className="h-8" />
                    </div>
                    <LoadingSkeleton variant="list" count={TABLE_ROWS} />
                  </div>
                }
              >
                <MandateExplorerServer
                  filters={pageData.filters}
                  dataPromise={pageData.dataPromise}
                  versions={pageData.versions}
                  activeVersionSlug={pageData.active.slug}
                  foldedToolbar
                  defaultPageSize={TABLE_ROWS}
                  lead={sentence}
                  order={<SortToggle />}
                />
              </Suspense>
            </div>

            {/* What is a mandate: part of question 1, under the table. In the
                landing layouts it is on the landing page. */}
            {!landing && (
              <div className={q.container}>
                <div id="what-is-a-mandate" className={`${q.question} mt-14`}>
                  <header
                    className={`${q.questionHead} ${styles.headBelowNav}`}
                  >
                    <h3 className={styles.h3}>What is a mandate?</h3>
                    <p className={`${styles.body} mt-3`}>
                      {explainerTexts.mainHeader.whatIsAMandate}
                    </p>
                    <Link href="/about" className={`${styles.more} mt-6`}>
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
                        <dt>years covered</dt>
                        <dd>
                          {figures.firstYear}–{figures.lastYear}
                        </dd>
                      </div>
                    </dl>
                    <figure aria-labelledby="example-caption" className="mt-10">
                      <figcaption
                        id="example-caption"
                        className={`${styles.h3} mb-3`}
                      >
                        What a document shows when you open it
                        <span
                          className={`${styles.body} mt-1 block font-normal text-muted-foreground`}
                        >
                          A preview with one line per section. The sidebar has
                          the full lists, the text and the links.
                        </span>
                      </figcaption>
                      <Suspense
                        fallback={<LoadingSkeleton variant="list" count={6} />}
                      >
                        <SidebarExamples
                          symbols={SIDEBAR_EXAMPLES}
                          budgetVersion={pageData.active.slug}
                          ppbVersion={query.get('ppb_version') ?? undefined}
                        />
                      </Suspense>
                    </figure>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        <div className={q.container}>
          {/* ---------------- 2. Who asks ---------------- */}
          {shows('who-asks') && (
            <section
              id="who-asks"
              aria-labelledby="who-asks-title"
              className={`${styles.section} ${q.question} mt-14`}
              data-landing={landing || undefined}
              style={firstStyle}
            >
              <header className={`${q.questionHead} ${styles.headBelowNav}`}>
                <h2
                  id="who-asks-title"
                  className={landing ? 'sr-only' : styles.h2}
                >
                  <span className={styles.number} aria-hidden>
                    2
                  </span>
                  Who asks?
                </h2>
                <p className={`${styles.body} mt-3`} hidden={landing}>
                  Most documents in this registry come from four bodies: the
                  General Assembly, the Security Council, the Economic and
                  Social Council and the Human Rights Council. Open one to see
                  its agenda and the documents under each item.
                </p>
                <Link
                  href="/secretariat/agenda-items"
                  className={`${styles.more} mt-6`}
                  hidden={landing}
                >
                  All agenda items, with related items in other bodies{' '}
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </header>
              {layout === 'landing-d' ? (
                <div className="grid gap-10">
                  <Rows
                    label="Main bodies: each opens its agenda"
                    columns={['Documents']}
                  >
                    {CHAMBER_ORDER.map((code) => (
                      <Row
                        key={code}
                        href={`/bodies/${code}`}
                        title={bodyName(code, names)}
                        figures={[
                          { value: n(counts[code] ?? 0), label: 'documents' },
                        ]}
                      />
                    ))}
                  </Rows>
                  <div>
                    <h3 className={styles.h3}>Other bodies and commissions</h3>
                    <div className="mt-3">
                      <Rows label="Body" columns={['Documents']}>
                        {otherBodies.map((body) => (
                          <Row
                            key={body.short}
                            href={tableHref('organ', body.short)}
                            title={bodyName(body.short, names)}
                            figures={[
                              { value: n(body.documents), label: 'documents' },
                            ]}
                          />
                        ))}
                      </Rows>
                    </div>
                  </div>
                  {notBodies.length > 0 && (
                    <div>
                      <h3 className={styles.h3}>Also cited</h3>
                      <p
                        className={`${styles.body} mt-1 text-muted-foreground`}
                      >
                        Treaties and other sources that the budget cites.
                      </p>
                      <div className="mt-3">
                        <Rows label="Source" columns={['Documents']}>
                          {notBodies.map((body) => (
                            <Row
                              key={body.short}
                              href={tableHref('organ', body.short)}
                              title={bodyName(body.short, names)}
                              figures={[
                                {
                                  value: n(body.documents),
                                  label: 'documents',
                                },
                              ]}
                            />
                          ))}
                        </Rows>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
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
                      <h3 className={`${styles.h3} mt-10`}>Also cited</h3>
                      <ul className={q.otherBodies}>
                        {notBodies.map((body) => (
                          <li key={body.short}>
                            <Link href={tableHref('organ', body.short)}>
                              {bodyName(body.short, names)}
                            </Link>
                            <span>{n(body.documents)}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              )}
            </section>
          )}

          {/* ---------------- 3. Who implements ---------------- */}
          {shows('who-implements') && (
            <section
              id="who-implements"
              aria-labelledby="who-implements-title"
              className={`${styles.section} ${q.question} mt-14`}
              data-landing={landing || undefined}
              style={firstStyle}
            >
              <header className={`${q.questionHead} ${styles.headBelowNav}`}>
                <h2
                  id="who-implements-title"
                  className={landing ? 'sr-only' : styles.h2}
                >
                  <span className={styles.number} aria-hidden>
                    3
                  </span>
                  Who implements?
                </h2>
                <p className={`${styles.body} mt-3`} hidden={landing}>
                  The entities in the programme and peacekeeping budgets cite
                  the documents behind their work. Here they are by priority
                  area; open an entity to see who asks it and its subprogrammes.
                </p>
                <dl className={q.figures}>
                  <div>
                    <dt>
                      of {n(figures.cited)} cited documents are cited by a named
                      entity
                    </dt>
                    <dd>{n(totals.byOffices)}</dd>
                  </div>
                  <div>
                    <dt>entities that cite documents</dt>
                    <dd>{n(entityCodes.size)}</dd>
                  </div>
                </dl>
                <Link
                  href="/secretariat/entities-and-programs"
                  className={`${styles.more} mt-6`}
                  hidden={landing}
                >
                  Browse by budget structure{' '}
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </header>
              <div>
                <div className={q.areas}>
                  {areas.map((area) => {
                    const codes = new Set(area.offices.map((o) => o.code))
                    return (
                      <details
                        key={area.name ?? 'other'}
                        id={
                          area.name ? `area-${areaSlug(area.name)}` : undefined
                        }
                        open={
                          area.name !== null &&
                          areaSlug(area.name) === first(params.area)
                        }
                        className={q.area}
                        style={areaStyle(area.name) as CSSProperties}
                      >
                        <summary>
                          <span className={q.areaDot} aria-hidden />
                          <span className={q.areaName}>
                            {areaShortName(area.name)}
                          </span>
                          <span className={q.areaMeta}>
                            {codes.size}{' '}
                            {codes.size === 1 ? 'entity' : 'entities'}
                          </span>
                          <ChevronRight aria-hidden className={q.chevron} />
                        </summary>
                        <div className={q.areaBody}>
                          <OfficeRows
                            offices={area.offices.filter(
                              (o) => o.stream === 'ppb'
                            )}
                            names={names}
                            entityNames={entityNameRecord}
                            budgetYear={year}
                            tablePath="/secretariat"
                          />
                          {area.offices.some((o) => o.stream === 'pko') && (
                            <>
                              <h4 className="mt-6 mb-2 text-base font-semibold">
                                Peacekeeping missions and support offices
                              </h4>
                              <OfficeRows
                                offices={area.offices.filter(
                                  (o) => o.stream === 'pko'
                                )}
                                names={names}
                                entityNames={entityNameRecord}
                                budgetYear={year}
                                tablePath="/secretariat"
                                showSpend={false}
                              />
                            </>
                          )}
                        </div>
                      </details>
                    )
                  })}
                </div>
                <p className={`${q.note} mt-4`}>
                  Entities by documents cited, most first. Expenditure:{' '}
                  {EXPENDITURE_YEAR} (regular budget, other assessed and
                  extrabudgetary), as reported in A/81/6; “—” where we could not
                  match the entity.
                </p>
              </div>
            </section>
          )}

          {/* ---------------- 4. How ---------------- */}
          {reports && (
            <section
              id="how"
              aria-labelledby="how-title"
              className={`${styles.section} ${q.question} mt-14`}
              data-landing={landing || undefined}
              style={firstStyle}
            >
              <header className={`${q.questionHead} ${styles.headBelowNav}`}>
                <h2 id="how-title" className={landing ? 'sr-only' : styles.h2}>
                  <span className={styles.number} aria-hidden>
                    4
                  </span>
                  How is it implemented?
                </h2>
                <p className={`${styles.body} mt-3`} hidden={landing}>
                  Many documents ask the Secretary-General to report. The
                  reports describe the follow-up. Each report below is linked to
                  the documents it responds to.
                </p>
                <dl className={q.figures}>
                  <div>
                    <dt>
                      reports of the Secretary-General linked to a mandate
                    </dt>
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
                          {formatDate(report.date)} · linked to{' '}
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
                  catalogue notes and from the first page of the reports.
                  Reports issued after the last run, and reports that do not
                  name a resolution, are not linked yet.
                </p>
                <Link
                  href="/secretariat/reports"
                  className={`${styles.more} mt-6`}
                >
                  All linked reports, by body, entity and year{' '}
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </div>
            </section>
          )}

          {pairs && (
            <CompareBand
              pairs={pairs}
              names={names}
              className={layout === 'scroll' ? 'mt-14' : undefined}
            />
          )}
        </div>

        {layout === 'scroll' && (
          <div className="mt-14">
            <FurtherResources />
          </div>
        )}
      </LookScope>
    </>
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
