import { FileText, GitCompare, Landmark, Library } from 'lucide-react'

import { ResourceLink } from '@/components/ResourceLink'

const resources = [
  {
    title: 'UN Meeting Transcripts',
    description: 'Searchable transcripts of UN meetings and proceedings.',
    href: 'https://transcripts.un.org/',
    icon: FileText,
  },
  {
    title: 'UN Document Diff Viewer',
    description:
      'Compare versions of UN documents side by side and track the changes.',
    href: 'https://diff.un-two-zero.org/',
    icon: GitCompare,
  },
  {
    title: 'UN Digital Library',
    description:
      'Official repository of UN documents, resolutions, and voting records.',
    href: 'https://digitallibrary.un.org/',
    icon: Library,
  },
  {
    title: 'UN80 Initiative',
    description:
      'Building a simpler, more effective and more coherent UN System.',
    href: 'https://www.un.org/un80-initiative/en',
    icon: Landmark,
  },
]

/** Renders the stable external-resource grid below the explorer. The sister
 * sites (Open UN, UN Results, UN System Chart) are in the SiteFamily band above
 * the footer. */
export const FurtherResources = () => (
  <section id="resources" className="scroll-mt-20 bg-white py-10 md:py-12">
    <div className="mx-auto max-w-6xl px-6 md:px-12 lg:px-16">
      <h2 className="mb-6 text-2xl font-bold text-foreground">
        Further resources
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {resources.map((resource) => (
          <ResourceLink key={resource.title} {...resource} />
        ))}
      </div>
    </div>
  </section>
)
