# Redesign "Familiar": concept v2 (after review)

v1 (`concept.md`) was reviewed by a UX reviewer and by a reviewer acting as a
weekly power user of the current site. This file records what changes. Where
v2 says nothing, v1 holds.

## Page order (changed)

1. Title "See what the UN is asked to do." + intro (what a mandate is) — as v1
2. **Count row** where today's four cards are (replaces v1's facts row and
   contents list; see below)
3. Search (left) + example document (right)
4. Q1 Documents — sentence filter + the full table
5. Q2 Mandating bodies — who asks
6. Q3 Entities — who implements
7. Q4 Reports — how is it implemented
8. Compare two versions
9. Further resources

## Decisions

- **Count row = the four cards, without the card chrome.** Four columns of
  plain text under the intro: large tabular count, the old label, the question
  as a small line. Each links to its section. No border, no pill background;
  underline on hover. Keeps the numbers and words people know:

      4,980 / 43,012        23                 128               1,204
      Documents             Mandating bodies   Entities          Reports
      What is the UN        Who asks?          Who implements?   How is it
      asked to do?                                               implemented?

- **Words stay.** "Documents", "Mandating bodies", "Entities", "Reports" as
  section headings (h2), the question as the first sentence under each
  heading. "Entities", not "offices" (the budget, the column, the `entity`
  param and the export say entity). This also avoids h1/h2 repetition.
- **One explainer line per section**, from today's "?" texts
  (`explainerTexts.*`), `text-sm text-muted-foreground`.
- **Table stays in section 1**, as `#mandates` (today's anchor). When the URL
  has any filter/sort/page param, the page opens scrolled to `#mandates`, so
  bookmarks like `/secretariat?entity=OHCHR&cited=1` land on the table. The
  table streams in its own Suspense; Q2–Q4 data are cached across requests,
  so a filter change does not reload them.
- **One filter system.** The sentence ("Show documents from [any body] for
  [any entity] about [any subject] adopted [in any year]") writes the same
  URL params as the table and updates it in place. No second keyword field:
  the table's search field is the keyword. "Cited as mandates only", group
  versions, budget year, columns, column filters, chips, summary, pagination
  and export: unchanged.
- **Sort.** Toggle "Most recent · Most cited" above the table (relevance when a
  keyword is set). Default: see open question 1.
- **Search.** Inline combobox in the hero (the existing `MandateAutocomplete`,
  restyled to the OpenUN pattern: sentence-case group headings, "Show all",
  key hints, live count). Enter without a choice → keyword filter of the
  table, scroll to it. Document results open the side panel. A header search
  dialog (`/`, Ctrl+K) is phase 2.
- **Example card, smaller.** Caption "Example: A/RES/80/137 — what you see when
  you open a document". Rows use the side panel's own headings, four of six:
  Who adopted…? · Who cites this mandate in the budget? · Which reports were
  submitted under this mandate? · What's in this document? (quote). Footer
  "Also: N versions, subjects — Open this document". "Show another example"
  link cycles 4 documents (no carousel arrows). Normal border, no dashed
  outline. Links open the side panel (intercepted route). On small screens
  it comes after the table section's heading, not before the counts.
- **Subpages keep their navigation.** `/secretariat/agenda-items`,
  `/secretariat/entities-and-programs`, `/secretariat/reports` keep today's
  title, intro and four cards unchanged — the most familiar option, and the
  cards link back to the home. `/secretariat/reports` (a placeholder today)
  links to `/reports`.
- **Q2 Mandating bodies.** Plain cards for the four main bodies (name,
  count, "Its documents" → `organ` filter on the table, "Its agenda" →
  `/secretariat/agenda-items?agenda_body=X`, the one agenda table, with
  "Related items" across bodies). Other bodies: compact list, each a filter
  link. `/bodies/X` pages stay as prototype pages; not linked as the agenda.
- **Q3 Entities.** Priority areas (collapsible) as in Questions, plus
  expenditure where the data exists. Power-user line → "Browse by budget
  structure" (`/secretariat/entities-and-programs`).
- **No all-caps anywhere**, no eyebrows, no dark bands, no warm paper.
- **Prototype bar**: new version "Familiar" first and default; legacy filter
  URLs render Familiar (it contains the table), not Current.

## Not in this round (named, not done)

- The four filter dialogs of the live main branch (`DirectoryExplorer`, with
  "X of Y" counts) are already unmounted on dev; not restored here.
- Header search dialog; drawer-style budget browser (UN Results pattern);
  merging `/bodies/X` with the agenda-items page.

## Open questions for the owner

1. Default sort: "Most recent" (owner's lean; better first impression) or
   "Most cited" (today's; both reviewers prefer it — weekly users and saved
   exports keep the same order; the public API also documents
   `citing_entities_desc` as its default)? As built: **Most cited** stays the
   default, "Most recent" is one click (`sort_by=year_desc`). Flipping the
   page default is a small change in `SortToggle` and the table's default.
2. Restore the main branch's filter dialogs next to the sentence?
