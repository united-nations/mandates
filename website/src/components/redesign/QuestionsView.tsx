import type { CSSProperties } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronRight, ExternalLink } from 'lucide-react'
import {
  areaShortName,
  areaStyle,
  DisplayTitle,
  Eyebrow,
  SectionTitle,
} from '@/components/look'
import { getAllOrgans } from '@/lib/data/organs'
import { getCitationTotals } from '@/lib/data/programme-bodies'
import { getSecretariatProgrammes } from '@/lib/data/secretariat-programmes'
import { getLinkedReports } from '@/lib/data/linked-reports'
import {
  getBodyFigures,
  getComparePairs,
  getExampleDocument,
  getNewestDocuments,
  getRegistryFigures,
  getSubjectDomainCounts,
} from '@/lib/data/questions-home'
import { SUBJECT_DOMAIN_LABELS } from '@/lib/filter-constants'
import { plainTitle, titleSrc } from '@/lib/plain-title'
import { reportTitle } from '@/lib/report-title'
import { mandatePath } from '@/lib/seo'
import { getSuggestIndex } from '@/lib/suggest/load'
import { bodyHref, BIG_FOUR_BODIES } from '@/lib/suggest/links'
import { bodyName, bodyNames, instrumentNote, isMandatingBody } from './bodies'
import { ChamberCards } from './ChamberCards'
import { CHAMBER_ORDER } from './chambers'
import { MandateAutocomplete } from './MandateAutocomplete'
import { OfficeRows } from './OfficePanel'
import { ReportStrip } from './ReportStrip'
import styles from './questions.module.css'
import { src } from './src-attrs'

/** The example document of the hero: chosen because one real resolution
 * answers all five questions (a request for a report, nine offices that
 * cite it in the default budget, a linked report, a previous version). */
const EXAMPLE_SYMBOL = 'A/RES/80/137'

/** Example pairs of the compare tool: the newer document of each pair; the
 * older one is its previous version in digitallibrary.resolution_series. */
const COMPARE_EXAMPLES = ['A/RES/80/138', 'S/RES/2743 (2024)', 'A/HRC/RES/59/15']

const compareHref = (a: string, b: string) =>
  `/compare?${new URLSearchParams({ a, b })}`
const n = (value: number) => value.toLocaleString('en')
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

const QUESTIONS = [
  { id: 'what', number: 1, label: 'What is the UN asked to do?' },
  { id: 'who-asks', number: 2, label: 'Who asks?' },
  { id: 'who-implements', number: 3, label: 'Who implements?' },
  { id: 'how', number: 4, label: 'How is it implemented?' },
] as const

/** Version "Questions" of /secretariat: the search, the compare tool, then
 * four questions, each answered from the registry. */
export async function QuestionsView() {
  // Build the search index while the page renders, so the first keystroke
  // does not wait for it. A failed build is not cached; /api/suggest
  // builds again and returns the error.
  void getSuggestIndex()
  const [
    figures,
    bodies,
    newest,
    domains,
    programmes,
    organs,
    totals,
    reports,
    example,
    pairs,
    examplePairs,
  ] = await Promise.all([
    getRegistryFigures(),
    getBodyFigures(),
    getNewestDocuments(),
    getSubjectDomainCounts(),
    getSecretariatProgrammes(),
    getAllOrgans(),
    getCitationTotals(),
    getLinkedReports(),
    getExampleDocument(EXAMPLE_SYMBOL),
    getComparePairs(COMPARE_EXAMPLES),
    getComparePairs([EXAMPLE_SYMBOL]),
  ])
  const examplePrevious = examplePairs[0]?.older.symbol ?? null
  if (!pairs.length)
    throw new Error('Questions home: no example pair has a previous version')
  const names = bodyNames(organs)
  const year = programmes.budgetVersion.ppb_year
  const counts = Object.fromEntries(bodies.map((b) => [b.short, b.documents]))
  const otherBodies = bodies.filter(
    (b) => !BIG_FOUR_BODIES.includes(b.short) && b.documents > 0 && isMandatingBody(b.short)
  )
  // Texts, WTO and the catch-all "Other": cited, but not mandating bodies.
  const notBodies = bodies.filter((b) => b.documents > 0 && !isMandatingBody(b.short))
  const bodyCount = bodies.filter((b) => b.documents > 0 && isMandatingBody(b.short)).length
  const bigFourShare = Math.round(
    (BIG_FOUR_BODIES.reduce((sum, code) => sum + (counts[code] ?? 0), 0) /
      figures.documents) *
      100
  )
  const exampleReports = example
    ? reports.reports.filter((report) =>
        report.mandates.some((m) => m.symbol === example.symbol)
      )
    : []
  const latestReports = reports.reports.slice(0, 5)
  const thisYear = new Date().getUTCFullYear()
  // Subject areas, largest first; "Geographical descriptors" is a facet of
  // the thesaurus (places), not a subject, so it is left out.
  const subjects = domains
    .filter((d) => !/geograph/i.test(SUBJECT_DOMAIN_LABELS[d.code] ?? ''))
    .sort((a, b) => b.documents - a.documents)
  const maxDomain = Math.max(...subjects.map((d) => d.documents))
  const areas = programmes.areas.filter((area) => area.offices.length > 0)
  const offices = new Set(
    programmes.areas.flatMap((area) => area.offices.map((o) => o.code))
  )

  return (
    <div className={`${styles.container} pb-24`}>
      {/* ---------------- Hero: the search ---------------- */}
      <section aria-labelledby="page-title" className={styles.hero}>
        <div>
          <Eyebrow {...src('agent', 'QuestionsView hero')}>
            UN Mandate Registry
          </Eyebrow>
          <DisplayTitle
            as="h1"
            id="page-title"
            size="hero"
            lead="Every mandate,"
            className="mt-4"
            {...src('agent', 'QuestionsView hero')}
          >
            {' '}
            one search
          </DisplayTitle>
          <div className="mt-8">
            <MandateAutocomplete
              examples={[
                { query: 'A/RES/79/1', label: 'A/RES/79/1' },
                { query: 'climate', label: 'climate' },
                { query: 'Haiti', label: 'Haiti' },
                { query: 'DESA', label: 'DESA' },
                { query: 'pattern of conferences', label: 'pattern of conferences' },
              ]}
            />
          </div>
          <p
            className={styles.heroFacts}
            {...src(
              'data',
              'public.unified_documents (registry membership); ppb2026.organs; linked SG reports',
              'Counts computed at request time, cached one hour'
            )}
          >
            <span>
              <b>{n(figures.documents)}</b> documents
            </span>
            <span title="Mandating bodies only: not the Charter, UNCLOS, the WTO or the group “Other UN bodies”">
              from <b>{bodyCount}</b> bodies
            </span>
            <span>
              <b>
                {figures.firstYear}–{figures.lastYear}
              </b>
            </span>
            <span>
              <b>{n(reports.reports.length)}</b> linked reports
            </span>
          </p>
          <nav aria-label="Questions on this page" className={styles.questionNav}>
            {QUESTIONS.map((question) => (
              <a key={question.id} href={`#${question.id}`}>
                <small>{question.number}</small>
                <span {...src('agent', 'QuestionsView question labels (owner wording)')}>
                  {question.label}
                </span>
              </a>
            ))}
            <a href="#compare">
              <small>⇄</small>
              <span {...src('agent', 'QuestionsView')}>Compare two versions</span>
            </a>
          </nav>
        </div>

        {example && (
          <figure aria-labelledby="example-caption">
            <p
              id="example-caption"
              className="mb-3 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase"
              {...src('agent', 'QuestionsView example document')}
            >
              One mandate, five answers
            </p>
            <article className={styles.sheet}>
              <div className={styles.sheetHead}>
                <b {...src('data', 'public.unified_documents.ppb_full_document_symbol')}>
                  {example.symbol}
                </b>
                <span {...src('data', 'public.unified_documents.ppb_body, ppb_year')}>
                  {bodyName(example.body, names)} · {example.year}
                </span>
              </div>
              <h2
                className={styles.sheetTitle}
                {...titleSrc(example.title, 'public.unified_documents.display_title', example.symbol)}
              >
                <Link href={mandatePath(example.symbol)} className="hover:underline">
                  {plainTitle(example.title, example.symbol)}
                </Link>
              </h2>
              {example.paragraph && (
                <blockquote
                  className={styles.quote}
                  {...src(
                    'quote',
                    `${example.symbol}, operative paragraph ${example.paragraph.prefix ?? ''} (digitallibrary.document_paragraphs)`,
                    'First operative paragraph that asks the Secretary-General to act (not only to report); shortened after 240 characters'
                  )}
                >
                  {example.paragraph.prefix && (
                    <span className={styles.quotePrefix}>
                      {example.paragraph.prefix}
                    </span>
                  )}
                  <QuoteWithMark
                    text={example.paragraph.text}
                    mark={example.paragraph.text.match(/^\S+ the Secretary-General/)?.[0] ?? 'the Secretary-General'}
                  />
                </blockquote>
              )}
              <ol className={styles.notes}>
                <li>
                  {example.paragraph ? (
                    <Link href={`${mandatePath(example.symbol)}#op-${(example.paragraph.prefix ?? '').replace(/\D/g, '')}`}>
                      <span className={styles.noteNumber}>1</span>
                      <span className={styles.noteQuestion}>What</span>
                      <span {...src('quote', `${example.symbol}, operative paragraph ${example.paragraph.prefix ?? ''}`, 'Opening words of the paragraph quoted above')}>
                        Paragraph {(example.paragraph.prefix ?? '').replace(/\.$/, '')}: {whatLine(example.paragraph.text)}
                      </span>
                    </Link>
                  ) : (
                    <span className={styles.noteStatic}>
                      <span className={styles.noteNumber}>1</span>
                      <span className={styles.noteQuestion}>What</span>
                      <span>No paragraph for the Secretariat found</span>
                    </span>
                  )}
                </li>
                <li>
                  <Link href={bodyHref(example.body)}>
                    <span className={styles.noteNumber}>2</span>
                    <span className={styles.noteQuestion}>Who asks</span>
                    <span {...src('data', 'public.unified_documents.ppb_body')}>
                      The {bodyName(example.body, names)}
                    </span>
                  </Link>
                </li>
                <li>
                  <span className={styles.noteStatic}>
                    <span className={styles.noteNumber}>3</span>
                    <span className={styles.noteQuestion}>Who implements</span>
                    <span {...src('data', 'ppb2026.source_document_citations (default budget version)')}>
                      {example.offices.length} offices cite it in the budget for {year}:{' '}
                      {example.offices.slice(0, 4).map((office, i) => (
                        <span key={office.code}>
                          {i > 0 && ', '}
                          <Link
                            href={`/programme?${new URLSearchParams({ entity: office.code })}`}
                            className="underline underline-offset-2"
                            title={office.name ?? undefined}
                          >
                            {office.code}
                          </Link>
                        </span>
                      ))}
                      {example.offices.length > 4 && (
                        <>
                          {' '}
                          <Link href={`${mandatePath(example.symbol)}#implements`} className="underline underline-offset-2">
                            and {example.offices.length - 4} more
                          </Link>
                        </>
                      )}
                    </span>
                  </span>
                </li>
                <li>
                  {exampleReports[0] ? (
                    <a href={officialDocument(exampleReports[0].symbol)} target="_blank" rel="noopener noreferrer">
                      <span className={styles.noteNumber}>4</span>
                      <span className={styles.noteQuestion}>How</span>
                      <span
                        {...src(
                          'data',
                          'mandates.sg_report_to_mandate_links + sg_report_page_one_links'
                        )}
                      >
                        Report {exampleReports[0].symbol},{' '}
                        {formatDate(exampleReports[0].date)}{' '}
                        <ExternalLink aria-label="(opens the UN document site)" className="inline size-3.5 align-[-2px]" />
                      </span>
                    </a>
                  ) : (
                    <span className={styles.noteStatic}>
                      <span className={styles.noteNumber}>4</span>
                      <span className={styles.noteQuestion}>How</span>
                      <span>No linked report yet</span>
                    </span>
                  )}
                </li>
                {examplePrevious && (
                  <li>
                    <Link href={compareHref(examplePrevious, example.symbol)}>
                      <span className={styles.noteNumber}>⇄</span>
                      <span className={styles.noteQuestion}>What changed</span>
                      <span
                        {...src('data', 'digitallibrary.resolution_series (previous in series)')}
                      >
                        Compare with the previous {examplePrevious}
                      </span>
                    </Link>
                  </li>
                )}
              </ol>
            </article>
          </figure>
        )}
      </section>

      {/* ---------------- Compare two versions ---------------- */}
      <section
        id="compare"
        aria-labelledby="compare-title"
        className={`${styles.section} ${styles.compare} mt-16 sm:mt-24`}
      >
        <h2 id="compare-title" {...src('agent', 'QuestionsView compare band')}>
          Compare two versions <span>of a resolution</span>
        </h2>
        <p className={styles.compareLead} {...src('agent', 'QuestionsView compare band')}>
          Most mandates come back every year or two with new words. See at a
          glance what changed, what stayed and what moved, paragraph by
          paragraph.
        </p>
        <ul className={styles.pairs}>
          {pairs.map((pair) => (
            <li key={pair.newer.symbol}>
              <Link
                href={compareHref(pair.older.symbol, pair.newer.symbol)}
                className={styles.pair}
              >
                <span className={styles.pairBody} {...src('data', 'public.unified_documents.ppb_body')}>
                  {bodyName(pair.newer.body, names)}
                </span>
                <span
                  className={styles.pairTitle}
                  {...titleSrc(pair.newer.title, 'public.unified_documents.display_title', pair.newer.symbol)}
                >
                  {plainTitle(pair.newer.title, pair.newer.symbol)}
                </span>
                <span
                  className={styles.pairDocs}
                  {...src(
                    'data',
                    'digitallibrary.resolution_series (previous in series); digitallibrary.document_paragraphs (count)',
                    'Pairs chosen by the agent; the older document is read from the data'
                  )}
                >
                  <span className={styles.pairDoc}>
                    <b>{pair.older.symbol}</b>
                    <span>
                      {pair.older.year} · {pair.older.paragraphs} paragraphs
                    </span>
                  </span>
                  <ArrowRight aria-hidden className={`${styles.pairArrow} size-4`} />
                  <span className={styles.pairDoc}>
                    <b>{pair.newer.symbol}</b>
                    <span>
                      {pair.newer.year} · {pair.newer.paragraphs} paragraphs
                    </span>
                  </span>
                </span>
                <span className={styles.pairCta}>See what changed →</span>
              </Link>
            </li>
          ))}
        </ul>
        <form action="/compare" method="get" className={styles.compareForm}>
          <p {...src('agent', 'QuestionsView compare band')}>Or compare any two:</p>
          <label>
            Older document
            <input name="a" placeholder="A/RES/78/153" required autoComplete="off" />
          </label>
          <label>
            Newer document
            <input name="b" placeholder="A/RES/79/206" required autoComplete="off" />
          </label>
          <button type="submit">Compare</button>
        </form>
      </section>

      {/* ---------------- 1. What ---------------- */}
      <section
        id="what"
        aria-labelledby="what-title"
        className={`${styles.section} ${styles.question} mt-20 sm:mt-28`}
      >
        <header className={styles.questionHead}>
          <span className={styles.questionNumber} aria-hidden>
            1
          </span>
          <SectionTitle id="what-title" {...src('agent', 'owner wording')}>
            What is the UN asked to do?
          </SectionTitle>
          <p className="mt-4 text-base leading-relaxed" {...src('agent', 'QuestionsView')}>
            A <strong>mandate</strong> is a decision of a UN body that asks the
            UN to act: hold a meeting, write a report, run a mission, help
            countries. This registry collects them, with their text where the
            library has it.
          </p>
          <dl className={styles.figures}>
            <div {...src('data', 'public.unified_documents (registry membership)')}>
              <dt>documents in the registry</dt>
              <dd>{n(figures.documents)}</dd>
            </div>
            <div {...src('data', 'public.unified_documents.ppb_year')}>
              <dt>adopted in {figures.lastCompleteYear}</dt>
              <dd>{n(figures.lastCompleteYearDocuments)}</dd>
            </div>
            <div
              {...src(
                'data',
                'ppb2026.source_document_citations (default budget version)'
              )}
            >
              <dt>cited in the budget documents for {year}</dt>
              <dd>{n(figures.cited)}</dd>
            </div>
          </dl>
        </header>
        <div className="grid gap-12">
          <div>
            <h3 className={styles.blockTitle} {...src('agent', 'QuestionsView')}>
              Newest
            </h3>
            <p className={styles.blockNote} {...src('agent', 'QuestionsView')}>
              From the four main bodies, by date of publication in the UN
              Digital Library.
            </p>
            <ul className={styles.docList}>
              {newest.map((document) => (
                <li key={document.symbol}>
                  <Link
                    href={mandatePath(document.symbol)}
                    className={styles.docTitle}
                    {...titleSrc(document.title, 'public.unified_documents.display_title', document.symbol)}
                  >
                    {plainTitle(document.title, document.symbol)}
                  </Link>
                  <p
                    className={styles.docMeta}
                    {...src(
                      'data',
                      'unified_documents.ppb_body; digitallibrary.documents.date_publication'
                    )}
                  >
                    <span className={styles.symbol}>{document.symbol}</span> ·{' '}
                    {bodyName(document.body, names)} · {formatDate(document.date)}
                  </p>
                </li>
              ))}
            </ul>
            <Link href="/secretariat?view=current" className={styles.more}>
              All {n(figures.documents)} documents <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <div>
            <h3 className={styles.blockTitle} {...src('agent', 'QuestionsView')}>
              By subject
            </h3>
            <p className={styles.blockNote} {...src('agent', 'QuestionsView')}>
              Subject areas of the UN library thesaurus, largest first. A
              document with subjects in several areas counts in each. Places
              (the thesaurus facet “Geographical descriptors”) are not a
              subject and are left out.
            </p>
            <ul className={styles.bars}>
              {subjects.map((domain) => (
                <li key={domain.code}>
                  <Link
                    href={`/secretariat?${new URLSearchParams({ view: 'current', subject_domain: domain.code })}`}
                    {...src(
                      'data',
                      'unified_documents.subjects -> ppb2026.subject_thesaurus.domain_code',
                      'Label from SUBJECT_DOMAIN_LABELS (repo)'
                    )}
                  >
                    <span>{SUBJECT_DOMAIN_LABELS[domain.code] ?? domain.code}</span>
                    <span className={styles.bar} aria-hidden>
                      <span style={{ width: `${(domain.documents / maxDomain) * 100}%` }} />
                    </span>
                    <span className={styles.barValue}>{n(domain.documents)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------- 2. Who asks ---------------- */}
      <section
        id="who-asks"
        aria-labelledby="who-asks-title"
        className={`${styles.section} ${styles.question} mt-20 sm:mt-28`}
      >
        <header className={styles.questionHead}>
          <span className={styles.questionNumber} aria-hidden>
            2
          </span>
          <SectionTitle id="who-asks-title" {...src('agent', 'owner wording')}>
            Who asks?
          </SectionTitle>
          <p className="mt-4 text-base leading-relaxed" {...src('agent', 'QuestionsView', `Share computed from counts: ${bigFourShare}%`)}>
            Four bodies adopt {bigFourShare} per cent of the documents: the
            General Assembly, the Security Council, the Economic and Social
            Council and the Human Rights Council. Open one to see its agenda
            and the mandates under each item.
          </p>
        </header>
        <div>
          <ChamberCards codes={CHAMBER_ORDER} counts={counts} />
          <h3 className={`${styles.blockTitle} mt-12`} {...src('agent', 'QuestionsView')}>
            Other bodies and commissions
          </h3>
          <ul className={styles.otherBodies}>
            {otherBodies.map((body) => (
              <li key={body.short}>
                <Link href={bodyHref(body.short)} {...src('data', 'ppb2026.organs.long')}>
                  {bodyName(body.short, names)}
                </Link>
                <span {...src('data', 'public.unified_documents, count by ppb_body')}>
                  {n(body.documents)}
                </span>
              </li>
            ))}
          </ul>
          {notBodies.length > 0 && (
            <>
              <h3 className={`${styles.blockTitle} mt-10`} {...src('agent', 'QuestionsView')}>
                Also cited, but not bodies
              </h3>
              <ul className={styles.otherBodies}>
                {notBodies.map((body) => (
                  <li key={body.short}>
                    <Link href={bodyHref(body.short)} {...src('data', 'ppb2026.organs.long', 'Listed apart: not a mandating body (components/redesign/bodies.ts)')}>
                      {bodyName(body.short, names)}
                      {instrumentNote(body.short) && <span> ({instrumentNote(body.short)})</span>}
                    </Link>
                    <span {...src('data', 'public.unified_documents, count by ppb_body')}>{n(body.documents)}</span>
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
        className={`${styles.section} ${styles.question} mt-20 sm:mt-28`}
      >
        <header className={styles.questionHead}>
          <span className={styles.questionNumber} aria-hidden>
            3
          </span>
          <SectionTitle id="who-implements-title" {...src('agent', 'owner wording')}>
            Who implements?
          </SectionTitle>
          <p className="mt-4 text-base leading-relaxed" {...src('agent', 'QuestionsView')}>
            The offices of the Secretariat name the mandates behind their work
            in the proposed programme budget. Here they are by priority area;
            open an office to see its subprogrammes.
          </p>
          <dl className={styles.figures}>
            <div {...src('data', 'ppb2026.source_document_citations (default budget version)', `Of the ${figures.cited} registry documents cited in the budget for ${year}, ${totals.byOffices} are cited by a named office; the others are cited without an office`)}>
              <dt>
                of the {n(figures.cited)} documents cited in the budget for {year} are
                cited by a named office
              </dt>
              <dd>{n(totals.byOffices)}</dd>
            </div>
            <div {...src('data', 'getSecretariatProgrammes (budget structure + citations)')}>
              <dt>offices, departments and missions</dt>
              <dd>{n(offices.size)}</dd>
            </div>
          </dl>
        </header>
        <div>
          <div className={styles.areas}>
            {areas.map((area) => {
              const areaOffices = new Set(area.offices.map((o) => o.code))
              return (
                <details
                  key={area.name ?? 'other'}
                  className={styles.area}
                  style={areaStyle(area.name) as CSSProperties}
                >
                  <summary>
                    <span className={styles.areaDot} aria-hidden />
                    <span
                      className={styles.areaName}
                      {...src('repo', 'components/look/priority-areas.json')}
                    >
                      {areaShortName(area.name)}
                    </span>
                    <span
                      className={styles.areaMeta}
                      {...src('data', 'getSecretariatProgrammes')}
                    >
                      {areaOffices.size} {areaOffices.size === 1 ? 'office' : 'offices'}
                    </span>
                    <ChevronRight aria-hidden className={styles.chevron} />
                  </summary>
                  <div className={styles.areaBody}>
                    <OfficeRows
                      offices={area.offices.filter((o) => o.stream === 'ppb')}
                      names={names}
                      budgetYear={year}
                    />
                    {area.offices.some((o) => o.stream === 'pko') && (
                      <>
                        <h4 className="mt-6 text-sm font-semibold" {...src('repo', 'ByAreaView')}>
                          Peacekeeping missions and support offices
                        </h4>
                        <OfficeRows
                          offices={area.offices.filter((o) => o.stream === 'pko')}
                          names={names}
                          budgetYear={year}
                        />
                      </>
                    )}
                  </div>
                </details>
              )
            })}
          </div>
          <Link href="/secretariat?view=by-area" className={styles.more}>
            All offices by priority area, with photos and figures{' '}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </section>

      {/* ---------------- 4. How ---------------- */}
      <section
        id="how"
        aria-labelledby="how-title"
        className={`${styles.section} ${styles.question} mt-20 sm:mt-28`}
      >
        <header className={styles.questionHead}>
          <span className={styles.questionNumber} aria-hidden>
            4
          </span>
          <SectionTitle id="how-title" {...src('agent', 'owner wording')}>
            How is it implemented?
          </SectionTitle>
          <p className="mt-4 text-base leading-relaxed" {...src('agent', 'QuestionsView')}>
            Many mandates ask the Secretary-General to report back. The reports
            say what was done. Each report below is linked to the resolution
            that asked for it.
          </p>
          <dl className={styles.figures}>
            <div {...src('data', 'mandates.sg_report_to_mandate_links ∪ sg_report_page_one_links (accepted run)')}>
              <dt>reports of the Secretary-General linked to a mandate</dt>
              <dd>{n(reports.reports.length)}</dd>
            </div>
            <div {...src('data', 'same links, distinct registry symbols')}>
              <dt>mandates with at least one linked report</dt>
              <dd>{n(reports.mandateCount)}</dd>
            </div>
          </dl>
        </header>
        <div>
          <h3 className={styles.blockTitle} {...src('agent', 'QuestionsView')}>
            Latest linked reports
          </h3>
          <ul className={styles.docList}>
            {latestReports.map((report) => {
              const years = reports.seriesYears.get(report.seriesKey) ?? []
              return (
                <li key={report.recid}>
                  <a
                    href={officialDocument(report.symbol)}
                    className={styles.docTitle}
                    {...src('data', 'digitallibrary.documents.title', `Data transformation: subject first (src/lib/report-title.ts). Raw: ${report.title}`)}
                  >
                    {reportTitle(report.title).title}
                  </a>
                  <p className={styles.docMeta}>
                    <span className={styles.symbol} {...src('data', 'digitallibrary.documents.document_symbol')}>
                      {report.symbol}
                    </span>{' '}
                    · {formatDate(report.date)} · asked for by{' '}
                    {report.mandates.slice(0, 2).map((mandate, i) => (
                      <span key={mandate.symbol}>
                        {i > 0 && ', '}
                        <Link href={mandatePath(mandate.symbol)} className="underline underline-offset-2">
                          {mandate.symbol}
                        </Link>
                      </span>
                    ))}
                    {report.mandates.length > 2 && ` and ${report.mandates.length - 2} more`}
                  </p>
                  <p className={`${styles.docMeta} flex items-center gap-2`}>
                    <ReportStrip years={years} year={report.year} from={thisYear - 11} to={thisYear} />
                    <span {...src('data', 'calculated series (lib/report-series.ts)')}>
                      {years.length > 1
                        ? `${years.length} years with a report of this series on this site`
                        : 'the only report of this series on this site'}
                    </span>
                  </p>
                </li>
              )
            })}
          </ul>
          <p className={`${styles.note} mt-6`} {...src('agent', 'QuestionsView coverage note')}>
            <strong>Not complete.</strong> Links come from the library catalogue
            notes and from the first page of the reports. Reports issued after
            the last run, and reports that do not name a resolution, are not
            linked yet. The Reports page gives the details.
          </p>
          <Link href="/reports" className={styles.more}>
            All {n(reports.reports.length)} linked reports, by body, office and
            year <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}

/** "Urges the Secretary-General, by 2027, … to ensure the allocation of
 * adequate resources …" → "the Secretary-General to ensure the allocation
 * of adequate resources to …" (short, for the example card). */
function whatLine(text: string) {
  const to = text.match(/\bto ([a-z][^,;]{10,90})/)
  const body = to ? `the Secretary-General to ${to[1]}` : text.slice(0, 80)
  return body.length >= 80 ? `${body.replace(/\s+\S*$/, '')} …` : body
}

/** The paragraph text, shortened, with one phrase highlighted. */
function QuoteWithMark({ text, mark }: { text: string; mark: string }) {
  const short = text.length > 240 ? `${text.slice(0, 240).replace(/\s+\S*$/, '')} …` : text
  const at = short.indexOf(mark)
  if (at < 0) return <>{short}</>
  return (
    <>
      {short.slice(0, at)}
      <mark>{mark}</mark>
      {short.slice(at + mark.length)}
    </>
  )
}
