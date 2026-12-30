import Link from 'next/link'

import { explainerTexts } from '@/lib/en_text_contents'

const text = explainerTexts.secretariatAnalytics

export const metadata = {
  title: explainerTexts.pageTitles.analytics,
}

export default function AnalyticsPage() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-6 pb-10 md:px-12 lg:px-16">
      <div className="rounded-lg border border-border bg-white p-6">
        <h2 className="text-xl font-semibold text-foreground">
          {text.heading}
        </h2>
        <Link
          href="/secretariat"
          className="mt-3 inline-block text-sm font-medium text-un-blue-text hover:underline"
        >
          {text.link}
        </Link>
      </div>
    </section>
  )
}
