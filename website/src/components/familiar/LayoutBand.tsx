'use client'

import { FlaskConical } from 'lucide-react'
import Link from 'next/link'
import { useEffect } from 'react'
import { PrototypeSourcesToggle } from '@/components/versions/PrototypeLinks'
import {
  HOME_LAYOUT_COOKIE,
  HOME_LAYOUT_PARAM,
  type HomeLayout,
} from '@/lib/home-layout'
import { HOME_LAYOUT_EVENT } from '@/lib/home-layout-client'
import { cn } from '@/lib/utils'

const LAYOUTS: { id: HomeLayout; label: string; title: string }[] = [
  {
    id: 'scroll',
    label: 'Scrolling',
    title: 'One page: the four questions one under the other',
  },
  { id: 'tabs', label: 'Tabs', title: 'One tab per question, with subtabs' },
  {
    id: 'landing',
    label: 'Landing A',
    title:
      'A landing page as on UN Results; sections in the header, subtabs as on Open UN',
  },
  {
    id: 'landing-cards',
    label: 'Landing B',
    title:
      'A landing page as on Open UN (two boxes); Secretariat subtabs as count cards',
  },
  {
    id: 'landing-tasks',
    label: 'Landing C',
    title: 'A short landing page: six tasks, then the documents table',
  },
]

/**
 * The dark prototype band of the Secretariat pages: the two layouts and
 * the "Sources" switch. Tooling, not part of the page design. A link keeps
 * the page and its parameters and sets only `?home=`; when the URL has
 * `?home=`, the band stores it in a cookie, so the next pages keep it.
 */
export function LayoutBand({
  layout,
  pathname,
  params,
  remember,
}: {
  layout: HomeLayout
  pathname: string
  params: Record<string, string | undefined>
  /** The layout of `?home=`, to store; none when the URL has no `?home=`. */
  remember?: HomeLayout
}) {
  useEffect(() => {
    if (!remember) return
    document.cookie = `${HOME_LAYOUT_COOKIE}=${remember}; path=/; max-age=31536000; samesite=lax`
    window.dispatchEvent(new Event(HOME_LAYOUT_EVENT))
  }, [remember])
  const href = (id: HomeLayout) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(
        (entry): entry is [string, string] => entry[1] !== undefined
      )
    )
    query.set(HOME_LAYOUT_PARAM, id)
    return `${pathname}?${query}`
  }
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
            href={href(option.id)}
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
