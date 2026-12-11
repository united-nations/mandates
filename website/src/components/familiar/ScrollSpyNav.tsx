'use client'

import { useEffect, useRef, useState } from 'react'
import { QuestionNav, type QuestionLink } from './QuestionNav'
import styles from './familiar.module.css'

/**
 * "On this page": the sections of the home in a bar under the site header.
 * It appears only once the heading of the first section has scrolled under
 * the site header, so it never sits on top of that heading (the pattern of
 * long guides and docs). It is fixed, so it does not move the page, and it
 * marks the section in view (`aria-current="location"`). While it is
 * hidden it is inert, so the keyboard cannot reach it.
 */
export function ScrollSpyNav({
  items,
  label,
  showAfter,
}: {
  items: QuestionLink[]
  label: string
  /** Id of the element whose top, once under the site header, shows the bar. */
  showAfter: string
}) {
  const [current, setCurrent] = useState<string | undefined>(items[0]?.href)
  const [shown, setShown] = useState(false)
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.href.replace(/^#/, '')))
      .filter((el): el is HTMLElement => el !== null)
    const start = document.getElementById(showAfter)
    const update = () => {
      const header =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            '--site-header-height'
          )
        ) || 64
      // Shown once question 1's heading reaches the bar's place under the
      // header, so a jump to question 1 (which stops there) keeps it.
      setShown(!!start && start.getBoundingClientRect().top < header + 72)
      // A section counts as read once its top passes a line a little below
      // the bar.
      const line = window.innerHeight * 0.3
      let active = sections[0]
      for (const section of sections)
        if (section.getBoundingClientRect().top <= line) active = section
      setCurrent(active ? `#${active.id}` : undefined)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [items, showAfter])
  // On a phone the bar scrolls sideways: keep the marked item in view.
  // Only the list scrolls, never the page.
  useEffect(() => {
    if (!shown) return
    const item = bar.current?.querySelector<HTMLElement>('[aria-current]')
    const list = item?.closest('ol')
    if (!item || !list) return
    const left = item.offsetLeft - list.offsetLeft
    if (
      left < list.scrollLeft ||
      left + item.offsetWidth > list.scrollLeft + list.clientWidth
    )
      list.scrollTo({ left: Math.max(0, left - 16) })
  }, [current, shown])
  return (
    <div
      ref={bar}
      className={styles.contentsBar}
      data-shown={shown || undefined}
      inert={!shown}
    >
      <div className="mx-auto max-w-6xl px-6 md:px-12 lg:px-16">
        <QuestionNav
          items={items}
          current={current}
          currentAs="location"
          label={label}
        />
      </div>
    </div>
  )
}
