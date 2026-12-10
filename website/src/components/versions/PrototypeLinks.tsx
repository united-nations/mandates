'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  sourcesOn,
  SourcesToggle,
  withSources,
} from '@/components/look/SourceOverlay'
import { cn } from '@/lib/utils'

/** True while the URL has ?sources=1 (the developer overlay is on). */
function useSources() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const read = () => setOn(sourcesOn(window.location.search))
    read()
    window.addEventListener('popstate', read)
    window.addEventListener('sources-change', read)
    return () => {
      window.removeEventListener('popstate', read)
      window.removeEventListener('sources-change', read)
    }
  }, [])
  return on
}

const pill =
  'inline-flex h-7 shrink-0 items-center rounded-full px-3 text-xs whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-un-blue'

/** The version links of the prototype bar; they keep ?sources=1. */
export function VersionLinks({
  links,
}: {
  links: {
    id: string
    label: string
    title: string
    href: string
    selected: boolean
  }[]
}) {
  const sources = useSources()
  return links.map((link) => (
    <Link
      key={link.id}
      href={withSources(link.href, sources)}
      scroll={false}
      title={link.title}
      aria-current={link.selected ? 'page' : undefined}
      className={cn(
        pill,
        link.selected
          ? 'bg-white font-semibold text-[#1b1a17] shadow-sm'
          : 'text-white/80 ring-1 ring-white/15 ring-inset hover:bg-white/10 hover:text-white'
      )}
    >
      {link.label}
    </Link>
  ))
}

/** The "Sources" switch of the prototype bar (developer overlay). */
export function PrototypeSourcesToggle() {
  return (
    <SourcesToggle
      className={cn(
        pill,
        'ms-auto gap-1.5 text-white/80 ring-1 ring-white/25 ring-inset hover:bg-white/10 hover:text-white aria-pressed:bg-[#f2c94c] aria-pressed:font-semibold aria-pressed:text-[#1b1a17] aria-pressed:ring-0'
      )}
    />
  )
}
