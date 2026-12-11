import Link from 'next/link'
import { cn } from '@/lib/utils'
import { PAGES } from './SubpageHeader'

type Tab = {
  label: string
  href: string
  /** Other paths that belong to this tab (its subtabs). */
  paths?: string[]
  sub?: SubTab[]
}
type SubTab = {
  label: string
  href: string
  /** Third level: links that differ only in one URL parameter. */
  sub?: { label: string; param: string; value: string; isDefault?: boolean }[]
}

/** The tabs: one per question of the home, and Compare. Subtabs are the
 * overview and the full page of the question; the agenda page has one more
 * level, the four bodies. */
export const TABS: Tab[] = [
  { label: 'What is the UN asked to do?', href: '/secretariat' },
  {
    label: 'Who asks?',
    href: '/secretariat/who-asks',
    paths: ['/secretariat/agenda-items'],
    sub: [
      { label: 'Overview', href: '/secretariat/who-asks' },
      {
        label: 'Agenda items',
        href: '/secretariat/agenda-items',
        sub: [
          {
            label: 'General Assembly',
            param: 'agenda_body',
            value: 'GA',
            isDefault: true,
          },
          { label: 'Security Council', param: 'agenda_body', value: 'SC' },
          { label: 'ECOSOC', param: 'agenda_body', value: 'ECOSOC' },
          {
            label: 'Human Rights Council',
            param: 'agenda_body',
            value: 'HRC',
          },
        ],
      },
    ],
  },
  {
    label: 'Who implements?',
    href: '/secretariat/who-implements',
    paths: ['/secretariat/entities-and-programs'],
    sub: [
      { label: 'Overview', href: '/secretariat/who-implements' },
      {
        label: 'Entities and programmes',
        href: '/secretariat/entities-and-programs',
      },
    ],
  },
  {
    label: 'How is it implemented?',
    href: '/secretariat/how',
    paths: ['/secretariat/reports'],
    sub: [
      { label: 'Overview', href: '/secretariat/how' },
      { label: 'All reports', href: '/secretariat/reports' },
    ],
  },
  { label: 'Compare versions', href: '/secretariat/compare-versions' },
]

/**
 * The tabs of the "Tabs" layout, under the page title on every Secretariat
 * page: questions, then subtabs, then (on the agenda page) the bodies. Each
 * tab is a page of its own. The budget version the reader chose is kept.
 */
export function HomeTabs({
  pathname,
  params,
}: {
  /** The Secretariat page (from the server, so a mandate opened over the
   * page does not change the tabs). */
  pathname: string
  params: Record<string, string | undefined>
}) {
  const keep = (href: string, extra: Record<string, string> = {}) => {
    const query = new URLSearchParams(extra)
    if (params.ppb_version) query.set('ppb_version', params.ppb_version)
    const s = query.toString()
    return s ? `${href}?${s}` : href
  }
  const tab =
    TABS.find((t) => t.href === pathname || t.paths?.includes(pathname)) ??
    TABS[0]
  const sub = tab.sub?.find((s) => s.href === pathname)
  const page = PAGES[pathname]
  // The value of the third level, as the page reads it (unknown: default).
  const level3 =
    sub?.sub?.find((option) => params[option.param] === option.value) ??
    sub?.sub?.find((option) => option.isDefault)
  // "page" on the deepest active level only; its parents are "true".
  const current = (active: boolean, deepest: boolean) =>
    active ? (deepest ? 'page' : 'true') : undefined
  return (
    <div className="mt-8">
      <nav aria-label="Sections">
        <ul className="flex [scrollbar-width:none] gap-6 overflow-x-auto border-b max-md:[mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)] max-md:pe-12 [&::-webkit-scrollbar]:hidden">
          {TABS.map((t) => {
            const active = t === tab
            return (
              <li key={t.href} className="shrink-0">
                <Link
                  href={keep(t.href)}
                  aria-current={current(active, !tab.sub)}
                  className={cn(
                    '-mb-px block border-b-2 py-3 whitespace-nowrap',
                    active
                      ? 'border-un-blue font-semibold text-foreground'
                      : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                  )}
                >
                  {t.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      {tab.sub && (
        <nav
          aria-label={`${tab.label.replace(/\?$/, '')}: pages`}
          className="mt-4"
        >
          <ul className="flex flex-wrap gap-2">
            {tab.sub.map((s) => {
              const active = s === sub
              return (
                <li key={s.href}>
                  <Link
                    href={keep(s.href)}
                    aria-current={current(active, !s.sub)}
                    className={cn(
                      'inline-flex h-8 items-center rounded-full border px-3 text-sm',
                      active
                        ? 'border-un-blue-surface bg-un-blue-surface font-semibold text-un-blue-text'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    )}
                  >
                    {s.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
      {sub?.sub && (
        <nav aria-label={`${sub.label}: bodies`} className="mt-3">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {sub.sub.map((option) => {
              const active = option === level3
              return (
                <li key={option.value}>
                  <Link
                    href={keep(sub.href, { [option.param]: option.value })}
                    aria-current={current(active, true)}
                    className={cn(
                      'underline-offset-[6px]',
                      active
                        ? 'font-semibold text-foreground underline decoration-2'
                        : 'text-muted-foreground hover:text-foreground hover:underline'
                    )}
                  >
                    {option.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
      {page && (
        <p className="mt-6 max-w-3xl text-base text-muted-foreground">
          {page.intro}
        </p>
      )}
    </div>
  )
}
