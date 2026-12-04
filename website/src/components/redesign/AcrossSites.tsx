import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { formatBudgetUsd } from '@/lib/format-budget'
import type { SisterLinks } from '@/lib/data/secretariat-programmes'
import styles from './redesign.module.css'

/** What the amount is: the whole office or subprogramme, not one mandate. */
export const EXPENDITURE_NOTE = 'Expenditure 2025, all funding sources'

const countText = (count: number) =>
  count === 1 ? '1 mandate' : `${count.toLocaleString('en')} mandates`

function External({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className={styles.link}>
      {children}
      <ArrowUpRight aria-hidden className="ms-0.5 inline size-3.5" />
    </a>
  )
}

/** The three facets of a programme location, each linking to its home
 * site at the same level. A facet with no exact match is left out. */
export function AcrossSites({
  count,
  links,
  title = 'Across the sites',
}: {
  count: number
  links: SisterLinks
  title?: string
}) {
  return (
    <section aria-label={title}>
      <dl className={styles.facets}>
        <div>
          <dt>Mandates</dt>
          <dd>
            {count > 0 ? (
              <Link href={links.mandates} className={styles.link}>
                {countText(count)}
              </Link>
            ) : (
              <span className={styles.muted}>No mandate cited</span>
            )}
          </dd>
        </div>
        {links.resources && (
          <div>
            <dt>Resources</dt>
            <dd>
              <External href={links.resources.href}>
                {formatBudgetUsd(links.resources.amount)}
              </External>
              <span className={styles.facetNote}>
                {EXPENDITURE_NOTE} · Open UN
              </span>
            </dd>
          </div>
        )}
        {links.results && (
          <div>
            <dt>Results</dt>
            <dd>
              <External href={links.results}>See results</External>
              <span className={styles.facetNote}>UN Results</span>
            </dd>
          </div>
        )}
      </dl>
    </section>
  )
}

/** The same three facets as one line of links (for lists). `amounts`
 * shows the expenditure in the link; off where the amount could be read as
 * the money of something else (a mandate page). */
export function AcrossSitesInline({
  count,
  links,
  mandatesLabel,
  amounts = true,
}: {
  count: number
  links: SisterLinks
  /** Text of the mandates link; default "n mandates". */
  mandatesLabel?: string
  amounts?: boolean
}) {
  return (
    <p className={styles.inlineLinks}>
      {count > 0 ? (
        <Link href={links.mandates} className={styles.link}>
          {mandatesLabel ?? countText(count)}
        </Link>
      ) : (
        <span className={styles.muted}>No mandate cited</span>
      )}
      {links.resources && (
        <External href={links.resources.href}>
          {amounts
            ? `${formatBudgetUsd(links.resources.amount)} expenditure 2025`
            : 'Resources on Open UN'}
        </External>
      )}
      {links.results && (
        <External href={links.results}>
          {amounts ? 'Results' : 'Results on UN Results'}
        </External>
      )}
    </p>
  )
}
