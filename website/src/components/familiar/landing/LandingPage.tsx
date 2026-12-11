import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { FurtherResources } from '@/app/secretariat/FurtherResources'
import { LookScope } from '@/components/look'
import { HomeSearchField } from '@/components/search/HomeSearchField'
import { explainerTexts } from '@/lib/en_text_contents'
import type { HomeLayout } from '@/lib/home-layout'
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
 * The landing page of the registry (prototype). Two variants:
 *
 * - A ("landing"): the UN Results home. A hero with big figures and a list
 *   of entries, then one teaser per section, each with one link to all of it.
 * - B ("landing-cards"): the Open UN home. Three boxes (UN Secretariat, UN
 *   System, Focal points), each with its pages as count cards; then the
 *   same teasers.
 *
 * Each section has one entry in the page body (the header has them too).
 */
export function LandingPage({
  data,
  layout,
}: {
  data: LandingData
  layout: HomeLayout
}) {
  // C is the short page: the tasks and the table, then the footer zone.
  const full = layout !== 'landing-tasks'
  return (
    <LookScope className={`${styles.homePage} pb-20`}>
      {layout === 'landing-tasks' ? (
        <HeroTasks data={data} />
      ) : layout === 'landing-cards' ? (
        <HeroBoxes data={data} />
      ) : (
        <HeroEntries data={data} />
      )}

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

      {full && (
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
      )}

      {layout === 'landing' && (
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
                with mandates. {n(data.counts.focalEntities)} entities have
                named {n(data.counts.focalPoints)} focal points.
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
      )}

      {full && (
        <div className={`${container} mt-16`}>
          <SisterSites />
        </div>
      )}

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

function CountCard({
  href,
  value,
  label,
  text,
}: {
  href: string
  value: number
  label: string
  text: string
}) {
  return (
    <li>
      <Link href={href} className={styles.countCard}>
        <span className={styles.countValue}>{n(value)}</span>
        <span className="min-w-0">
          <span className="block font-semibold">{label}</span>
          <span className="block text-sm text-muted-foreground">{text}</span>
        </span>
        <ArrowRight aria-hidden />
      </Link>
    </li>
  )
}

/** Variant B: three boxes with count cards (Open UN). */
function HeroBoxes({ data }: { data: LandingData }) {
  const c = data.counts
  return (
    <header className={`${container} pt-10 md:pt-14`}>
      <Hero />
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        <section aria-labelledby="box-secretariat" className={styles.box}>
          <div>
            <h2 id="box-secretariat" className="text-xl font-bold">
              <Link href="/secretariat" className="hover:underline">
                UN Secretariat
              </Link>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Resolutions and decisions of UN bodies, and the entities that cite
              them in the {data.budgetYear} budget.
            </p>
          </div>
          <ul className="grid gap-2">
            <CountCard
              href="/secretariat"
              value={c.documents}
              label="Documents"
              text="What is the UN asked to do?"
            />
            <CountCard
              href="/secretariat/who-asks"
              value={c.bodies}
              label="Bodies"
              text="Who asks?"
            />
            <CountCard
              href="/secretariat/who-implements"
              value={c.entities}
              label="Entities"
              text="Who implements?"
            />
            <CountCard
              href="/secretariat/reports"
              value={c.reports}
              label="Reports"
              text={`of the Secretary-General, linked to ${n(c.reportDocuments)} documents`}
            />
          </ul>
          <Link
            href="/secretariat/compare-versions"
            className={`${styles.more} text-sm`}
          >
            Compare two versions of a resolution <ArrowRight aria-hidden />
          </Link>
        </section>

        <section aria-labelledby="box-system" className={styles.box}>
          <div>
            <h2 id="box-system" className="text-xl font-bold">
              <Link href="/system/resources" className="hover:underline">
                UN System
              </Link>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Funds, programmes, agencies and other organizations: their
              governing bodies and founding texts, with links to their money and
              results.
            </p>
          </div>
          <ul className="grid gap-2">
            {data.systemGroups
              .filter((group) => group.count > 0)
              .map((group) => (
                <CountCard
                  key={group.name}
                  href={group.href}
                  value={group.count}
                  label={group.name}
                  text="organizations"
                />
              ))}
          </ul>
        </section>

        <section aria-labelledby="box-focal" className={styles.box}>
          <div>
            <h2 id="box-focal" className="text-xl font-bold">
              <Link href="/focal-points/directory" className="hover:underline">
                Focal points
              </Link>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Contacts in UN entities who help Member States with mandates.
            </p>
          </div>
          <ul className="grid gap-2">
            <CountCard
              href="/focal-points/directory"
              value={c.focalPoints}
              label="Focal points"
              text={`in ${n(c.focalEntities)} entities`}
            />
          </ul>
          <FocalSearch id="box-focal-search" />
        </section>
      </div>
    </header>
  )
}

/** Variant C: six tasks, each one link with its count. */
function HeroTasks({ data }: { data: LandingData }) {
  const c = data.counts
  const tasks = [
    {
      href: '/secretariat',
      value: c.documents,
      label: 'Find a document',
      text: 'Resolutions and decisions, by body, entity, subject or year',
    },
    {
      href: '/secretariat/who-asks',
      value: c.bodies,
      label: 'See what a body asked for',
      text: 'The bodies, their agendas and the documents under each item',
    },
    {
      href: '/secretariat/who-implements',
      value: c.entities,
      label: 'See what an entity is asked to do',
      text: `Secretariat entities and the documents they cite in the ${data.budgetYear} budget`,
    },
    {
      href: '/secretariat/reports',
      value: c.reports,
      label: 'Read the reports',
      text: `Reports of the Secretary-General, linked to ${n(c.reportDocuments)} documents`,
    },
    {
      href: '/focal-points/directory',
      value: c.focalPoints,
      label: 'Find whom to contact',
      text: `Focal points in ${n(c.focalEntities)} UN entities who help Member States`,
    },
    {
      href: '/system/resources',
      value: c.organizations,
      label: 'Look up a UN System organization',
      text: 'Governing bodies and founding texts, with links to money and results',
    },
  ]
  return (
    <header className={`${container} pt-10 md:pt-14`}>
      <Hero />
      <nav aria-label="Tasks" className="mt-10">
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <CountCard key={task.href} {...task} />
          ))}
        </ul>
      </nav>
    </header>
  )
}
