'use client'
// Separate client boundary so RootLayout stays a Server Component while usePathname and context providers work here.

import { useHomeLayout } from '@/lib/home-layout-client'
import { Breadcrumbs, trailFor } from '@/components/familiar/Breadcrumbs'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { FilterProvider } from '@/contexts/FilterContext'
import dynamic from 'next/dynamic'
import { usePathname, useSelectedLayoutSegment } from 'next/navigation'

// Dynamic import to prevent SSR and eliminate hydration errors
const AnimatedLogo = dynamic(
  () => import('@/components/AnimatedLogo').then((mod) => mod.AnimatedLogo),
  {
    ssr: false,
  }
)

export function RootLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  // A mandate opened from the list renders as an intercepting modal (the
  // @modal parallel slot) *over* the underlying full-bleed page. During that
  // interception usePathname() reports the modal's /mandate/... URL even though
  // the page behind it is still /secretariat. Keying the layout off pathname
  // alone would therefore swap the underlying <main> to the centred column and
  // insert the back-button bar the moment the sheet opens — shifting and
  // narrowing the list behind it. Detect the active modal slot and treat the
  // interception as if we were still on the underlying (full-bleed) list.
  const isModalOpen = useSelectedLayoutSegment('modal') !== null
  const isSectionPage =
    [
      // The landing page of the landing layouts.
      '/',
      '/secretariat',
      '/secretariat/entities-and-programs',
      '/secretariat/agenda-items',
      '/secretariat/reports',
      // The tabs of the tabs layout.
      '/secretariat/who-asks',
      '/secretariat/who-implements',
      '/secretariat/how',
      '/secretariat/compare-versions',
      '/system',
      '/system/resources',
      '/focal-points/directory',
      // The shared programme page has its own shell (prototype bar, width).
      '/programme',
    ].includes(pathname) || pathname.startsWith('/bodies/')
  // Top-level nav destinations don't get a back button — it's reserved for
  // detail pages reached from within the app.
  const isMainPage = isModalOpen || isSectionPage
  const isDiffPage = pathname === '/diff'
  const trail = trailFor(pathname, useHomeLayout() === 'landing-d')
  // Section pages manage their own content widths and page headings.
  const isFullBleed = isModalOpen || isSectionPage
  const columnClass = 'max-w-4xl px-8 sm:px-12 lg:max-w-6xl lg:px-16'

  return (
    <TooltipProvider>
      <FilterProvider>
        <SiteHeader />

        {/* Where the page sits in the site (in place of a "Go Back"
            button), on all pages but the section pages, which have their
            own header, and the diff page. */}
        {!isMainPage && !isDiffPage && trail && (
          <div className={`mx-auto w-full pt-6 ${columnClass}`}>
            <Breadcrumbs items={trail} />
          </div>
        )}

        <main
          className={
            isFullBleed ? 'w-full' : `mx-auto w-full py-6 ${columnClass}`
          }
        >
          {children}
        </main>

        {/* Feedback button is the Sentry user-feedback widget, mounted
            globally in src/instrumentation-client.ts (fixed bottom-right).
            It replaced the old Airtable "Give Feedback" link. */}

        {/* UN80 Logo with UN20 Animation - fixed at bottom */}
        <AnimatedLogo />

        <SiteFooter />

        <Toaster />
      </FilterProvider>
    </TooltipProvider>
  )
}
