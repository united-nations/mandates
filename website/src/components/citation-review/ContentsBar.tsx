'use client'

import { SecondaryHeader } from '@un-eosg/ui/components/secondary-header'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

/** Finds a section and, if it is a closed panel, opens it. */
function openSection(hash: string) {
  const section = document.getElementById(hash.slice(1))
  const panel = section?.querySelector<HTMLDetailsElement>(':scope > details')
  if (panel) panel.open = true
  return section
}

/** Links to the sections of the page, with the one in view marked. */
export function ContentsBar({
  label,
  items,
}: {
  label: string
  items: { href: string; label: string }[]
}) {
  const [current, setCurrent] = useState<string>()

  useEffect(() => {
    const section = openSection(window.location.hash)
    if (window.scrollY === 0) section?.scrollIntoView()
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          const href = `#${target.id}`
          setCurrent((now) =>
            isIntersecting ? href : now === href ? undefined : now
          )
        }
      },
      { rootMargin: '-20% 0px -70% 0px' }
    )
    for (const { href } of items) {
      const section = document.getElementById(href.slice(1))
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [items])

  return (
    <SecondaryHeader
      label={label}
      items={items}
      activeHref={current}
      transparency="none"
      className="static top-[var(--site-header-height,65px)] min-[1408px]:top-[var(--site-header-height,48.83px)] md:sticky max-sm:[&_nav]:flex-wrap max-sm:[&_nav]:gap-x-0"
      containerClassName="max-w-none flex-col-reverse items-stretch gap-0 px-0 max-sm:pb-2 sm:flex-row-reverse sm:items-center sm:gap-5"
      trailing={
        <span
          aria-hidden
          className="block text-sm text-muted-foreground sm:pb-0.5"
        >
          {label}:
        </span>
      }
      renderLink={({ 'aria-current': active, className, ...props }) => (
        <a
          {...props}
          aria-current={active ? 'location' : undefined}
          className={cn(
            className,
            'underline-offset-4 hover:text-un-blue-text hover:underline focus-visible:text-un-blue-text focus-visible:underline focus-visible:ring-2 focus-visible:ring-un-blue focus-visible:outline-none focus-visible:ring-inset max-sm:py-1.5 max-sm:pr-5 max-sm:pl-0'
          )}
          onClick={() => openSection(props.href)}
        />
      )}
    />
  )
}
