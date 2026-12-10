import Link from 'next/link'

import { getLinkedReports } from '@/lib/data/linked-reports'
import { getAllOrgans } from '@/lib/data/organs'
import { getExampleDocument } from '@/lib/data/questions-home'
import { plainTitle } from '@/lib/plain-title'
import { mandatePath } from '@/lib/seo'
import { bodyName, bodyNames } from '@/components/redesign/bodies'

/** Hand-picked documents that answer every question of the side panel: one
 * of each of the four main bodies. */
export const EXAMPLE_SYMBOLS = [
  'A/RES/80/137',
  'S/RES/2743 (2024)',
  'A/HRC/RES/59/15',
  'A/RES/80/138',
] as const

const officialDocument = (symbol: string) =>
  `https://docs.un.org/en/${symbol.replace(/\s+/g, '')}`

/** The paragraph text, shortened, with the request to the Secretary-General
 * marked. */
function Quote({ text }: { text: string }) {
  const short =
    text.length > 220 ? `${text.slice(0, 220).replace(/\s+\S*$/, '')} …` : text
  const mark = short.match(/^\S+(?: \S+){0,3}? the Secretary-General/)?.[0]
  if (!mark) return <>{short}</>
  return (
    <>
      <mark className="bg-un-blue-surface px-0.5 text-foreground">{mark}</mark>
      {short.slice(mark.length)}
    </>
  )
}

/**
 * A preview of the side panel: one real document, with the panel's own
 * questions and a one-line answer to each. Every link opens the real panel.
 * "Show another example" walks through EXAMPLE_SYMBOLS with `?example=`.
 */
export async function ExampleDocument({
  index,
  query,
}: {
  index: number
  /** The page's other query params, kept when the example changes. */
  query: URLSearchParams
}) {
  const symbol = EXAMPLE_SYMBOLS[index % EXAMPLE_SYMBOLS.length]
  const [example, organs, reports] = await Promise.all([
    getExampleDocument(symbol),
    getAllOrgans(),
    getLinkedReports(),
  ])
  if (!example)
    throw new Error(`Example document ${symbol} is not in the registry`)
  const names = bodyNames(organs)
  const report = reports.reports.find((r) =>
    r.mandates.some((m) => m.symbol === example.symbol)
  )
  const href = mandatePath(example.symbol)
  const next = new URLSearchParams(query)
  next.set('example', String((index + 1) % EXAMPLE_SYMBOLS.length))

  const rows: { question: string; answer: React.ReactNode }[] = [
    {
      question: 'Who adopted this document and its mandates?',
      answer: `The ${bodyName(example.body, names)}, in ${example.year}.`,
    },
    {
      question: 'Who cites this mandate in the budget?',
      answer: example.offices.length ? (
        <>
          {example.offices.length}{' '}
          {example.offices.length === 1 ? 'entity' : 'entities'}:{' '}
          {example.offices.slice(0, 5).map((office, i) => (
            <span key={office.code}>
              {i > 0 && ', '}
              <Link
                href={`/secretariat?${new URLSearchParams({ entity: office.code, example: String(index) })}#mandates`}
                title={office.name ?? undefined}
                className="text-un-blue-text hover:underline"
              >
                {office.code}
              </Link>
            </span>
          ))}
          {example.offices.length > 5 &&
            ` and ${example.offices.length - 5} more`}
          .
        </>
      ) : (
        'No entity cites it in the current budget.'
      ),
    },
    {
      question: 'Which reports were submitted under this mandate?',
      answer: report ? (
        <>
          <a
            href={officialDocument(report.symbol)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-un-blue-text hover:underline"
          >
            {report.symbol}
          </a>
          {report.year ? `, ${report.year}` : ''}.
        </>
      ) : (
        'None linked yet.'
      ),
    },
  ]

  return (
    <figure aria-labelledby="example-caption" className="min-w-0">
      <figcaption
        id="example-caption"
        className="mb-3 text-sm text-muted-foreground"
      >
        <span className="font-semibold text-foreground">
          Example: {example.symbol}
        </span>{' '}
        — what you see when you open a document
      </figcaption>
      <article className="rounded-lg border bg-card p-5 shadow-sm">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{example.symbol}</span>{' '}
          · {bodyName(example.body, names)} · {example.year}
        </p>
        <h3 className="mt-1 text-lg leading-snug font-semibold">
          <Link href={href} className="hover:underline">
            {plainTitle(example.title, example.symbol)}
          </Link>
        </h3>
        <dl className="mt-4 divide-y border-t">
          {rows.map((row) => (
            <div key={row.question} className="py-2.5">
              <dt className="text-sm font-semibold">{row.question}</dt>
              <dd className="mt-0.5 text-sm text-muted-foreground">
                {row.answer}
              </dd>
            </div>
          ))}
          {example.paragraph && (
            <div className="py-2.5">
              <dt className="text-sm font-semibold">
                What’s in this document?
              </dt>
              <dd className="mt-1 text-sm leading-relaxed">
                <span className="font-medium">
                  {example.paragraph.prefix ?? ''}
                </span>{' '}
                <Quote text={example.paragraph.text} />
              </dd>
            </div>
          )}
        </dl>
        <p className="mt-3 border-t pt-3 text-sm text-muted-foreground">
          The document also shows its other versions and its subjects.
        </p>
        <Link
          href={href}
          className="mt-2 inline-block text-sm font-medium text-un-blue-text hover:underline"
        >
          Open this document →
        </Link>
      </article>
      <p className="mt-3 text-sm">
        <Link
          href={`/secretariat?${next}`}
          scroll={false}
          className="text-un-blue-text hover:underline"
        >
          Show another example
        </Link>
      </p>
    </figure>
  )
}
