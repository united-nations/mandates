import type { LinkCoverage } from '@/lib/data/secretariat-programmes'
import styles from './redesign.module.css'

/** How the "Across the sites" links are made, with the real counts. */
export function LinkCoverageNote({ coverage }: { coverage: LinkCoverage }) {
  const { offices, subprogrammes } = coverage
  return (
    <aside
      aria-labelledby="links-note"
      className={`${styles.prose} mt-24 max-w-3xl border-t pt-6 text-sm`}
    >
      <h2 id="links-note" className="font-semibold">
        How the links to the other sites are made
      </h2>
      <p className="mt-2">
        A mandate does not link to money or results directly; its office and
        subprogramme do. Resources link to the 2025 expenditure on Open UN where
        the budget section, office and subprogramme match exactly:{' '}
        {offices.resources} of {offices.total} offices and{' '}
        {subprogrammes.resources} of {subprogrammes.total} subprogrammes.
        Results link to UN Results where the office and the subprogramme number
        and title match exactly: {offices.results} of {offices.total} offices
        and {subprogrammes.results} of {subprogrammes.total} subprogrammes.
        Where nothing matches exactly, there is no link.
      </p>
    </aside>
  )
}
