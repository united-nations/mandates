import { Suspense, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { MandateExplorerServer } from '@/app/_mandateExplorerServer'
import { loadSecretariatPageData } from '@/app/secretariat/page-data'
import { FurtherResources } from '@/app/secretariat/FurtherResources'
import { LoadingSkeleton } from '@/components/LoadingSkeleton'
import {
  LookScope,
  areaShortName,
  areaSlug,
  priorityAreas,
} from '@/components/look'
import {
  bodyName,
  bodyNames,
  isMandatingBody,
} from '@/components/redesign/bodies'
import { CHAMBERS, CHAMBER_ORDER } from '@/components/redesign/chambers'
import q from '@/components/redesign/questions.module.css'
import { HomeSearchField } from '@/components/search/HomeSearchField'
import {
  directoryFigures,
  directoryGroups,
} from '@/components/system-directory/model'
import { getAreaDocumentCounts } from '@/lib/data/area-documents'
import { getFocalPointDirectorySummary } from '@/lib/data/focal-points'
import { getLinkedReports } from '@/lib/data/linked-reports'
import { getAllOrgans } from '@/lib/data/organs'
import {
  getBodyFigures,
  getComparePairs,
  getRegistryFigures,
} from '@/lib/data/questions-home'
import { getSecretariatProgrammes } from '@/lib/data/secretariat-programmes'
import { explainerTexts } from '@/lib/en_text_contents'
import { reportTitle } from '@/lib/report-title'
import { mandatePath } from '@/lib/seo'
import { SISTER_SITES } from '@/lib/sister-sites'
import { groupId } from '@/lib/system-directory'
import styles from '../familiar.module.css'
import { ScrollSpyNav } from '../ScrollSpyNav'
import { SidebarExamples } from '../SidebarExamples'
import { FocalSearch } from './parts'

const n = (value: number) => value.toLocaleString('en')
const PREVIEW_ROWS = 5

/** Documents to page through in "What a document shows". */
const SIDEBAR_EXAMPLES = [
  'A/RES/80/137',
  'S/RES/1325(2000)',
  'A/HRC/RES/59/15',
  'A/RES/80/138',
] as const
/** Resolutions with a previous version, for "Compare versions". */
const COMPARE_EXAMPLES = [
  'A/RES/80/138',
  'S/RES/2743 (2024)',
  'A/HRC/RES/59/15',
]

const SECTIONS = [
  { number: '', label: 'What is a mandate?', href: '#what-is-a-mandate' },
  { number: '1', label: 'What is the UN asked to do?', href: '#what' },
  { number: '2', label: 'Who asks?', href: '#who-asks' },
  { number: '3', label: 'Who implements?', href: '#who-implements' },
  { number: '4', label: 'How is it implemented?', href: '#how' },
  { number: '', label: 'UN System', href: '#system' },
  { number: '', label: 'Whom to contact', href: '#contact' },
  { number: '', label: 'Compare versions', href: '#compare' },
]

/** "A/RES/79/206 (2024)"; Security Council symbols carry the year. */
const withYear = (doc: { symbol: string; year: number | null }) =>
  doc.symbol.includes('(') || !doc.year
    ? doc.symbol
    : `${doc.symbol} (${doc.year})`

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
 * Landing D (prototype, `?home=landing-d`): the scrolling home, told in
 * short. A title, a search, what a mandate is; then each question with a
 * short answer, a small preview in the look of its page, and one link to
 * that page. Then the UN System, the contacts and Compare versions. The
 * pages behind the links hold the full content; photos are small and only
 * here.
 */
export async function LandingD() {
  const [pageData, figures, bodies, programmes, organs, reports, focal, pairs] =
    await Promise.all([
      loadSecretariatPageData({ limit: String(PREVIEW_ROWS) }),
      getRegistryFigures(),
      getBodyFigures(),
      getSecretariatProgrammes(),
      getAllOrgans(),
      getLinkedReports(),
      getFocalPointDirectorySummary(),
      getComparePairs(COMPARE_EXAMPLES),
    ])
  const names = bodyNames(organs)
  const budgetYear = programmes.budgetVersion.ppb_year
  const mandating = bodies.filter(
    (b) => b.documents > 0 && isMandatingBody(b.short)
  )
  const counts = Object.fromEntries(bodies.map((b) => [b.short, b.documents]))
  const otherBodies = mandating.filter(
    (b) => !CHAMBER_ORDER.includes(b.short as (typeof CHAMBER_ORDER)[number])
  )
  const areas = priorityAreas.map((area) => {
    const entry = programmes.areas.find((a) => a.name === area.name)
    return {
      ...area,
      codes: [...new Set(entry?.offices.map((o) => o.code) ?? [])],
    }
  })
  const otherEntities = new Set(
    programmes.areas.find((a) => a.name === null)?.offices.map((o) => o.code) ??
      []
  )
  const allEntities = new Set(
    programmes.areas.flatMap((a) => a.offices.map((o) => o.code))
  )
  const areaDocuments = await getAreaDocumentCounts(
    programmes.budgetVersion.slug,
    areas.map((area) => ({ key: area.name, codes: area.codes }))
  )
  const groups = directoryGroups().filter((g) => g.key !== 'UN Secretariat')
  const system = directoryFigures(directoryGroups())
  const focalEntities = new Set(
    focal.designations.map((d) => d.entity.code ?? d.entity.name ?? '')
  )
  const latest = reports.reports.slice(0, 3)

  return (
    <LookScope className="pb-24">
      {/* ---------- Title, intro, search (as the scrolling home) ---------- */}
      <header className={`${q.container} pt-8`}>
        <h1 id="page-title" className={styles.h1}>
          {explainerTexts.mainHeader.headline}
        </h1>
        <p className={styles.intro}>
          {explainerTexts.mainHeader.introLines.map((line, i) => (
            <span key={i} className="sm:block">
              {line}{' '}
            </span>
          ))}
        </p>
        <HomeSearchField className="mt-6" />
      </header>

      <ScrollSpyNav
        items={SECTIONS}
        label="On this page"
        showAfter="what-is-a-mandate-title"
      />

      <div className={q.container}>
        {/* ---------- What is a mandate ---------- */}
        <Question
          id="what-is-a-mandate"
          title="What is a mandate?"
          answer={explainerTexts.mainHeader.whatIsAMandate}
          more={{ href: '/about', label: 'How the registry is made' }}
          first
        >
          <dl className={styles.figuresRow}>
            <div>
              <dt>documents in the registry</dt>
              <dd>{n(figures.documents)}</dd>
            </div>
            <div>
              <dt>bodies that adopted them</dt>
              <dd>{mandating.length}</dd>
            </div>
            <div>
              <dt>years covered</dt>
              <dd>
                {figures.firstYear}–{figures.lastYear}
              </dd>
            </div>
          </dl>
          <figure aria-labelledby="example-caption" className="mt-10">
            <figcaption id="example-caption" className={`${styles.h3} mb-3`}>
              What a document shows when you open it
              <span
                className={`${styles.body} mt-1 block font-normal text-muted-foreground`}
              >
                A preview with one line per part. The sidebar has the full
                lists, the text and the links.
              </span>
            </figcaption>
            <Suspense fallback={<LoadingSkeleton variant="list" count={6} />}>
              <SidebarExamples
                symbols={SIDEBAR_EXAMPLES}
                budgetVersion={pageData.active.slug}
              />
            </Suspense>
          </figure>
        </Question>
      </div>

      {/* ---------- 1. What: the documents table, 5 rows ---------- */}
      <section
        id="what"
        aria-labelledby="what-title"
        className={`${styles.section} mt-14`}
      >
        <div className={q.container}>
          <div className="border-t pt-10 lg:pt-14">
            <h2 id="what-title" className={styles.h2}>
              What is the UN asked to do?
            </h2>
            <p className={`${styles.body} mt-3 max-w-3xl`}>
              Resolutions and decisions give the UN its tasks. These are the
              documents that the most Secretariat entities cite in the proposed
              programme budget for {budgetYear}. Open one to see who adopted it,
              who carries it out and what it says.
            </p>
          </div>
        </div>
        <div className="mt-6">
          <Suspense
            fallback={
              <div className={q.container}>
                <LoadingSkeleton variant="list" count={PREVIEW_ROWS} />
              </div>
            }
          >
            <MandateExplorerServer
              filters={pageData.filters}
              dataPromise={pageData.dataPromise}
              versions={pageData.versions}
              activeVersionSlug={pageData.active.slug}
              defaultPageSize={PREVIEW_ROWS}
              preview={
                <MoreLink href="/secretariat">
                  All {n(figures.documents)} documents, with filters
                </MoreLink>
              }
            />
          </Suspense>
        </div>
      </section>

      <div className={q.container}>
        {/* ---------- 2. Who asks ---------- */}
        <Question
          id="who-asks"
          title="Who asks?"
          answer="Member States adopt mandates in UN bodies. Most documents here come from four bodies; each body page has its agenda, session by session, with the documents adopted under each item."
          more={{ href: '/secretariat/who-asks', label: 'All bodies' }}
        >
          <Rows label="The four main bodies">
            {CHAMBER_ORDER.map((code) => {
              const chamber = CHAMBERS[code]
              return (
                <Row
                  key={code}
                  href={`/bodies/${code}`}
                  lead={
                    <Image
                      src={chamber.photo.src}
                      alt=""
                      width={96}
                      height={64}
                      sizes="48px"
                      className="h-8 w-12 rounded object-cover"
                      style={{ objectPosition: chamber.photo.focus }}
                    />
                  }
                  title={chamber.name}
                  figures={[
                    { value: n(counts[code] ?? 0), label: 'documents' },
                  ]}
                />
              )
            })}
          </Rows>
          <p className={`${styles.body} mt-4 text-muted-foreground`}>
            And {otherBodies.length} other bodies and commissions, such as the{' '}
            {otherBodies
              .slice(0, 2)
              .map((b) => bodyName(b.short, names))
              .join(' and the ')}
            .
          </p>
        </Question>

        {/* ---------- 3. Who implements ---------- */}
        <Question
          id="who-implements"
          title="Who implements?"
          answer={`Secretariat entities cite the documents behind their work in the budget. ${n(allEntities.size)} entities cite at least one document. Here they are by the nine priority areas of the budget${otherEntities.size ? `; ${otherEntities.size} more are in no area` : ''}.`}
          more={{
            href: '/secretariat/who-implements',
            label: `All ${n(allEntities.size)} entities`,
          }}
        >
          <Rows label="Priority areas" columns={['Entities', 'Documents']}>
            {areas.map((area) => (
              <Row
                key={area.name}
                href={`/secretariat/who-implements?${new URLSearchParams({ area: areaSlug(area.name) })}#area-${areaSlug(area.name)}`}
                lead={
                  <span
                    aria-hidden
                    className="size-2 rounded-full bg-[var(--area)]"
                    style={{ '--area': area.color } as CSSProperties}
                  />
                }
                title={areaShortName(area.name)}
                figures={[
                  { value: n(area.codes.length), label: 'entities' },
                  {
                    value: n(areaDocuments[area.name] ?? 0),
                    label: 'documents',
                  },
                ]}
              />
            ))}
          </Rows>
          <p className={`${q.note} mt-3`}>
            An entity can cite a document that another entity also cites, so the
            documents of the areas add up to more than the total.
          </p>
        </Question>

        {/* ---------- 4. How ---------- */}
        <Question
          id="how"
          title="How is it implemented?"
          answer={`Many documents ask the Secretary-General to report on the work. ${n(reports.reports.length)} reports are linked to the ${n(reports.mandateCount)} documents that ask for them. These are the latest.`}
          more={{
            href: '/secretariat/reports',
            label: `All ${n(reports.reports.length)} reports`,
          }}
        >
          <Rows label="Latest reports of the Secretary-General">
            {latest.map((report) => (
              <Row
                key={report.recid}
                href={`/secretariat/reports?${new URLSearchParams({ q: report.symbol })}`}
                title={reportTitle(report.title).title}
                sub={`${report.symbol} · ${formatDate(report.date)} · linked to ${report.mandates
                  .slice(0, 2)
                  .map((m) => m.symbol)
                  .join(
                    ', '
                  )}${report.mandates.length > 2 ? ` and ${report.mandates.length - 2} more` : ''}`}
              />
            ))}
          </Rows>
        </Question>

        {/* ---------- UN System ---------- */}
        <Question
          id="system"
          title="And beyond the Secretariat?"
          answer={`The UN System has ${system.organizations} organizations: funds and programmes, specialized agencies and others. Each has its own governing bodies, which give it its mandate and approve its plans and budget.`}
          more={{
            href: '/system/resources',
            label: 'All UN System organizations',
          }}
        >
          <Rows label="Types of organization" columns={['Organizations']}>
            {groups.map((group) => (
              <Row
                key={group.key}
                href={`/system/resources#${groupId(group.key)}`}
                title={group.name}
                figures={[
                  { value: n(group.orgs.length), label: 'organizations' },
                ]}
              />
            ))}
          </Rows>
        </Question>

        {/* ---------- Contacts ---------- */}
        <Question
          id="contact"
          title="Whom to contact?"
          answer={`Focal points are people in UN entities who help Member States with mandates. ${n(focalEntities.size)} entities have named ${n(focal.designations.length)} focal points.`}
          more={{ href: '/focal-points/directory', label: 'All focal points' }}
        >
          <div className="max-w-xl">
            <FocalSearch id="landing-d-focal" />
          </div>
        </Question>

        {/* ---------- Compare ---------- */}
        <Question
          id="compare"
          title="What changed in a resolution?"
          answer="Many resolutions are adopted again every year or two, with new words. Compare two versions paragraph by paragraph: what changed, what stayed and what moved."
          more={{ href: '/compare', label: 'Compare any two versions' }}
        >
          <Rows label="Examples" columns={['Paragraphs']}>
            {pairs.map((pair) => (
              <Row
                key={pair.newer.symbol}
                href={`/compare?${new URLSearchParams({ a: pair.older.symbol, b: pair.newer.symbol })}`}
                title={pair.newer.title}
                sub={`${bodyName(pair.newer.body, names)} · ${withYear(pair.older)} → ${withYear(pair.newer)}`}
                figures={[
                  {
                    value: `${pair.older.paragraphs} → ${pair.newer.paragraphs}`,
                    label: 'paragraphs',
                  },
                ]}
              />
            ))}
          </Rows>
        </Question>

        <p
          className={`${styles.body} mt-14 border-t pt-6 text-muted-foreground`}
        >
          One entity, three views: what it is asked to do (this site), what it
          spends (
          <a href={SISTER_SITES.open} className="underline underline-offset-2">
            Open UN
          </a>
          ) and what it delivers (
          <a
            href={SISTER_SITES.results}
            className="underline underline-offset-2"
          >
            UN Results
          </a>
          ). Each entity page links to the other two.
        </p>
      </div>

      <div className="mt-14">
        <FurtherResources sisterSites={false} />
      </div>
    </LookScope>
  )
}

/** One question of the page: the question and a short answer on the left,
 * the preview on the right, one link to the page that holds all of it. */
function Question({
  id,
  title,
  answer,
  more,
  first = false,
  children,
}: {
  id: string
  title: string
  answer: string
  more: { href: string; label: string }
  first?: boolean
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`${styles.section} ${q.question} ${first ? 'mt-10' : 'mt-14'}`}
    >
      <header className={`${q.questionHead} ${styles.headBelowNav}`}>
        <h2 id={`${id}-title`} className={styles.h2}>
          {title}
        </h2>
        <p className={`${styles.body} mt-3`}>{answer}</p>
        <MoreLink href={more.href} className="mt-6">
          {more.label}
        </MoreLink>
      </header>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function MoreLink({
  href,
  className = '',
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  return (
    <Link href={href} className={`${styles.more} ${className}`}>
      {children} <ArrowRight aria-hidden className="size-4" />
    </Link>
  )
}

/** A short list of rows in the look of the documents table: a header row
 * on a muted ground, hairlines, figures right-aligned. */
function Rows({
  label,
  columns = [],
  children,
}: {
  label: string
  columns?: string[]
  children: ReactNode
}) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <div
        aria-hidden
        className="flex h-10 items-center gap-4 border-b bg-muted px-3 text-sm font-medium text-muted-foreground"
      >
        <span className="flex-1">{label}</span>
        {columns.map((column) => (
          <span key={column} className="w-24 text-right">
            {column}
          </span>
        ))}
        <span className="w-4" />
      </div>
      <ul aria-label={label}>{children}</ul>
    </div>
  )
}

function Row({
  href,
  lead,
  title,
  sub,
  figures = [],
}: {
  href: string
  lead?: ReactNode
  title: string
  sub?: string
  figures?: { value: string; label: string }[]
}) {
  return (
    <li className="border-b last:border-b-0">
      <Link
        href={href}
        className="group flex min-h-12 items-center gap-4 px-3 py-2 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-un-blue"
      >
        {lead && <span className="flex shrink-0 items-center">{lead}</span>}
        <span className="min-w-0 flex-1">
          <span className="block font-medium text-foreground">{title}</span>
          {sub && (
            <span className="mt-0.5 block truncate text-muted-foreground">
              {sub}
            </span>
          )}
        </span>
        {figures.map((figure) => (
          <span key={figure.label} className="w-24 text-right tabular-nums">
            {figure.value}
            <span className="sr-only"> {figure.label}</span>
          </span>
        ))}
        <ChevronRight
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground"
        />
      </Link>
    </li>
  )
}
