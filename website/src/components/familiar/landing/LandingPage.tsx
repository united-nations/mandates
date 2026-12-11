import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { FurtherResources } from '@/app/secretariat/FurtherResources'
import { LookScope } from '@/components/look'
import { HomeSearchField } from '@/components/search/HomeSearchField'
import { explainerTexts } from '@/lib/en_text_contents'
import type { LandingData } from './landing-data'
import styles from './landing.module.css'
import {
  AreaMosaic,
  DocumentsTable,
  Entry,
  Figure,
  FocalSearch,
  SectionHead,
  SisterSites,
  n,
} from './parts'

const container = 'mx-auto max-w-6xl px-6 md:px-12 lg:px-16'

const HEADLINE = 'See what the UN is asked to do'
const LEAD =
  'Member States give the UN its tasks in resolutions and decisions. Find these documents, the bodies that adopted them, the entities that carry them out, and whom to contact.'

/**
 * Landing A (prototype, `?home=landing`): the UN Results home. A hero with
 * big figures and a list of entries, then one teaser per section, each with
 * one link to all of it. Kept for comparison with Landing D.
 */
export function LandingPage({ data }: { data: LandingData }) {
  return (
    <LookScope className={`${styles.homePage} pb-20`}>
      <HeroEntries data={data} />

      <section aria-labelledby="documents" className={`${container} mt-16`}>
        <SectionHead
          id="documents"
          title="The documents cited most"
          lead={`Each document is cited in the proposed programme budget for ${data.budgetYear} by the entities whose work it asks for. Open one to see who adopted it, who cites it and what it says.`}
          more={{
            href: '/secretariat',
            label: `All ${n(data.counts.documents)} documents`,
          }}
        />
        <DocumentsTable data={data} />
      </section>

      <section aria-labelledby="areas" className={`${container} mt-16`}>
        <SectionHead
          id="areas"
          title="Who implements, by priority area"
          lead={`${n(data.counts.inAreas)} of the ${n(data.counts.entities)} Secretariat entities that cite documents are in the nine priority areas of the budget; the others are listed on the Entities page.`}
          more={{
            href: '/secretariat/who-implements',
            label: `All ${n(data.counts.entities)} entities`,
          }}
        />
        <div className="mt-6">
          <AreaMosaic data={data} label="Priority areas" />
        </div>
      </section>

      <section aria-labelledby="contacts" className={`${container} mt-16`}>
        <div
          className={`${styles.band} grid gap-6 px-6 py-8 md:grid-cols-2 md:px-10 md:py-10`}
        >
          <div>
            <h2 id="contacts" className="text-2xl leading-tight font-bold">
              Whom to contact
            </h2>
            <p className="mt-2 text-muted-foreground">
              Focal points are contacts in UN entities who help Member States
              with mandates. {n(data.counts.focalEntities)} entities have named{' '}
              {n(data.counts.focalPoints)} focal points.
            </p>
          </div>
          <div className="self-end">
            <FocalSearch id="landing-focal-search" />
            <Link
              href="/focal-points/directory"
              className={`${styles.more} mt-4`}
            >
              All focal points <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <div className={`${container} mt-16`}>
        <SisterSites />
      </div>

      <section
        aria-labelledby="what-is-a-mandate"
        className={`${container} mt-16 grid gap-6 border-t pt-10 md:grid-cols-[1fr_2fr]`}
      >
        <h2 id="what-is-a-mandate" className="text-2xl leading-tight font-bold">
          What is a mandate?
        </h2>
        <div>
          <p className="max-w-3xl">
            {explainerTexts.mainHeader.whatIsAMandate}
          </p>
          <Link href="/about" className={`${styles.more} mt-4`}>
            How the registry is made <ArrowRight aria-hidden />
          </Link>
        </div>
      </section>

      <div className="mt-16">
        <FurtherResources sisterSites={false} />
      </div>
    </LookScope>
  )
}

function Hero({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <h1 className="text-4xl leading-tight font-bold tracking-tight [text-wrap:balance]">
        {HEADLINE}
      </h1>
      <p className={styles.sisterLead}>{LEAD}</p>
      <HomeSearchField className="mt-6 max-w-3xl" />
      {children}
    </>
  )
}

/** Variant A: figures left, the sections as entries right (UN Results). */
function HeroEntries({ data }: { data: LandingData }) {
  const c = data.counts
  return (
    <header className={`${container} pt-10 md:pt-14`}>
      <Hero />
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 border-t pt-5 sm:grid-cols-2 lg:col-span-5">
          <Figure value={n(c.documents)} label="documents" />
          <Figure value={n(c.bodies)} label="bodies that adopted them" />
          <Figure
            value={n(c.entities)}
            label={`Secretariat entities that cite them in the ${data.budgetYear} budget`}
          />
          <Figure value={n(c.focalPoints)} label="focal points to contact" />
        </dl>
        <nav aria-label="Sections" className="lg:col-span-7">
          <ul className="grid gap-2">
            <Entry
              primary
              href="/secretariat"
              title="UN Secretariat"
              text="The documents behind the work of the Secretariat: who asks, who implements, and the reports on it."
            />
            <Entry
              href="/secretariat/reports"
              title="Reports of the Secretary-General"
              text={`${n(c.reports)} reports, linked to the ${n(c.reportDocuments)} documents that ask for them.`}
            />
            <Entry
              href="/system/resources"
              title="UN System"
              text={`${c.organizations} organizations: their governing bodies and founding texts, with links to their money and results.`}
            />
            <Entry
              href="/secretariat/compare-versions"
              title="Compare versions"
              text="Compare two versions of a resolution, paragraph by paragraph."
            />
          </ul>
        </nav>
      </div>
    </header>
  )
}
