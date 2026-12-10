import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { ComparePair } from '@/lib/data/questions-home'
import { plainTitle, titleSrc } from '@/lib/plain-title'
import { bodyName, type BodyNames } from './bodies'
import styles from './questions.module.css'
import { src } from './src-attrs'

const compareHref = (a: string, b: string) =>
  `/compare?${new URLSearchParams({ a, b })}`

/** Compare two versions of a resolution: example pairs and a form. */
export function CompareBand({
  pairs,
  names,
  className,
}: {
  pairs: ComparePair[]
  names: BodyNames
  className?: string
}) {
  return (
    <section
      id="compare"
      aria-labelledby="compare-title"
      className={`${styles.section} ${styles.compare} ${className ?? ''}`}
    >
      <h2 id="compare-title" {...src('agent', 'QuestionsView compare band')}>
        Compare two versions <span>of a resolution</span>
      </h2>
      <p
        className={styles.compareLead}
        {...src('agent', 'QuestionsView compare band')}
      >
        Many resolutions come back with new words. See at a glance what changed,
        what stayed and what moved, paragraph by paragraph.
      </p>
      <ul className={styles.pairs}>
        {pairs.map((pair) => (
          <li key={pair.newer.symbol}>
            <Link
              href={compareHref(pair.older.symbol, pair.newer.symbol)}
              className={styles.pair}
            >
              <span
                className={styles.pairBody}
                {...src('data', 'public.unified_documents.ppb_body')}
              >
                {bodyName(pair.newer.body, names)}
              </span>
              <span
                className={styles.pairTitle}
                {...titleSrc(
                  pair.newer.title,
                  'public.unified_documents.display_title',
                  pair.newer.symbol
                )}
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
                <ArrowRight
                  aria-hidden
                  className={`${styles.pairArrow} size-4`}
                />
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
        <fieldset>
          <legend {...src('agent', 'QuestionsView compare band')}>
            Or compare any two
          </legend>
          <label>
            Older document
            <input
              name="a"
              placeholder="A/RES/78/153"
              required
              autoComplete="off"
            />
          </label>
          <label>
            Newer document
            <input
              name="b"
              placeholder="A/RES/79/206"
              required
              autoComplete="off"
            />
          </label>
          <button type="submit">Compare</button>
        </fieldset>
      </form>
    </section>
  )
}
