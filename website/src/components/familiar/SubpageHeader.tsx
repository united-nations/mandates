'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { LookScope } from '@/components/look'
import { useFilters } from '@/contexts/FilterContext'
import { explainerTexts } from '@/lib/en_text_contents'
import { QUESTION_PAGES, QuestionNav } from './QuestionNav'
import styles from './familiar.module.css'

const text = explainerTexts.secretariatNavigation

/** Title, one-line intro and question of each subpage. */
const PAGES: Record<
  string,
  { question: string; title: string; intro: string }
> = {
  '/secretariat/agenda-items': {
    question: '/secretariat/agenda-items',
    title: 'Agenda items of the four main bodies',
    intro:
      'What the General Assembly, the Security Council, ECOSOC and the Human Rights Council consider in each session, the mandates adopted under each item, and related items in other bodies.',
  },
  '/secretariat/entities-and-programs': {
    question: '/secretariat/entities-and-programs',
    title: 'Entities and their programmes',
    intro:
      'The budget structure where the entities of the Secretariat cite the mandates behind their work: parts, sections, programmes and subprogrammes, in the programme budget and the peacekeeping budget.',
  },
  '/secretariat/reports': {
    question: '/secretariat/reports',
    title: 'Reports of the Secretary-General',
    intro:
      'Reports on what was done, each linked to the resolutions or decisions that asked for it, by body, entity and year.',
  },
  '/secretariat/analytics': {
    question: '/secretariat',
    title: 'The documents in charts',
    intro:
      'How the documents and their citations change over time, and how bodies, entities and subjects relate. Click an item to see its documents in the table.',
  },
}

/**
 * The header of the Secretariat subpages: a link back to the home and the
 * four questions, each to its page (in place of the card tabs of dev).
 */
export function SubpageHeader() {
  const pathname = usePathname().replace(/\/$/, '')
  const { filters } = useFilters()
  const page = PAGES[pathname]
  // The budget version the reader chose stays when the page changes.
  const items = filters.ppb_version
    ? QUESTION_PAGES.map((item) => ({
        ...item,
        href: `${item.href}?${new URLSearchParams({ ppb_version: filters.ppb_version! })}`,
      }))
    : QUESTION_PAGES
  // The question of the page (analytics belongs to question 1).
  const current = items.find(
    (item) => item.href.split('?')[0] === (page?.question ?? pathname)
  )?.href
  return (
    <LookScope className="mx-auto max-w-6xl px-6 pt-6 pb-8 md:px-12 lg:px-16">
      <Link
        href={
          filters.ppb_version
            ? `/secretariat?${new URLSearchParams({ ppb_version: filters.ppb_version })}`
            : '/secretariat'
        }
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {explainerTexts.mainHeader.title}
      </Link>
      {/* The same order as the home: title, intro, then the questions. */}
      {page && (
        <header className="mt-6">
          <h1 className={styles.h1}>{page.title}</h1>
          <p className={styles.intro}>{page.intro}</p>
        </header>
      )}
      <QuestionNav
        items={items}
        current={current}
        label={text.label}
        className="mt-6 border-b pb-3"
      />
    </LookScope>
  )
}
