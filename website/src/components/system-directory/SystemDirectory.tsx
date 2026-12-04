import Link from 'next/link'
import { DisplayTitle, Eyebrow, SectionTitle } from '@/components/look'
import home from '@/components/look/home.module.css'
import redesign from '@/components/redesign/redesign.module.css'
import linkSnapshot from '@/data/system-links.json'
import { DirectoryExplorer } from './DirectoryExplorer'
import {
  directoryFigures,
  directoryGroups,
  principalOrgans,
  type PrincipalOrgan,
} from './model'
import styles from './directory.module.css'

const container = 'mx-auto max-w-6xl px-4 sm:px-6 md:px-12 lg:px-16'

/** Version "Organization directory" of /system: one page for the UN
 * System organizations, grouped as on the Organizations page of Results.
 * Each card opens a panel with the governing bodies, the founding texts,
 * the plans, finances and results pages, the contacts, and the same
 * organization on Open UN and UN Results. */
export function SystemDirectory() {
  const groups = directoryGroups()
  const figures = directoryFigures(groups)
  const organs = principalOrgans()
  const items: [string, string][] = [
    [
      String(figures.organizations),
      'organizations: funds, programmes, agencies and others',
    ],
    [
      String(figures.resources),
      'official pages on their mandates, plans, finances and results',
    ],
    [
      String(figures.matched.results),
      'also on UN Results and Open UN, with links',
    ],
  ]
  return (
    <div className={`${redesign.page} ${container} pt-10 sm:pt-14`}>
      <section aria-labelledby="page-title">
        <Eyebrow>UN Mandate Registry · UN System</Eyebrow>
        <DisplayTitle
          as="h1"
          id="page-title"
          size="hero"
          lead="Who gives each UN organization its mandate,"
          className="mt-4 max-w-5xl"
        >
          {' '}
          and where to read it
        </DisplayTitle>
        <div className="mt-6 grid gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className={`${home.lead} max-w-2xl`}>
              Beyond the{' '}
              <Link href="/secretariat" className={redesign.link}>
                UN Secretariat
              </Link>
              , each organization of the UN System has its own governing body: a
              board, an assembly or a council of Member States. That body gives
              the organization its mandate and approves its plans and budget.
            </p>
            <p className={`${redesign.prose} mt-4 max-w-2xl`}>
              Open an organization to see its governing bodies, its founding
              texts and decisions, its official pages on plans, finances and
              results, and whom to contact.
            </p>
          </div>
          <dl className="grid content-start gap-4 border-t pt-5 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
            {items.map(([value, label]) => (
              <div key={label} className={home.figureItem}>
                <dt>{label}</dt>
                <dd className={home.figure}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-label="Organizations" className="mt-12 sm:mt-16">
        <DirectoryExplorer groups={groups} />
      </section>

      <PrincipalOrgans organs={organs} />

      <section
        aria-labelledby="about-directory"
        className={`${redesign.prose} mt-16 max-w-3xl text-sm`}
      >
        <h2 id="about-directory" className={styles.panelHeading}>
          About this list
        </h2>
        <p>
          A selected overview, for information only. Governing bodies, contacts
          and links come from each organization’s own website and official
          documents and may not be complete. The rules of each organization set
          its legal status, functions and reporting lines.
        </p>
        <p className="mt-3">
          Groups, Goal colours and links follow the Organizations pages of UN
          Results and Open UN ({linkSnapshot.year} data). An organization links
          there only when both sites use the same code for it:{' '}
          {figures.matched.results} of {figures.organizations} on UN Results,{' '}
          {figures.matched.open} on Open UN. No own entry there:{' '}
          {figures.unmatched.join(', ')}.
        </p>
      </section>
    </div>
  )
}

function PrincipalOrgans({ organs }: { organs: PrincipalOrgan[] }) {
  return (
    <section
      aria-labelledby="principal-organs"
      className={`${home.band} mt-20 p-6 sm:p-10`}
    >
      <SectionTitle id="principal-organs" light=" of the United Nations">
        The principal organs
      </SectionTitle>
      <p className={`${redesign.prose} mt-3 max-w-2xl`}>
        The General Assembly, the Security Council and ECOSOC give most mandates
        of the UN Secretariat. The{' '}
        <Link href="/secretariat?view=by-body" className={redesign.link}>
          Secretariat side of this site
        </Link>{' '}
        lists their decisions one by one.
      </p>
      <div className={styles.organs}>
        {organs.map((organ) => (
          <div key={organ.name}>
            <h3>{organ.name}</h3>
            <ul>
              {organ.pages.map((page) => (
                <li key={page.href || page.text}>
                  <OrganLine line={page} />
                </li>
              ))}
              {organ.contacts.map((contact) => (
                <li key={contact.href || contact.text}>
                  <OrganLine line={contact} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

function OrganLine({ line }: { line: PrincipalOrgan['pages'][number] }) {
  if (!line.href) return <span className={redesign.muted}>{line.text}</span>
  const email = line.href.startsWith('mailto:')
  return (
    <>
      {line.label && <span className={styles.organLabel}>{line.label}</span>}
      <a
        href={line.href}
        target={email ? undefined : '_blank'}
        rel={email ? undefined : 'noreferrer'}
        className={redesign.link}
      >
        {line.text}
      </a>
    </>
  )
}
