import { OpenTargetGroup } from './OpenTargetGroup'
import Link from 'next/link'
import { groupAgendaNodes, type AgendaNode } from '@/lib/agenda-tree'
import { agendaScopeHref } from '@/lib/agenda-scope-client'
import { scHeadingDisplayTitle } from '@/lib/sc-agenda'
import styles from './body.module.css'
import { src } from './src-attrs'

export type ReportLink = { count: number; href: string } | null

const n = (value: number) => value.toLocaleString('en')

export type Counts = (node: AgendaNode) => {
  mandates: number
  elections: number
}

function Row({
  node,
  reports,
  sc,
  counts,
}: {
  node: AgendaNode
  reports: ReportLink | undefined
  sc: boolean
  counts: Counts
}) {
  const { mandates, elections } = counts(node)
  const title = sc
    ? scHeadingDisplayTitle(node.titles[0] ?? '')
    : node.titles[0]
  return (
    <li
      id={`item-${node.token}`}
      className={styles.itemRow}
      data-sc={sc ? '' : undefined}
      style={{ paddingInlineStart: `${node.depth * 1.25}rem` }}
    >
      <span
        className={styles.itemNumber}
        {...src(
          'data',
          sc ? 'lib/data/sc-agenda-years.json heading' : 'agenda item number'
        )}
      >
        {sc ? `${node.meetingCount ?? 0}` : node.item}
      </span>
      <span
        className={styles.itemTitle}
        {...src(
          'data',
          sc
            ? 'lib/data/sc-agenda-years.json (research.un.org)'
            : 'un_daily_mirror.igov_agenda_items.title / hrc-agenda-snapshot.json'
        )}
      >
        {title || 'No title in the source'}
      </span>
      <span className={styles.itemCount}>
        {mandates > 0 ? (
          <Link
            href={agendaScopeHref(node.scope)}
            aria-label={`${n(mandates)} mandates${elections ? ` (and ${elections} elections, not counted)` : ''} under ${sc ? '' : `item ${node.item}: `}${title}`}
            {...src(
              'data',
              'agenda_items of unified_documents and digitallibrary.documents (agenda-items.ts)'
            )}
          >
            {n(mandates)}
          </Link>
        ) : elections > 0 ? (
          <Link
            href={agendaScopeHref(node.scope)}
            className={styles.zero}
            title={`${elections} elections or appointments, not counted as mandates`}
            {...src('data', 'lib/elections.ts (title rule)')}
          >
            0<small> · {n(elections)} el.</small>
          </Link>
        ) : (
          <span className={styles.zero} aria-label="No mandates">
            0
          </span>
        )}
      </span>
      {!sc && (
        <span className={styles.itemCount}>
          {reports === null ? (
            <span className={styles.zero} aria-label="Not available">
              –
            </span>
          ) : reports && reports.count > 0 ? (
            <Link
              href={reports.href}
              aria-label={`${n(reports.count)} linked reports under ${sc ? '' : `item ${node.item}: `}${title}`}
              {...src(
                'data',
                'linked SG reports: digitallibrary.documents.agenda_items'
              )}
            >
              {n(reports.count)}
            </Link>
          ) : (
            <span className={styles.zero} aria-label="No linked reports">
              0
            </span>
          )}
        </span>
      )}
    </li>
  )
}

/** The agenda of one session: items (grouped under the source headings
 * where there are any) with their mandates and linked reports. */
export function AgendaTable({
  nodes,
  reportsFor,
  sc,
  count,
}: {
  nodes: AgendaNode[]
  /** Linked reports per item; null when the source cannot tell. */
  reportsFor: (node: AgendaNode) => ReportLink
  /** SC: no Reports column (the meetings record does not tag reports). */
  sc: boolean
  /** Mandates and elections per item (elections are not mandates). */
  count: Counts
}) {
  const entries = groupAgendaNodes(nodes)
  const head = (
    <div className={styles.itemHead} data-sc={sc ? '' : undefined} aria-hidden>
      <span>{sc ? 'Meetings' : 'Item'}</span>
      <span>{sc ? 'Matter considered' : 'Title'}</span>
      <span>Mandates</span>
      {!sc && <span>Reports</span>}
    </div>
  )
  const groups: { label: string | null; nodes: AgendaNode[] }[] = []
  for (const entry of entries) {
    if (entry.kind === 'group') groups.push({ label: entry.label, nodes: [] })
    else {
      if (!groups.length || (!entry.groupId && groups.at(-1)!.label !== null))
        groups.push({ label: null, nodes: [] })
      groups.at(-1)!.nodes.push(entry.node)
    }
  }
  const list = (items: AgendaNode[]) => (
    <ol className={styles.items}>
      {items.map((node) => (
        <Row
          key={node.id}
          node={node}
          reports={reportsFor(node)}
          sc={sc}
          counts={count}
        />
      ))}
    </ol>
  )
  if (groups.every((group) => group.label === null))
    return (
      <div className={styles.agendaFrame}>
        {head}
        {list(nodes)}
      </div>
    )
  return (
    <div className={styles.agendaFrame}>
      <OpenTargetGroup />
      {head}
      {groups.map((group, index) => {
        if (!group.label) return <div key={index}>{list(group.nodes)}</div>
        const withMandates = group.nodes.filter(
          (node) => count(node).mandates > 0
        ).length
        return (
          <details
            key={group.label}
            className={styles.agendaGroup}
            open={index === 0}
          >
            <summary>
              <span
                {...src(
                  'data',
                  'un_daily_mirror.igov_agenda_items.data.AG_Heading'
                )}
              >
                {group.label}
              </span>
              <small>
                {group.nodes.length} items · {withMandates} with mandates
              </small>
            </summary>
            {list(group.nodes)}
          </details>
        )
      })}
    </div>
  )
}
