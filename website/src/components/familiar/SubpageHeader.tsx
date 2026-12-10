'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { LookScope } from '@/components/look'
import { useFilters } from '@/contexts/FilterContext'
import { explainerTexts } from '@/lib/en_text_contents'
import { QUESTION_PAGES, QuestionNav } from './QuestionNav'

const text = explainerTexts.secretariatNavigation

/** Title and intro of each subpage; a page that brings its own title
 * (analytics) has none here. */
const PAGES: Record<string, { title: string; intro?: string }> = {
  '/secretariat/agenda-items': {
    title: text.agendaItems,
    intro: text.explainers.agendas.overview,
  },
  '/secretariat/entities-and-programs': {
    title: text.entitiesAndPrograms,
    intro: text.explainers.entities.overview,
  },
  '/secretariat/reports': { title: text.reports },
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
  const current = items.find(
    (item) => item.href.split('?')[0] === pathname
  )?.href
  return (
    <LookScope className="mx-auto max-w-6xl px-6 pt-6 pb-2 md:px-12 lg:px-16">
      <Link
        href="/secretariat"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {explainerTexts.mainHeader.title}
      </Link>
      <QuestionNav
        items={items}
        current={current}
        label={text.label}
        className="mt-4 border-b pb-4"
      />
      {page && (
        <header className="mt-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {page.title}
          </h1>
          {page.intro && (
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground">
              {page.intro}
            </p>
          )}
        </header>
      )}
    </LookScope>
  )
}
