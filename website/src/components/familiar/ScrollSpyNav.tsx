'use client'

import { useEffect, useState } from 'react'
import { QuestionNav, type QuestionLink } from './QuestionNav'

/**
 * The questions of the home in the sticky bar. The question whose section
 * is under the bar is marked, so the bar also says where the reader is, and
 * the first section needs no heading of its own.
 */
export function ScrollSpyNav({
  items,
  label,
}: {
  items: QuestionLink[]
  label: string
}) {
  const [current, setCurrent] = useState<string | undefined>(items[0]?.href)
  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.href.replace(/^#/, '')))
      .filter((el): el is HTMLElement => el !== null)
    const update = () => {
      // The bar sits under the site header; a section counts as read once
      // its top passes a line a little below the bar.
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
  }, [items])
  return (
    <QuestionNav
      items={items}
      current={current}
      currentAs="location"
      label={label}
    />
  )
}
