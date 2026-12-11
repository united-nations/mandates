import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { LookScope, SectionTitle } from '@/components/look'
import { ProgrammePage } from '@/components/look/ProgrammePage'
import type {
  BackboneEntity,
  BackboneSubprogramme,
  MandatesFacet,
} from '@/components/look/programme-backbone'
import questions from '@/components/redesign/questions.module.css'
import { src } from '@/components/redesign/src-attrs'
import { PrototypeBar } from '@/components/versions/PrototypeBar'
import {
  getProgrammeDocuments,
  type CitedDocument,
} from '@/lib/data/programme-documents'
import {
  backbone,
  entitySubprogrammes,
  findProgramme,
  mandatesProgrammeLinks as links,
} from '@/lib/programme-backbone'
import { mandatePath } from '@/lib/seo'
import { plainTitle, titleSrc } from '@/lib/plain-title'

type Params = Record<string, string | string[] | undefined>
const one = (params: Params, key: string) => {
  const value = params[key]
  return ((Array.isArray(value) ? value[0] : value) ?? '').trim()
}
const n = (value: number) => value.toLocaleString('en')
const FILE = 'data/programme-backbone.json'
const SELF = 'app/programme/page.tsx (agent copy)'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Params>
}): Promise<Metadata> {
  const params = await searchParams
  const found = findProgramme(one(params, 'entity'), one(params, 'sp'))
  if (!found) return { title: 'Programme', robots: { index: false } }
  const { entity, subprogramme } = found
  return {
    title: subprogramme
      ? `${entity.code} · Subprogramme ${subprogramme.number}: ${subprogramme.title}`
      : `${entity.name} · Programme`,
    description: `Mandates, resources and results of ${entity.name} in the programme budget ${backbone.edition}.`,
  }
}

/** The shared programme page (`/programme?entity=DESA&sp=9-1`), with the
 * Mandates facet first. Rendered on the server: under it, the full list of
 * the cited documents from the registry. */
export default async function ProgrammeRoute({
  searchParams,
}: {
  searchParams: Promise<Params>
}) {
  const params = await searchParams
  const found = findProgramme(one(params, 'entity'), one(params, 'sp'))
  return (
    <LookScope>
      <PrototypeBar newPage="The shared programme page: one entity or subprogramme with its mandates, resources and results, the same on all three sites." />
      <div className={`${questions.container} pt-8 pb-24 sm:pt-12`}>
        {found ? (
          <>
            <Programme
              entity={found.entity}
              subprogramme={found.subprogramme}
            />
            <AlsoHere code={found.entity.code} />
          </>
        ) : (
          <Missing sp={one(params, 'sp').toUpperCase()} />
        )}
      </div>
    </LookScope>
  )
}

async function Programme({
  entity,
  subprogramme,
}: {
  entity: BackboneEntity
  subprogramme: BackboneSubprogramme | null
}) {
  const record = subprogramme ?? entity
  const facet = record.facets.mandates
  const documents = facet?.query
    ? await getProgrammeDocuments(facet.query)
    : null
  // The full list goes into the page's slot, under the Mandates facet.
  return (
    <ProgrammePage
      record={record}
      entity={entity}
      subprogrammes={subprogramme ? undefined : entitySubprogrammes(entity)}
      meta={backbone}
      host="mandates"
      links={links}
      home="/secretariat"
    >
      {facet && documents && (
        <CitedDocuments
          facet={facet}
          // A subprogramme whose citations the registry files under the
          // entity only (UNODC 16-9) links to the entity's list: compare
          // with the entity's count, and say so.
          expected={
            facet.scope === 'entity'
              ? (entity.facets.mandates?.count ?? null)
              : facet.count
          }
          entityCode={entity.code}
          documents={documents}
          open={Boolean(subprogramme)}
        />
      )}
    </ProgrammePage>
  )
}

/** The full list behind the Mandates facet, live from the registry. The
 * snapshot count and the live count can differ when the registry changed
 * after the snapshot; the page then says so. */
function CitedDocuments({
  facet,
  expected,
  entityCode,
  documents,
  open,
}: {
  facet: MandatesFacet
  /** The snapshot count of the same selection. */
  expected: number | null
  entityCode: string
  documents: CitedDocument[]
  open: boolean
}) {
  const scope =
    facet.scope === 'entity'
      ? `for ${entityCode} as a whole and for all its subprogrammes`
      : 'for this subprogramme'
  return (
    <section
      aria-labelledby="cited-documents"
      className="border-t border-[var(--border)] pt-8"
    >
      <SectionTitle
        id="cited-documents"
        light={` · ${n(documents.length)}`}
        {...src('agent', SELF)}
      >
        All cited documents
      </SectionTitle>
      <p
        className="mt-3 max-w-3xl text-base leading-relaxed text-[var(--muted-foreground)]"
        {...src(
          'agent',
          SELF,
          'List read live from the registry (SELECT): the same filter as the Mandates link'
        )}
      >
        The resolutions and decisions that the proposed programme budget{' '}
        {backbone.edition} cites {scope}, newest first. Each opens in the
        registry reader.
      </p>
      {documents.length !== expected && (
        <p
          role="note"
          className="mt-3 max-w-3xl rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
          {...src('agent', SELF, 'Live count compared with the snapshot count')}
        >
          The registry lists {n(documents.length)} documents today; the
          programme snapshot counted {expected === null ? 'none' : n(expected)}.
          The figures above come from the snapshot.
        </p>
      )}
      <details className="group mt-6" open={open}>
        <summary
          {...src('agent', SELF)}
          className="cursor-pointer text-sm font-semibold text-[var(--link,#00699b)]"
        >
          <span className="group-open:hidden">
            Show all {n(documents.length)} documents
          </span>
          <span className="hidden group-open:inline">Hide the list</span>
        </summary>
        <ol className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {documents.map((document) => (
            <li
              key={document.symbol}
              className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)_auto]"
              {...src(
                'data',
                'public.unified_documents (symbol, display_title, ppb_body, ppb_year)',
                'Registry database, read-only'
              )}
            >
              <Link
                href={mandatePath(document.symbol)}
                className="font-mono text-sm font-semibold text-[var(--link,#00699b)] hover:underline"
              >
                {document.symbol}
              </Link>
              <span
                className="text-sm leading-snug"
                {...titleSrc(
                  document.title,
                  'public.unified_documents.display_title',
                  document.symbol
                )}
              >
                {document.title ? (
                  plainTitle(document.title, document.symbol)
                ) : (
                  <span className="text-[var(--muted-foreground)]">
                    No title in the registry
                  </span>
                )}
              </span>
              <span className="text-xs whitespace-nowrap text-[var(--muted-foreground)] tabular-nums sm:text-right">
                {[document.body, document.year].filter(Boolean).join(' · ')}
              </span>
            </li>
          ))}
        </ol>
      </details>
    </section>
  )
}

/** No record for the query: say so, and offer the subprogrammes that
 * share a section-number pair, or the entities. */
function Missing({ sp }: { sp: string }) {
  const candidates = sp ? (backbone.bySectionNumber[sp] ?? []) : []
  const entities = Object.values(backbone.entities).sort((a, b) =>
    a.code.localeCompare(b.code)
  )
  return (
    <section className="max-w-4xl space-y-6">
      <h1 className="text-3xl font-light" {...src('agent', SELF)}>
        Choose a programme
      </h1>
      <p
        className="text-base text-[var(--muted-foreground)]"
        {...src('agent', SELF)}
      >
        This page shows one Secretariat entity or subprogramme of the programme
        budget {backbone.edition}: its mandates, resources and results. The
        address names none that the data knows.
      </p>
      {candidates.length > 0 && (
        <ul className="space-y-1">
          {candidates.map((key) => {
            const record = backbone.subprogrammes[key]
            return (
              <li key={key}>
                <Link
                  className="text-[var(--link,#00699b)] underline underline-offset-4"
                  href={links.programme(record.entity, record.sp)}
                >
                  {record.entity} · Subprogramme {record.number}: {record.title}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
      <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        {entities.map((entity) => (
          <li
            key={entity.key}
            {...src('data', `${FILE} → entities["${entity.key}"].code, name`)}
          >
            <Link
              className="text-[var(--link,#00699b)] hover:underline"
              href={links.programme(entity.key)}
            >
              <b>{entity.code}</b> {entity.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Links from the entity to the other pages of this site about it (not
 * in the shared component, which is the same on all three sites). */
function AlsoHere({ code }: { code: string }) {
  const links = [
    {
      href: `/secretariat/reports?${new URLSearchParams({ office: code })}`,
      label: `Reports of the Secretary-General on documents ${code} cites`,
    },
    {
      href: `/focal-points/directory?${new URLSearchParams({ q: code })}`,
      label: `Focal points of ${code}`,
    },
    {
      href: `/secretariat/who-implements?${new URLSearchParams({ office: code })}`,
      label: `${code} among all entities: who asks it, cross-citations`,
    },
  ]
  return (
    <section aria-labelledby="also-here" className="mt-14 border-t pt-8">
      <h2 id="also-here" className="text-2xl font-bold tracking-tight">
        Also on this site
      </h2>
      <ul className="mt-4 grid gap-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-flex items-center gap-1 text-sm font-semibold text-un-blue-text hover:underline"
            >
              {link.label} <ArrowRight aria-hidden className="size-4" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
