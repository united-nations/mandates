'use client'

import { useState, type CSSProperties } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowUpRight, ChevronRight, Search, X } from 'lucide-react'
import { searchText, toneStyle } from '@/lib/system-directory'
import type { DirectoryGroup, DirectoryOrg } from './model'
import { OrgPanel } from './OrgPanel'
import styles from './directory.module.css'

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`

const groupId = (key: string) =>
  `group-${key.toLowerCase().replace(/\W+/g, '-')}`

/** Replace one query parameter without a navigation (Next keeps
 * useSearchParams in step with the History API). */
function setParam(name: string, value: string | null) {
  const params = new URLSearchParams(window.location.search)
  if (value) params.set(name, value)
  else params.delete(name)
  const query = params.toString()
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
  )
}

/** The directory: a search, a jump list to the groups, the cards of each
 * group, and the side panel of one organization (`?org=<code>`). As the
 * "Type of organization" view of the Organizations page of UN Results. */
export function DirectoryExplorer({
  groups,
  focalPoints,
}: {
  groups: DirectoryGroup[]
  /** Focal points per entity code (the focal-point directory). */
  focalPoints: Record<string, number>
}) {
  const params = useSearchParams()
  const [query, setQuery] = useState('')
  const orgs = groups.flatMap((group) => group.orgs)
  const open = orgs.find((org) => org.code === params.get('org')) ?? null

  const terms = searchText([query]).split(/\s+/).filter(Boolean)
  const matches = (org: DirectoryOrg) =>
    terms.every((term) => org.search.includes(term))
  const shown = groups
    .map((group) => ({ ...group, orgs: group.orgs.filter(matches) }))
    .filter((group) => group.orgs.length > 0)
  const count = shown.reduce((sum, group) => sum + group.orgs.length, 0)

  return (
    <>
      <div className={styles.toolbar}>
        <label className={styles.search}>
          <Search aria-hidden className={styles.searchIcon} />
          <span className="sr-only">Search organizations and bodies</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search an organization or a governing body"
          />
          {query && (
            <button
              type="button"
              className={styles.searchClear}
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X aria-hidden />
            </button>
          )}
        </label>
        <p className={styles.count} aria-live="polite">
          <strong>{count}</strong>{' '}
          {count === 1 ? 'organization' : 'organizations'}
        </p>
      </div>

      {!terms.length && (
        <nav aria-label="Types of organization" className={styles.jumpList}>
          <ul>
            {groups.map((group) => (
              <li key={group.key}>
                <a href={`#${groupId(group.key)}`}>{group.name}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {shown.length === 0 && (
        <div className={styles.empty}>
          <p>No organization or governing body matches “{query}”.</p>
          <button
            type="button"
            className={styles.textButton}
            onClick={() => setQuery('')}
          >
            Show all organizations
          </button>
        </div>
      )}

      {shown.map((group) => {
        const main = group.orgs.filter((org) => !org.regionalCommission)
        const commissions = group.orgs.filter((org) => org.regionalCommission)
        return (
          <section
            key={group.key}
            id={groupId(group.key)}
            aria-labelledby={`${groupId(group.key)}-title`}
            className={styles.group}
            style={toneStyle(group.color) as CSSProperties}
          >
            <h2
              id={`${groupId(group.key)}-title`}
              className={styles.groupTitle}
            >
              {group.name}
            </h2>
            <p className={styles.groupDescription}>{group.description}</p>
            <CardGrid orgs={main} onOpen={(org) => setParam('org', org.code)} />
            {commissions.length > 0 && (
              <>
                <h3 className={styles.subHeading}>
                  Regional commissions
                  <span>
                    {' '}
                    · part of the UN Secretariat, reporting to ECOSOC
                  </span>
                </h3>
                <CardGrid
                  orgs={commissions}
                  onOpen={(org) => setParam('org', org.code)}
                />
              </>
            )}
          </section>
        )
      })}

      <OrgPanel
        org={open}
        focalPoints={focalPoints}
        groupName={
          open ? groups.find((group) => group.key === open.group)?.name : ''
        }
        onClose={() => setParam('org', null)}
      />
    </>
  )
}

function CardGrid({
  orgs,
  onOpen,
}: {
  orgs: DirectoryOrg[]
  onOpen: (org: DirectoryOrg) => void
}) {
  if (orgs.length === 0) return null
  return (
    <ul className={styles.grid} data-single={orgs.length === 1 || undefined}>
      {orgs.map((org) => (
        <li key={org.code}>
          <OrgCard org={org} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  )
}

export function Monogram({ org }: { org: DirectoryOrg }) {
  return (
    <span
      aria-hidden
      className={styles.logo}
      data-long={org.monogram.length > 4 || undefined}
    >
      {org.monogram}
    </span>
  )
}

/** An organization, in the same three rows on every card (the rows line
 * up across a grid row, as on UN Results):
 * 1. monogram, acronym and plain name;
 * 2. its governing bodies, in a quiet warm grey frame;
 * 3. grey link pills: its mandates here, UN Results, Open UN.
 * The acronym opens the panel; the whole card is its click target. */
function OrgCard({
  org,
  onOpen,
}: {
  org: DirectoryOrg
  onOpen: (org: DirectoryOrg) => void
}) {
  const bodies = org.bodies.slice(0, 3)
  const more = org.bodies.length - bodies.length
  const resources = org.mandateSources.length + org.resources.length
  return (
    <article className={styles.card}>
      <div className={styles.cardHead}>
        <Monogram org={org} />
        <div className="min-w-0">
          <h3 className={styles.cardTitle}>
            <button
              type="button"
              className={styles.cardOpen}
              onClick={() => onOpen(org)}
              aria-haspopup="dialog"
            >
              {org.title}
            </button>
          </h3>
          {org.plainName !== org.title && (
            <p className={styles.cardName}>{org.plainName}</p>
          )}
        </div>
      </div>

      <div className={styles.frame}>
        <p className={styles.frameLabel}>
          {org.bodies.length === 1 ? 'Governing body' : 'Governing bodies'}
        </p>
        <ul className={styles.cardBodies}>
          {bodies.map((body) => (
            <li key={body.name}>{body.name}</li>
          ))}
          {more > 0 && (
            <li className={styles.cardMore}>and {plural(more, 'other')}</li>
          )}
        </ul>
        <p className={styles.frameFoot}>
          <span>{plural(resources, 'official page')}</span>
          <button
            type="button"
            className={styles.frameMore}
            aria-haspopup="dialog"
            aria-label={`Details of ${org.title}`}
            onClick={() => onOpen(org)}
          >
            Details
            <ChevronRight aria-hidden />
          </button>
        </p>
      </div>

      <div className={styles.cardDocs}>
        {org.links.mandates && (
          <Link href={org.links.mandates} className={styles.docPill}>
            Mandates
            <ChevronRight aria-hidden className={styles.docArrow} />
          </Link>
        )}
        {org.links.results && (
          <a
            href={org.links.results}
            className={styles.docPill}
            aria-label={`${org.title} on UN Results`}
          >
            UN Results
            <ArrowUpRight aria-hidden className={styles.docArrow} />
          </a>
        )}
        {org.links.open && (
          <a
            href={org.links.open.href}
            className={styles.docPill}
            aria-label={`${org.title} on Open UN`}
          >
            Open UN
            <ArrowUpRight aria-hidden className={styles.docArrow} />
          </a>
        )}
      </div>
    </article>
  )
}
