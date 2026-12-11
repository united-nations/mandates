import Link from 'next/link'
import styles from './familiar.module.css'

export type QuestionLink = {
  /** "1" to "4"; empty for an item that is not a question. */
  number: string
  label: string
  href: string
}

/** The sections of the home, in the "On this page" bar (ScrollSpyNav). */
export function QuestionNav({
  items,
  current,
  currentAs = 'page',
  label = 'Questions',
  className,
}: {
  items: QuestionLink[]
  /** The href of the page the reader is on. */
  current?: string
  /** "page" for a link to the page itself, "location" for a section. */
  currentAs?: 'page' | 'location'
  label?: string
  className?: string
}) {
  return (
    <nav aria-label={label} className={className}>
      <ol className={styles.nav}>
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={item.href === current ? currentAs : undefined}
            >
              {item.number && (
                <span aria-hidden className={styles.navNumber}>
                  {item.number}
                </span>
              )}
              <span className={styles.navLabel}>{item.label}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
