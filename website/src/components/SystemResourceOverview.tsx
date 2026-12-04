'use client'

import {
  SystemOverviewCompactContext,
  useCompactSystemOverview,
} from '@/lib/system-overview-layout'
import { explainerTexts } from '@/lib/en_text_contents'
import { buildSystemEntityPresentation } from '@/lib/system-entity-presentation'
import {
  GOVERNING_BODIES_SECTION,
  RESOURCE_SECTIONS,
} from '@/lib/system-resource-categories'
import { SystemResourceCategoryLabel } from '@/components/SystemResourceCategoryLabel'
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'

interface OverviewGroup {
  id: string
  title: string
  entities: { code: string; overviewRow: ReactNode }[]
}

export function SystemResourceOverview({
  groups,
}: {
  groups: OverviewGroup[]
}) {
  const text = explainerTexts.systemResources
  const compact = useCompactSystemOverview()
  const columns: { label: string; description?: string }[] = [
    { label: text.overview.entity },
    ...(!compact ? [GOVERNING_BODIES_SECTION, ...RESOURCE_SECTIONS] : []),
    { label: '' },
  ]
  const root = useRef<HTMLDivElement>(null)
  const header = useRef<HTMLDivElement>(null)
  const headingsViewport = useRef<HTMLDivElement>(null)
  const headingsTable = useRef<HTMLTableElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const table = useRef<HTMLTableElement>(null)
  const [current, setCurrent] = useState<string>()
  const [docked, setDocked] = useState(false)

  useEffect(() => {
    const container = root.current
    const sticky = header.current
    const bodyTable = table.current
    if (!container || !sticky || !bodyTable) return
    const siteHeader = document.querySelector('header')
    const systemNav = [...document.querySelectorAll('nav')].find(
      (node) =>
        node.getAttribute('aria-label') ===
        explainerTexts.systemNavigation.label
    )?.parentElement
    let frame = 0
    const update = () => {
      frame = 0
      const top = systemNav
        ? (parseFloat(getComputedStyle(systemNav).top) || 0) +
          systemNav.getBoundingClientRect().height
        : Math.max(0, siteHeader?.getBoundingClientRect().bottom ?? 0)
      sticky.style.top = `${top}px`
      if (headingsTable.current)
        headingsTable.current.style.width = `${bodyTable.getBoundingClientRect().width}px`
      if (headingsViewport.current && viewport.current)
        headingsViewport.current.scrollLeft = viewport.current.scrollLeft
      const stickyBounds = sticky.getBoundingClientRect()
      const isDocked =
        container.getBoundingClientRect().top <= top &&
        Math.abs(stickyBounds.top - top) <= 1
      setDocked((previous) => (previous === isDocked ? previous : isDocked))
      const boundary = stickyBounds.bottom
      let active: string | undefined
      for (const group of groups) {
        const heading = document.getElementById(group.id)
        if (heading && heading.getBoundingClientRect().top <= boundary + 1)
          active = group.title
      }
      if (container.getBoundingClientRect().bottom <= boundary + 44)
        active = undefined
      setCurrent((previous) => (previous === active ? previous : active))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(container)
    observer.observe(sticky)
    observer.observe(bodyTable)
    if (siteHeader) observer.observe(siteHeader)
    if (systemNav) observer.observe(systemNav)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [groups, compact])

  const widths = (
    <colgroup>
      <col className={compact ? undefined : 'w-36'} />
      {columns.slice(1, -1).map(({ label }) => (
        <col key={label} />
      ))}
      <col className="w-14" />
    </colgroup>
  )
  return (
    <SystemOverviewCompactContext.Provider value={compact}>
      <div ref={root}>
        {/* Keep sticky controls accessible outside the horizontal scroller; the real table retains its headers. */}
        <div ref={header} className="sticky z-20 bg-white">
          <div
            className={`overflow-hidden border-x border-border bg-white ${docked ? 'rounded-none border-t-0' : 'rounded-t-lg border-t'}`}
          >
            <div ref={headingsViewport} className="overflow-hidden">
              <table
                ref={headingsTable}
                role="presentation"
                className={`w-full table-fixed border-collapse ${compact ? '' : 'min-w-[58rem]'}`}
              >
                {widths}
                <thead>
                  <tr>
                    {columns.map(({ label, description }, index) => (
                      <th
                        key={label || 'expand'}
                        className={`border-b border-border py-3 text-xs font-medium text-muted-foreground ${index === 0 ? 'sticky left-0 z-10 bg-white px-3 text-left' : index === columns.length - 1 ? 'sticky right-0 w-14 bg-white' : 'px-3 text-center'}`}
                      >
                        {description ? (
                          <SystemResourceCategoryLabel
                            label={label}
                            description={description}
                          />
                        ) : (
                          label || (
                            <span className="sr-only">
                              {text.overview.details}
                            </span>
                          )
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
              </table>
            </div>
          </div>
          {current && (
            <div className="absolute inset-x-0 top-full border-x border-b border-border bg-white px-3 py-3 text-sm font-semibold text-foreground">
              {current}
            </div>
          )}
        </div>
        <div
          ref={viewport}
          onScroll={() => {
            if (headingsViewport.current && viewport.current)
              headingsViewport.current.scrollLeft = viewport.current.scrollLeft
          }}
          className={`max-w-full rounded-b-lg border-x border-b border-border ${compact ? 'overflow-x-clip' : 'overflow-x-auto'}`}
        >
          <table
            ref={table}
            className={`w-full table-fixed border-collapse ${compact ? '' : 'min-w-[58rem]'}`}
          >
            <caption className="sr-only">{text.overview.caption}</caption>
            {widths}
            <thead className="sr-only">
              <tr>
                {columns.map(({ label }) => (
                  <th key={label || 'expand'} scope="col">
                    {label || text.overview.details}
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map((group) => (
              <tbody
                id={group.id}
                key={group.id}
                className="[&>tr:last-child>td]:border-b-0"
              >
                <tr className="bg-accent/45">
                  <th
                    scope="rowgroup"
                    colSpan={columns.length}
                    className="border-y border-border px-3 py-3 text-left text-sm font-semibold text-foreground"
                  >
                    {group.title}
                  </th>
                </tr>
                {buildSystemEntityPresentation(group.entities).map((entry) =>
                  entry.kind === 'entity' ? (
                    <Fragment key={entry.entity.code}>
                      {entry.entity.overviewRow}
                    </Fragment>
                  ) : (
                    <Fragment key="undp-associates">
                      {entry.entities.map((entity) => (
                        <Fragment key={entity.code}>
                          {entity.overviewRow}
                        </Fragment>
                      ))}
                    </Fragment>
                  )
                )}
              </tbody>
            ))}
          </table>
        </div>
      </div>
    </SystemOverviewCompactContext.Provider>
  )
}
