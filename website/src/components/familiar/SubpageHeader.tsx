'use client'

import { usePathname } from 'next/navigation'
import { LookScope } from '@/components/look'
import { useFilters } from '@/contexts/FilterContext'
import { explainerTexts } from '@/lib/en_text_contents'
import { Breadcrumbs } from './Breadcrumbs'
import styles from './familiar.module.css'

/** Title, one-line intro and the question (a section of the home) of each
 * subpage. */
export const PAGES: Record<
  string,
  { question: { label: string; anchor: string }; title: string; intro: string }
> = {
  '/secretariat/agenda-items': {
    question: { label: 'Who asks?', anchor: 'who-asks' },
    title: 'Agenda items of the four main bodies',
    intro:
      'What the General Assembly, the Security Council, ECOSOC and the Human Rights Council consider in each session, the mandates adopted under each item, and related items in other bodies.',
  },
  '/secretariat/entities-and-programs': {
    question: { label: 'Who implements?', anchor: 'who-implements' },
    title: 'Entities and their programmes',
    intro:
      'The budget structure where entities cite the documents behind their work: parts, sections, programmes and subprogrammes, in the programme budget and the peacekeeping budget.',
  },
  '/secretariat/reports': {
    question: { label: 'How is it implemented?', anchor: 'how' },
    title: 'Reports of the Secretary-General',
    intro:
      'Reports of the Secretary-General, each linked to the documents it responds to, by body, entity and year.',
  },
}

/**
 * The header of the Secretariat subpages: breadcrumbs (the home, the
 * question of the home the page belongs to, the page), the title and one
 * line of intro. No question bar: on the home that bar is "On this page"
 * only, so it is not reused here for links to other pages.
 */
export function SubpageHeader() {
  const pathname = usePathname().replace(/\/$/, '')
  const { filters } = useFilters()
  const page = PAGES[pathname]
  // The budget version the reader chose stays when the page changes.
  const home = filters.ppb_version
    ? `/secretariat?${new URLSearchParams({ ppb_version: filters.ppb_version })}`
    : '/secretariat'
  return (
    <LookScope className="mx-auto max-w-6xl px-6 pt-6 pb-8 md:px-12 lg:px-16">
      <Breadcrumbs
        items={[
          { label: explainerTexts.mainHeader.title, href: home },
          ...(page
            ? [
                {
                  label: page.question.label,
                  href: `${home}#${page.question.anchor}`,
                },
                { label: page.title },
              ]
            : []),
        ]}
      />
      {page && (
        <header className="mt-6">
          <h1 className={styles.h1}>{page.title}</h1>
          <p className={styles.intro}>{page.intro}</p>
        </header>
      )}
    </LookScope>
  )
}
