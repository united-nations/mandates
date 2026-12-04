'use client'

import { explainerTexts } from '@/lib/en_text_contents'
import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export function SystemCategoryNavigation({
  items,
}: {
  items: { id: string; label: string }[]
}) {
  const [active, setActive] = useState(items[0]?.id)
  const [sticky, setSticky] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const marker = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const contents = marker.current
    const element = bar.current
    if (!contents || !element) return
    const systemNav = [...document.querySelectorAll('nav')].find(
      (node) =>
        node.getAttribute('aria-label') ===
        explainerTexts.systemNavigation.label
    )?.parentElement
    const header = document.querySelector('header')
    const root = element.closest<HTMLElement>('[data-system-resources]')
    let frame = 0
    function update() {
      frame = 0
      if (!contents || !element) return
      const top = systemNav
        ? (parseFloat(getComputedStyle(systemNav).top) || 0) +
          systemNav.getBoundingClientRect().height
        : (header?.getBoundingClientRect().bottom ?? 0)
      element.style.top = `${top}px`
      const boundary =
        top + (toggle.current?.getBoundingClientRect().height || 48) + 16
      element.style.setProperty(
        '--toc-available-height',
        `${Math.max(100, window.innerHeight - boundary - 16)}px`
      )
      root?.style.setProperty('--system-category-offset', `${boundary}px`)
      setSticky(contents.getBoundingClientRect().top < top - 1)
      let current = items[0]?.id
      for (const item of items) {
        const section = document.getElementById(item.id)
        if (section && section.getBoundingClientRect().top <= boundary + 1)
          current = item.id
      }
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      )
        current = items.at(-1)?.id ?? current
      setActive((previous) => (previous === current ? previous : current))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(contents)
    observer.observe(element)
    if (systemNav) observer.observe(systemNav)
    if (header) observer.observe(header)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [items])

  const selected = items.find((item) => item.id === active) ?? items[0]
  if (!selected) return null
  return (
    <>
      <div ref={marker} aria-hidden="true" />
      <div
        ref={bar}
        className={`sticky z-20 bg-white ${sticky ? 'border-b border-border' : ''}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && expanded) {
            setExpanded(false)
            toggle.current?.focus()
          }
        }}
      >
        <div className="relative mx-auto max-w-6xl min-w-0 px-6 md:px-12 lg:px-16">
          <button
            ref={toggle}
            type="button"
            aria-expanded={expanded}
            aria-controls="system-group-contents"
            onClick={() => setExpanded((value) => !value)}
            className={`flex min-h-11 w-full min-w-0 items-center gap-2 py-2 text-left text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${sticky ? 'font-medium text-un-blue-text' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <span className="min-w-0 break-words">
              {sticky
                ? selected.label
                : explainerTexts.systemResources.jumpToSection}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`size-3 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
          <nav
            id="system-group-contents"
            aria-label={explainerTexts.systemResources.categoryNavigation}
            hidden={!expanded}
            className="absolute inset-x-0 top-full max-h-[var(--toc-available-height,50vh)] space-y-0.5 overflow-y-auto border-b border-border bg-white px-6 pb-3 md:px-12 lg:px-16"
          >
            {items.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={selected.id === item.id ? 'location' : undefined}
                onClick={() => {
                  setExpanded(false)
                  toggle.current?.focus()
                }}
                className={`block rounded-md px-3 py-2 text-sm whitespace-normal focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${selected.id === item.id ? 'font-medium text-un-blue-text' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </>
  )
}
