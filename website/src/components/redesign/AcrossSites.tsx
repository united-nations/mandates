import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { formatBudgetUsd } from '@/lib/format-budget'
import type { SisterLinks } from '@/lib/data/secretariat-programmes'
import styles from './redesign.module.css'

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
 * site at the same level. No link where no exact match exists. */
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
            <span className={styles.facetNote}>This site</span>
          </dd>
        </div>
        <div>
          <dt>Resources</dt>
          <dd>
            {links.resources ? (
              <External href={links.resources.href}>
                {`${formatBudgetUsd(links.resources.amount)} expenditure`}
              </External>
            ) : (
              <span className={styles.muted}>No match</span>
            )}
            <span className={styles.facetNote}>Open UN, 2025</span>
          </dd>
        </div>
        <div>
          <dt>Results</dt>
          <dd>
            {links.results ? (
              <External href={links.results}>Results and deliverables</External>
            ) : (
              <span className={styles.muted}>No match</span>
            )}
            <span className={styles.facetNote}>UN Results</span>
          </dd>
        </div>
      </dl>
    </section>
  )
}

/** The same three facets as one line of links (for lists). */
export function AcrossSitesInline({
  count,
  links,
  mandatesLabel,
}: {
  count: number
  links: SisterLinks
  /** Text of the mandates link; default "n mandates". */
  mandatesLabel?: string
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
          {`${formatBudgetUsd(links.resources.amount)} expenditure 2025`}
        </External>
      )}
      {links.results && <External href={links.results}>Results</External>}
    </p>
  )
}
