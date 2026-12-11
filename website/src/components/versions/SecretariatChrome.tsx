'use client'

import { FlaskConical } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { HomeTabs } from '@/components/familiar/HomeTabs'
import styles from '@/components/familiar/familiar.module.css'
import { LookScope } from '@/components/look'
import { HomeSearchField } from '@/components/search/HomeSearchField'
import { useFilters } from '@/contexts/FilterContext'
import { explainerTexts } from '@/lib/en_text_contents'
import {
  HOME_LAYOUT_COOKIE,
  HOME_LAYOUT_PARAM,
  parseHomeLayout,
  type HomeLayout,
} from '@/lib/home-layout'
import { cn } from '@/lib/utils'
import { PrototypeSourcesToggle } from './PrototypeLinks'

type ChromeState = { onHome: boolean; query: string }

const LAYOUTS: { id: HomeLayout; label: string; title: string }[] = [
  {
    id: 'scroll',
    label: 'Scrolling',
    title: 'One page: the four questions one under the other',
  },
  { id: 'tabs', label: 'Tabs', title: 'One tab per question, with subtabs' },
]

/**
 * The top of every Secretariat page: the prototype band (Scrolling | Tabs),
 * then, in the scrolling layout, the subpage header (none on the home,
 * which has its own); in the tabs layout, the title, intro, search and the
 * tabs on every page. `?home=` sets the layout and a cookie keeps it, so
 * the server renders the same layout on the next page.
 */
export function SecretariatChrome({
  subpage,
  initialLayout,
}: {
  /** The header of the other Secretariat pages in the scrolling layout. */
  subpage: ReactNode
  /** The layout of the cookie when the layout was rendered. */
  initialLayout: HomeLayout
}) {
  const pathname = usePathname()
  const params = useSearchParams()
  const requested = parseHomeLayout(params.get(HOME_LAYOUT_PARAM))
  const [stored, setStored] = useState(initialLayout)
  const layout = requested ?? stored
  useEffect(() => {
    if (!requested) return
    document.cookie = `${HOME_LAYOUT_COOKIE}=${requested}; path=/; max-age=31536000; samesite=lax`
    setStored(requested)
  }, [requested])

  const current: ChromeState = {
    onHome: pathname === '/secretariat',
    query: params.toString(),
  }
  const overlay = pathname.startsWith('/mandate/')
  // The state of the last Secretariat URL (React's "adjust state while
  // rendering" pattern: updated only when that URL changes), so the header
  // stays under a mandate opened over the page.
  const [kept, setKept] = useState(current)
  if (
    !overlay &&
    (kept.onHome !== current.onHome || kept.query !== current.query)
  )
    setKept(current)
  const state = overlay ? kept : current
  return (
    <>
      <LayoutBand layout={layout} pathname={overlay ? null : pathname} />
      {layout === 'tabs' ? <TabsHeader /> : state.onHome ? null : subpage}
    </>
  )
}

function TabsHeader() {
  const { filters } = useFilters()
  return (
    <LookScope className="mx-auto max-w-6xl px-6 pt-8 pb-10 md:px-12 lg:px-16">
      <h1 className={styles.h1}>{explainerTexts.mainHeader.headline}</h1>
      <p className={styles.intro}>
        {explainerTexts.mainHeader.introLines.map((line, i) => (
          <span key={i} className="sm:block">
            {line}{' '}
          </span>
        ))}
      </p>
      <HomeSearchField query={filters.keyword} className="mt-6" />
      <HomeTabs />
    </LookScope>
  )
}

/** The dark prototype band: the two layouts and the "Sources" switch.
 * Tooling, not part of the page design. */
function LayoutBand({
  layout,
  pathname,
}: {
  layout: HomeLayout
  pathname: string | null
}) {
  return (
    <nav
      aria-label="Prototype layouts"
      className="bg-[#1b1a17] text-white shadow-[inset_0_-1px_0_rgb(255_255_255/0.08)]"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto px-4 py-2 md:px-12 lg:px-16">
        <p className="me-2 flex shrink-0 items-center gap-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-white/55 uppercase">
          <FlaskConical aria-hidden className="size-3.5" />
          Prototype
        </p>
        {LAYOUTS.map((option) => (
          <Link
            key={option.id}
            href={`${pathname ?? '/secretariat'}?${HOME_LAYOUT_PARAM}=${option.id}`}
            title={option.title}
            aria-current={option.id === layout ? 'true' : undefined}
            className={cn(
              'inline-flex h-7 shrink-0 items-center rounded-full px-3 text-xs whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-un-blue',
              option.id === layout
                ? 'bg-white font-semibold text-[#1b1a17]'
                : 'text-white/75 hover:bg-white/10 hover:text-white'
            )}
          >
            {option.label}
          </Link>
        ))}
        <PrototypeSourcesToggle />
      </div>
    </nav>
  )
}
