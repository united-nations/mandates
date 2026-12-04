import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { DisplayTitle, Eyebrow, LookScope, SectionTitle } from '@/components/look'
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

type Props = {
  params: Promise<{ body: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const n = (value: number) => value.toLocaleString('en')
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { body: code } = await params
  const upper = code.toUpperCase()
  if (!isChamber(upper)) return {}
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
      : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[number % 10] ?? 'th'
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

/** A body page: the chamber, what the body is, and its agenda with the
 * mandates and linked reports under each item. */
export default async function BodyPage({ params, searchParams }: Props) {
  const { body: raw } = await params
  const code = raw.toUpperCase()
  if (!isChamber(code)) notFound()
  const query = await searchParams
  const requested = first(query.session)
  if (raw !== code)
    redirect(`/bodies/${code}${requested ? `?session=${encodeURIComponent(requested)}` : ''}`)

  return withRequestQueryCache(async () => {
    const chamber = CHAMBERS[code]
    const [agenda, figures, overview, reports] = await Promise.all([
      getAgendaPageData(code, requested),
      getBodyFigures(),
      getBodyOverview(),
      getLinkedReports(),
    ])
    if (agenda.status !== 'ready')
      throw new Error(`Agenda of ${code} is not available (${agenda.status})`)
    const documents = figures.find((f) => f.short === code)?.documents ?? 0
    const cited = overview.find((o) => o.body === code)
    const counts = Object.fromEntries(figures.map((f) => [f.short, f.documents]))
    const bodyReports = reports.reports.filter((report) =>
      report.mandates.some((m) => m.body === code)
    ).length
    const nodes = agenda.nodes as AgendaNode[]
    const withMandates = nodes.filter((node) => node.symbols.length > 0).length
    const missing = code === 'GA' ? missingSessions(agenda.sessions) : []
    const scSnapshot = code === 'SC' ? getScAgendaSnapshot(agenda.session) : undefined

    // Reports per agenda item: the catalogue record of a report names the
    // agenda document and item it was issued under.
    let reportsFor: (node: AgendaNode) => ReportLink = () => null
    if (code !== 'SC') {
      const documentsOfSession = agendaDocumentSymbols(code, agenda.session).map(normaliseDoc)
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
          href: `/reports?${new URLSearchParams({ agenda: documentsOfSession[0], item: node.token })}`,
        }
      }
    }

    return (
      <LookScope>
        <PrototypeBar
          pathname={`/bodies/${code}`}
          newPage="A page for each of the four main bodies: the chamber, what the body is, and its agenda with the mandates and reports under each item."
        />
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
              {...src('repo', `public/images/chambers (${chamber.photo.sourceUrl})`, chamber.photo.caveat)}
            />
          </div>
          <figcaption className={`${questions.container} ${body.bannerCredit}`}>
            <span {...src('agent', 'chambers.ts room')}>{chamber.room}.</span>{' '}
            <a href={chamber.photo.sourceUrl} {...src('quote', chamber.photo.sourceUrl, 'Credit line as the source asks for it')}>
              {chamber.photo.credit}
            </a>
          </figcaption>
        </figure>

        <div className={`${questions.container} pt-8 pb-24`}>
          <nav aria-label="Breadcrumb" className={body.crumbs}>
            <Link href="/secretariat">Mandates</Link>
            <span aria-hidden>›</span>
            <Link href="/secretariat#who-asks">Who asks</Link>
            <span aria-hidden>›</span>
            <span aria-current="page">{chamber.name}</span>
          </nav>

          <div className={`${body.intro} mt-6`}>
            <div>
              <Eyebrow {...src('data', 'ppb2026.organs.short')}>{code}</Eyebrow>
              <DisplayTitle as="h1" size="hero" lead={chamber.name} className="mt-3" {...src('data', 'ppb2026.organs.long')} />
              <p className={`${body.about} mt-6`} {...src('agent', 'chambers.ts about', 'Plain-language summary written for this draft; check against the Charter and the rules of procedure')}>
                {chamber.about}
              </p>
            </div>
            <dl className={body.facts}>
              <div {...src('data', 'public.unified_documents (registry membership), ppb_body')}>
                <dt>documents in the registry</dt>
                <dd>
                  <Link href={`/secretariat?${new URLSearchParams({ view: 'current', organ: code })}`}>
                    {n(documents)}
                  </Link>
                </dd>
              </div>
              {cited && (
                <div {...src('data', 'ppb2026.source_document_citations (default budget version)')}>
                  <dt>cited in the budget, by {n(cited.offices)} offices</dt>
                  <dd>
                    <Link href={`/secretariat?${new URLSearchParams({ view: 'current', organ: code, cited: '1' })}`}>
                      {n(cited.documents)}
                    </Link>
                  </dd>
                </div>
              )}
              <div {...src('data', 'linked SG reports (catalogue notes ∪ page-one links)')}>
                <dt>reports of the Secretary-General linked to its mandates</dt>
                <dd>
                  <Link href={`/reports?${new URLSearchParams({ body: code })}`}>{n(bodyReports)}</Link>
                </dd>
              </div>
              <div {...src('data', code === 'SC' ? 'lib/data/sc-agenda-years.json' : code === 'HRC' ? 'lib/data/hrc-agenda-snapshot.json' : 'un_daily_mirror.igov_agenda_items')}>
                <dt>
                  {code === 'SC'
                    ? `matters considered in ${agenda.session}`
                    : `agenda items in the ${sessionLabel(code, agenda.session).split(',')[0]}`}
                  , {withMandates} with mandates
                </dt>
                <dd>{n(nodes.length)}</dd>
              </div>
            </dl>
          </div>

          <section aria-labelledby="agenda-title" className="mt-16 sm:mt-20">
            <SectionTitle id="agenda-title" light={code === 'SC' ? ` in ${agenda.session}` : `, ${sessionLabel(code, agenda.session)}`} {...src('agent', 'body page')}>
              {code === 'SC' ? 'What the Council considered' : 'The agenda'}
            </SectionTitle>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground" {...src('agent', 'body page')}>
              {code === 'SC'
                ? 'The Security Council has no numbered yearly agenda. These are the matters it took up at formal meetings, with the number of meetings, the mandates it adopted under each, and a link to them.'
                : 'Each item with the number of mandates adopted under it and the number of linked reports of the Secretary-General issued under it. Select a number to see the list.'}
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
            <p className="mt-3 text-sm text-muted-foreground" {...src('agent', 'body page source note')}>
              {code === 'GA' && (
                <>
                  Source: the agenda of each session (A/{agenda.session}/251) in the UN intergovernmental
                  database.{missing.length > 0 && ` Sessions ${missing.join(', ')} are not in the source.`}
                </>
              )}
              {code === 'ECOSOC' && <>Source: the agenda of each session (E/{agenda.session}/100) in the UN intergovernmental database.</>}
              {code === 'HRC' && <>Source: the agendas A/HRC/{agenda.session}/1 of sessions 49 to 63, checked by hand. The ten standing items are the same each session.</>}
              {code === 'SC' && (
                <>
                  Source: the meetings record of the Council (research.un.org),{' '}
                  {scSnapshot?.coverage === 'complete' ? 'complete for this year' : 'partial for this year'}
                  {scSnapshot?.dataCutoff ? `, up to ${scSnapshot.dataCutoff}` : ''}. Reports of the Secretary-General are not tagged with these matters, so the Reports column is empty.
                </>
              )}
            </p>
            <div className="mt-8">
              <AgendaTable nodes={nodes} reportsFor={reportsFor} sc={code === 'SC'} />
            </div>
          </section>

          <section aria-labelledby="other-chambers" className="mt-20">
            <h2 id="other-chambers" className="text-lg font-semibold" {...src('agent', 'body page')}>
              The other main bodies
            </h2>
            <div className="mt-5">
              <ChamberCards
                codes={CHAMBER_ORDER.filter((c) => c !== code)}
                counts={counts}
                sizes="(min-width: 1100px) 18rem, 50vw"
              />
            </div>
          </section>
        </div>
      </LookScope>
    )
  })
}
