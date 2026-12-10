import Link from 'next/link'

import { explainerTexts } from '@/lib/en_text_contents'

export const metadata = {
  title: explainerTexts.secretariatNavigation.reports,
}

export default function ReportsPage() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-3 pb-10 md:px-12 lg:px-16">
      <p>
        Reports of the Secretary-General, linked to the mandates that asked
        for them, by body, entity and year:{' '}
        <Link
          href="/reports"
          className="text-primary underline underline-offset-4"
        >
          all linked reports
        </Link>
        .
      </p>
    </section>
  )
}
