'use client'

import { Fragment, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  CircleArrowRight,
} from 'lucide-react'
import { EntityBadge } from '@/components/EntityBadge'
import {
  mandateDetailTableClassName,
  mandateDetailTableHeaderClassName,
  mandateDetailTableCellClassName,
} from '@/components/MandateDetailTable'
import {
  DetailFootnote,
  DetailSectionHeading,
} from '@/components/MandateDetailUi'
import { ChipDot } from '@/components/ui/chip'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ExpenditureMap } from '@/lib/entity-expenditure'
import type { ProgrammeResultsMap } from '@/lib/programme-results'
import { formatBudgetUsd } from '@/lib/format-budget'
import {
  buildResolutionCitationTree,
  resolutionCitationHref,
} from '@/lib/resolution-citation-tree'
import { explainerTexts } from '@/lib/en_text_contents'
import { citationScope } from '@/lib/citation-budget-location'
import {
  FOUNDATIONAL_DOT_LEGEND,
  isFoundational,
  MARK_FOUNDATIONAL_CHIPS_ON_DETAIL_PAGE,
} from '@/lib/foundational'
import type { Entity, Mandate } from '@/types'

interface CitationCountsProps {
  mandate: Mandate
  entities: Entity[]
  expenditures?: ExpenditureMap
  /**
   * Results per tree row id. Null or absent hides the column: result counts
   * exist only for one budget cycle, and the streaming fallback has none yet.
   */
  results?: ProgrammeResultsMap | null
  budgetVersion?: string
}
// The shared table defaults to 14px. Pin headers independently of its scale.
const HEADER_TEXT_STYLE = { fontSize: '12px', fontWeight: 500 } as const
const DEFAULT_SHOWN = 5

/** Entity totals are independent; children are only this resolution's citation sites. */
export function CitationCounts({
  mandate,
  entities,
  expenditures = {},
  results,
  budgetVersion,
}: CitationCountsProps) {
  const [showAll, setShowAll] = useState(false)
  const { tree } = useMemo(
    () => buildResolutionCitationTree(mandate, entities),
    [mandate, entities]
  )
  const text = explainerTexts.mandateDetail.citationCounts
  const locationText = explainerTexts.entitiesAndProgrammes
  const moneyText = explainerTexts.entityExpenditure
  if (!tree.length) return null
  const shown = showAll ? tree : tree.slice(0, DEFAULT_SHOWN)
  const metrics = (
    id: string,
    label: string,
    count: number | null,
    financial: boolean
  ) => {
    const expenditure = expenditures[id]
    const rowResults = results?.[id]
    return (
      <>
        <TableCell
          className={`${mandateDetailTableCellClassName} text-right leading-5 tabular-nums`}
        >
          <span className="grid grid-cols-[minmax(0,1fr)_1rem] items-center gap-1 @min-[52rem]:gap-1.5">
            {count !== null ? (
              <span className="text-right">
                {count.toLocaleString('en-US')}
              </span>
            ) : (
              <span className="text-right text-muted-foreground">—</span>
            )}
            <a
              href={resolutionCitationHref(id, budgetVersion)}
              title={`${locationText.openMandates}: ${label}`}
              aria-label={`${locationText.openMandates}: ${label}`}
              className="rounded-full text-un-blue-text hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <CircleArrowRight className="size-4" aria-hidden />
            </a>
          </span>
        </TableCell>
        <TableCell
          className={`${results ? mandateDetailTableCellClassName : 'py-1 pr-0 pl-0 align-baseline'} text-right leading-5 tabular-nums`}
        >
          {financial &&
            (expenditure?.status === 'matched' ? (
              <a
                href={expenditure.openUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={moneyText.open}
                aria-label={`${moneyText.open}: ${label}, ${formatBudgetUsd(expenditure.amount)}`}
                className="inline-flex items-center gap-0.5 whitespace-nowrap text-un-blue-text hover:underline"
              >
                {formatBudgetUsd(expenditure.amount)}
                <ArrowUpRight className="size-3 shrink-0" aria-hidden />
              </a>
            ) : (
              <span
                className="block text-right text-muted-foreground"
                title={
                  expenditure?.status === 'unavailable'
                    ? moneyText.unavailable[expenditure.reason]
                    : moneyText.loading
                }
              >
                {expenditure ? locationText.unavailable : '—'}
              </span>
            ))}
        </TableCell>
        {results && (
          <TableCell className="py-1 pr-0 pl-0 text-right align-baseline leading-5 tabular-nums">
            {rowResults ? (
              <a
                href={rowResults.href}
                target="_blank"
                rel="noopener noreferrer"
                title={locationText.openResults}
                aria-label={`${locationText.openResults}: ${label}, ${rowResults.count.toLocaleString('en-US')}`}
                className="inline-flex items-center gap-0.5 whitespace-nowrap text-un-blue-text hover:underline"
              >
                {rowResults.count.toLocaleString('en-US')}
                <ArrowUpRight className="size-3 shrink-0" aria-hidden />
              </a>
            ) : (
              <span className="text-muted-foreground">–</span>
            )}
          </TableCell>
        )}
      </>
    )
  }
  const entityBadge = (entity: (typeof tree)[number], marked: boolean) => (
    <div className="flex min-w-0 items-center gap-1.5 whitespace-nowrap">
      <EntityBadge
        entity={entity.entity}
        entityLong={entity.entityLong}
        className="font-normal"
        truncate
      />
      {marked && <ChipDot />}
    </div>
  )
  const programmeLine = (
    entry: { identifier: string; title: string },
    key?: number
  ) => {
    const line = [entry.identifier, entry.title].filter(Boolean).join(': ')
    return (
      <span
        key={key}
        className="block break-words text-muted-foreground @min-[52rem]:truncate"
        title={line}
      >
        {line}
      </span>
    )
  }
  return (
    <section className="@container space-y-3">
      <DetailSectionHeading
        hint={`${tree.length} ${tree.length === 1 ? text.entity : text.entities}`}
        howTo={text.howTo}
        disclaimer={text.disclaimer}
      >
        {text.title}
      </DetailSectionHeading>
      <Table className={`${mandateDetailTableClassName} min-w-[30rem]`}>
        <colgroup>
          <col />
          <col className="w-24 @min-[52rem]:w-28" />
          <col className="w-24 @min-[52rem]:w-32" />
          {results && <col className="w-16 @min-[52rem]:w-20" />}
        </colgroup>
        <TableHeader className={mandateDetailTableHeaderClassName}>
          <TableRow>
            <TableHead
              style={HEADER_TEXT_STYLE}
              className="h-auto px-0 py-1 pr-3 text-left align-top"
            >
              {text.location}
            </TableHead>
            <TableHead
              style={HEADER_TEXT_STYLE}
              className="h-auto px-0 py-1 pr-3 text-right align-top"
            >
              {text.mandates}
            </TableHead>
            <TableHead
              style={HEADER_TEXT_STYLE}
              className={`h-auto px-0 py-1 text-right align-top ${results ? 'pr-3' : ''}`}
            >
              {text.expenditure}
            </TableHead>
            {results && (
              <TableHead
                style={HEADER_TEXT_STYLE}
                className="h-auto px-0 py-1 text-right align-top"
                title={locationText.resultsNote}
              >
                {text.results}
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map((entity) => {
            const showEntityRow =
              entity.children.length === 0 ||
              entity.children.some(
                (child) => citationScope(child.location).subprogramme === null
              )
            const marked =
              MARK_FOUNDATIONAL_CHIPS_ON_DETAIL_PAGE &&
              isFoundational(entity.entity, mandate.foundational_entities ?? [])
            return (
              <Fragment key={entity.id}>
                {showEntityRow && (
                  <TableRow>
                    <TableCell
                      className={`${mandateDetailTableCellClassName} overflow-hidden leading-5`}
                      title={entity.entityLong ?? entity.entity}
                    >
                      {entityBadge(entity, marked)}
                      {entity.programmeEntries.map((entry, index) =>
                        programmeLine(entry, index)
                      )}
                    </TableCell>
                    {metrics(
                      entity.id,
                      entity.entityLong ?? entity.entity,
                      entity.count,
                      true
                    )}
                  </TableRow>
                )}
                {entity.children
                  .filter(
                    (child) =>
                      citationScope(child.location).subprogramme !== null
                  )
                  .map((child) => (
                    <TableRow key={child.id}>
                      <TableCell
                        className={`${mandateDetailTableCellClassName} overflow-hidden leading-5`}
                      >
                        {!showEntityRow && entityBadge(entity, marked)}
                        <div className={showEntityRow ? 'pl-4' : undefined}>
                          {programmeLine(child)}
                        </div>
                      </TableCell>
                      {metrics(
                        child.id,
                        child.label,
                        child.count,
                        child.financial
                      )}
                    </TableRow>
                  ))}
              </Fragment>
            )
          })}
        </TableBody>
      </Table>
      {tree.length > DEFAULT_SHOWN && (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          aria-expanded={showAll}
          className="inline-flex items-center gap-1 text-sm font-medium text-un-blue-text hover:underline"
        >
          {showAll ? (
            <ChevronUp className="size-3" aria-hidden />
          ) : (
            <ChevronDown className="size-3" aria-hidden />
          )}
          {showAll ? text.showFewer : `${text.showAll} ${tree.length}`}
        </button>
      )}
      <p className="text-sm text-muted-foreground">
        {moneyText.note} {moneyText.overview}{' '}
        <Link
          href="/secretariat/entities-and-programs"
          className="text-un-blue-text underline underline-offset-2 hover:text-foreground"
        >
          {explainerTexts.secretariatNavigation.entitiesAndPrograms}
        </Link>
        .
      </p>
      {MARK_FOUNDATIONAL_CHIPS_ON_DETAIL_PAGE &&
        tree.some((e) =>
          isFoundational(e.entity, mandate.foundational_entities ?? [])
        ) && <DetailFootnote>{FOUNDATIONAL_DOT_LEGEND}</DetailFootnote>}
    </section>
  )
}
