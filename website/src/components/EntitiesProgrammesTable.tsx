'use client'

import { useState } from 'react'
import { SearchInput } from '@un-eosg/ui/components/search-input'
import { searchTableRows } from '@/lib/table-search'
import { clusterProgrammeRows } from '@/lib/programme-cluster-filter'
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  CircleArrowRight,
} from 'lucide-react'
import Link from 'next/link'
import { budgetLocationHref } from '@/lib/budget-location-links'
import { EntityBadge } from '@/components/EntityBadge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { EntityProgrammeRow } from '@/lib/entities-programmes-tree'
import type { ExpenditureMap } from '@/lib/entity-expenditure'
import type { ProgrammeResultsMap } from '@/lib/programme-results'
import { formatBudgetUsd } from '@/lib/format-budget'
import { explainerTexts } from '@/lib/en_text_contents'
import { HierarchicalSingleSelect } from '@un-eosg/ui/components/hierarchical-single-select'

export interface ProgrammeCluster {
  id: string
  title: string
  nodeIds: string[]
  unsupportedCount?: number
  reason?: string
}

export function EntitiesProgrammesTable({
  rows,
  expenditures,
  results,
  budgetVersion,
  clusters,
}: {
  rows: EntityProgrammeRow[]
  expenditures: ExpenditureMap
  /** Null hides the column: result counts exist only for one budget cycle. */
  results: ProgrammeResultsMap | null
  budgetVersion: string
  clusters?: ProgrammeCluster[]
}) {
  const text = explainerTexts.entitiesAndProgrammes
  const moneyText = explainerTexts.entityExpenditure
  // Exceptions to the default: ancestors open, entity children collapsed.
  const [toggled, setToggled] = useState<Set<string>>(() => new Set())
  const [query, setQuery] = useState('')
  const [selectedClusterId, setSelectedClusterId] = useState<string | null>(
    null
  )
  const searching = Boolean(query.trim())
  const clusterSelected = selectedClusterId !== null
  const selectedCluster = clusters?.find(
    (cluster) => cluster.id === selectedClusterId
  )
  const filtered = searching || clusterSelected
  const visible = new Set<string>()
  const visibleRows = clusterSelected
    ? clusterProgrammeRows(rows, selectedCluster?.nodeIds ?? [], query)
    : searching
      ? searchTableRows(rows, query, (row) =>
          [row.label, row.detail, row.entityCode].filter(Boolean).join(' ')
        )
      : rows.filter((row) => {
          if (row.parentId && !visible.has(row.parentId)) return false
          const open =
            row.kind === 'entity' ? toggled.has(row.id) : !toggled.has(row.id)
          if (open) visible.add(row.id)
          return true
        })
  const toggle = (id: string) =>
    setToggled((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {clusters && clusters.length > 0 && (
          <HierarchicalSingleSelect
            label={text.cluster}
            getLabel={(value) =>
              value === 'all'
                ? text.cluster
                : (clusters.find(
                    (cluster) => `cluster:${cluster.id}` === value
                  )?.title ?? text.cluster)
            }
            groups={[
              { id: 'all', label: text.allClusters, children: [] },
              ...clusters.map((cluster) => ({
                id: `cluster:${cluster.id}`,
                label: cluster.title,
                children: [],
              })),
            ]}
            selected={
              selectedClusterId === null
                ? 'all'
                : `cluster:${selectedClusterId}`
            }
            onChange={(value) =>
              setSelectedClusterId(
                value === 'all' ? null : value.slice('cluster:'.length)
              )
            }
            searchPlaceholder={text.searchClusters}
            clearSearchLabel={text.clearClusterSearch}
            noResultsLabel={text.noClusterOptions}
            footer={<p>{text.clusterDisclaimer}</p>}
          />
        )}
        <div className="w-64 max-w-full">
          <SearchInput
            variant="border-bottom"
            aria-label={text.search}
            placeholder={text.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            showClear
            onClear={() => setQuery('')}
          />
        </div>
      </div>
      {selectedCluster?.reason && (
        <p role="status" className="text-sm text-muted-foreground">
          {selectedCluster.reason}
        </p>
      )}
      {rows.length === 0 ? (
        <p>{text.empty}</p>
      ) : (
        <Table className="table-fixed [--budget-indent:4px] sm:[--budget-indent:16px]">
          <TableHeader>
            <TableRow>
              <TableHead className="h-8 px-2">{text.location}</TableHead>
              <TableHead
                className="h-8 w-24 px-1 text-right sm:w-37 sm:px-2"
                title={text.coverage}
              >
                {text.documents}
              </TableHead>
              <TableHead
                className="h-8 w-24 pr-1 pl-3 text-right sm:w-36 sm:pr-2 sm:pl-4"
                title={text.moneyNote}
              >
                {text.expenditure}
              </TableHead>
              {results && (
                <TableHead
                  className="h-8 w-16 px-1 text-right sm:w-24 sm:px-2"
                  title={text.resultsNote}
                >
                  {text.results}
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={results ? 4 : 3}
                  className="px-2 py-3 text-muted-foreground"
                >
                  {text.noResults}
                </TableCell>
              </TableRow>
            )}
            {visibleRows.map((row) => {
              const open =
                filtered ||
                (row.kind === 'entity'
                  ? toggled.has(row.id)
                  : !toggled.has(row.id))
              const expenditure = expenditures[row.id]
              // Section, entity and subprogramme rows carry money and results.
              const showExpenditure =
                row.kind === 'section' ||
                row.kind === 'entity' ||
                row.kind === 'subprogramme'
              const rowResults = results?.[row.id]
              const mandateHref =
                row.citationAvailable === false
                  ? undefined
                  : budgetLocationHref(row, budgetVersion)
              return (
                <TableRow key={row.id}>
                  <TableCell
                    className="overflow-hidden px-1 py-1 leading-5 sm:px-2"
                    title={[row.label, row.detail].filter(Boolean).join(' — ')}
                  >
                    <div
                      style={{
                        paddingLeft: `calc(var(--budget-indent) * ${row.depth})`,
                      }}
                      className="min-w-0 whitespace-nowrap"
                    >
                      {row.hasChildren ? (
                        <button
                          type="button"
                          disabled={filtered}
                          onClick={() => toggle(row.id)}
                          aria-expanded={open}
                          aria-label={`${open ? text.collapse : text.expand} ${row.label}`}
                          className="flex w-full min-w-0 items-center gap-1.5 text-left font-medium hover:text-un-blue-text"
                        >
                          {open ? (
                            <ChevronDown
                              className="size-4 shrink-0"
                              aria-hidden
                            />
                          ) : (
                            <ChevronRight
                              className="size-4 shrink-0"
                              aria-hidden
                            />
                          )}
                          {row.kind === 'entity' ? (
                            <EntityBadge
                              entity={row.label}
                              entityLong={row.detail}
                              className="font-normal"
                            />
                          ) : (
                            <span className="truncate">{row.label}</span>
                          )}
                          {row.detail && (
                            <span className="truncate font-normal text-muted-foreground">
                              {row.detail}
                            </span>
                          )}
                        </button>
                      ) : (
                        <span className="flex min-w-0 items-center gap-1.5 pl-[22px]">
                          {row.kind === 'entity' ? (
                            <EntityBadge
                              entity={row.label}
                              entityLong={row.detail}
                              className="font-normal"
                            />
                          ) : (
                            <span className="truncate">{row.label}</span>
                          )}
                          {row.detail && (
                            <span className="truncate font-normal text-muted-foreground">
                              {row.detail}
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="px-1 py-1 text-right leading-5 tabular-nums sm:px-2">
                    <span className="grid w-full grid-cols-[minmax(0,1fr)_1rem] items-center gap-1 sm:gap-1.5">
                      <span className="text-right">
                        {row.count.toLocaleString('en-US')}
                      </span>
                      {mandateHref && (
                        <Link
                          href={mandateHref}
                          prefetch={false}
                          aria-label={`${text.openMandates}: ${row.label}`}
                          title={`${text.openMandates}: ${row.label}`}
                          className="shrink-0 rounded-full text-un-blue-text hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          <CircleArrowRight className="size-4" aria-hidden />
                        </Link>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="py-1 pr-1 pl-3 text-right leading-5 tabular-nums sm:pr-2 sm:pl-4">
                    {showExpenditure &&
                      (expenditure?.status === 'matched' ? (
                        <a
                          href={expenditure.openUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={moneyText.open}
                          aria-label={`${moneyText.open}: ${row.label}, ${formatBudgetUsd(expenditure.amount)}`}
                          className="inline-flex items-center gap-0.5 whitespace-nowrap text-un-blue-text hover:underline"
                        >
                          {formatBudgetUsd(expenditure.amount)}
                          <ArrowUpRight
                            className="size-3 shrink-0"
                            aria-hidden
                          />
                        </a>
                      ) : (
                        <span
                          className="text-muted-foreground"
                          title={
                            expenditure?.status === 'unavailable'
                              ? expenditure.reason === 'not_matched'
                                ? text.unavailableScope
                                : moneyText.unavailable[expenditure.reason]
                              : moneyText.unavailable.source_unavailable
                          }
                        >
                          {text.unavailable}
                        </span>
                      ))}
                  </TableCell>
                  {results && (
                    <TableCell className="px-1 py-1 text-right leading-5 tabular-nums sm:px-2">
                      {!showExpenditure ? null : rowResults ? (
                        <a
                          href={rowResults.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={text.openResults}
                          aria-label={`${text.openResults}: ${row.label}, ${rowResults.count.toLocaleString('en-US')}`}
                          className="inline-flex items-center gap-0.5 whitespace-nowrap text-un-blue-text hover:underline"
                        >
                          {rowResults.count.toLocaleString('en-US')}
                          <ArrowUpRight
                            className="size-3 shrink-0"
                            aria-hidden
                          />
                        </a>
                      ) : (
                        <span className="text-muted-foreground">–</span>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
