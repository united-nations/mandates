/**
 * Elections and appointments are decisions of a body, but they do not ask
 * the UN to do anything, so the round-8 pages do not count them as
 * mandates. The rule is on the title (digitallibrary / registry title):
 * "Election of …", "Elections …", "Appointment of …", "Confirmation of the
 * appointment of …", "Nomination(s) …". Display only: the registry keeps
 * the documents, and the full lists still show them.
 */
const ELECTION = /^\s*(elections?|appointments?|nominations?|confirmation of the appointment|confirmation of (?:the )?nominations?)\b/i

export function isElectionTitle(title: string | null | undefined) {
  return !!title && ELECTION.test(title)
}

/** SQL twin of isElectionTitle for a title expression. */
export const electionTitleSql = (title: string) =>
  `(${title} ~* '^\\s*(elections?|appointments?|nominations?|confirmation of the appointment|confirmation of (the )?nominations?)\\M')`

export const ELECTION_NOTE =
  'Elections and appointments (decisions titled “Election of …”, “Appointment of …”, “Confirmation of the appointment …”) are not counted as mandates: they fill posts, they do not ask the UN to act.'
