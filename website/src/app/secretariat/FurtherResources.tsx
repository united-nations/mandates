import { ResourceLink } from '@/components/ResourceLink'
import { SISTER_SITES } from '@/lib/sister-sites'

const resources = [
  {
    title: 'UN Transparency Portal',
    description:
      'Visual exploration of the budget of the UN Secretariat and the wider UN System.',
    href: SISTER_SITES.open,
    sister: true,
  },
  {
    title: 'Programme Budget Results',
    description: 'Results information for the proposed UN programme budget.',
    href: SISTER_SITES.results,
    sister: true,
  },
  {
    title: 'UN Meeting Transcripts',
    description: 'Searchable transcripts of UN meetings and proceedings.',
    href: 'https://transcripts.un.org/',
  },
  {
    title: 'UN Document Diff Viewer',
    description:
      'Compare versions of UN documents side by side and track the changes.',
    href: 'https://diff.un-two-zero.org/',
  },
  {
    title: 'UN Digital Library',
    description:
      'Official repository of UN documents, resolutions, and voting records.',
    href: 'https://digitallibrary.un.org/',
  },
  {
    title: 'UN80 Initiative',
    description:
      'Building a simpler, more effective and more coherent UN System.',
    href: 'https://www.un.org/un80-initiative/en',
  },
]

/** "Further resources": one section title with a rule (as on UN Results)
 * and compact link cards, three per row. */
export const FurtherResources = ({
  sisterSites = true,
  exclude = [],
}: {
  /** False where the page already presents Open UN and UN Results. */
  sisterSites?: boolean
  /** Titles to leave out (a tool the page already has). */
  exclude?: string[]
}) => (
  <section
    id="resources"
    aria-labelledby="resources-title"
    className="mx-auto max-w-6xl scroll-mt-20 px-6 md:px-12 lg:px-16"
  >
    <div className="flex items-center gap-4 after:h-px after:flex-1 after:bg-foreground/10">
      <h2 id="resources-title" className="text-2xl font-bold tracking-tight">
        Further resources
      </h2>
    </div>
    <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {resources
        .filter(
          (resource) =>
            (sisterSites || !resource.sister) &&
            !exclude.includes(resource.title)
        )
        .map((resource) => (
          <li key={resource.title}>
            <ResourceLink
              title={resource.title}
              description={resource.description}
              href={resource.href}
            />
          </li>
        ))}
    </ul>
  </section>
)
