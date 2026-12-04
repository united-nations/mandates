/** digitallibrary.documents.vote_summary → parts. Shapes seen in the data:
 * "Adopted without vote, 45th plenary meeting", "Adopted 32-0-15, 31st
 * meeting", "Adopted unanimously, 9854th meeting", "Adopted", "Adopted at
 * the 62nd plenary meeting". Null when the text has another shape. */
export type Vote =
  | { kind: 'recorded'; yes: number; no: number; abstain: number; meeting: string | null }
  | { kind: 'without'; meeting: string | null }
  | { kind: 'unanimous'; meeting: string | null }
  | { kind: 'adopted'; meeting: string | null }

export function parseVote(summary: string | null): Vote | null {
  if (!summary) return null
  const s = summary.trim()
  const meeting = s.match(/(\d+\w*\s+(?:plenary\s+)?meeting)/i)?.[1] ?? null
  const recorded = s.match(/^Adopted\s+(\d+)-(\d+)-(\d+)\b/i)
  if (recorded) return { kind: 'recorded', yes: +recorded[1], no: +recorded[2], abstain: +recorded[3], meeting }
  if (/^Adopted without (a )?vote/i.test(s)) return { kind: 'without', meeting }
  if (/^Adopted unanimously/i.test(s)) return { kind: 'unanimous', meeting }
  if (/^Adopted\b/i.test(s)) return { kind: 'adopted', meeting }
  return null
}

/** One wording for votes on every page: "32 in favour, 0 against,
 * 15 abstentions", "Adopted without a vote". Falls back to the raw text. */
export function voteText(summary: string | null): string | null {
  const vote = parseVote(summary)
  if (!vote) return summary
  if (vote.kind === 'recorded') return `${vote.yes} in favour, ${vote.no} against, ${vote.abstain} abstentions`
  if (vote.kind === 'without') return 'Adopted without a vote'
  if (vote.kind === 'unanimous') return 'Adopted unanimously'
  return null
}
