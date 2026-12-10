import type { ReactNode } from 'react'
import { Suspense } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronRight } from 'lucide-react'

import { MandateExplorerServer } from '@/app/_mandateExplorerServer'
import { loadSecretariatPageData } from '@/app/secretariat/page-data'
import { FurtherResources } from '@/app/secretariat/FurtherResources'
import { LoadingSkeleton } from '@/components/LoadingSkeleton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { OpenSharedMandate } from '@/components/OpenSharedMandate'
import { LookScope, areaColor, areaShortName, priorityAreas } from '@/components/look'
import { bodyName, bodyNames, instrumentNote, isMandatingBody } from '@/components/redesign/bodies'
import { MandateAutocomplete } from '@/components/redesign/MandateAutocomplete'
import { ReportStrip } from '@/components/redesign/ReportStrip'
import { getBudgetVersions, getDefaultVersionSlug } from '@/lib/data/budget-documents'
import { getExploreCardFigures } from '@/lib/data/explore-card-figure-loader'
import { getLinkedReports } from '@/lib/data/linked-reports'
import { getMandatedSgReportCount } from '@/lib/data/mandated-sg-reports'
import { getAllOrgans } from '@/lib/data/organs'
import { getBodyFigures, getComparePairs } from '@/lib/data/questions-home'
import { getSecretariatProgrammes } from '@/lib/data/secretariat-programmes'
import { explainerTexts } from '@/lib/en_text_contents'
import {
  CONTROL_PARAMS,
  FILTER_PARAMS,
  SUBJECT_DOMAIN_LABELS,
  parseSearchParams,
} from '@/lib/filter-constants'
import { formatBudgetUsd } from '@/lib/format-budget'
import { plainTitle } from '@/lib/plain-title'
import { reportTitle } from '@/lib/report-title'
import { mandatePath } from '@/lib/seo'
import { BIG_FOUR_BODIES } from '@/lib/suggest/links'
import { getSuggestIndex } from '@/lib/suggest/load'

import { EXAMPLE_SYMBOLS, ExampleDocument } from './ExampleDocument'
import { ScrollToTable } from './ScrollToTable'
import { SentenceFilter, type SentenceGroup } from './SentenceFilter'
import { SortToggle } from './SortToggle'

type Params = Record<string, string | string[] | undefined>

const container = 'mx-auto max-w-6xl px-6 md:px-12 lg:px-16'
const sectionGap = 'mt-20'
/** Entities shown per priority area before "Show all". */
const TOP_ENTITIES = 10
const h2 = 'text-2xl font-bold tracking-tight text-foreground'
const h3 = 'text-base font-semibold text-foreground'
const note = 'text-sm text-muted-foreground'
const moreLink =
  'mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-un-blue-text hover:underline'

const n = (value: number | undefined) =>
  value === undefined ? '–' : value.toLocaleString('en')
const officialDocument = (symbol: string) =>
  `https://docs.un.org/en/${symbol.replace(/\s+/g, '')}`

/** The subject domains of the library thesaurus, in four plain groups
 * (as the "Search first" version). */
const SUBJECT_GROUPS = [
  { label: 'Peace, law and the UN', codes: ['01', '18'] },
  { label: 'Economy and development', codes: ['02', '04', '05', '06', '07', '12', '16'] },
  { label: 'Environment and places', codes: ['03', '09', '17'] },
  { label: 'People and society', codes: ['08', '10', '11', '13', '14', '15'] },
] as const

const COMPARE_EXAMPLES = ['A/RES/80/138', 'S/RES/2743 (2024)', 'A/HRC/RES/59/15']

const SECTIONS = [
  { id: 'mandates', label: 'Documents', question: 'What is the UN asked to do?' },
  { id: 'bodies', label: 'Mandating bodies', question: 'Who asks?' },
  { id: 'entities', label: 'Entities', question: 'Who implements?' },
  { id: 'reports', label: 'Reports', question: 'How is it implemented?' },
] as const
const cards = explainerTexts.secretariatNavigation.cards

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value

/**
 * Version "Familiar" of /secretariat: today's title, intro, counts and table,
 * with the search, an example of the side panel and the four questions of
 * the new versions around them. The table is the first question, so a URL
 * with filters (any old link or bookmark) opens this page at the table.
 */
export async function FamiliarView({ params }: { params: Params }) {
  void getSuggestIndex()
  const filters = parseSearchParams(params)
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    const v = first(value)
    if (v) query.set(key, v)
  }
  const atTable = [...FILTER_PARAMS, ...CONTROL_PARAMS, 'mode'].some((key) =>
    first(params[key])
  )
  const exampleIndex =
    Math.abs(Number.parseInt(first(params.example) ?? '0', 10) || 0) %
    EXAMPLE_SYMBOLS.length

  const [pageData, versions, organs, programmes, bodyFigures] = await Promise.all([
    loadSecretariatPageData(filters),
    getBudgetVersions(),
    getAllOrgans(),
    getSecretariatProgrammes(),
    getBodyFigures(),
  ])
  const defaultSlug = getDefaultVersionSlug(versions)
  const [counts, reportsCount] = await Promise.all([
    getExploreCardFigures({ ppb_version: defaultSlug }),
    getMandatedSgReportCount(),
  ])
  const names = bodyNames(organs)

  // Sentence options: bodies, entities by priority area, subjects, years.
  // Bodies with documents: the four main bodies first, then A to Z.
  const bodies = bodyFigures
    .filter((body) => body.documents > 0 && isMandatingBody(body.short))
    .map((body) => ({ value: body.short, label: bodyName(body.short, names) }))
    .toSorted((a, b) => {
      const rank = (code: string) =>
        BIG_FOUR_BODIES.includes(code) ? BIG_FOUR_BODIES.indexOf(code) : 99
      return rank(a.value) - rank(b.value) || a.label.localeCompare(b.label)
    })
  const areaOfOffice = new Map<string, string | null>()
  const officeNames = new Map<string, string>()
  for (const area of programmes.areas)
    for (const office of area.offices) {
      areaOfOffice.set(office.code, area.name)
      officeNames.set(office.code, office.name)
    }
  const entityGroups: SentenceGroup[] = [...priorityAreas.map((a) => a.name), null]
    .map((name) => ({
      label: name ? areaShortName(name) : 'Other entities',
      options: [...areaOfOffice]
        .filter(([, area]) => area === name)
        .map(([code]) => ({
          value: code,
          label: `${officeNames.get(code) ?? code} (${code})`,
        }))
        .toSorted((a, b) => a.label.localeCompare(b.label)),
    }))
    .filter((group) => group.options.length > 0)
  const subjectGroups: SentenceGroup[] = SUBJECT_GROUPS.map((group) => ({
    label: group.label,
    options: group.codes
      .map((code) => ({ value: code, label: SUBJECT_DOMAIN_LABELS[code].toLowerCase() }))
      .toSorted((a, b) => a.label.localeCompare(b.label)),
  }))
  const years = Array.from({ length: 16 }, (_, i) => 2025 - i * 5)

  const countFor: Record<(typeof SECTIONS)[number]['id'], ReactNode> = {
    mandates: (
      <>
        {n(counts?.citedDocumentCount)}
        <span className="text-xl font-normal text-muted-foreground">
          {' '}
          of {n(counts?.documentsCount)}
        </span>
      </>
    ),
    bodies: n(counts?.organCount),
    entities: n(counts?.entityCount),
    reports: n(reportsCount),
  }

  const year = pageData.active.version?.ppb_year
  const describe: Record<(typeof SECTIONS)[number]['id'], string> = {
    mandates: cards.cited,
    bodies: cards.bodiesDescription,
    entities: cards.entitiesDescription,
    reports: cards.reportsDescription,
  }

  return (
    <div className="pb-16">
      <OpenSharedMandate />
      <ScrollToTable targetId="mandates" enabled={atTable} />

      {/* Title and intro: as on every page of the site. */}
      <section className={`${container} pt-8 pb-6`}>
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground">
          {explainerTexts.mainHeader.headline}
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-foreground md:text-lg">
          {explainerTexts.mainHeader.whatIsAMandate}{' '}
          <Link href="/about" className="text-un-blue-text hover:underline">
            {explainerTexts.mainHeader.learnMore}
          </Link>
          .
        </p>
      </section>

      {/* The four counts of today's cards, as plain links to the sections. */}
      <nav aria-label="Sections of this page" className={container}>
        <ol className="grid grid-cols-2 gap-x-6 gap-y-5 border-b border-primary pb-5 lg:grid-cols-4">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="group block">
                <span className="block text-3xl font-medium text-foreground tabular-nums">
                  {countFor[section.id]}
                </span>
                <span className="block text-base font-medium text-foreground group-hover:underline">
                  {section.label}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {describe[section.id]}
                </span>
                <span className="mt-1 block text-sm text-un-blue-text">
                  {section.question}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* Search and an example of what a document shows. */}
      <section aria-label="Search" className={`${container} mt-10 grid gap-10 lg:grid-cols-12`}>
        <div className="lg:col-span-7">
          <h2 className={h2}>Find a mandate</h2>
          {/* The field has the same words as its (hidden) label. */}
          <p aria-hidden className={`${note} mt-2 mb-4`}>
            Search by symbol, title, mandating body, entity, subject or agenda
            item.
          </p>
          <LookScope>
            <MandateAutocomplete
              plain
              searchAnchor="mandates"
              examples={[
                { query: 'A/RES/79/1', label: 'A/RES/79/1' },
                { query: 'climate', label: 'climate' },
                { query: 'Haiti', label: 'Haiti' },
                { query: 'DESA', label: 'DESA' },
                { query: 'pattern of conferences', label: 'pattern of conferences' },
              ]}
            />
          </LookScope>
        </div>
        <div className="lg:col-span-5">
          {/* Not streamed: content above the table must not move it after
              a bookmark has scrolled there. */}
          <ExampleDocument index={exampleIndex} query={query} />
        </div>
      </section>

      {/* 1. Documents: the full table. */}
      <section id="mandates" aria-labelledby="mandates-title" className={`${sectionGap} scroll-mt-20`}>
        <div className={container}>
          <SectionHead id="mandates-title" label="Documents" question="What is the UN asked to do?">
            All {n(counts?.documentsCount)} documents of the registry, from 1946
            to today; {n(counts?.citedDocumentCount)} of them are cited as
            mandates in the budget for {year}. Narrow them down with the
            sentence or the table’s own filters, and click on a document to see
            who adopted it, who cites it and the reports on it.
          </SectionHead>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
            <SentenceFilter
              bodies={bodies}
              entities={entityGroups}
              subjects={subjectGroups}
              years={years}
            />
            <SortToggle />
          </div>
        </div>
        <div className="pt-3 pb-4">
          <Suspense
            fallback={
              <div className={container}>
                <LoadingSkeleton variant="list" count={4} />
              </div>
            }
          >
            <MandateExplorerServer
              filters={pageData.filters}
              dataPromise={pageData.dataPromise}
              versions={pageData.versions}
              activeVersionSlug={pageData.active.slug}
            />
          </Suspense>
        </div>
        <p className={`${container} ${note}`}>
          <Link href="/secretariat/analytics" className="text-un-blue-text hover:underline">
            See the documents in charts: over time, by topic and by entity
          </Link>
        </p>
      </section>

      <Suspense fallback={<div className={`${container} ${sectionGap}`}><LoadingSkeleton variant="list" count={4} /></div>}>
        <BodiesSection names={names} />
      </Suspense>
      <EntitiesSection programmes={programmes} />
      <Suspense fallback={<div className={`${container} ${sectionGap}`}><LoadingSkeleton variant="list" count={4} /></div>}>
        <ReportsSection />
      </Suspense>
      <Suspense fallback={null}>
        <CompareSection names={names} />
      </Suspense>
      <div className={sectionGap}>
        <FurtherResources />
      </div>
    </div>
  )
}

function SectionHead({
  id,
  label,
  question,
  children,
}: {
  id: string
  label: string
  question: string
  children: ReactNode
}) {
  return (
    <header className="max-w-3xl">
      <h2 id={id} className={h2}>
        {label}
      </h2>
      <p className="mt-1 text-lg text-foreground">{question}</p>
      <p className={`${note} mt-3 leading-relaxed`}>{children}</p>
    </header>
  )
}

/** 2. Mandating bodies: the four main bodies, then the others. */
async function BodiesSection({ names }: { names: ReturnType<typeof bodyNames> }) {
  const figures = await getBodyFigures()
  const counts = Object.fromEntries(figures.map((b) => [b.short, b.documents]))
  const total = figures.reduce((sum, b) => sum + b.documents, 0)
  const bigFour = BIG_FOUR_BODIES.reduce((sum, code) => sum + (counts[code] ?? 0), 0)
  const share = total ? Math.round((bigFour / total) * 100) : 0
  const others = figures.filter(
    (b) => !BIG_FOUR_BODIES.includes(b.short) && b.documents > 0 && isMandatingBody(b.short)
  )
  // Texts, the WTO and the catch-all "Other": cited, but not bodies. They
  // are in the count row's number of mandating bodies.
  const notBodies = figures.filter((b) => b.documents > 0 && !isMandatingBody(b.short))
  const filterHref = (organ: string) =>
    `/secretariat?${new URLSearchParams({ organ })}#mandates`
  return (
    <section id="bodies" aria-labelledby="bodies-title" className={`${container} ${sectionGap} scroll-mt-20`}>
      <SectionHead id="bodies-title" label="Mandating bodies" question="Who asks?">
        Four bodies adopt {share} per cent of the documents. Their agendas
        show what they consider in each session, and which items of
        different bodies are related.
      </SectionHead>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BIG_FOUR_BODIES.map((code) => (
          <li key={code} className="flex flex-col rounded-lg border p-4">
            <span className={h3}>{bodyName(code, names)}</span>
            <span className="mt-1 text-2xl font-medium tabular-nums">{n(counts[code])}</span>
            <span className={note}>documents</span>
            <span className="mt-4 flex flex-col gap-1 text-sm">
              <Link href={filterHref(code)} className="text-un-blue-text hover:underline">
                Documents
              </Link>
              <Link
                href={`/secretariat/agenda-items?${new URLSearchParams({ agenda_body: code })}`}
                className="text-un-blue-text hover:underline"
              >
                Agenda items
              </Link>
            </span>
          </li>
        ))}
      </ul>
      <h3 className={`${h3} mt-10`}>Other mandating bodies</h3>
      <ul className="mt-3 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((body) => (
          <li key={body.short} className="flex items-baseline justify-between gap-4 border-b py-2 text-sm">
            <Link href={filterHref(body.short)} className="hover:underline">
              {bodyName(body.short, names)}
            </Link>
            <span className="text-muted-foreground tabular-nums">{n(body.documents)}</span>
          </li>
        ))}
      </ul>
      {notBodies.length > 0 && (
        <p className={`${note} mt-4`}>
          Also cited as sources, but not bodies:{' '}
          {notBodies.map((body, i) => (
            <span key={body.short}>
              {i > 0 && ', '}
              <Link href={filterHref(body.short)} className="text-un-blue-text hover:underline">
                {bodyName(body.short, names)}
                {instrumentNote(body.short) && ` (${instrumentNote(body.short)})`}
              </Link>{' '}
              ({n(body.documents)})
            </span>
          ))}
          .
        </p>
      )}
      <Link href="/secretariat/agenda-items" className={moreLink}>
        All agenda items of the four main bodies, with related items across
        bodies <ArrowRight aria-hidden className="size-4" />
      </Link>
    </section>
  )
}

/** 3. Entities: by priority area, with expenditure; the budget tree for
 * readers who know the budget structure. Each entity filters the table. */
function EntitiesSection({
  programmes,
}: {
  programmes: Awaited<ReturnType<typeof getSecretariatProgrammes>>
}) {
  const year = programmes.budgetVersion.ppb_year
  const areas = programmes.areas.filter((area) => area.offices.length > 0)
  return (
    <section id="entities" aria-labelledby="entities-title" className={`${container} ${sectionGap} scroll-mt-20`}>
      <SectionHead id="entities-title" label="Entities" question="Who implements?">
        The entities of the Secretariat name the mandates behind their work in
        the proposed programme budget for {year}. Here they are by priority
        area. Choose an entity to see its documents in the table above.
      </SectionHead>
      <div className="mt-8 max-w-4xl border-t">
        {areas.map((area) => {
          // One row per entity: where it sits in several budget sections,
          // the section where it cites the most documents.
          const best = new Map<string, Entity>()
          for (const office of area.offices)
            if ((best.get(office.code)?.count ?? -1) < office.count)
              best.set(office.code, office)
          const entities = [...best.values()].toSorted((x, y) => y.count - x.count)
          const spent = area.offices.reduce(
            (sum, o) => sum + (o.links.resources?.amount ?? 0),
            0
          )
          const top = entities.slice(0, TOP_ENTITIES)
          const rest = entities.slice(TOP_ENTITIES)
          return (
            <details key={area.name ?? 'other'} className="group border-b">
              <summary className="flex cursor-pointer list-none items-baseline gap-3 py-3 hover:bg-accent/50 [&::-webkit-details-marker]:hidden">
                <ChevronRight aria-hidden className="size-4 shrink-0 self-center text-muted-foreground transition-transform group-open:rotate-90" />
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 self-center rounded-full"
                  style={{ background: areaColor(area.name) }}
                />
                <span className="font-semibold">{areaShortName(area.name)}</span>
                <span className={`${note} ml-auto text-right`}>
                  {entities.length} {entities.length === 1 ? 'entity' : 'entities'}
                  {spent > 0 && ` · ${formatBudgetUsd(spent)} expenditure in 2025`}
                </span>
              </summary>
              <div className="pb-4 pl-7">
                <EntityList entities={top} />
                {rest.length > 0 && (
                  <details className="group/more">
                    <summary className="mt-2 cursor-pointer list-none text-sm font-medium text-un-blue-text hover:underline [&::-webkit-details-marker]:hidden">
                      <span className="group-open/more:hidden">Show all {entities.length} entities</span>
                      <span className="hidden group-open/more:inline">Show fewer</span>
                    </summary>
                    <EntityList entities={rest} />
                  </details>
                )}
              </div>
            </details>
          )
        })}
      </div>
      <p className={`${note} mt-3`}>
        Expenditure: entities of the programme budget, 2025, all sources, from
        the UN Transparency Portal. Peacekeeping is not included.
      </p>
      <Link href="/secretariat/entities-and-programs" className={moreLink}>
        Browse by budget structure: parts, sections, programmes and
        subprogrammes, with their mandates and expenditure{' '}
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </section>
  )
}

type Entity = Awaited<ReturnType<typeof getSecretariatProgrammes>>['areas'][number]['offices'][number]

function EntityList({ entities }: { entities: Entity[] }) {
  return (
    <ul className="divide-y">
      {entities.map((entity) => (
        <li key={entity.code} className="flex flex-wrap items-baseline justify-between gap-x-6 py-2 text-sm">
          <Link
            href={`/secretariat?${new URLSearchParams({ entity: entity.code })}#mandates`}
            className="font-medium hover:underline"
          >
            {entity.name}
          </Link>
          <span className="text-muted-foreground tabular-nums">
            {entity.code} · {entity.stream === 'pko' ? 'Peacekeeping budget' : `Section ${entity.section}`}{' '}
            · {n(entity.count)} {entity.count === 1 ? 'document' : 'documents'}
            {entity.links.resources && ` · ${formatBudgetUsd(entity.links.resources.amount)}`}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** 4. Reports: the latest reports linked to a mandate. */
async function ReportsSection() {
  const reports = await getLinkedReports()
  const latest = reports.reports.slice(0, 5)
  const thisYear = new Date().getUTCFullYear()
  return (
    <section id="reports" aria-labelledby="reports-title" className={`${container} ${sectionGap} scroll-mt-20`}>
      <SectionHead id="reports-title" label="Reports" question="How is it implemented?">
        Many mandates ask the Secretary-General to report back. The reports say
        what was done. {n(reports.reports.length)} reports are linked to the
        mandate that asked for them, for {n(reports.mandateCount)} mandates.
        The links are not complete yet: they come from the library catalogue
        and from the first page of each report.
      </SectionHead>
      <h3 className={`${h3} mt-8`}>Latest linked reports</h3>
      <LookScope>
        <ul className="mt-2 max-w-4xl divide-y border-y">
          {latest.map((report) => {
            const years = reports.seriesYears.get(report.seriesKey) ?? []
            return (
              <li key={report.recid} className="py-3">
                <a
                  href={officialDocument(report.symbol)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium hover:underline"
                >
                  {reportTitle(report.title).title}
                </a>
                <p className={`${note} mt-0.5`}>
                  {report.symbol} · {report.year} · asked for by{' '}
                  {report.mandates.slice(0, 2).map((mandate, i) => (
                    <span key={mandate.symbol}>
                      {i > 0 && ', '}
                      <Link href={mandatePath(mandate.symbol)} className="text-un-blue-text hover:underline">
                        {mandate.symbol}
                      </Link>
                    </span>
                  ))}
                  {report.mandates.length > 2 && ` and ${report.mandates.length - 2} more`}
                </p>
                <p className={`${note} mt-1 flex items-center gap-2`}>
                  <ReportStrip years={years} year={report.year} from={thisYear - 11} to={thisYear} />
                  {years.length > 1
                    ? `${years.length} years with a report in this series`
                    : 'the only report in this series so far'}
                </p>
              </li>
            )
          })}
        </ul>
      </LookScope>
      <Link href="/reports" className={moreLink}>
        All {n(reports.reports.length)} linked reports, by body, entity and
        year <ArrowRight aria-hidden className="size-4" />
      </Link>
    </section>
  )
}

/** Compare two versions of a resolution: lower priority, at the end. */
async function CompareSection({ names }: { names: ReturnType<typeof bodyNames> }) {
  const pairs = await getComparePairs(COMPARE_EXAMPLES)
  const href = (a: string, b: string) => `/compare?${new URLSearchParams({ a, b })}`
  return (
    <section id="compare" aria-labelledby="compare-title" className={`${container} ${sectionGap} scroll-mt-20`}>
      <header className="max-w-3xl">
        <h2 id="compare-title" className={h2}>
          Compare two versions of a resolution
        </h2>
        <p className={`${note} mt-3 leading-relaxed`}>
          Many mandates come back every year or two with new words. See what
          changed, what stayed and what moved, paragraph by paragraph.
        </p>
      </header>
      <ul className="mt-6 max-w-4xl divide-y border-y">
        {pairs.map((pair) => (
          <li key={pair.newer.symbol}>
            <Link
              href={href(pair.older.symbol, pair.newer.symbol)}
              className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3 hover:bg-accent/50"
            >
              <span className="font-medium">{plainTitle(pair.newer.title, pair.newer.symbol)}</span>
              <span className={note}>
                {bodyName(pair.newer.body, names)} · {pair.older.symbol} → {pair.newer.symbol}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <form action="/compare" method="get" className="mt-6 flex flex-wrap items-end gap-3 text-sm">
        <label className="flex flex-col gap-1">
          Older document
          <Input name="a" placeholder="A/RES/78/153" required autoComplete="off" className="w-48" />
        </label>
        <label className="flex flex-col gap-1">
          Newer document
          <Input name="b" placeholder="A/RES/79/206" required autoComplete="off" className="w-48" />
        </label>
        <Button type="submit">Compare</Button>
      </form>
    </section>
  )
}
