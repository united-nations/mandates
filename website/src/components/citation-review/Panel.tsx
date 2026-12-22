import { ChevronRight } from 'lucide-react'

/** Paragraphs behind a heading, closed until asked for. */
export function Panel({
  title,
  paragraphs,
}: {
  title: string
  paragraphs: string[]
}) {
  return (
    <details className="group rounded-xl border border-border bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3 hover:text-un-blue-text focus-visible:ring-2 focus-visible:ring-un-blue focus-visible:outline-none md:px-6 [&::-webkit-details-marker]:hidden">
        <ChevronRight
          aria-hidden
          className="size-4 shrink-0 transition-transform group-open:rotate-90"
        />
        <h2 className="text-base font-medium">{title}</h2>
      </summary>
      <div className="max-w-3xl space-y-3 px-4 pb-4 pl-10 text-sm leading-relaxed md:pb-5 md:pl-12">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </details>
  )
}
