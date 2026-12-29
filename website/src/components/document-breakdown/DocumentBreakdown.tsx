'use client'

import { SegmentedControl } from '@un-eosg/ui/components/segmented-control'
import { usePathname, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { BoxCard } from '@/components/document-breakdown/BoxCard'
import { BoxDocuments } from '@/components/document-breakdown/BoxDocuments'
import { BoxOutline } from '@/components/document-breakdown/BoxOutline'
import { FlowChart } from '@/components/document-breakdown/FlowChart'
import { SelectionDetails } from '@/components/document-breakdown/SelectionDetails'
import {
  TREE_MAP_FRAME,
  TreeMap,
} from '@/components/document-breakdown/TreeMap'
import { useChartSpace } from '@/components/document-breakdown/use-chart-space'
import { useHoverCard } from '@/components/document-breakdown/use-hover-card'
import { ViewTabs } from '@/components/document-breakdown/ViewTabs'
import { headingMarkClassName } from '@/components/MandateDetailUi'
import { Button } from '@/components/ui/button'
import { DisclosurePopover } from '@/components/ui/disclosure-popover'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import {
  readAddress,
  writeAddress,
  type PageState,
  type Trees,
} from '@/lib/document-breakdown/address'
import { growTree, type Breakdowns } from '@/lib/document-breakdown/breakdown'
import { FLOW } from '@/lib/document-breakdown/flow-layout'
import {
  describe,
  excludedName,
  readingLine,
  type ChartForm,
} from '@/lib/document-breakdown/sentences'
import {
  layoutTreeMap,
  mapRootFor,
  TREE_MAP,
} from '@/lib/document-breakdown/tree-map-layout'
import {
  countShown,
  exclude,
  openingState,
  openTo,
  putBack,
  select,
  setOpen,
  viewOf,
  type View,
  type ViewState,
} from '@/lib/document-breakdown/view-state'
import { BREAKDOWN_KEYS, isBreakdownKey } from '@/lib/document-breakdown/views'
import { page as words, views } from '@/lib/document-breakdown/words'
import { typography } from '@/lib/typography'
import { cn } from '@/lib/utils'

const CHART_FORMS: ChartForm[] = ['flow', 'treeMap']

const SHOWN_AS = {
  flow: {
    list: '@min-[880px]:hidden',
    chart: 'hidden @min-[880px]:block',
    narrowest: FLOW.narrowest,
  },
  treeMap: {
    list: '@min-[640px]:hidden',
    chart: 'hidden @min-[640px]:block',
    narrowest: TREE_MAP.narrowest,
  },
}

const findVisible = (area: HTMLElement | null, selector: string) =>
  [...(area?.querySelectorAll<HTMLElement | SVGElement>(selector) ?? [])].find(
    (element) => element.getClientRects().length > 0
  )

const scrollBehaviour = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth'

export function DocumentBreakdown({ breakdowns }: { breakdowns: Breakdowns }) {
  const trees = useMemo(
    () =>
      Object.fromEntries(
        BREAKDOWN_KEYS.map((key) => [key, growTree(key, breakdowns[key])])
      ) as Trees,
    [breakdowns]
  )
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [page, setPage] = useState(() =>
    readAddress(new URLSearchParams(searchParams), trees)
  )
  const { breakdown, form, limit } = page
  const tree = trees[breakdown]
  const state = page.views[breakdown]
  const { open, excluded, mapRoot, selected } = state

  const counts = useMemo(() => countShown(tree, excluded), [tree, excluded])
  const view: View = { tree, state, counts }
  const layoutView = useMemo(
    (): View => ({
      tree,
      counts,
      state: { ...openingState(tree), open, excluded, mapRoot },
    }),
    [tree, counts, open, excluded, mapRoot]
  )

  const rootRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<HTMLDivElement>(null)
  const exclusionsRef = useRef<HTMLDivElement>(null)
  const detailsRef = useRef<HTMLDivElement>(null)
  const hasOpened = useRef(false)
  const space = useChartSpace(chartRef)
  const shownAs = SHOWN_AS[form]
  const fits = space !== null && space.width >= shownAs.narrowest
  const { card, hide, quiet, handlers } = useHoverCard(selected)

  const show = (next: PageState, history: 'push' | 'replace' = 'replace') => {
    quiet()
    flushSync(() => setPage(next))
    const address = pathname + writeAddress(next, trees)
    if (history === 'push') window.history.pushState(null, '', address)
    else window.history.replaceState(null, '', address)
  }
  const showState = (next: ViewState, changes: Partial<PageState> = {}) =>
    show({
      ...page,
      ...changes,
      views: { ...page.views, [breakdown]: next },
    })

  useEffect(() => {
    const restore = () => {
      const params = new URLSearchParams(window.location.search)
      setPage((latest) => readAddress(params, trees, latest.views))
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [trees])

  const focusIfLost = (selector: string) => {
    const { activeElement } = document
    if (!activeElement || activeElement === document.body)
      findVisible(rootRef.current, selector)?.focus({ preventScroll: true })
  }

  const handleSelect = (box: number | null) => showState(select(state, box))
  const handleClear = () => {
    showState(select(state, null))
    focusIfLost(`[data-select="${selected}"]`)
  }
  const rootWith = (next: ViewState, box: number, showing: 'box' | 'parts') =>
    space
      ? mapRootFor(
          viewOf(tree, next),
          box,
          space.width - TREE_MAP_FRAME,
          space.measure,
          showing
        )
      : 0
  const handleToggle = (box: number) => {
    const inTreeMap = form === 'treeMap' && fits
    const isShownOpen = inTreeMap
      ? box === mapRoot ||
        layoutTreeMap(
          view,
          space.width - TREE_MAP_FRAME,
          space.measure
        ).boxes.get(box)?.open === true
      : open.has(box)
    const next = setOpen(view, box, !isShownOpen)
    showState(
      inTreeMap
        ? {
            ...next,
            mapRoot: rootWith(next, box, isShownOpen ? 'box' : 'parts'),
          }
        : next
    )
    focusIfLost(`[data-toggle="${box}"]`)
  }
  const handleForm = (value: string) => {
    const next = value === 'treeMap' ? 'treeMap' : 'flow'
    if (next === 'flow')
      showState(selected === null ? state : openTo(view, selected), {
        form: next,
      })
    else {
      const start = { ...state, mapRoot: 0 }
      showState(
        {
          ...start,
          mapRoot: selected ? rootWith(start, selected, 'box') : 0,
        },
        { form: next }
      )
    }
  }
  const handleExclude = () => {
    if (selected === null) return
    showState(exclude(view, selected))
    exclusionsRef.current
      ?.querySelector('button')
      ?.focus({ preventScroll: true })
    exclusionsRef.current?.scrollIntoView({
      block: 'nearest',
      behavior: scrollBehaviour(),
    })
  }
  const handlePutBack = (box: number) => {
    showState(putBack(state, box))
    exclusionsRef.current?.focus({ preventScroll: true })
  }
  const handleView = (value: string) => {
    if (isBreakdownKey(value) && value !== breakdown)
      show({ ...page, breakdown: value }, 'push')
  }

  useEffect(() => {
    const clear = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      if (event.target instanceof HTMLInputElement) return
      if (card) hide()
      else if (selected !== null) handleClear()
    }
    window.addEventListener('keydown', clear)
    return () => window.removeEventListener('keydown', clear)
  })

  const headerHeight = useCallback(
    () =>
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          '--site-header-height'
        )
      ) || 0,
    []
  )
  const detailsTop = useCallback(
    () =>
      selected === null
        ? Infinity
        : (detailsRef.current?.getBoundingClientRect().top ?? Infinity),
    [selected]
  )

  useEffect(() => {
    if (!space || hasOpened.current) return
    hasOpened.current = true
    if (selected === null || window.scrollY > 0) return
    const box = findVisible(rootRef.current, `[data-select="${selected}"]`)
    if (box && box.getBoundingClientRect().bottom > detailsTop())
      box.scrollIntoView({ block: 'center' })
  }, [space, selected, detailsTop])

  const chart = {
    view,
    onSelect: handleSelect,
    onToggle: handleToggle,
  }

  return (
    <div ref={rootRef} className="@container">
      <Tabs value={breakdown} onValueChange={handleView}>
        <div className="flex flex-wrap items-center justify-between gap-x-6 border-b border-border">
          <ViewTabs current={breakdown} onShow={handleView} />
          <div className="ml-auto flex shrink-0 items-center gap-3 py-1.5">
            <div className="hidden @min-[640px]:block">
              <SegmentedControl
                label={words.formLabel}
                options={CHART_FORMS.map((value) => ({
                  value,
                  label:
                    value === 'flow' && space && space.width < FLOW.narrowest
                      ? words.forms.list
                      : words.forms[value],
                }))}
                value={form}
                onValueChange={handleForm}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              onClick={() => showState(openingState(tree))}
            >
              {words.reset}
            </Button>
          </div>
        </div>
        <TabsContent
          value={breakdown}
          aria-label={views[breakdown].title}
          aria-labelledby={undefined}
          tabIndex={-1}
          className="mt-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <div className="flex items-baseline gap-2">
              <h2 className={`text-balance ${typography.sectionTitle}`}>
                {views[breakdown].title}
              </h2>
              <DisclosurePopover
                label={words.termsHeading}
                trigger="i"
                triggerClassName={headingMarkClassName}
                contentClassName="w-96"
              >
                <span className="block space-y-2">
                  {words.terms.map((term) => (
                    <span key={term} className="block">
                      {term}
                    </span>
                  ))}
                </span>
              </DisclosurePopover>
            </div>
            <ColourKey />
          </div>
          <p className={`mt-1 ${typography.meta}`}>
            <span className={shownAs.chart}>{readingLine(view, form)}</span>
            <span className={shownAs.list}>{readingLine(view, 'list')}</span>
          </p>
          <div
            ref={exclusionsRef}
            role="status"
            tabIndex={-1}
            className="mt-1 mb-2 flex min-h-7 scroll-mt-[calc(var(--site-header-height,65px)+0.5rem)] flex-wrap items-center gap-x-4 gap-y-1 text-sm outline-none"
          >
            {excluded.length > 0 && (
              <span className="font-medium">{words.excluded}</span>
            )}
            {excluded.map((box) => (
              <span key={box} className="inline-flex items-center gap-2">
                {excludedName(tree, box)}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  aria-label={`${words.undo}: ${excludedName(tree, box)}`}
                  onClick={() => handlePutBack(box)}
                >
                  {words.undo}
                </Button>
              </span>
            ))}
          </div>

          <div className={shownAs.list}>
            <BoxOutline {...chart} />
          </div>
          <div ref={chartRef} />
          <div
            data-chart
            className={cn('min-h-137.5', shownAs.chart)}
            {...handlers}
          >
            {fits && form === 'flow' && (
              <FlowChart
                key={breakdown}
                {...chart}
                layoutView={layoutView}
                space={space}
              />
            )}
            {fits && form === 'treeMap' && (
              <TreeMap
                key={breakdown}
                {...chart}
                layoutView={layoutView}
                space={space}
                onGoTo={(box) =>
                  showState({ ...state, mapRoot: box, lastToggled: null })
                }
              />
            )}
          </div>
          {card && (
            <BoxCard
              view={view}
              target={card}
              headerHeight={headerHeight}
              detailsTop={detailsTop}
            />
          )}

          <SelectionDetails
            view={view}
            ref={detailsRef}
            onDocuments={() =>
              detailsRef.current?.scrollIntoView({
                behavior: scrollBehaviour(),
              })
            }
            onExclude={handleExclude}
            onClear={handleClear}
          />
          {selected !== null && (
            <BoxDocuments
              key={`${breakdown} ${selected}`}
              caption={describe(view, selected).main}
              query={{
                breakdown,
                box: tree.paths[selected],
                excluded: excluded.map((box) => tree.paths[box]),
                search: state.search,
                page: state.page,
                limit,
              }}
              onSearch={(search) => showState({ ...state, search, page: 1 })}
              onPage={(next) => showState({ ...state, page: next })}
              onLimit={(next) =>
                showState({ ...state, page: 1 }, { limit: next })
              }
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ColourKey() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
      <li className="flex items-center gap-1.5">
        <span
          aria-hidden
          className="size-3 rounded-xs bg-un-blue forced-color-adjust-none"
        />
        {words.cited}
      </li>
      <li className="flex items-center gap-1.5">
        <span
          aria-hidden
          className="size-3 rounded-xs border border-neutral-control/65 bg-neutral-border forced-color-adjust-none"
        />
        {words.notCited}
      </li>
    </ul>
  )
}
