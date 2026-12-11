import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { isMandatingBody } from '@/components/redesign/bodies'
import { getLinkedReports } from '@/lib/data/linked-reports'
import { getBodyFigures, getRegistryFigures } from '@/lib/data/questions-home'
import { getSecretariatProgrammes } from '@/lib/data/secretariat-programmes'
import type { HomeLayout } from '@/lib/home-layout'
import { cn } from '@/lib/utils'
import styles from './familiar.module.css'
import { PAGES } from './SubpageHeader'

type Subtab = {
  key: 'documents' | 'bodies' | 'entities' | 'reports'
  label: string
  /** The question the subtab answers, as a line under its name. */
  question: string
  href: string
  /** Pages that belong to the subtab (views of it). */
  paths: string[]
  /** Two views of the same subtab, as a switch in the page. */
  views?: { label: string; href: string }[]
}

/** The UN Secretariat section of the landing layouts: four subtabs, named
 * with nouns, each with its question. */
export const SECRETARIAT_SUBTABS: Subtab[] = [
  {
    key: 'documents',
    label: 'Documents',
    question: 'What is the UN asked to do?',
    href: '/secretariat',
    paths: [],
  },
  {
    key: 'bodies',
    label: 'Bodies',
    question: 'Who asks?',
    href: '/secretariat/who-asks',
    paths: ['/secretariat/agenda-items'],
    views: [
      { label: 'The bodies', href: '/secretariat/who-asks' },
      { label: 'Agenda items', href: '/secretariat/agenda-items' },
    ],
  },
  {
    key: 'entities',
    label: 'Entities',
    question: 'Who implements?',
    href: '/secretariat/who-implements',
    paths: ['/secretariat/entities-and-programs'],
    views: [
      { label: 'By priority area', href: '/secretariat/who-implements' },
      {
        label: 'By budget structure',
        href: '/secretariat/entities-and-programs',
      },
    ],
  },
  {
    key: 'reports',
    label: 'Reports',
    question: 'What did the Secretary-General report?',
    href: '/secretariat/reports',
    paths: ['/secretariat/how'],
  },
]

/** One line under the title of each subtab (and of Compare). */
const INTROS: Record<string, string> = {
  '/secretariat':
    'Resolutions and decisions that give the UN its tasks. Choose a body, entity, subject or year, or search; open a document to see who adopted it, who cites it and what it says.',
  '/secretariat/who-asks':
    'The bodies that adopted the documents in this registry. Open one to see its agenda and the documents under each item.',
  '/secretariat/who-implements':
    'The entities in the programme and peacekeeping budgets cite the documents behind their work. Open an entity to see who asks it, which entities cite the same documents, and its money and results on the sister sites.',
  '/secretariat/how':
    'Reports of the Secretary-General, each linked to the documents it responds to.',
}

export const subtabOf = (pathname: string) =>
  SECRETARIAT_SUBTABS.find(
    (tab) => tab.href === pathname || tab.paths.includes(pathname)
  )

async function subtabCounts(): Promise<Record<Subtab['key'], number>> {
  const [figures, bodies, programmes, reports] = await Promise.all([
    getRegistryFigures(),
    getBodyFigures(),
    getSecretariatProgrammes(),
    getLinkedReports(),
  ])
  return {
    documents: figures.documents,
    bodies: bodies.filter((b) => b.documents > 0 && isMandatingBody(b.short))
      .length,
    entities: new Set(
      programmes.areas.flatMap((area) =>
        area.offices.filter((o) => o.count > 0).map((o) => o.code)
      )
    ).size,
    reports: reports.reports.length,
  }
}

const COUNT_TEXT: Record<Subtab['key'], string> = {
  documents: 'documents',
  bodies: 'mandating bodies',
  entities: 'entities that cite documents',
  reports: 'linked reports',
}

/**
 * The header of a page of the landing layouts under /secretariat: the
 * subtabs of the UN Secretariat (A: plain tabs as on Open UN; B: count
 * cards as on the dev site), then the page title, its intro and, where a
 * subtab has two views, a small switch. Compare has a title only (it is a
 * section of its own in the site header).
 */
export async function LandingSectionNav({
  layout,
  pathname,
  ppbVersion,
}: {
  layout: HomeLayout
  pathname: string
  ppbVersion?: string
}) {
  const keep = (href: string) =>
    ppbVersion
      ? `${href}?${new URLSearchParams({ ppb_version: ppbVersion })}`
      : href
  const current = subtabOf(pathname)
  const page = PAGES[pathname]
  const title = current
    ? current.label
    : pathname === '/secretariat/compare-versions'
      ? 'Compare versions'
      : (page?.title ?? '')
  const intro = INTROS[pathname] ?? page?.intro
  const counts = layout === 'landing-cards' ? await subtabCounts() : null
  return (
    <>
      {/* Outside the page container, so it stays sticky over the page. */}
      {current && !counts && (
        <nav
          aria-label="UN Secretariat"
          className="sticky top-[var(--site-header-height,4rem)] z-30 border-b bg-white/95 backdrop-blur-sm"
        >
          <ul className="mx-auto flex max-w-6xl [scrollbar-width:none] overflow-x-auto px-6 md:px-12 lg:px-16 [&::-webkit-scrollbar]:hidden">
            {SECRETARIAT_SUBTABS.map((tab) => {
              const active = tab === current
              return (
                <li key={tab.key} className="shrink-0">
                  <Link
                    href={keep(tab.href)}
                    aria-current={
                      active
                        ? tab.href === pathname
                          ? 'page'
                          : 'true'
                        : undefined
                    }
                    className={cn(
                      'block border-b-2 px-3 py-3 text-sm whitespace-nowrap first:pl-0',
                      active
                        ? 'border-un-blue font-semibold text-un-blue-text'
                        : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                    )}
                  >
                    {tab.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
      <div className="mx-auto max-w-6xl px-6 md:px-12 lg:px-16">
        {current && counts && (
          <nav aria-label="UN Secretariat" className="pt-6">
            <ul className="grid grid-cols-2 gap-3 border-b border-un-blue pb-3 lg:grid-cols-4">
              {SECRETARIAT_SUBTABS.map((tab) => {
                const active = tab === current
                return (
                  <li key={tab.key} className="grid">
                    <Link
                      href={keep(tab.href)}
                      aria-current={
                        active
                          ? tab.href === pathname
                            ? 'page'
                            : 'true'
                          : undefined
                      }
                      className={cn(
                        'relative flex min-w-0 flex-col gap-1.5 rounded-xl border px-4 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-un-blue',
                        active
                          ? 'border-un-blue bg-un-blue-surface lg:after:absolute lg:after:top-full lg:after:left-1/2 lg:after:h-[calc(0.75rem+1px)] lg:after:w-px lg:after:bg-un-blue'
                          : 'bg-white hover:border-un-blue/50 hover:bg-accent'
                      )}
                    >
                      <span className="text-3xl leading-none font-light tabular-nums">
                        {counts[tab.key].toLocaleString('en')}
                        <span className="sr-only"> {COUNT_TEXT[tab.key]}</span>
                      </span>
                      <span className="font-semibold">{tab.label}</span>
                      <span className="text-sm text-muted-foreground">
                        {tab.question}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}
        <header className="pt-8 pb-8">
          {current && (
            <p className="text-sm font-semibold text-muted-foreground">
              UN Secretariat · {current.question}
            </p>
          )}
          <h1 className={`${styles.h1} mt-1`}>{title}</h1>
          {intro && <p className={`${styles.intro} max-w-3xl`}>{intro}</p>}
          {current?.views && (
            <ul
              aria-label="Views"
              className="mt-6 inline-flex rounded-full border p-0.5 text-sm"
            >
              {current.views.map((view) => (
                <li key={view.href}>
                  <Link
                    href={keep(view.href)}
                    aria-current={view.href === pathname ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-8 items-center rounded-full px-3',
                      view.href === pathname
                        ? 'bg-un-blue-surface font-semibold text-un-blue-text'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {view.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {current?.key === 'reports' && pathname === '/secretariat/how' && (
            <Link
              href={keep('/secretariat/reports')}
              className={`${styles.more} mt-4`}
            >
              All linked reports <ArrowRight aria-hidden className="size-4" />
            </Link>
          )}
        </header>
      </div>
    </>
  )
}
