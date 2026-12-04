'use client'

import { useState, type CSSProperties } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Boxes,
  Building2,
  GraduationCap,
  Landmark,
  Link2,
  Search,
  Shapes,
  X,
  type LucideIcon,
} from 'lucide-react'
import { SectionTitle } from '@/components/look'
import {
  goalColors,
  neutralTone,
  searchText,
  toneStyle,
  type SystemGroupKey,
} from '@/lib/system-directory'
import type { DirectoryGroup, DirectoryOrg } from './model'
import { OrgPanel } from './OrgPanel'
import styles from './directory.module.css'

/* Icons of the Results groups (categoryLooks in its model.ts). */
const groupIcons: Record<SystemGroupKey, LucideIcon> = {
  'UN Secretariat': Landmark,
  'Funds and Programmes': Boxes,
  'Research and Training': GraduationCap,
  'Specialized Agencies': Building2,
  'Related Organizations': Link2,
  'Other Entities': Shapes,
}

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

/** The directory: group tiles as a filter, a search, the cards of each
 * group, and the side panel of one organization (`?org=<code>`). */
export function DirectoryExplorer({ groups }: { groups: DirectoryGroup[] }) {
  const params = useSearchParams()
  const [query, setQuery] = useState('')
  const [only, setOnly] = useState<SystemGroupKey | null>(null)
  const orgs = groups.flatMap((group) => group.orgs)
  const open = orgs.find((org) => org.code === params.get('org')) ?? null

  const terms = searchText([query]).split(/\s+/).filter(Boolean)
  const matches = (org: DirectoryOrg) =>
    terms.every((term) => org.search.includes(term))
  const shown = groups
    .filter((group) => !only || group.key === only)
    .map((group) => ({ ...group, orgs: group.orgs.filter(matches) }))
    .filter((group) => group.orgs.length > 0)
  const count = shown.reduce((sum, group) => sum + group.orgs.length, 0)

  return (
    <>
      <div
        role="group"
        aria-label="Show one type of organization"
        className={styles.groupTiles}
      >
        {groups.map((group) => {
          const Icon = groupIcons[group.key]
          const pressed = only === group.key
          return (
            <button
              key={group.key}
              type="button"
              aria-pressed={pressed}
              onClick={() => setOnly(pressed ? null : group.key)}
              className={styles.groupTile}
              style={toneStyle(group.color) as CSSProperties}
            >
              <Icon aria-hidden />
              <span>
                <span className={styles.groupTileName}>{group.name}</span>
                <br />
                <span className={styles.groupTileCount}>
                  {plural(group.orgs.length, 'organization')}
                </span>
              </span>
            </button>
          )
        })}
      </div>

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
          {only && (
            <>
              {' '}
              in {groups.find((group) => group.key === only)?.name}{' '}
              <button
                type="button"
                className={styles.textButton}
                onClick={() => setOnly(null)}
              >
                Show all
              </button>
            </>
          )}
        </p>
      </div>

      {shown.length === 0 && (
        <div className={styles.empty}>
          <p>No organization or governing body matches “{query}”.</p>
          <button
            type="button"
            className={styles.textButton}
            onClick={() => {
              setQuery('')
              setOnly(null)
            }}
          >
            Show all organizations
          </button>
        </div>
      )}

      {shown.map((group) => {
        const Icon = groupIcons[group.key]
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
            <div className={styles.groupHead}>
              <span aria-hidden className={styles.groupIcon}>
                <Icon />
              </span>
              <div>
                <SectionTitle
                  id={`${groupId(group.key)}-title`}
                  light={` · ${group.orgs.length}`}
                >
                  {group.name}
                </SectionTitle>
                <p className={styles.groupDescription}>{group.description}</p>
              </div>
            </div>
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

/** Thin bar of the organization's Goal split (as on Results). */
export function GoalSplitBar({
  goals,
  className,
}: {
  goals: [number, number][]
  className?: string
}) {
  return (
    <span aria-hidden className={`${styles.splitBar} ${className ?? ''}`}>
      {goals.map(([goal, share]) => (
        <span
          key={goal}
          style={{ flexGrow: share, background: goalColors[goal] }}
        />
      ))}
    </span>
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

/** An organization: monogram, acronym and plain name, its governing
 * bodies, and how much the panel holds. The whole card opens the panel. */
function OrgCard({
  org,
  onOpen,
}: {
  org: DirectoryOrg
  onOpen: (org: DirectoryOrg) => void
}) {
  const bodies = org.bodies.slice(0, 3)
  const more = org.bodies.length - bodies.length
  const contacts =
    org.contacts.length +
    org.bodies.reduce((sum, body) => sum + body.contacts.length, 0)
  const resources = org.mandateSources.length + org.resources.length
  return (
    <article
      className={styles.card}
      style={toneStyle(org.color ?? neutralTone) as CSSProperties}
    >
      {org.goals.length > 0 && (
        <GoalSplitBar goals={org.goals} className={styles.cardBar} />
      )}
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
      <div>
        <p className={styles.cardLabel}>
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
      </div>
      <p className={styles.cardFoot}>
        {plural(resources, 'official resource')} ·{' '}
        {contacts === 0 ? 'no contact listed' : plural(contacts, 'contact')}
      </p>
    </article>
  )
}
