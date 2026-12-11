'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, ChevronDown, Globe, Mail } from 'lucide-react'
import { SidePanel } from '@/components/look/SidePanel'
import { formatBudgetUsd } from '@/lib/format-budget'
import { goalShortNames } from '@/lib/system-directory'
import facets from '@/components/redesign/redesign.module.css'
import type { Body, Contact, DirectoryOrg, Resource } from './model'
import styles from './directory.module.css'

/** The side panel of one organization: where its mandate comes from, its
 * official resources, whom to contact, and the same organization on the
 * sister sites. */
export function OrgPanel({
  org,
  groupName,
  focalPoints,
  onClose,
}: {
  org: DirectoryOrg | null
  /** Focal points per entity code (the focal-point directory). */
  focalPoints: Record<string, number>
  groupName?: string
  onClose: () => void
}) {
  /* Keep the last organization rendered while the panel closes. */
  const [last, setLast] = useState(org)
  if (org && org !== last) setLast(org)
  const shown = org ?? last
  if (!shown) return null
  return (
    <SidePanel
      open={org !== null}
      onOpenChange={(value) => !value && onClose()}
      eyebrow={
        shown.regionalCommission
          ? `${groupName} · Regional commission`
          : groupName
      }
      title={
        <>
          {shown.title}
          {shown.plainName !== shown.title && (
            <span className={styles.panelPlain}>{shown.plainName}</span>
          )}
        </>
      }
      meta={
        /* The official name, when it says more than the plain name
         * (Results' officialName()). */
        shown.officialName.replace(/^United Nations\b/, 'UN') !==
          shown.plainName && shown.officialName !== shown.title
          ? shown.officialName
          : undefined
      }
    >
      <PanelBody org={shown} focalPoints={focalPoints[shown.code] ?? 0} />
    </SidePanel>
  )
}

function PanelBody({
  org,
  focalPoints,
}: {
  org: DirectoryOrg
  focalPoints: number
}) {
  const bodyText = org.bodies.flatMap((body) => body.details).join(' ')
  const note = org.note && !bodyText.includes(org.note.trim()) ? org.note : null
  return (
    <div className={styles.panelStack}>
      <section aria-labelledby="panel-bodies">
        <h3 id="panel-bodies" className={styles.panelHeading}>
          Where its mandate comes from
        </h3>
        <p className={`${styles.panelLead} mb-4`}>
          {org.bodies.length === 1
            ? 'Its governing body gives'
            : `Its ${org.bodies.length} governing bodies give`}{' '}
          {org.title} its mandate and{' '}
          {org.bodies.length === 1 ? 'oversees' : 'oversee'} its work.
          {note && ` ${note}`}
        </p>
        <ul className={styles.bodyList}>
          {org.bodies.map((body) => (
            <BodyRow key={body.name} body={body} />
          ))}
        </ul>
      </section>

      {org.mandateSources.length > 0 && (
        <section aria-labelledby="panel-sources">
          <h3 id="panel-sources" className={styles.panelHeading}>
            Founding texts and decisions
          </h3>
          <ResourceList resources={org.mandateSources} />
        </section>
      )}

      <section aria-labelledby="panel-resources">
        <h3 id="panel-resources" className={styles.panelHeading}>
          Plans, finances and results
        </h3>
        {org.resources.length > 0 ? (
          <ResourceList resources={org.resources} />
        ) : (
          <p className={styles.panelNote}>
            No official plan, finance or results page is listed for {org.title}{' '}
            yet.
          </p>
        )}
      </section>

      {focalPoints > 0 && (
        <section aria-labelledby="panel-focal">
          <h3 id="panel-focal" className={styles.panelHeading}>
            Focal points
          </h3>
          <p>
            <Link
              href={`/focal-points/directory?${new URLSearchParams({ q: org.code })}`}
              className={facets.link}
            >
              {focalPoints === 1
                ? `1 focal point of ${org.code}`
                : `${focalPoints} focal points of ${org.code}`}
            </Link>{' '}
            <span className={styles.panelNote}>
              help Member States with its mandates.
            </span>
          </p>
        </section>
      )}

      {org.contacts.length > 0 && (
        <section aria-labelledby="panel-contacts">
          <h3 id="panel-contacts" className={styles.panelHeading}>
            Contacts for the whole organization
          </h3>
          <Contacts contacts={org.contacts} />
        </section>
      )}

      {(org.links.mandates || org.links.open || org.links.results) && (
        <section aria-labelledby="panel-across">
          <h3 id="panel-across" className={styles.panelHeading}>
            Across the sites
          </h3>
          <AcrossSites org={org} />
        </section>
      )}

      <p>
        <a
          href={org.homepage}
          target="_blank"
          rel="noreferrer"
          className={facets.link}
        >
          <Globe aria-hidden className="me-1.5 inline size-4 align-[-0.15em]" />
          Official website of {org.title}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </div>
  )
}

function BodyRow({ body }: { body: Body }) {
  return (
    <li className={styles.body}>
      <p className={styles.bodyName}>
        {body.url ? (
          <a href={body.url} target="_blank" rel="noreferrer">
            {body.name}
            <ArrowUpRight aria-hidden />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          body.name
        )}
      </p>
      {body.overview && (
        <p className={styles.bodyHint}>
          The link opens a page on all of its governing bodies.
        </p>
      )}
      {body.contacts.length > 0 && <Contacts contacts={body.contacts} />}
      {body.details.length > 0 && (
        <details className={styles.bodyDetails}>
          <summary>
            About this body
            <ChevronDown aria-hidden />
          </summary>
          {body.details.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </details>
      )}
    </li>
  )
}

function Contacts({ contacts }: { contacts: Contact[] }) {
  return (
    <ul className={styles.contacts}>
      {contacts.map((contact, index) => (
        <li key={`${contact.href}-${index}`}>
          {contact.email ? <Mail aria-hidden /> : <ArrowUpRight aria-hidden />}
          <span className="min-w-0 break-words">
            {contact.label}:{' '}
            <a
              href={contact.href}
              target={contact.email ? undefined : '_blank'}
              rel={contact.email ? undefined : 'noreferrer'}
              className={facets.link}
            >
              {contact.text}
            </a>
          </span>
          {contact.scope && (
            <span className={styles.contactScope}>{contact.scope}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

function ResourceList({ resources }: { resources: Resource[] }) {
  return (
    <ul className={styles.docList}>
      {resources.map((resource) => (
        <li key={resource.url}>
          <a
            href={resource.url}
            target="_blank"
            rel="noreferrer"
            className={styles.docCard}
          >
            <span className="min-w-0 flex-1">
              <span className={styles.docTitle}>{resource.name}</span>
              <span className={styles.docHost}>
                {resource.kinds.join(', ')} · {resource.host}
              </span>
            </span>
            <ArrowUpRight aria-hidden className={styles.docGo} />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/** The three facets of an organization (the Secretariat panels' "Across
 * the sites"): mandates here, expenditure on Open UN, results on Results.
 * A facet with no exact match is left out. */
function AcrossSites({ org }: { org: DirectoryOrg }) {
  const goal = org.goals[0]?.[0]
  return (
    <dl className={facets.facets}>
      {org.links.mandates && (
        <div>
          <dt>Mandates</dt>
          <dd>
            <Link href={org.links.mandates} className={facets.link}>
              {org.links.mandates === '/secretariat'
                ? 'All Secretariat mandates'
                : 'Mandates in the UN budget'}
            </Link>
          </dd>
        </div>
      )}
      {org.links.open && (
        <div>
          <dt>Resources</dt>
          <dd>
            <a href={org.links.open.href} className={facets.link}>
              {formatBudgetUsd(org.links.open.expenditure)}
              <ArrowUpRight aria-hidden className="ms-0.5 inline size-3.5" />
            </a>
            <span className={facets.facetNote}>
              Expenditure {org.links.open.year} · Open UN
            </span>
          </dd>
        </div>
      )}
      {org.links.results && (
        <div>
          <dt>Results</dt>
          <dd>
            <a href={org.links.results} className={facets.link}>
              See on UN Results
              <ArrowUpRight aria-hidden className="ms-0.5 inline size-3.5" />
            </a>
            <span className={facets.facetNote}>
              {goal === undefined
                ? 'UN Results'
                : `Largest: ${goal ? `Goal ${goal}, ` : ''}${goalShortNames[goal]}`}
            </span>
          </dd>
        </div>
      )}
    </dl>
  )
}
