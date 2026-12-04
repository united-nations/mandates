import { SystemNavigation } from '@/components/SystemNavigation'
import { explainerTexts } from '@/lib/en_text_contents'
import Link from 'next/link'

/** The heading and the Contacts/Resources tabs of the "Current" version
 * (until the redesign: the layout of /system). The directory version brings
 * its own heading and has no tabs. */
export function CurrentSystemChrome({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pt-8 pb-6 md:px-12 lg:px-16">
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground">
          {explainerTexts.systemHeader.headline}
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-foreground md:text-lg">
          {explainerTexts.systemHeader.introduction}{' '}
          <Link
            href="/secretariat"
            className="text-un-blue-text transition-colors hover:text-shuttle-gray"
          >
            {explainerTexts.systemHeader.secretariat}
          </Link>
          {explainerTexts.systemHeader.description}
        </p>
      </section>
      <SystemNavigation />
      {children}
    </>
  )
}
