import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { LookScope, SectionTitle } from '@/components/look'
import { Src } from '@/components/look/SourceOverlay'
import { srcAttrs } from '@/components/compare/src-attrs'
import {
  CLASS_ORDER,
  compareHref,
  summaryLine,
} from '@/components/compare/classes'
import {
  CompareView,
  type CompareViewMode,
} from '@/components/compare/CompareView'
import familiar from '@/components/familiar/familiar.module.css'
import {
  SymbolPicker,
  type PickerSuggestion,
} from '@/components/compare/SymbolPicker'
import styles from '@/components/compare/compare.module.css'
import {
  compareDocuments,
  getNeighbours,
  loadDocument,
  type DocumentMeta,
  type SeriesNeighbours,
} from '@/lib/diff/source'
import { mandatePath } from '@/lib/seo'
import { voteText } from '@/components/reader/vote'
import { plainTitle, titleSrc } from '@/lib/plain-title'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const one = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || ''

const VIEWS: CompareViewMode[] = ['side', 'inline', 'changes']

/** Pairs on the start page: a Human Rights Council, a General Assembly and a
 * Security Council resolution with their previous versions. */
const EXAMPLES: [string, string][] = [
  ['A/HRC/RES/50/13', 'A/HRC/RES/59/7'],
  ['A/RES/77/29', 'A/RES/78/120'],
  ['S/RES/2723 (2024)', 'S/RES/2771 (2025)'],
]

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams
}): Promise<Metadata> {
  const sp = await searchParams
  const a = one(sp.a)
  const b = one(sp.b)
  return {
    title:
      a && b ? `Compare ${a} and ${b}` : 'Compare two versions of a resolution',
    description:
      'See what changed between two versions of a United Nations resolution or decision, paragraph by paragraph.',
    robots: a || b ? { index: false } : undefined,
  }
}

function adoption(doc: DocumentMeta) {
  return doc.adopted
    ? `Adopted ${doc.adopted}`
    : doc.published
      ? `Published ${doc.published}`
      : null
}

/** One line under each symbol: date, vote, Read. The title shows once, in
 * the H1; a different title of the older version goes in a tooltip. */
function DocMeta({
  doc,
  otherTitle,
}: {
  doc: DocumentMeta
  otherTitle?: string
}) {
  const when = adoption(doc)
  const vote = voteText(doc.vote)
  const title = plainTitle(doc.title, doc.symbol)
  return (
    <span
      className={styles.docLine}
      title={otherTitle && title !== otherTitle ? title : undefined}
    >
      {when && (
        <Src
          kind={doc.adopted ? 'quote' : 'data'}
          from={
            doc.adopted
              ? `${doc.symbol}, masthead`
              : 'digitallibrary.documents.date_publication'
          }
          note={doc.adoptedSource ?? undefined}
        >
          {when}
        </Src>
      )}
      {vote && (
        <>
          {when && ' · '}
          <Src
            kind="data"
            from="digitallibrary.documents.vote_summary"
            note={`Raw: ${doc.vote}; wording as in the Reader (voteText)`}
          >
            {vote}
          </Src>
        </>
      )}
      {' · '}
      <Link
        href={mandatePath(doc.symbol)}
        {...srcAttrs('agent', 'compare page')}
      >
        Read
      </Link>
      {otherTitle && title !== otherTitle && (
        <span className={styles.titleDiffers}> · other title</span>
      )}
    </span>
  )
}

function suggestionsFor(
  n: SeriesNeighbours | null,
  self: string,
  other: string
): PickerSuggestion[] {
  if (!n) return []
  const out: PickerSuggestion[] = []
  const add = (symbol: string | null, group: string, year?: number | null) => {
    if (
      !symbol ||
      symbol === self ||
      symbol === other ||
      out.some((s) => s.symbol === symbol)
    )
      return
    out.push({ symbol, group, year })
  }
  add(n.previous, 'Previous version')
  add(n.next, 'Newer version')
  for (const m of n.members.slice(0, 12)) add(m.symbol, 'Same series', m.year)
  return out
}

async function Landing({ error }: { error?: string }) {
  const pairs = await Promise.all(
    EXAMPLES.map(async ([a, b]) => {
      const [docA, docB] = await Promise.all([loadDocument(a), loadDocument(b)])
      if (!docA || !docB)
        throw new Error(
          `Example pair ${a} → ${b} is missing in the Digital Library`
        )
      return compareDocuments(docA, docB)
    })
  )
  return (
    <LookScope className={styles.page}>
      <header className={styles.head}>
        <h1 className={familiar.h1} {...srcAttrs('agent', 'compare page')}>
          Compare versions
        </h1>
        <p className={styles.lead} {...srcAttrs('agent', 'compare page')}>
          Enter a symbol to compare it with its previous version, paragraph by
          paragraph.
        </p>
        {error && (
          <p className={styles.error} {...srcAttrs('agent', 'compare page')}>
            {error}
          </p>
        )}
        <SymbolPicker a="" b="" suggestionsA={[]} suggestionsB={[]} />
      </header>
      <SectionTitle
        as="h2"
        className="mb-4 text-2xl!"
        {...srcAttrs('agent', 'compare page')}
      >
        Examples
      </SectionTitle>
      <div className={styles.examples}>
        {pairs.map((c) => (
          <Link
            key={c.b.symbol}
            href={compareHref(c.a.symbol, c.b.symbol)}
            className={styles.example}
          >
            <span
              className={styles.exampleSymbols}
              {...srcAttrs('data', 'digitallibrary.documents.document_symbol')}
            >
              {c.a.symbol} → {c.b.symbol}
            </span>
            <h3
              {...titleSrc(
                c.b.title,
                `digitallibrary.documents.display_title (${c.b.symbol})`
              )}
            >
              {plainTitle(c.b.title, c.b.symbol)}
            </h3>
            <span
              className={styles.miniBar}
              aria-hidden
              {...srcAttrs('data', 'src/lib/diff summary.counts')}
            >
              {CLASS_ORDER.map((cls) =>
                c.result.summary.counts[cls] ? (
                  <span
                    key={cls}
                    data-cls={cls}
                    style={{ flexGrow: c.result.summary.counts[cls] }}
                  />
                ) : null
              )}
            </span>
            <span
              className="text-sm text-muted-foreground"
              {...srcAttrs('data', 'src/lib/diff summary')}
            >
              {summaryLine(c.result.summary)}
            </span>
            <span
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--link)]"
              {...srcAttrs('agent', 'compare page')}
            >
              Compare <ArrowRight aria-hidden className="size-4" />
            </span>
          </Link>
        ))}
      </div>
    </LookScope>
  )
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  let a = one(sp.a)
  let b = one(sp.b)
  const viewParam = one(sp.view)
  const view = (VIEWS as string[]).includes(viewParam)
    ? (viewParam as CompareViewMode)
    : null
  if (!a && !b) return <Landing />

  let docA = a ? await loadDocument(a) : null
  let docB = b ? await loadDocument(b) : null
  if (a && !docA)
    return (
      <Landing
        error={`${a} was not found, or the Digital Library has no parsed English text for it.`}
      />
    )
  if (b && !docB)
    return (
      <Landing
        error={`${b} was not found, or the Digital Library has no parsed English text for it.`}
      />
    )

  // One symbol only: its previous version (or, for ?a= alone, its newer one).
  const [nA, nB] = await Promise.all([
    docA ? getNeighbours(docA) : null,
    docB ? getNeighbours(docB) : null,
  ])
  if (docB && !docA) {
    if (!nB?.previous)
      return (
        <Landing
          error={`${docB.symbol} has no previous version that we can find for certain. Enter the older symbol yourself.`}
        />
      )
    a = nB.previous
    docA = await loadDocument(a)
  } else if (docA && !docB) {
    if (!nA?.next)
      return (
        <Landing
          error={`${docA.symbol} has no newer version in the data. Enter the newer symbol yourself.`}
        />
      )
    b = nA.next
    docB = await loadDocument(b)
  }
  if (!docA || !docB)
    throw new Error(`Comparison documents did not load: ${a} → ${b}`)
  if (!docA.paragraphs.length || !docB.paragraphs.length) {
    return (
      <Landing
        error={`No parsed paragraphs for ${!docA.paragraphs.length ? docA.symbol : docB.symbol}.`}
      />
    )
  }

  const comparison = compareDocuments(docA, docB)
  const [nA2, nB2] = await Promise.all([
    nA ?? getNeighbours(docA),
    nB ?? getNeighbours(docB),
  ])

  return (
    <LookScope className={styles.page}>
      <header className={styles.head}>
        <SectionTitle
          as="h1"
          className={styles.compareTitle}
          {...titleSrc(
            docB.title,
            `digitallibrary.documents.display_title (${docB.symbol})`
          )}
        >
          {plainTitle(docB.title, docB.symbol)}
        </SectionTitle>
        <SymbolPicker
          key={`${docA.symbol}|${docB.symbol}`}
          a={docA.symbol}
          b={docB.symbol}
          view={view ?? undefined}
          metaA={
            <DocMeta
              doc={comparison.a}
              otherTitle={plainTitle(comparison.b.title, comparison.b.symbol)}
            />
          }
          metaB={<DocMeta doc={comparison.b} />}
          suggestionsA={suggestionsFor(nA2, docA.symbol, docB.symbol)}
          suggestionsB={suggestionsFor(nB2, docB.symbol, docA.symbol)}
        />
      </header>
      <CompareView comparison={comparison} initialView={view} />
    </LookScope>
  )
}
