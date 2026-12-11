import { ChevronDown } from 'lucide-react'
import { getFocalPointDirectorySummary } from '@/lib/data/focal-points'
import familiar from '@/components/familiar/familiar.module.css'
import q from '@/components/redesign/questions.module.css'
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

/** /system/resources: the UN System organizations, grouped as on the
 * Organizations page of UN Results, in its quiet look (white cards, one
 * warm grey, no group or Goal colour on the cards). Each card opens a
 * panel with the governing bodies, the founding texts, the plans, finances
 * and results pages, the contacts, and the same organization on Open UN
 * and UN Results. Title and intro as on the Secretariat home. */
export async function SystemDirectory() {
  const groups = directoryGroups()
  // Focal points per entity code, for the link in each panel.
  const focalPoints: Record<string, number> = {}
  for (const designation of (await getFocalPointDirectorySummary())
    .designations) {
    const code = designation.entity.code
    if (code) focalPoints[code] = (focalPoints[code] ?? 0) + 1
  }
  const figures = directoryFigures(groups)
  const organs = principalOrgans()
  return (
    <div className={`${q.container} pt-8 pb-24`}>
      <header>
        <h1 id="page-title" className={familiar.h1}>
          UN System organizations
        </h1>
        {/* Two lines, one per sentence (one flowing paragraph on phones). */}
        <p className={familiar.intro}>
          <span className="sm:block">
            Each organization of the UN System has governing bodies that give it
            its mandate and approve its plans and budget.{' '}
          </span>
          <span className="sm:block">
            Open an organization to see these bodies, its founding texts, its
            pages on plans, finances and results, and its contacts.
          </span>
        </p>
      </header>

      <section aria-label="Organizations" className="mt-8">
        <DirectoryExplorer groups={groups} focalPoints={focalPoints} />
      </section>

      <PrincipalOrgans organs={organs} />

      <details className={styles.about}>
        <summary>
          About this list
          <ChevronDown aria-hidden className={styles.aboutChevron} />
        </summary>
        <ul>
          <li>
            A selected overview, for information only. Governing bodies,
            contacts and links come from each organization’s own website and
            official documents and may not be complete. The rules of each
            organization set its legal status, functions and reporting lines.
          </li>
          <li>
            Groups and links follow the Organizations pages of UN Results and
            Open UN ({linkSnapshot.year} data). An organization links there only
            when both sites use the same code for it: {figures.matched.results}{' '}
            of {figures.organizations} on UN Results, {figures.matched.open} on
            Open UN. No own entry there: {figures.unmatched.join(', ')}.
          </li>
        </ul>
      </details>
    </div>
  )
}

function PrincipalOrgans({ organs }: { organs: PrincipalOrgan[] }) {
  return (
    <section aria-labelledby="principal-organs" className={styles.organBand}>
      <h2 id="principal-organs" className={styles.groupTitle}>
        The principal organs of the United Nations
      </h2>
      <p className={styles.groupDescription}>
        Their official pages and secretariat contacts.
      </p>
      <ul className={styles.organs}>
        {organs.map((organ) => (
          <li key={organ.name} className={styles.organ}>
            <h3>{organ.name}</h3>
            <ul>
              {[...organ.pages, ...organ.contacts].map((line) => (
                <li key={line.href || line.text}>
                  <OrganLine line={line} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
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
