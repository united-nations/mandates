import Link from 'next/link'
import { Search } from 'lucide-react'
import { DisplayTitle, Eyebrow } from '@/components/look'
import home from '@/components/look/home.module.css'
import {
  getBudgetVersions,
  getDefaultVersionSlug,
} from '@/lib/data/budget-documents'
import {
  getEntityCounts,
  getMandates,
  getOrganCounts,
} from '@/lib/data/mandates'
import { getAllOrgans } from '@/lib/data/organs'
import { SUBJECT_DOMAIN_LABELS } from '@/lib/filter-constants'
import { readableTitle } from '@/lib/readable-title'
import { mandatePath } from '@/lib/seo'
import type { FilterOptions } from '@/types'
import { bodyName, bodyNames } from './bodies'
import styles from './redesign.module.css'
import search from './search.module.css'

const container = 'mx-auto max-w-6xl px-4 sm:px-6 md:px-12 lg:px-16'
const PAGE_SIZE = 20

type Params = Record<string, string | string[] | undefined>
const text = (params: Params, key: string) => {
  const value = params[key]
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ''
}

/** The sentence keys this version reads; all are existing explorer keys. */
const KEYS = [
  'organ',
  'entity',
  'subject_domain',
  'start_year',
  'keyword',
] as const

/** Version "Search first": one search and one sentence filter, readable
 * result cards; the full table is one click away. */
export async function SearchFirstView({ params }: { params: Params }) {
  const chosen = Object.fromEntries(
    KEYS.map((key) => [key, text(params, key)])
  ) as Record<(typeof KEYS)[number], string>
  const page = Math.max(
    1,
    Number.parseInt(text(params, 'page') || '1', 10) || 1
  )
  const filters: FilterOptions = {
    cited: '1',
    ...Object.fromEntries(Object.entries(chosen).filter(([, value]) => value)),
    page: String(page),
    limit: String(PAGE_SIZE),
  }
  const [versions, organs, bodyCounts, offices, result] = await Promise.all([
    getBudgetVersions(),
    getAllOrgans(),
    getOrganCounts({ cited: '1' }),
    getEntityCounts({ cited: '1' }),
    getMandates(filters, { includeMetrics: false }),
  ])
  const names = bodyNames(organs)
  const slug = getDefaultVersionSlug(versions)
  const year = versions.find((version) => version.slug === slug)?.ppb_year
  const years = Array.from({ length: 9 }, (_, index) => 2025 - index * 5)
  const tableParams = new URLSearchParams({ view: 'current', cited: '1' })
  for (const [key, value] of Object.entries(chosen))
    if (value) tableParams.set(key, value)
  const pageHref = (next: number) => {
    const query = new URLSearchParams({ view: 'search' })
    for (const [key, value] of Object.entries(chosen))
      if (value) query.set(key, value)
    if (next > 1) query.set('page', String(next))
    return `/secretariat?${query}`
  }
  const pages = Math.ceil(result.totalCount / PAGE_SIZE)
  return (
    <div className={`${styles.page} ${container} pt-10 sm:pt-14`}>
      <section aria-labelledby="page-title" className="max-w-4xl">
        <Eyebrow>UN Mandate Registry · UN Secretariat</Eyebrow>
        <DisplayTitle
          as="h1"
          id="page-title"
          lead="Find a mandate"
          className="mt-4"
        >
          {' '}
          in the UN budget
        </DisplayTitle>
        <p className={`${home.lead} mt-6 max-w-2xl`}>
          A mandate is a decision of a UN body that asks the Secretariat to act.
          Search the decisions that offices cite in their budget for {year}.
        </p>
      </section>

      <form
        action="/secretariat"
        method="get"
        role="search"
        className={`${search.form} mt-10`}
      >
        <input type="hidden" name="view" value="search" />
        <label className={search.query}>
          <Search
            aria-hidden
            className="size-5 shrink-0 text-muted-foreground"
          />
          <span className="sr-only">Words in the title or symbol</span>
          <input
            type="search"
            name="keyword"
            defaultValue={chosen.keyword}
            placeholder="For example: climate, Haiti, A/RES/70/1"
          />
        </label>
        <p className={search.sentence}>
          Mandates from{' '}
          <select
            name="organ"
            defaultValue={chosen.organ}
            aria-label="Mandating body"
          >
            <option value="">any body</option>
            {bodyCounts.map((body) => (
              <option key={body.short} value={body.short}>
                {bodyName(body.short, names)}
              </option>
            ))}
          </select>{' '}
          for{' '}
          <select
            name="entity"
            defaultValue={chosen.entity}
            aria-label="Office"
          >
            <option value="">any office</option>
            {offices
              .toSorted((a, b) =>
                (a.entity_long || a.entity).localeCompare(
                  b.entity_long || b.entity
                )
              )
              .map((office) => (
                <option key={office.entity} value={office.entity}>
                  {office.entity_long || office.entity}
                </option>
              ))}
          </select>{' '}
          about{' '}
          <select
            name="subject_domain"
            defaultValue={chosen.subject_domain}
            aria-label="Subject"
          >
            <option value="">any subject</option>
            {Object.entries(SUBJECT_DOMAIN_LABELS).map(([code, label]) => (
              <option key={code} value={code}>
                {label.toLowerCase()}
              </option>
            ))}
          </select>{' '}
          adopted{' '}
          <select
            name="start_year"
            defaultValue={chosen.start_year}
            aria-label="Adopted since"
          >
            <option value="">in any year</option>
            {years.map((value) => (
              <option key={value} value={String(value)}>
                since {value}
              </option>
            ))}
          </select>
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="submit" className={search.submit}>
            Show mandates
          </button>
          <Link href="/secretariat?view=search" className={styles.link}>
            Start again
          </Link>
        </div>
      </form>

      <section aria-labelledby="results-title" className="mt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b pb-4">
          <h2 id="results-title" className="text-lg font-semibold">
            {result.totalCount.toLocaleString('en')}{' '}
            {result.totalCount === 1 ? 'mandate' : 'mandates'}
            <span className="font-light text-muted-foreground">
              {' '}
              ·{' '}
              {chosen.keyword
                ? 'best matches first'
                : 'the most widely cited first'}
            </span>
          </h2>
          <Link href={`/secretariat?${tableParams}`} className={styles.link}>
            Open as a table, with all filters and downloads
          </Link>
        </div>
        {result.mandates.length === 0 ? (
          <p className={`${styles.muted} mt-8`}>
            No cited mandate matches this sentence. Try fewer choices.
          </p>
        ) : (
          <ol className={search.cards}>
            {result.mandates.map((mandate) => (
              <li key={mandate.full_document_symbol}>
                <Link
                  href={mandatePath(mandate.full_document_symbol)}
                  className={search.card}
                >
                  <span className={search.cardTitle}>
                    {readableTitle(mandate)}
                  </span>
                  <span className={search.cardMeta}>
                    {[
                      mandate.full_document_symbol,
                      mandate.body ? bodyName(mandate.body, names) : null,
                      mandate.year || null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  <span className={search.cardFigure}>
                    <b>{mandate.num_entities}</b>{' '}
                    {mandate.num_entities === 1
                      ? 'office cites it'
                      : 'offices cite it'}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
        {pages > 1 && (
          <nav
            aria-label="Pages"
            className="mt-8 flex items-center justify-between gap-4 text-sm"
          >
            {page > 1 ? (
              <Link href={pageHref(page - 1)} className={styles.link}>
                Previous
              </Link>
            ) : (
              <span />
            )}
            <span className={styles.muted}>
              Page {page} of {pages.toLocaleString('en')}
            </span>
            {page < pages ? (
              <Link href={pageHref(page + 1)} className={styles.link}>
                Next
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </section>
    </div>
  )
}
