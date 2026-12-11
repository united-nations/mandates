import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, FileText } from 'lucide-react'
import { ActionPill, Eyebrow, LookScope, SectionTitle } from '@/components/look'
import { Src } from '@/components/look/SourceOverlay'
import { srcAttrs } from '@/components/compare/src-attrs'
import { CLASS_META, CLASS_ORDER, compareHref, denominatorNote, headline } from '@/components/compare/classes'
import type { ReaderData } from '@/lib/diff/reader'
import { mandatePath } from '@/lib/seo'
import type { AnchoredParagraph } from '#lib/diff/from-dl'
import { CopyLink } from './CopyLink'
import { ParagraphText } from './ParagraphText'
import { ReaderMap, type MapItem } from './ReaderMap'
import { parseVote, type Vote } from './vote'
import type { ReaderAnswers } from './answers'
import { plainTitle, titleSrc } from '@/lib/plain-title'
import styles from './reader.module.css'

const UNDL_RECORD = (recid: number) => `https://digitallibrary.un.org/record/${recid}`

/** Operative paragraphs that ask for a report: lead verb "request" and a
 * reporting phrase. A text rule, not a reading of intent. */
export function requestsReport(p: AnchoredParagraph) {
  return (
    p.kind === 'operative' &&
    /request/i.test(p.leadVerb ?? p.text.split(' ').slice(0, 2).join(' ')) &&
    /\b(submit|present|report to|report on|a report|reports|reporting)\b/i.test(p.text)
  )
}

function partOf(p: AnchoredParagraph): MapItem['part'] {
  if (p.group) return 'annex'
  if (p.kind === 'preambular') return 'pre'
  if (p.kind === 'operative') return 'op'
  return 'other'
}

const PART_TITLE = { pre: 'Preamble', op: 'Operative part', annex: 'Annex', other: '' } as const

function VoteFact({ vote, raw }: { vote: Vote; raw: string }) {
  const meeting = vote.meeting ? `, ${vote.meeting}` : ''
  const common = srcAttrs('data', 'digitallibrary.documents.vote_summary', raw)
  if (vote.kind === 'recorded') {
    const total = vote.yes + vote.no + vote.abstain || 1
    return (
      <span className={styles.vote} {...common}>
        <span className={styles.voteBar} aria-hidden>
          <span style={{ width: `${(vote.yes / total) * 100}%` }} />
          <span style={{ width: `${(vote.no / total) * 100}%` }} />
          <span style={{ width: `${(vote.abstain / total) * 100}%` }} />
        </span>
        <span>
          Recorded vote: <b>{vote.yes}</b> in favour, <b>{vote.no}</b> against, <b>{vote.abstain}</b> abstentions{meeting}
        </span>
      </span>
    )
  }
  const text =
    vote.kind === 'without' ? 'Adopted without a vote' : vote.kind === 'unanimous' ? 'Adopted unanimously' : 'Adopted'
  return (
    <span {...common}>
      {text}
      {meeting}
    </span>
  )
}

export function ReaderView({
  data,
  bodyLabel,
  kindLabel,
  pdfUrl,
  details,
  answers,
}: {
  data: ReaderData
  /** "Human Rights Council" */
  bodyLabel: string | null
  /** "Resolution" */
  kindLabel: string | null
  pdfUrl: string
  /** The registry sections below the text: versions, budget citations,
   * reports and subjects. */
  details: ReactNode
  /** Who asks, who implements, the latest report (from the registry). */
  answers: ReaderAnswers
}) {
  const { doc, compare, cited, reports } = data
  const vote = parseVote(doc.vote)
  // The title row repeats the page title; the rest is the text.
  const paragraphs = doc.paragraphs.filter((p) => p.type !== 'title')

  const parts: { key: string; title: string; first: string; count: number }[] = []
  for (const p of paragraphs) {
    const part = partOf(p)
    if (part === 'other') continue
    const title = p.group ?? PART_TITLE[part]
    const last = parts.at(-1)
    if (last?.title === title) last.count++
    else parts.push({ key: `${part}-${p.id}`, title, first: p.id, count: 1 })
  }

  const items: MapItem[] = paragraphs
    .filter((p) => p.type === 'paragraph')
    .map((p) => ({
      id: p.id,
      label: p.label,
      part: partOf(p),
      cls: compare?.classes[p.id] ?? null,
      report: requestsReport(p),
    }))

  const sectionIds = new Set(parts.map((part) => part.first))
  const reportCount = paragraphs.filter(requestsReport).length

  return (
    <LookScope className={styles.page}>
      <header className={styles.head}>
        <Eyebrow>
          <Src kind="data" from="public.unified_documents.ppb_body / ppb_type">
            {[bodyLabel, kindLabel].filter(Boolean).join(' · ')}
          </Src>
        </Eyebrow>
        <SectionTitle as="h1" {...titleSrc(doc.title, 'digitallibrary.documents.display_title', doc.symbol)}>
          {plainTitle(doc.title, doc.symbol)}
        </SectionTitle>
        <div className={styles.facts}>
          <span className={styles.symbol} {...srcAttrs('data', 'digitallibrary.documents.document_symbol')}>
            {doc.symbol}
          </span>
          {doc.adopted ? (
            <Src kind="quote" from={`${doc.symbol}, masthead`} note={doc.adoptedSource ?? undefined}>
              Adopted on <b>{doc.adopted}</b>
            </Src>
          ) : doc.published ? (
            <Src kind="data" from="digitallibrary.documents.date_publication" note="Publication date; the adoption date is not printed in the parsed text">
              Published on <b>{doc.published}</b>
            </Src>
          ) : null}
          {vote && doc.vote && <VoteFact vote={vote} raw={doc.vote} />}
        </div>
        <div className={styles.actions}>
          <ActionPill href={pdfUrl} target="_blank" rel="noopener noreferrer" {...srcAttrs('agent', 'ReaderView')}>
            <FileText aria-hidden /> Official PDF
          </ActionPill>
          {compare && (
            <ActionPill href={compareHref(compare.previous, doc.symbol)} {...srcAttrs('agent', 'ReaderView')}>
              Compare with the previous version <ArrowRight aria-hidden />
            </ActionPill>
          )}
        </div>
      </header>

      <section id="implements" className={styles.answers} aria-label="Who asks, who implements, how">
        <div>
          <h2 {...srcAttrs('agent', 'ReaderView answers')}>Who asks</h2>
          {answers.body ? (
            <p>
              <Link href={answers.body.href} {...srcAttrs('data', 'public.unified_documents.ppb_body')}>
                {answers.body.label}
              </Link>
            </p>
          ) : (
            <p className={styles.none}>No body recorded</p>
          )}
          {answers.agenda.slice(0, 2).map((item) => (
            <p key={item.label} className={styles.answerSub} {...srcAttrs('data', 'digitallibrary.documents.agenda_items (doc, item, desc)')}>
              {item.href ? <Link href={item.href}>{item.label}</Link> : item.label}
            </p>
          ))}
        </div>
        <div>
          <h2 {...srcAttrs('agent', 'ReaderView answers')}>Who implements</h2>
          {answers.offices.length ? (
            <p className={styles.officeChips} {...srcAttrs('data', 'ppb2026.source_document_citations (entities citing this document)')}>
              {answers.offices.map((office) => (
                <Link key={office.code} href={office.href} className={styles.officeChip}>
                  {office.code}
                </Link>
              ))}
            </p>
          ) : (
            <p className={styles.none} {...srcAttrs('data', 'ppb2026.source_document_citations')}>
              No office cites it in the budget
            </p>
          )}
        </div>
        <div>
          <h2 {...srcAttrs('agent', 'ReaderView answers')}>How: latest report</h2>
          {answers.report ? (
            <p {...srcAttrs('data', answers.report.fromTitle ? 'src/lib/report-title.ts (derived from the report title)' : 'linked SG reports (catalogue notes ∪ page-one links)')}>
              <Link href={answers.report.href}>{answers.report.symbol}</Link>
              {answers.report.date ? <span className={styles.answerSub}> · {answers.report.date.slice(0, 10)}</span> : null}
              {answers.report.fromTitle && <span className={styles.answerSub}> (from the title)</span>}
            </p>
          ) : (
            <p className={styles.none}>No linked report</p>
          )}
        </div>
        <div>
          <h2 {...srcAttrs('agent', 'ReaderView answers')}>What changed</h2>
          {compare ? (
            <p>
              <Link href={compareHref(compare.previous, doc.symbol)}>Compare with {compare.previous}</Link>
            </p>
          ) : (
            <p className={styles.none}>No earlier version found</p>
          )}
        </div>
      </section>

      {compare ? (
        <section className={styles.compare} aria-label="Changes since the previous version">
          <div className={styles.compareText}>
            <span {...srcAttrs('agent', 'ReaderView compare entry')}>
              <strong>Changes since the previous version</strong>,{' '}
              <Link href={mandatePath(compare.previous)} className="text-[var(--link)] hover:underline">
                {compare.previous}
              </Link>
            </span>
            <span className={styles.compareBar} aria-hidden {...srcAttrs('data', 'src/lib/diff summary.counts')}>
              {CLASS_ORDER.map((cls) =>
                compare.summary.counts[cls] ? <span key={cls} data-cls={cls} style={{ flexGrow: compare.summary.counts[cls] }} /> : null
              )}
            </span>
            <span className={styles.compareNumbers} {...srcAttrs('data', 'src/lib/diff summary', `Same numbers as /compare. ${denominatorNote(compare.summary.counts) || 'Paragraphs of the newer version'}. Words kept = 2 × ${compare.summary.wordsKept} / (${compare.summary.wordsA} + ${compare.summary.wordsB})`)}>
              <b>{headline(compare.summary)}</b>
              {CLASS_ORDER.slice(1).map((cls) =>
                compare.summary.counts[cls] ? ` · ${CLASS_META[cls].count(compare.summary.counts[cls])}` : ''
              )}
            </span>
          </div>
          <ActionPill variant="primary" href={compareHref(compare.previous, doc.symbol)} {...srcAttrs('agent', 'ReaderView')}>
            See what changed <ArrowRight aria-hidden />
          </ActionPill>
        </section>
      ) : data.neighbours.reason === 'first' ? (
        <p className="mb-8 text-sm text-muted-foreground" {...srcAttrs('data', 'digitallibrary.resolution_series', 'comparison_unavailable_reason = first')}>
          This is the first version of this text in the Digital Library.
        </p>
      ) : null}

      <div className={styles.layout}>
        <nav className={styles.outline} aria-label="Outline of the document">
          <div className={styles.outlineParts}>
            {parts.map((part) => (
              <a key={part.key} href={`#part-${part.first}`} {...srcAttrs('data', 'digitallibrary.document_paragraphs (paragraph_type, annex_index)')}>
                {part.title}
                <span>{part.count}</span>
              </a>
            ))}
            {reportCount > 0 && (
              <a href={`#${paragraphs.find(requestsReport)!.id}`} {...srcAttrs('data', 'document_paragraphs.lead_verb + text rule', 'Rule in ReaderView.requestsReport')}>
                Requests a report
                <span>{reportCount}</span>
              </a>
            )}
          </div>
          {items.length > 1 && <ReaderMap items={items} previous={compare?.previous ?? null} />}
        </nav>

        <article className={styles.text}>
          {paragraphs.map((p) => {
            const heading = sectionIds.has(p.id) ? (
              <h2 key={`part-${p.id}`} id={`part-${p.id}`} className={styles.part} {...srcAttrs('data', 'digitallibrary.document_paragraphs (paragraph_type, annex_index)')}>
                {p.group ?? PART_TITLE[partOf(p)]}
              </h2>
            ) : null
            if (p.type === 'opening') {
              return [
                heading,
                <p key={p.id} id={p.id} className={styles.opening} {...srcAttrs('quote', `${doc.symbol}, opening`)}>
                  {p.text}
                </p>,
              ]
            }
            if (p.type === 'heading') {
              return [
                heading,
                <h3 key={p.id} id={p.id} className={styles.heading} {...srcAttrs('quote', `${doc.symbol}, heading`)}>
                  {p.text}
                </h3>,
              ]
            }
            const cls = compare?.classes[p.id]
            const was = compare?.was[p.id]
            const asks = requestsReport(p)
            const found = reports[p.id] ?? []
            const printed = p.number?.trim()
            return [
              heading,
              <div
                key={p.id}
                id={p.id}
                className={styles.para}
                data-kind={p.kind}
                data-level={p.level ?? 1}
                data-cls={cls && cls !== 'unchanged' ? cls : undefined}
              >
                <a href={`#${p.id}`} className={styles.num} data-pp={printed ? undefined : ''} title={`Link to ${p.label}`} {...srcAttrs(printed ? 'quote' : 'agent', printed ? `${doc.symbol} ${p.label}` : 'reader numbering', printed ? undefined : 'Preambular paragraphs are not numbered in the document; counted here for citing')}>
                  {printed || p.label.replace(/^PP /, 'pp ')}
                </a>
                <div>
                  <p className={styles.body} {...srcAttrs('quote', `${doc.symbol} ${p.label}`, 'Text from digitallibrary.document_paragraphs')}>
                    <ParagraphText text={p.text} own={doc.symbol} cited={cited} lead={p.leadVerb} leadClassName={styles.lead} />
                  </p>
                  {(asks || found.length > 0 || (cls && cls !== 'unchanged')) && (
                    <div className={styles.badges}>
                      {cls === 'added' && (
                        <span className={styles.badge} data-cls="added" {...srcAttrs('data', 'src/lib/diff', `New since ${compare!.previous}`)}>
                          New since {compare!.previous}
                        </span>
                      )}
                      {cls === 'reworded' && (
                        <Link href={`${compareHref(compare!.previous, doc.symbol, 'inline')}#b-${p.id}`} className={styles.badge} data-cls="reworded" {...srcAttrs('data', 'src/lib/diff', `Reworded since ${compare!.previous}`)}>
                          Reworded{was && was !== p.label ? ` (was ${was})` : ''}
                        </Link>
                      )}
                      {cls === 'split' && (
                        <Link href={`${compareHref(compare!.previous, doc.symbol, 'inline')}#b-${p.id}`} className={styles.badge} data-cls="split" {...srcAttrs('data', 'src/lib/diff (split)', `Most words come from ${was} of ${compare!.previous}, which became several paragraphs`)}>
                          Split from {was}
                        </Link>
                      )}
                      {cls === 'moved' && (
                        <span className={styles.badge} data-cls="moved" {...srcAttrs('data', 'src/lib/diff')}>
                          Moved from {was}
                        </span>
                      )}
                      {asks && (
                        <span className={styles.badge} data-kind="report" {...srcAttrs('data', 'document_paragraphs.lead_verb + text rule', 'Lead verb "request" and a reporting phrase (ReaderView.requestsReport)')}>
                          Requests a report
                        </span>
                      )}
                      {found.map((r) => (
                        <a
                          key={r.recid}
                          href={UNDL_RECORD(r.recid)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.badge}
                          data-kind="report"
                          title={r.title ?? undefined}
                          {...srcAttrs('data', 'mandates.sg_report_page_one_links (accepted run)', `The report's first page cites ${doc.symbol}, ${r.pinpoint}`)}
                        >
                          Report {r.symbols[0]}
                          {r.date ? ` (${r.date.slice(0, 4)})` : ''}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <CopyLink anchor={p.id} label={p.label} />
              </div>,
            ]
          })}

          {doc.notes.length > 0 && (
            <section className={styles.notes} aria-label="Notes">
              <h2 className={styles.part} {...srcAttrs('agent', 'ReaderView')}>Notes</h2>
              <ol>
                {doc.notes.map((note, k) => (
                  <li key={k} {...srcAttrs('quote', `${doc.symbol}, footnote ${k + 1}`)}>
                    <ParagraphText text={note} own={doc.symbol} cited={cited} />
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className={styles.details} aria-labelledby="reader-details">
            <h2 id="reader-details" className={styles.part}>
              In this registry
            </h2>
            {details}
          </section>
        </article>
      </div>
    </LookScope>
  )
}
