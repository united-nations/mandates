import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { findCitations } from '#lib/diff/citations'
import { mandatePath } from '@/lib/seo'

/** Paragraph text with cited symbols as links to their /mandate pages.
 * Only symbols that exist in the Digital Library (`cited`) are linked. */
export function ParagraphText({
  text,
  own,
  cited,
  lead,
  leadClassName,
}: {
  text: string
  own: string
  cited: Record<string, string>
  /** The lead verb ("Recalling", "Also requests"), set in italics as printed. */
  lead?: string | null
  leadClassName?: string
}) {
  const parts: ReactNode[] = []
  let at = 0
  if (lead && text.startsWith(lead)) {
    parts.push(<em className={leadClassName}>{lead}</em>)
    at = lead.length
  }
  for (const c of findCitations(text, own)) {
    const target = cited[c.normalized]
    if (!target || c.start < at) continue // also skips the lead
    if (c.start > at) parts.push(text.slice(at, c.start))
    parts.push(
      <Link
        key={c.start}
        href={mandatePath(target)}
        title={target}
        data-src-kind="data"
        data-src-from="digitallibrary.documents.symbol_normalized"
        data-src-note={`Cited symbol found by src/lib/diff/citations.ts and checked against the Digital Library: ${target}`}
      >
        {text.slice(c.start, c.end)}
      </Link>
    )
    at = c.end
  }
  if (at < text.length) parts.push(text.slice(at))
  return <>{parts.map((p, k) => <Fragment key={k}>{p}</Fragment>)}</>
}
