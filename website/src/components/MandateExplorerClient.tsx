'use client'

import { ExportMenu } from '@/components/ExportMenu'
import { type ReactNode } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { ActiveFilters } from '@/components/ActiveFilters'
import { hasDocumentScope } from '@/lib/document-filter-scope'

import { FilterControls } from '@/components/FilterControls'
import {
  CitationBudgetSelect,
  CitedMandatesToggle,
} from '@/components/MandateScopeControls'
import { PaginationControls } from '@/components/PaginationControls'
import { Switch } from '@/components/ui/switch'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useFilters } from '@/contexts/FilterContext'
import { explainerTexts } from '@/lib/en_text_contents'
import type { BudgetVersion } from '@/lib/data/budget-documents'
import type { ApiResponse } from '@/types'
import { useSearchParams } from 'next/navigation'
import { ColumnPicker } from './table/ColumnPicker'
import { MandateCompactList } from './table/MandateCompactList'
import { MandateDataTable } from './table/MandateDataTable'
import { DEFAULT_VISIBLE_COLUMNS } from './table/MandateColumns'
import { useColumnVisibility } from './table/useColumnVisibility'
// import { YearBarCard } from './YearBarCard' // Years card hidden — see summary cards section

interface MandateExplorerClientProps {
  filteredSummary?: ReactNode
  data: ApiResponse
  versions: BudgetVersion[]
  activeVersionSlug: string
  /** The home: the search is above the page and the main filters are a
   * sentence, so the toolbar (scope, versions, budget, columns) folds under
   * one button, and the search field is not repeated. */
  foldedToolbar?: boolean
  /** Rows per page when the address does not say (15). */
  defaultPageSize?: number
  /** With `foldedToolbar`: the filter sentence, on one row with the
   * "Options" button, right above the table. */
  lead?: ReactNode
  /** The order control, on the line under `lead`. */
  order?: ReactNode
  /** A preview of the table (landing page): the same rows and look, with
   * no toolbar, no header filters and no pagination; this node (a link to
   * the full table) takes the place of the pagination. */
  preview?: ReactNode
}

export function MandateExplorerClient({
  filteredSummary,
  data,
  versions,
  activeVersionSlug,
  foldedToolbar = false,
  defaultPageSize = 15,
  lead,
  order,
  preview,
}: MandateExplorerClientProps) {
  const { filters, setFilter } = useFilters()
  const searchParams = useSearchParams()

  const { visibleColumns, handleToggleColumn, handleResetColumns } =
    useColumnVisibility()

  const pageSize = parseInt(
    searchParams.get('limit') || String(defaultPageSize),
    10
  )
  // The "Options" button shows a dot while one of its options is changed.
  const columnsChanged =
    visibleColumns.size !== DEFAULT_VISIBLE_COLUMNS.size ||
    [...visibleColumns].some((id) => !DEFAULT_VISIBLE_COLUMNS.has(id))
  const optionsChanged =
    filters.group === '1' || !!filters.ppb_version || columnsChanged
  const { mandates, pagination, filterOptions, reference, sidebar } = data
  const allOrgans = reference?.organs || []
  const allEntities = reference?.entities || []

  // Organ/entity citation counts drive the table's column filters.
  const organs = sidebar?.organs || []
  const entities = sidebar?.entities || []

  const groupToggle = (
    <Tooltip>
      <TooltipTrigger asChild>
        <label
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 text-sm whitespace-nowrap transition-colors ${
            filters.group === '1'
              ? 'font-medium text-foreground'
              : 'text-muted-foreground'
          }`}
        >
          <Switch
            checked={filters.group === '1'}
            onCheckedChange={(checked) =>
              setFilter('group', checked ? '1' : undefined)
            }
          />
          Group versions
        </label>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-xs">
        {explainerTexts.versionMatching.groupTooltip}
      </TooltipContent>
    </Tooltip>
  )

  const toolbar = (
    <div className="flex flex-wrap items-center gap-3">
      <CitedMandatesToggle />
      {groupToggle}
      <CitationBudgetSelect
        versions={versions}
        activeVersionSlug={activeVersionSlug}
      />
      {/* Only meaningful for the desktop table; the mobile compact
              list has no columns to toggle. */}
      <div className="hidden lg:block">
        <ColumnPicker
          visibleColumns={visibleColumns}
          onToggle={handleToggleColumn}
          onReset={handleResetColumns}
          facets={{
            organCounts: organs,
            entityCounts: entities,
            filterOptions,
          }}
        />
      </div>
    </div>
  )

  return (
    <div>
      {/* Registry totals and view navigation live in the shared card tabs.

          Years card still hidden — keep code for potential re-enable:
          {filterOptions.yearRange && (
            <YearBarCard
              yearDistribution={filterOptions.yearDistributionUnfiltered ?? filterOptions.yearDistribution}
            />
          )}
      */}

      <div>
        {/* Active filters sit above the explorer; citation scope is in its toolbar.

            Table band: the table and everything that operates on it — search,
            the group/scope/column toggles, and pagination — share one width so
            the toolbar stays aligned with the table edges. That width is the
            page's own max-w-6xl and is deliberately fixed, so the band stays
            flush with the heading and the explore cards above it. When the
            column set outgrows it the table scrolls sideways rather than the
            band widening. */}
        <div className="mx-auto max-w-6xl px-6 md:px-12 lg:px-16">
          {preview ? null : foldedToolbar ? (
            // Line 1: the filter sentence. Line 2: the order (every choice
            // visible) and the table options.
            <div className="mb-4 space-y-3">
              {lead}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {order}
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-un-blue data-[state=open]:bg-accent data-[state=open]:text-foreground"
                    >
                      <SlidersHorizontal aria-hidden className="size-4" />
                      Options
                      {optionsChanged && (
                        <>
                          <span
                            aria-hidden
                            className="size-1.5 rounded-full bg-un-blue"
                          />
                          <span className="sr-only">(changed)</span>
                        </>
                      )}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    align="end"
                    className="w-80 space-y-4 text-sm"
                  >
                    <div>
                      <label className="flex cursor-pointer items-center justify-between gap-3 font-medium">
                        Group versions
                        <Switch
                          aria-describedby="options-group-help"
                          checked={filters.group === '1'}
                          onCheckedChange={(checked) =>
                            setFilter('group', checked ? '1' : undefined)
                          }
                        />
                      </label>
                      <p
                        id="options-group-help"
                        className="mt-1 text-muted-foreground"
                      >
                        {explainerTexts.versionMatching.groupTooltip}
                      </p>
                    </div>
                    <div role="group" aria-labelledby="options-citations">
                      <p id="options-citations" className="font-medium">
                        Citations from
                      </p>
                      <div className="-ms-1.5 mt-1">
                        <CitationBudgetSelect
                          versions={versions}
                          activeVersionSlug={activeVersionSlug}
                        />
                      </div>
                    </div>
                    <div
                      role="group"
                      aria-labelledby="options-columns"
                      className="hidden lg:block"
                    >
                      <p id="options-columns" className="font-medium">
                        Columns
                      </p>
                      <div className="-ms-1.5 mt-1">
                        <ColumnPicker
                          visibleColumns={visibleColumns}
                          onToggle={handleToggleColumn}
                          onReset={handleResetColumns}
                          facets={{
                            organCounts: organs,
                            entityCounts: entities,
                            filterOptions,
                          }}
                        />
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          ) : (
            <div className="mb-4">
              <FilterControls
                entitiesData={allEntities}
                allOrgans={allOrgans}
                toolbarSlot={toolbar}
              />
            </div>
          )}

          {!preview && hasDocumentScope(filters) && (
            <div className="mb-4">
              <ActiveFilters
                entitiesData={allEntities}
                allOrgans={allOrgans}
                citedVersionLabel={
                  versions.find((version) => version.slug === activeVersionSlug)
                    ?.display_name
                }
              />
              {filteredSummary}
            </div>
          )}

          {/* Data table (desktop) */}
          <div className="hidden lg:block">
            <MandateDataTable
              mandates={mandates}
              organsData={allOrgans}
              entitiesData={allEntities}
              organCounts={organs}
              entityCounts={entities}
              filterOptions={filterOptions}
              visibleColumns={
                preview ? DEFAULT_VISIBLE_COLUMNS : visibleColumns
              }
              staticHeader={Boolean(preview)}
            />
          </div>

          {/* Compact list (mobile) */}
          <div className="block lg:hidden">
            <MandateCompactList
              mandates={mandates}
              organsData={allOrgans}
              entitiesData={allEntities}
            />
          </div>

          {preview ? (
            <div className="mt-4">{preview}</div>
          ) : (
            <div className="mt-4">
              <PaginationControls
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                pageSize={pageSize}
                totalItems={pagination.totalItems}
                trailingAction={
                  <ExportMenu
                    totalDocuments={
                      filters.group === '1' ? undefined : pagination.totalItems
                    }
                    minimumDocuments={
                      filters.group === '1' ? pagination.totalItems : undefined
                    }
                  />
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
