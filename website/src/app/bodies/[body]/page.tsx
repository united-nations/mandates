import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import {
  DisplayTitle,
  Eyebrow,
  LookScope,
  SectionTitle,
} from '@/components/look'
import { AgendaTable, type ReportLink } from '@/components/redesign/AgendaTable'
import { ChamberCards } from '@/components/redesign/ChamberCards'
import {
  CHAMBER_ORDER,
  CHAMBERS,
  isChamber,
  type ChamberCode,
} from '@/components/redesign/chambers'
import body from '@/components/redesign/body.module.css'
import questions from '@/components/redesign/questions.module.css'
import { src } from '@/components/redesign/src-attrs'
import { PrototypeBar } from '@/components/versions/PrototypeBar'
import { agendaDocumentSymbols } from '@/lib/agenda-scope'
import type { AgendaNode } from '@/lib/agenda-tree'
import { getAgendaPageData } from '@/lib/data/agenda-items'
import { getLinkedReports } from '@/lib/data/linked-reports'
import { getBodyOverview } from '@/lib/data/programme-bodies'
import { getBodyFigures } from '@/lib/data/questions-home'
import { getScAgendaSnapshot } from '@/lib/sc-agenda-snapshot'
import { withRequestQueryCache } from '@/lib/db/request-query-cache'
import { getAllOrgans } from '@/lib/data/organs'
import {
  getBodyNewest,
  getDocumentTitles,
  normaliseSymbol,
} from '@/lib/data/body-pages'
import { ELECTION_NOTE, isElectionTitle } from '@/lib/elections'
import { isMandatingBody } from '@/components/redesign/bodies'
import { plainTitle, titleSrc } from '@/lib/plain-title'
import { mandatePath } from '@/lib/seo'
import { getHomeLayout } from '@/lib/home-layout-server'
import { Row, Rows } from '@/components/familiar/RowTable'
import { Breadcrumbs } from '@/components/familiar/Breadcrumbs'
import familiar from '@/components/familiar/familiar.module.css'

type Props = {
  params: Promise<{ body: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const n = (value: number) => value.toLocaleString('en')
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { body: code } = await params
  const upper = decodeURIComponent(code).toUpperCase()
  if (!isChamber(upper)) {
    const organ = (await getAllOrgans()).find(
      (o) => o.short.toUpperCase() === upper
    )
    return organ
      ? {
          title: `${organ.long}: mandates`,
          alternates: {
            canonical: `/bodies/${encodeURIComponent(organ.short)}`,
          },
        }
      : {}
  }
  return {
    title: `${CHAMBERS[upper].name}: agenda and mandates`,
    description: CHAMBERS[upper].about,
    alternates: { canonical: `/bodies/${upper}` },
  }
}

const ordinal = (value: string) => {
  const number = Number(value)
  const tens = number % 100
  const suffix =
    tens >= 11 && tens <= 13
      ? 'th'
      : (({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[
          number % 10
        ] ?? 'th')
  return `${value}${suffix}`
}

/** A session label in plain words: "80th session, 2025–26", "62nd
 * session", "2026 session". */
function sessionLabel(code: ChamberCode, session: string) {
  if (code === 'GA') {
    const start = 1945 + Number(session)
    return `${ordinal(session)} session, ${start}–${String(start + 1).slice(2)}`
  }
  if (code === 'HRC') return `${ordinal(session)} session`
  return `${session} session`
}

/** Sessions between the first and last available that the source lacks. */
function missingSessions(sessions: string[]) {
  const numbers = sessions.map(Number).filter(Number.isFinite)
  if (!numbers.length) return []
  const missing: number[] = []
  for (let s = Math.min(...numbers); s <= Math.max(...numbers); s++)
    if (!numbers.includes(s)) missing.push(s)
  return missing
}

const normaliseDoc = (value: string) =>
  value.normalize('NFKC').replace(/\s/g, '').toUpperCase()

type ReadyAgenda = Extract<
  Awaited<ReturnType<typeof getAgendaPageData>>,
  { status: 'ready' }
>

/** Mandates under an agenda item: its documents without elections and
 * appointments (see lib/elections.ts). */
function counter(titles: Map<string, string>) {
  return (node: AgendaNode) => {
    let mandates = 0
    let elections = 0
    for (const symbol of node.symbols) {
      if (isElectionTitle(titles.get(normaliseSymbol(symbol)))) elections++
      else mandates++
    }
    return { mandates, elections }
  }
}

/** The session a body page opens on, by one rule for all four bodies: the
 * latest session that has agenda items and at least one mandate (elections
 * and appointments do not count). A requested session wins. */
async function openingAgenda(code: ChamberCode, requested: string | undefined) {
  const base = await getAgendaPageData(code, requested)
  if (base.status !== 'ready')
    throw new Error(`Agenda of ${code} is not available (${base.status})`)
  const withTitles = async (agenda: ReadyAgenda) => {
    const nodes = agenda.nodes as AgendaNode[]
    const titles = await getDocumentTitles(
      nodes.flatMap((node) => node.symbols)
    )
    return { agenda, nodes, count: counter(titles) }
  }
  if (requested && base.session === requested)
    return { ...(await withTitles(base)), rule: false, skipped: [] as string[] }
  const skipped: string[] = []
  const sessions = [...base.sessions].sort((a, b) => Number(b) - Number(a))
  for (const session of sessions) {
    const agenda =
      session === base.session ? base : await getAgendaPageData(code, session)
    if (agenda.status !== 'ready')
      throw new Error(
        `Agenda of ${code} ${session} is not available (${agenda.status})`
      )
    const loaded = await withTitles(agenda)
    if (
      loaded.nodes.length &&
      loaded.nodes.some((node) => loaded.count(node).mandates > 0)
    )
      return { ...loaded, rule: true, skipped }
    skipped.push(session)
  }
  throw new Error(`No session of ${code} has agenda items with mandates`)
}

/** A body page: the full page (chamber photo, agenda) for the four main
 * bodies, a light page for the other mandating bodies. */
export default async function BodyPage({ params, searchParams }: Props) {
  const { body: encoded } = await params
  const raw = decodeURIComponent(encoded)
  const code = raw.toUpperCase()
  const query = await searchParams
  const requested = first(query.session)
  if (!isChamber(code)) {
    const organ = (await getAllOrgans()).find(
      (o) => o.short.toUpperCase() === code
    )
    if (!organ || !isMandatingBody(organ.short)) notFound()
    if (organ.short !== raw)
      redirect(`/bodies/${encodeURIComponent(organ.short)}`)
    return <LightBodyPage short={organ.short} long={organ.long} />
  }
  if (raw !== code)
    redirect(
      `/bodies/${code}${requested ? `?session=${encodeURIComponent(requested)}` : ''}`
    )

  // Landing D: no photos on content pages, the standard title and a
  // breadcrumb from the home page.
  const d = (await getHomeLayout(query)) === 'landing-d'

  return withRequestQueryCache(async () => {
    const chamber = CHAMBERS[code]
    const [opening, figures, overview, reports] = await Promise.all([
      openingAgenda(code, requested),
      getBodyFigures(),
      getBodyOverview(),
      getLinkedReports(),
    ])
    const { agenda, count } = opening
    const documents = figures.find((f) => f.short === code)?.documents ?? 0
    const cited = overview.find((o) => o.body === code)
    const counts = Object.fromEntries(
      figures.map((f) => [f.short, f.documents])
    )
    const bodyReports = reports.reports.filter((report) =>
      report.mandates.some((m) => m.body === code)
    ).length
    const nodes = opening.nodes
    const withMandates = nodes.filter((node) => count(node).mandates > 0).length
    const electionsTotal = nodes.reduce(
      (sum, node) => sum + count(node).elections,
      0
    )
    const latest = [...agenda.sessions].sort((a, b) => Number(b) - Number(a))[0]
    const missing = code === 'GA' ? missingSessions(agenda.sessions) : []
    const scSnapshot =
      code === 'SC' ? getScAgendaSnapshot(agenda.session) : undefined

    // Reports per agenda item: the catalogue record of a report names the
    // agenda document and item it was issued under.
    let reportsFor: (node: AgendaNode) => ReportLink = () => null
    if (code !== 'SC') {
      const documentsOfSession = agendaDocumentSymbols(
        code,
        agenda.session
      ).map(normaliseDoc)
      const byItem = new Map<string, Set<number>>()
      for (const report of reports.reports)
        for (const reference of report.agenda)
          if (documentsOfSession.includes(reference.doc)) {
            const set = byItem.get(reference.item) ?? new Set<number>()
            set.add(report.recid)
            byItem.set(reference.item, set)
          }
      reportsFor = (node) => {
        const recids = new Set<number>()
        for (const token of node.scope.items)
          for (const recid of byItem.get(token) ?? []) recids.add(recid)
        return {
          count: recids.size,
          href: `/secretariat/reports?${new URLSearchParams({ agenda: documentsOfSession[0], item: node.token })}`,
        }
      }
    }

    return (
      <LookScope>
        <PrototypeBar newPage="A page for each of the four main bodies: the chamber, what the body is, and its agenda with the mandates and reports under each item." />
        {!d && (
          <figure>
            <div className={body.banner}>
              <Image
                src={chamber.photo.src}
                alt={chamber.photo.alt}
                width={chamber.photo.width}
                height={chamber.photo.height}
                sizes="100vw"
                priority
                style={{ objectPosition: chamber.photo.focus }}
                {...src(
                  'repo',
                  `public/images/chambers (${chamber.photo.sourceUrl})`,
                  chamber.photo.caveat
                )}
              />
            </div>
            <figcaption
              className={`${questions.container} ${body.bannerCredit}`}
            >
              <span {...src('agent', 'chambers.ts room')}>{chamber.room}.</span>{' '}
              <a
                href={chamber.photo.sourceUrl}
                {...src(
                  'quote',
                  chamber.photo.sourceUrl,
                  'Credit line as the source asks for it'
                )}
              >
                {chamber.photo.credit}
              </a>
            </figcaption>
          </figure>
        )}

        <div className={`${questions.container} pt-8 pb-24`}>
          {d ? (
            <Breadcrumbs
              items={[
                { href: '/', label: 'UN Mandate Registry' },
                { href: '/secretariat', label: 'UN Secretariat' },
                { href: '/secretariat/who-asks', label: 'Bodies' },
                { label: chamber.name },
              ]}
            />
          ) : (
            <nav aria-label="Breadcrumb" className={body.crumbs}>
              <Link href="/secretariat">Mandates</Link>
              <span aria-hidden>›</span>
              <Link href="/secretariat#who-asks">Who asks</Link>
              <span aria-hidden>›</span>
              <span aria-current="page">{chamber.name}</span>
            </nav>
          )}

          <div className={`${body.intro} mt-6`}>
            <div>
              {d ? (
                <h1 className={familiar.h1}>{chamber.name}</h1>
              ) : (
                <>
                  <Eyebrow {...src('data', 'ppb2026.organs.short')}>
                    {code}
                  </Eyebrow>
                  <DisplayTitle
                    as="h1"
                    size="hero"
                    lead={chamber.name}
                    className="mt-3"
                    {...src('data', 'ppb2026.organs.long')}
                  />
                </>
              )}
              <p
                className={`${body.about} mt-6`}
                {...src(
                  'agent',
                  'chambers.ts about',
                  'Plain-language summary written for this draft; check against the Charter and the rules of procedure'
                )}
              >
                {chamber.about}
              </p>
            </div>
            <dl className={body.facts}>
              <div
                {...src(
                  'data',
                  'public.unified_documents (registry membership), ppb_body'
                )}
              >
                <dt>documents in the registry</dt>
                <dd>
                  <Link
                    href={`/secretariat?${new URLSearchParams({ view: 'current', organ: code })}`}
                  >
                    {n(documents)}
                  </Link>
                </dd>
              </div>
              {cited && (
                <div
                  {...src(
                    'data',
                    'ppb2026.source_document_citations (default budget version)'
                  )}
                >
                  <dt>cited in the budget, by {n(cited.offices)} offices</dt>
                  <dd>
                    <Link
                      href={`/secretariat?${new URLSearchParams({ view: 'current', organ: code, cited: '1' })}`}
                    >
                      {n(cited.documents)}
                    </Link>
                  </dd>
                </div>
              )}
              <div
                {...src(
                  'data',
                  'linked SG reports (catalogue notes ∪ page-one links)'
                )}
              >
                <dt>reports of the Secretary-General linked to its mandates</dt>
                <dd>
                  <Link
                    href={`/secretariat/reports?${new URLSearchParams({ body: code })}`}
                  >
                    {n(bodyReports)}
                  </Link>
                </dd>
              </div>
              <div
                {...src(
                  'data',
                  code === 'SC'
                    ? 'lib/data/sc-agenda-years.json'
                    : code === 'HRC'
                      ? 'lib/data/hrc-agenda-snapshot.json'
                      : 'un_daily_mirror.igov_agenda_items'
                )}
              >
                <dt>
                  {code === 'SC'
                    ? `matters considered in ${agenda.session}`
                    : `agenda items in the ${sessionLabel(code, agenda.session).split(',')[0]}`}
                  , {withMandates} with mandates (elections not counted)
                </dt>
                <dd>{n(nodes.length)}</dd>
              </div>
            </dl>
          </div>

          <section
            aria-labelledby="agenda-title"
            className={d ? 'mt-14' : 'mt-16 sm:mt-20'}
          >
            {d ? (
              <h2 id="agenda-title" className={familiar.h2}>
                {code === 'SC' ? 'What the Council considered' : 'The agenda'}
                {code === 'SC'
                  ? ` in ${agenda.session}`
                  : `, ${sessionLabel(code, agenda.session)}`}
              </h2>
            ) : (
              <SectionTitle
                id="agenda-title"
                light={
                  code === 'SC'
                    ? ` in ${agenda.session}`
                    : `, ${sessionLabel(code, agenda.session)}`
                }
                {...src('agent', 'body page')}
              >
                {code === 'SC' ? 'What the Council considered' : 'The agenda'}
              </SectionTitle>
            )}
            {opening.rule && (
              <p
                className="mt-2 text-sm font-medium"
                {...src(
                  'agent',
                  'body page session rule',
                  'Rule: the latest session that has agenda items and at least one mandate (elections and appointments not counted)'
                )}
              >
                {agenda.session === latest
                  ? `The latest ${code === 'SC' ? 'year' : 'session'} that has agenda items and mandates.`
                  : `The latest ${code === 'SC' ? 'year' : 'session'} that has agenda items and at least one mandate. ${opening.skipped.join(', ')} ${opening.skipped.length === 1 ? 'has' : 'have'} no mandates in the data yet.`}
              </p>
            )}
            <p
              className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground"
              {...src('agent', 'body page')}
            >
              {code === 'SC'
                ? 'The Security Council has no numbered yearly agenda. These are the matters it took up at formal meetings, with the number of meetings, the mandates it adopted under each, and a link to them.'
                : 'Each item with the number of mandates adopted under it and the number of linked reports of the Secretary-General issued under it. Select a number to see the list.'}{' '}
              {ELECTION_NOTE}
            </p>
            <nav aria-label="Sessions" className={body.sessions}>
              {agenda.sessions.map((session) => (
                <Link
                  key={session}
                  href={`/bodies/${code}?session=${session}#agenda-title`}
                  aria-current={session === agenda.session ? 'page' : undefined}
                  scroll={false}
                >
                  {session}
                </Link>
              ))}
            </nav>
            <p
              className="mt-3 text-sm text-muted-foreground"
              {...src('agent', 'body page source note')}
            >
              {code === 'GA' && (
                <>
                  Source: the agenda of each session (A/{agenda.session}/251) in
                  the UN intergovernmental database.
                  {missing.length > 0 &&
                    ` Sessions ${missing.join(', ')} are not in the source.`}
                </>
              )}
              {code === 'ECOSOC' && (
                <>
                  Source: the agenda of each session (E/{agenda.session}/100) in
                  the UN intergovernmental database.
                </>
              )}
              {code === 'HRC' && (
                <>
                  Source: the agendas A/HRC/{agenda.session}/1 of sessions 49 to
                  63, checked by hand. The ten standing items are the same each
                  session.
                </>
              )}
              {code === 'SC' && (
                <>
                  Source: the meetings record of the Council (research.un.org),{' '}
                  {scSnapshot?.coverage === 'complete'
                    ? 'complete for this year'
                    : 'partial for this year'}
                  {scSnapshot?.dataCutoff
                    ? `, up to ${scSnapshot.dataCutoff}`
                    : ''}
                  . There is no Reports column: the catalogue does not tag
                  reports of the Secretary-General with these matters. See the
                  reports on Council mandates under{' '}
                  <Link
                    href={`/secretariat/reports?${new URLSearchParams({ body: 'SC' })}`}
                    className="text-[var(--link)] hover:underline"
                  >
                    Reports
                  </Link>
                  .
                </>
              )}
            </p>
            <div className="mt-8">
              <AgendaTable
                nodes={nodes}
                reportsFor={reportsFor}
                sc={code === 'SC'}
                count={count}
              />
              {electionsTotal > 0 && (
                <p
                  className="mt-3 text-sm text-muted-foreground"
                  {...src('data', 'lib/elections.ts (title rule)')}
                >
                  {n(electionsTotal)} elections and appointments in this{' '}
                  {code === 'SC' ? 'year' : 'session'} are not counted as
                  mandates.
                </p>
              )}
            </div>
          </section>

          <section
            aria-labelledby="other-chambers"
            className={d ? 'mt-14' : 'mt-20'}
          >
            <h2
              id="other-chambers"
              className={d ? familiar.h2 : 'text-lg font-semibold'}
              {...src('agent', 'body page')}
            >
              The other main bodies
            </h2>
            <div className="mt-5">
              {d ? (
                <Rows label="Body" columns={['Documents']}>
                  {CHAMBER_ORDER.filter((c) => c !== code).map((other) => (
                    <Row
                      key={other}
                      href={`/bodies/${other}`}
                      title={CHAMBERS[other].name}
                      figures={[
                        { value: n(counts[other] ?? 0), label: 'documents' },
                      ]}
                    />
                  ))}
                </Rows>
              ) : (
                <ChamberCards
                  codes={CHAMBER_ORDER.filter((c) => c !== code)}
                  counts={counts}
                  sizes="(min-width: 1100px) 18rem, 50vw"
                />
              )}
            </div>
          </section>
        </div>
      </LookScope>
    )
  })
}

/** A light page for a smaller mandating body: no photo and no agenda (the
 * sources have none for these bodies), its figures and newest documents. */
async function LightBodyPage({ short, long }: { short: string; long: string }) {
  const [figures, overview, newest] = await Promise.all([
    getBodyFigures(),
    getBodyOverview(),
    getBodyNewest(short),
  ])
  const figure = figures.find((f) => f.short === short)
  if (!figure || figure.documents === 0) notFound()
  const cited = overview.find((o) => o.body === short)
  const list = `/secretariat?${new URLSearchParams({ view: 'current', organ: short })}`
  return (
    <LookScope>
      <PrototypeBar newPage="A light page for each smaller mandating body: what the registry holds, without a photo or an agenda." />
      <div className={`${questions.container} pt-8 pb-24`}>
        <nav aria-label="Breadcrumb" className={body.crumbs}>
          <Link href="/secretariat">Mandates</Link>
          <span aria-hidden>›</span>
          <Link href="/secretariat#who-asks">Who asks</Link>
          <span aria-hidden>›</span>
          <span aria-current="page">{long}</span>
        </nav>
        <div className={`${body.intro} mt-6`}>
          <div>
            <Eyebrow {...src('data', 'ppb2026.organs.short')}>{short}</Eyebrow>
            <DisplayTitle
              as="h1"
              size="hero"
              lead={long}
              className="mt-3"
              {...src('data', 'ppb2026.organs.long')}
            />
            <p
              className={`${body.about} mt-6`}
              {...src('agent', 'light body page')}
            >
              The registry has no agenda for this body. These are the documents
              it holds, newest first, and the offices that cite them in the
              budget.
            </p>
          </div>
          <dl className={body.facts}>
            <div
              {...src(
                'data',
                'public.unified_documents (registry membership), ppb_body'
              )}
            >
              <dt>
                documents in the registry
                {figure.firstYear
                  ? `, ${figure.firstYear}–${figure.lastYear}`
                  : ''}
              </dt>
              <dd>
                <Link href={list}>{n(figure.documents)}</Link>
              </dd>
            </div>
            {cited && cited.documents > 0 && (
              <div
                {...src(
                  'data',
                  'ppb2026.source_document_citations (default budget version)'
                )}
              >
                <dt>cited in the budget, by {n(cited.offices)} offices</dt>
                <dd>
                  <Link
                    href={`/secretariat?${new URLSearchParams({ view: 'current', organ: short, cited: '1' })}`}
                  >
                    {n(cited.documents)}
                  </Link>
                </dd>
              </div>
            )}
          </dl>
        </div>

        <section aria-labelledby="newest-title" className="mt-14">
          <SectionTitle id="newest-title" {...src('agent', 'light body page')}>
            Newest documents
          </SectionTitle>
          <ul className={`${questions.docList} mt-6`}>
            {newest.map((doc) => (
              <li key={doc.symbol}>
                <Link
                  href={mandatePath(doc.symbol)}
                  className={questions.docTitle}
                  {...titleSrc(
                    doc.title,
                    'public.unified_documents.display_title',
                    doc.symbol
                  )}
                >
                  {plainTitle(doc.title, doc.symbol)}
                </Link>
                <p
                  className={questions.docMeta}
                  {...src(
                    'data',
                    'public.unified_documents (symbol, ppb_year)'
                  )}
                >
                  <span className={questions.symbol}>{doc.symbol}</span>
                  {doc.year ? ` · ${doc.year}` : ''}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link href={list} className={questions.more}>
              All {n(figure.documents)} documents
            </Link>
          </p>
        </section>

        {cited && cited.topOffices.length > 0 && (
          <section aria-labelledby="offices-title" className="mt-14">
            <SectionTitle
              id="offices-title"
              {...src('agent', 'light body page')}
            >
              Who implements
            </SectionTitle>
            <ul className="mt-5 flex flex-wrap gap-2">
              {cited.topOffices.map((office) => (
                <li key={office.entity}>
                  <Link
                    href={`/programme?${new URLSearchParams({ entity: office.entity })}`}
                    className="inline-flex rounded-full border border-[var(--border)] bg-white px-3 py-1 text-sm hover:border-[var(--link)]"
                    title={office.entityLong ?? undefined}
                    {...src(
                      'data',
                      'ppb2026.source_document_citations (default budget version)',
                      `${office.count} documents of ${short} cited`
                    )}
                  >
                    {office.entity} · {n(office.count)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </LookScope>
  )
}
