import Link from 'next/link'
import styles from './familiar.module.css'

export type QuestionLink = {
  /** "1" to "4", or a symbol ("⇄") for an item that is not a question. */
  number: string
  label: string
  href: string
}

/** The four questions of the home, on the home (links to its sections) and
 * on the subpages (links to the page of each question). */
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
              <span
                aria-hidden
                className={styles.navNumber}
                data-symbol={/\d/.test(item.number) ? undefined : ''}
              >
                {item.number}
              </span>
              <span className={styles.navLabel}>{item.label}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** The pages of the four questions, for the subpages. */
export const QUESTION_PAGES: QuestionLink[] = [
  { number: '1', label: 'What is the UN asked to do?', href: '/secretariat' },
  { number: '2', label: 'Who asks?', href: '/secretariat/agenda-items' },
  {
    number: '3',
    label: 'Who implements?',
    href: '/secretariat/entities-and-programs',
  },
  {
    number: '4',
    label: 'How is it implemented?',
    href: '/secretariat/reports',
  },
]
