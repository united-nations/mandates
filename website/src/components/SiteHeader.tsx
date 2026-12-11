'use client'

import { SiteHeader as SharedSiteHeader } from '@un-eosg/ui/components/site-header'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { HeaderSearch } from '@/components/search/HeaderSearch'
import { explainerTexts } from '@/lib/en_text_contents'
import { cn } from '@/lib/utils'
import { ChevronDown, Menu } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { isLanding } from '@/lib/home-layout'
import { useHomeLayout } from '@/lib/home-layout-client'

const menuText = explainerTexts.siteMenu

interface MenuEntry {
  href: string
  label: string
}

const secretariatView: MenuEntry = {
  href: '/secretariat',
  label: 'UN Secretariat View',
}
const systemView: MenuEntry = {
  href: '/system/resources',
  label: 'UN System View',
}
// The full path, not '/focal-points'. The shared header decides the active
// entry by exact string equality against `activeHref` (the pathname), so a
// shorter href would never match and the entry would never light.
const focalPoints: MenuEntry = {
  href: '/focal-points/directory',
  label: 'Focal points',
}

const about: MenuEntry = { href: '/about', label: menuText.about }

const briefing: MenuEntry = {
  href: '/technical-briefing',
  label: menuText.technicalBriefing,
}

/**
 * The inline links (from the lg breakpoint up) and the rest under "More",
 * a named menu, not a bare icon. Below lg the same button reads "Menu" and
 * also carries the inline links, because the shared header's own mobile
 * menu is switched off: one menu at every width, not two side by side.
 *
 * In the landing layouts (prototype) the header is the first level of the
 * site, as on Open UN: the four sections inline, the rest under "More".
 */
const NAV: Record<
  'default' | 'landing' | 'landing-d',
  { inline: MenuEntry[]; more: MenuEntry[] }
> = {
  default: {
    inline: [secretariatView, systemView],
    more: [briefing, focalPoints, about],
  },
  landing: {
    inline: [
      { href: '/secretariat', label: 'UN Secretariat' },
      { href: '/system/resources', label: 'UN System' },
      focalPoints,
      { href: '/secretariat/compare-versions', label: 'Compare' },
    ],
    more: [briefing, about],
  },
  // Landing D: two sections, as UN Results and Open UN; the rest under
  // "More". Focal points and Compare also have a section on the home page.
  'landing-d': {
    inline: [
      { href: '/secretariat', label: 'UN Secretariat' },
      { href: '/system/resources', label: 'UN System' },
    ],
    more: [
      focalPoints,
      { href: '/compare', label: 'Compare versions' },
      { href: '/pbi', label: 'Budget impact' },
      briefing,
      about,
    ],
  },
}

function SiteMenuItem({
  entry,
  activeHref,
  className,
}: {
  entry: MenuEntry
  activeHref: string
  className?: string
}) {
  const active = entry.href === activeHref
  return (
    <DropdownMenuItem
      asChild
      className={cn(
        'cursor-pointer rounded-none border-s-2 border-transparent focus:bg-un-blue-surface focus:text-un-blue-text',
        active && 'border-un-blue font-semibold text-un-blue-text',
        className
      )}
    >
      <Link href={entry.href} aria-current={active ? 'page' : undefined}>
        {entry.label}
      </Link>
    </DropdownMenuItem>
  )
}

function SiteMenu({
  activeHref,
  inline,
  more,
}: {
  activeHref: string
  inline: MenuEntry[]
  more: MenuEntry[]
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="group inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm text-foreground/80 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-un-blue/50 focus-visible:outline-none"
        >
          <Menu aria-hidden className="size-5 lg:hidden" />
          <span className="lg:hidden">{menuText.label}</span>
          <span className="max-lg:hidden">{menuText.more}</span>
          <ChevronDown
            aria-hidden
            className="size-4 transition-transform group-data-[state=open]:rotate-180 max-lg:hidden"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        {inline.map((entry) => (
          <SiteMenuItem
            key={entry.href}
            entry={entry}
            activeHref={activeHref}
            className="lg:hidden"
          />
        ))}
        <DropdownMenuSeparator className="lg:hidden" />
        {more.map((entry) => (
          <SiteMenuItem
            key={entry.href}
            entry={entry}
            activeHref={activeHref}
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const layout = useHomeLayout()
  const landing = isLanding(layout)
  const nav =
    NAV[layout === 'landing-d' ? 'landing-d' : landing ? 'landing' : 'default']
  const activeHref =
    layout === 'landing-d'
      ? pathname.startsWith('/compare')
        ? '/compare'
        : pathname.startsWith('/secretariat/') ||
            /^\/(mandate|bodies|programme)(\/|$)/.test(pathname)
          ? '/secretariat'
          : pathname.startsWith('/system/')
            ? '/system/resources'
            : pathname
      : landing &&
          (pathname === '/secretariat/compare-versions' ||
            pathname.startsWith('/compare'))
        ? '/secretariat/compare-versions'
        : pathname.startsWith('/secretariat/')
          ? '/secretariat'
          : pathname.startsWith('/system/')
            ? '/system/resources'
            : pathname
  const headerContainer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const header = headerContainer.current?.querySelector('header')
    if (!header) return
    const updateHeight = () =>
      document.documentElement.style.setProperty(
        '--site-header-height',
        `${header.getBoundingClientRect().height}px`
      )
    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(header)
    return () => {
      observer.disconnect()
      document.documentElement.style.removeProperty('--site-header-height')
    }
  }, [])
  return (
    <div ref={headerContainer} className="contents">
      <SharedSiteHeader
        brand="United Nations"
        descriptor="Mandate Registry"
        href={landing ? '/' : '/secretariat'}
        homeLabel="Mandate Registry — home"
        navItems={nav.inline}
        activeHref={activeHref}
        transparency="none"
        showMobileMenu={false}
        emblemPlacement="outboard"
        containerClassName="max-w-4xl px-8 sm:px-12 lg:max-w-6xl lg:px-16"
        badge={
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-help rounded-md border border-un-blue-text/30 bg-un-blue-surface px-1.5 py-0.5 text-xs leading-none font-semibold whitespace-nowrap text-un-blue-text md:px-2 md:py-1 md:text-xs">
                Beta Version
              </span>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-56">
              <p className="text-sm">
                The development of the mandate registry is still ongoing. Go to
                the{' '}
                <Link
                  href="/about"
                  className="font-medium text-un-blue-text underline hover:text-shuttle-gray"
                >
                  About page
                </Link>{' '}
                for information on the current scope.
              </p>
            </TooltipContent>
          </Tooltip>
        }
      >
        <div className="flex items-center gap-2">
          {/* Search at the far right, as on OpenUN. */}
          <SiteMenu
            activeHref={activeHref}
            inline={nav.inline}
            more={nav.more}
          />
          <HeaderSearch />
        </div>
      </SharedSiteHeader>
    </div>
  )
}
