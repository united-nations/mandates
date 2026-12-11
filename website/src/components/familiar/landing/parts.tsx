import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { areaSlug } from '@/components/look'
import { bodyName, bodyNames } from '@/components/redesign/bodies'
import { mandatePath } from '@/lib/seo'
import { SISTER_SITES } from '@/lib/sister-sites'
import { getMandateDisplayTitle } from '@/lib/utils'
import type { LandingData } from './landing-data'
import styles from './landing.module.css'

export const n = (value: number) => value.toLocaleString('en')

/** An entry link (UN Results HomeEntry): title, one line, arrow. */
export function Entry({
  href,
  title,
  text,
  primary = false,
}: {
  href: string
  title: string
  text: string
  primary?: boolean
}) {
  return (
    <li>
      <Link
        href={href}
        className={styles.entry}
        data-primary={primary || undefined}
      >
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-semibold">{title}</span>
          <span
            className={`block text-sm leading-snug [text-wrap:pretty] ${primary ? 'text-white/80' : 'text-muted-foreground'}`}
          >
            {text}
          </span>
        </span>
        <ArrowRight aria-hidden />
      </Link>
    </li>
  )
}

/** A big figure with its label (UN Results). */
export function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div className={styles.figureItem}>
      <dt>{label}</dt>
      <dd className={styles.figure}>{value}</dd>
    </div>
  )
}

/** A section title with a link to all of it on the right. */
export function SectionHead({
  id,
  title,
  lead,
  more,
}: {
  id: string
  title: string
  lead?: string
  more?: { href: string; label: string }
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div className="max-w-3xl">
        <h2 id={id} className="text-2xl leading-tight font-bold">
          {title}
        </h2>
        {lead && <p className="mt-2 text-muted-foreground">{lead}</p>}
      </div>
      {more && (
        <Link href={more.href} className={styles.more}>
          {more.label}
          <ArrowRight aria-hidden />
        </Link>
      )}
    </div>
  )
}

/** The most cited documents, one line each, without filters. A symbol
 * opens the document in the sidebar. */
export function DocumentsTable({ data }: { data: LandingData }) {
  const names = bodyNames(data.organs)
  return (
    <table className={`${styles.docTable} mt-6`}>
      <caption className="sr-only">
        The {data.top.length} documents cited by the most entities in the
        proposed programme budget for {data.budgetYear}
      </caption>
      <thead>
        <tr>
          <th scope="col">Document</th>
          <th scope="col" className={styles.hideSmall}>
            Adopted by
          </th>
          <th scope="col" className={styles.hideSmall}>
            Year
          </th>
          <th scope="col">Entities citing it</th>
        </tr>
      </thead>
      <tbody>
        {data.top.map((mandate) => (
          <tr key={mandate.full_document_symbol}>
            <td>
              <Link
                href={mandatePath(mandate.full_document_symbol)}
                scroll={false}
              >
                {getMandateDisplayTitle(mandate)}
              </Link>
              <span className="mt-0.5 block font-mono text-sm text-muted-foreground">
                {mandate.full_document_symbol}
              </span>
            </td>
            <td className={`${styles.hideSmall} text-sm`}>
              {bodyName(mandate.body, names)}
            </td>
            <td className={`${styles.hideSmall} text-sm`}>{mandate.year}</td>
            <td>{n(mandate.num_entities)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** The nine priority areas as photo tiles (UN Results), each opening the
 * Entities page with that area open. */
export function AreaMosaic({
  data,
  label,
}: {
  data: LandingData
  label: string
}) {
  return (
    <figure>
      <ul className={styles.mosaic} aria-label={label}>
        {data.areas.map((area) => (
          <li
            key={area.name}
            className={styles.tile}
            style={{ '--area': area.color } as CSSProperties}
          >
            <Image
              src={area.photo.src}
              alt=""
              width={area.photo.width}
              height={area.photo.height}
              sizes="(min-width: 1024px) 16rem, 33vw"
              className={styles.tileImage}
            />
            <span className={styles.tileShade} aria-hidden />
            <span className={styles.tileCredit} aria-hidden>
              {area.photo.credit}
            </span>
            <Link
              href={`/secretariat/who-implements?${new URLSearchParams({ area: areaSlug(area.name) })}#area-${areaSlug(area.name)}`}
              className={styles.tileLink}
            >
              <span className={styles.tileName}>{area.shortName}</span>
              <span className={styles.tileCount}>
                <b>{area.entities}</b>{' '}
                {area.entities === 1 ? 'entity' : 'entities'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <figcaption className="mt-2 text-xs text-muted-foreground">
        Photos: Report of the Secretary-General on the Work of the Organization
        2026 (credits on the photos).
      </figcaption>
    </figure>
  )
}

/** One entity, three views: the three sister sites. */
export function SisterSites() {
  const sites = [
    {
      name: 'Mandate Registry',
      text: 'What an entity is asked to do: the resolutions and decisions it cites in the budget.',
      href: null,
    },
    {
      name: 'Open UN',
      text: 'What it spends: budgets, contributions and expenditure.',
      href: SISTER_SITES.open,
    },
    {
      name: 'UN Results',
      text: 'What it delivers: the results it planned and achieved.',
      href: SISTER_SITES.results,
    },
  ]
  return (
    <section aria-labelledby="sister-sites">
      <h2 id="sister-sites" className="text-2xl leading-tight font-bold">
        One entity, three views
      </h2>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        The same entities appear on three UN sites. An entity panel here links
        to the other two.
      </p>
      <ul className="mt-6 grid gap-3 md:grid-cols-3">
        {sites.map((site) => (
          <li
            key={site.name}
            className="rounded-2xl border border-foreground/[0.08] bg-white px-5 py-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)]"
          >
            <p className="font-semibold">
              {site.href ? (
                <a
                  href={site.href}
                  className="inline-flex items-center gap-1 hover:text-un-blue-text hover:underline"
                >
                  {site.name}
                  <ArrowUpRight aria-hidden className="size-4" />
                </a>
              ) : (
                <>
                  {site.name}{' '}
                  <span className="text-sm font-normal text-muted-foreground">
                    (this site)
                  </span>
                </>
              )}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{site.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** A search form that opens the focal-point directory with the words. */
export function FocalSearch({ id }: { id: string }) {
  return (
    <form action="/focal-points/directory" className="flex gap-2">
      <label htmlFor={id} className="sr-only">
        Search focal points by topic or entity
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Topic or entity, e.g. ageing, OHCHR"
        className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-white px-3 text-base placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-un-blue"
      />
      <button
        type="submit"
        className="h-10 shrink-0 cursor-pointer rounded-lg border border-border bg-white px-4 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-un-blue"
      >
        Search
      </button>
    </form>
  )
}
