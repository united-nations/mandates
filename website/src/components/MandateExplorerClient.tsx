'use client'

import { ExportMenu } from '@/components/ExportMenu'
import { useState, type ReactNode } from 'react'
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
}

export function MandateExplorerClient({
  filteredSummary,
  data,
  versions,
  activeVersionSlug,
  foldedToolbar = false,
  defaultPageSize = 15,
}: MandateExplorerClientProps) {
  const { filters, setFilter } = useFilters()
  const searchParams = useSearchParams()

  const { visibleColumns, handleToggleColumn, handleResetColumns } =
    useColumnVisibility()

  const pageSize = parseInt(
    searchParams.get('limit') || String(defaultPageSize),
    10
  )
  // The folded toolbar opens by itself when one of its options is in use.
  const [toolbarOpen, setToolbarOpen] = useState(
    filters.group === '1' || !!filters.cited
  )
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
      {/* Registry totals and view navigation live in the shared card tabs;
          charts are available at /secretariat/analytics.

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
          {foldedToolbar ? (
            <div className="mb-4">
              <button
                type="button"
                aria-expanded={toolbarOpen}
                aria-controls="table-options"
                onClick={() => setToolbarOpen((open) => !open)}
                className="inline-flex items-center gap-1.5 text-sm text-un-blue hover:underline"
              >
                <SlidersHorizontal aria-hidden className="size-4" />
                {toolbarOpen
                  ? 'Hide table options'
                  : 'Table options: versions, budget, columns'}
              </button>
              <div id="table-options" hidden={!toolbarOpen} className="mt-3">
                {toolbar}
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

          {hasDocumentScope(filters) && (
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
              visibleColumns={visibleColumns}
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
        </div>
      </div>
    </div>
  )
}
