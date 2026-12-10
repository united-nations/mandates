import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import type { ExampleParagraph } from '@/lib/data/questions-home'
import type { LinkedReport } from '@/lib/data/linked-reports'
import { plainTitle, titleSrc } from '@/lib/plain-title'
import { mandatePath } from '@/lib/seo'
import { bodyHref } from '@/lib/suggest/links'
import { bodyName, type BodyNames } from './bodies'
import styles from './questions.module.css'
import { src } from './src-attrs'

const compareHref = (a: string, b: string) =>
  `/compare?${new URLSearchParams({ a, b })}`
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

/** One real document as a sheet of paper, with its answers to the
 * questions of the home: what, who asks, who implements, how, and what
 * changed. */
export function ExampleSheet({
  example,
  names,
  budgetYear,
  report,
  previous,
  officeHref,
  askerHref = bodyHref,
  numbered = true,
  titleAs: Title = 'h2',
}: {
  example: ExampleParagraph
  names: BodyNames
  budgetYear: number
  report: LinkedReport | null
  previous: string | null
  /** Where an office code of "Who implements" links to. */
  officeHref: (code: string) => string
  /** Where the body of "Who asks" links to (default: its body page). */
  askerHref?: (code: string) => string
  /** The heading level of the document title. */
  titleAs?: 'h2' | 'h3' | 'h4'
  /** Number the answers (off where the page numbers its own questions). */
  numbered?: boolean
}) {
  return (
    <article className={styles.sheet}>
      <div className={styles.sheetHead}>
        <b
          {...src('data', 'public.unified_documents.ppb_full_document_symbol')}
        >
          {example.symbol}
        </b>
        <span {...src('data', 'public.unified_documents.ppb_body, ppb_year')}>
          {bodyName(example.body, names)} · {example.year}
        </span>
      </div>
      <Title
        className={styles.sheetTitle}
        {...titleSrc(
          example.title,
          'public.unified_documents.display_title',
          example.symbol
        )}
      >
        <Link href={mandatePath(example.symbol)} className="hover:underline">
          {plainTitle(example.title, example.symbol)}
        </Link>
      </Title>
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
            mark={
              example.paragraph.text.match(/^\S+ the Secretary-General/)?.[0] ??
              'the Secretary-General'
            }
          />
        </blockquote>
      )}
      <ol className={styles.notes}>
        <li>
          {example.paragraph ? (
            <Link
              href={`${mandatePath(example.symbol)}#op-${(example.paragraph.prefix ?? '').replace(/\D/g, '')}`}
            >
              {numbered && <span className={styles.noteNumber}>1</span>}
              <span className={styles.noteQuestion}>What</span>
              <span
                {...src(
                  'quote',
                  `${example.symbol}, operative paragraph ${example.paragraph.prefix ?? ''}`,
                  'Opening words of the paragraph quoted above'
                )}
              >
                Paragraph {(example.paragraph.prefix ?? '').replace(/\.$/, '')}:{' '}
                {whatLine(example.paragraph.text)}
              </span>
            </Link>
          ) : (
            <span className={styles.noteStatic}>
              {numbered && <span className={styles.noteNumber}>1</span>}
              <span className={styles.noteQuestion}>What</span>
              <span>No paragraph for the Secretariat found</span>
            </span>
          )}
        </li>
        <li>
          <Link href={askerHref(example.body)}>
            {numbered && <span className={styles.noteNumber}>2</span>}
            <span className={styles.noteQuestion}>Who asks</span>
            <span {...src('data', 'public.unified_documents.ppb_body')}>
              The {bodyName(example.body, names)}
            </span>
          </Link>
        </li>
        <li>
          <span className={styles.noteStatic}>
            {numbered && <span className={styles.noteNumber}>3</span>}
            <span className={styles.noteQuestion}>Who implements</span>
            <span
              {...src(
                'data',
                'ppb2026.source_document_citations (default budget version)'
              )}
            >
              {example.offices.length} entities cite it in the budget for{' '}
              {budgetYear}:{' '}
              {example.offices.slice(0, 4).map((office, i) => (
                <span key={office.code}>
                  {i > 0 && ', '}
                  <Link
                    href={officeHref(office.code)}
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
                  <Link
                    href={`${mandatePath(example.symbol)}#implements`}
                    className="underline underline-offset-2"
                  >
                    and {example.offices.length - 4} more
                  </Link>
                </>
              )}
            </span>
          </span>
        </li>
        <li>
          {report ? (
            <a
              href={officialDocument(report.symbol)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {numbered && <span className={styles.noteNumber}>4</span>}
              <span className={styles.noteQuestion}>How</span>
              <span
                {...src(
                  'data',
                  'mandates.sg_report_to_mandate_links + sg_report_page_one_links'
                )}
              >
                Report {report.symbol}, {formatDate(report.date)}{' '}
                <ExternalLink
                  aria-label="(opens the UN document site)"
                  className="inline size-3.5 align-[-2px]"
                />
              </span>
            </a>
          ) : (
            <span className={styles.noteStatic}>
              {numbered && <span className={styles.noteNumber}>4</span>}
              <span className={styles.noteQuestion}>How</span>
              <span>No linked report yet</span>
            </span>
          )}
        </li>
        {previous && (
          <li>
            <Link href={compareHref(previous, example.symbol)}>
              {numbered && <span className={styles.noteNumber}>⇄</span>}
              <span className={styles.noteQuestion}>What changed</span>
              <span
                {...src(
                  'data',
                  'digitallibrary.resolution_series (previous in series)'
                )}
              >
                Compare with the previous {previous}
              </span>
            </Link>
          </li>
        )}
      </ol>
    </article>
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
  const short =
    text.length > 240 ? `${text.slice(0, 240).replace(/\s+\S*$/, '')} …` : text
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
